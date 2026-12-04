#!/usr/bin/env python3
"""Run the Spring Boot release drill in a disposable local k3d cluster."""

import argparse
import datetime as dt
import hashlib
import json
import os
from pathlib import Path
import re
import socket
import subprocess
import tempfile
import time
from urllib.error import HTTPError
from urllib.request import urlopen
from uuid import uuid4

LAB = Path(__file__).resolve().parent
NAMESPACE = "delivery-lab"
K3S_RELEASE = "v1.36.7"
K3S = f"docker.io/rancher/k3s:{K3S_RELEASE}-k3s1@sha256:554a006738a9a290295ac4bcd3c14ec850e75da3bec7b112da4131d5f9ab202f"
REGISTRY = "docker.io/library/registry:2.8.3@sha256:a3d8aaa63ed8681a604f1dea0aa03f100d5895b6a58ace528858a7b332415373"


def call(*args, timeout=120, check=True, stdin=None):
    result = subprocess.run(
        args, input=stdin, text=True, capture_output=True, timeout=timeout
    )
    if check and result.returncode:
        raise RuntimeError(f"{' '.join(args[:3])}: {result.stderr or result.stdout}")
    return result


def require(condition, detail):
    if not condition:
        raise RuntimeError(detail)


def require_compatible_client(client, server):
    versions = [re.match(r"^v(\d+)\.(\d+)\.", version) for version in (client, server)]
    if all(versions):
        (client_major, client_minor), (server_major, server_minor) = (
            tuple(map(int, version.groups())) for version in versions
        )
        if client_major == server_major and abs(client_minor - server_minor) <= 1:
            return
    raise RuntimeError(
        f"kubectl {client} is outside the supported version range for Kubernetes {server}. "
        "Put a kubectl within one minor of the server on PATH and run kubectl version --client."
    )


def source_hash():
    files = sorted(
        [LAB / "Dockerfile", LAB / ".dockerignore", LAB / "pom.xml"]
        + [p for p in (LAB / "src").rglob("*") if p.is_file()]
        + [p for p in (LAB / "k8s").glob("*.yaml")]
    )
    hashes = {
        str(p.relative_to(LAB)): hashlib.sha256(p.read_bytes()).hexdigest()
        for p in files
    }
    return hashlib.sha256(json.dumps(hashes, sort_keys=True).encode()).hexdigest()


def forwarded_port(process, log):
    deadline = time.monotonic() + 15
    while time.monotonic() < deadline:
        contents = log.read_text()
        match = re.search(r"Forwarding from 127\.0\.0\.1:(\d+) ", contents)
        if match:
            return int(match[1])
        if process.poll() is not None:
            break
        time.sleep(0.2)
    raise RuntimeError(f"Port-forward did not start: {log.read_text()}")


def fetch(port, path):
    with urlopen(f"http://127.0.0.1:{port}{path}", timeout=5) as response:
        return response.read().decode()


def local_port():
    with socket.socket() as reservation:
        reservation.bind(("127.0.0.1", 0))
        return reservation.getsockname()[1]


def stop(process):
    if process.poll() is None:
        process.terminate()
        try:
            process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            process.kill()
            process.wait(timeout=5)


def rehearse(temp):
    client = json.loads(call("kubectl", "version", "--client", "-o", "json").stdout)
    client_version = client["clientVersion"]["gitVersion"]
    require_compatible_client(client_version, K3S_RELEASE)
    context = call("docker", "context", "show").stdout.strip()
    check = call("docker", "context", "inspect", context, "--format", "{{.Endpoints.docker.Host}}")
    docker_host = os.environ.get("DOCKER_HOST") or check.stdout.strip()
    require(docker_host.startswith("unix://"), "Use a local Docker socket")
    builder = call("docker", "buildx", "inspect", context).stdout
    require(re.search(r"^Driver:\s+docker\s*$", builder, re.M),
            "Use the local Docker driver's builder for this context")
    cluster = f"depot-delivery-{uuid4().hex[:8]}"
    registry = f"{cluster}-registry"
    kubeconfig = temp / "kubeconfig"
    resources = []
    forwards = []
    tags = []

    def kube(*args, **kwargs):
        return call("kubectl", "--kubeconfig", str(kubeconfig), "-n", NAMESPACE, *args, **kwargs)

    def forward(resource, port):
        log = temp / f"forward-{port}.log"
        with log.open("w") as handle:
            process = subprocess.Popen(
                ["kubectl", "--kubeconfig", str(kubeconfig), "-n", NAMESPACE,
                 "port-forward", "--address", "127.0.0.1", resource, f":{port}"],
                stdout=handle, stderr=subprocess.STDOUT,
            )
        forwards.append(process)
        return forwarded_port(process, log)

    try:
        resources.append(("registry", registry))
        call("k3d", "registry", "create", registry, "--port", "127.0.0.1:0", "--image", REGISTRY)
        host = call("docker", "port", f"k3d-{registry}", "5000/tcp").stdout.strip()
        require(re.fullmatch(r"127\.0\.0\.1:[1-9]\d*", host), f"Unexpected registry binding: {host}")

        resources.append(("cluster", cluster))
        call(
            "k3d", "cluster", "create", cluster,
            "--image", K3S, "--registry-use", f"k3d-{registry}:5000",
            "--api-port", f"127.0.0.1:{local_port()}", "--kubeconfig-update-default=false",
            "--kubeconfig-switch-context=false", "--timeout", "120s", timeout=150,
        )
        kubeconfig.write_text(call("k3d", "kubeconfig", "get", cluster).stdout)
        server = json.loads(kube("version", "-o", "json").stdout)["serverVersion"]["gitVersion"]
        require_compatible_client(client_version, server)
        print(f"Local cluster ready ({server})", flush=True)

        images = {}
        for name, ready in (("ready", "true"), ("blocked", "false")):
            tag = f"{host}/request-status:{name}"
            tags.append(tag)
            built = call(
                "docker", "buildx", "build", "--builder", context, "--load", "--progress", "plain",
                "--build-arg", f"LAB_RELEASE_READY={ready}", "--tag", tag, str(LAB),
                timeout=480,
            )
            (temp / f"build-{name}.log").write_text(built.stdout + built.stderr)
            pushed = call("docker", "push", tag, timeout=180)
            digest = re.search(r"digest: (sha256:[a-f0-9]{64})", pushed.stdout)
            require(digest is not None, f"Registry returned no digest for {name}")
            images[name] = f"k3d-{registry}:5000/request-status@{digest[1]}"
            print(f"Pushed {name}: {digest[1]}", flush=True)

        for manifest in ("namespace", "image-policy", "service"):
            kube("apply", "-f", str(LAB / "k8s" / f"{manifest}.yaml"))
        deployment = (LAB / "k8s" / "deployment.yaml").read_text()
        tag_only = deployment.replace("__IMAGE__", f"k3d-{registry}:5000/request-status:ready")
        rejection = "Deployment images must be pinned by sha256 digest"
        deadline = time.monotonic() + 15
        while True:
            refused = kube("apply", "--dry-run=server", "-f", "-", stdin=tag_only, check=False)
            if refused.returncode and rejection in refused.stderr:
                break
            require(time.monotonic() < deadline, f"Digest policy was not observed: {refused.stderr}")
            time.sleep(0.5)

        pod = json.dumps({
            "apiVersion": "v1", "kind": "Pod", "metadata": {"name": "privileged-fixture"},
            "spec": {"containers": [{"name": "fixture", "image": images["ready"],
                                     "securityContext": {"privileged": True}}]},
        })
        refused = kube("create", "--dry-run=server", "-f", "-", stdin=pod, check=False)
        require(refused.returncode and "violates PodSecurity" in refused.stderr and "privileged" in refused.stderr,
                "Restricted namespace did not reject privileged pod dry-run")

        observer = (
            "--as=system:serviceaccount:delivery-lab:release-observer",
            "--as-group=system:serviceaccounts", "--as-group=system:serviceaccounts:delivery-lab",
            "--as-group=system:authenticated",
        )
        for verb, resource, expected in (("get", "pods", "yes"), ("get", "secrets", "no"),
                                          ("patch", "deployments", "no")):
            result = kube("auth", "can-i", verb, resource, *observer, check=False)
            require(result.stdout.strip() == expected, f"Unexpected observer access: {verb} {resource}")
        print("Digest, Pod Security and observer RBAC checks passed", flush=True)

        kube("apply", "-f", "-", stdin=deployment.replace("__IMAGE__", images["ready"]))
        kube("rollout", "status", "deployment/request-status", "--timeout=90s", timeout=95)
        api = forward("service/request-status", 8080)
        path = "/v1/requests/R-1001"
        expected_payload = {"id": "R-1001", "status": "RECEIVED"}
        require(json.loads(fetch(api, path)) == expected_payload, "Unexpected synthetic response")

        pods = json.loads(kube("get", "pods", "-l", "app=request-status", "-o", "json").stdout)["items"]
        for item in pods:
            management = forward(f"pod/{item['metadata']['name']}", 8081)
            if re.search(r'^requests_status_lookups_total\{.*\}\s+[1-9]', fetch(management, "/actuator/prometheus"), re.M):
                break
        else:
            raise RuntimeError("Synthetic request counter did not increment on either ready pod")
        logs = kube("logs", "-l", "app=request-status", "--tail=30").stdout.splitlines()
        lookup = next((json.loads(line) for line in logs if '"message":"request_status_lookup"' in line), {})
        require(lookup.get("outcome") == "found" and "R-1001" not in json.dumps(lookup),
                "Structured log missing outcome or contains the request identifier")

        kube("set", "image", "deployment/request-status", f"request-status={images['blocked']}")
        stalled = kube("rollout", "status", "deployment/request-status", "--timeout=80s", timeout=85, check=False)
        require(stalled.returncode and "exceeded its progress deadline" in stalled.stderr,
                f"Expected the unready release to stall: {stalled.stderr}")
        current = json.loads(kube("get", "pods", "-l", "app=request-status", "-o", "json").stdout)
        blocked = [p for p in current["items"]
                   if p["spec"]["containers"][0]["image"] == images["blocked"]]
        require(len(blocked) == 1 and blocked[0]["status"]["phase"] == "Running",
                "The unready image never reached Running")
        health = forward(f"pod/{blocked[0]['metadata']['name']}", 8080)
        require(json.loads(fetch(health, "/livez"))["status"] == "UP", "New release is not live")
        try:
            fetch(health, "/readyz")
        except HTTPError as response:
            with response:
                require(response.code == 503, f"Unexpected readiness response: {response.code}")
        else:
            raise RuntimeError("The blocked image returned ready")
        slices = json.loads(kube("get", "endpointslices", "-l",
                                 "kubernetes.io/service-name=request-status", "-o", "json").stdout)
        ready = {e["targetRef"]["name"] for s in slices["items"] for e in s["endpoints"]
                 if e["conditions"].get("ready")}
        require(ready == {p["metadata"]["name"] for p in pods}, "Ready service endpoints changed")
        require(json.loads(fetch(api, path)) == expected_payload, "Previous release stopped answering")
        print("Unready image stalled while the previous release served requests", flush=True)
        kube("rollout", "undo", "deployment/request-status")
        kube("rollout", "status", "deployment/request-status", "--timeout=90s", timeout=95)
        final = json.loads(kube("get", "deployment", "request-status", "-o", "json").stdout)
        require(final["spec"]["template"]["spec"]["containers"][0]["image"] == images["ready"]
                and final["status"].get("availableReplicas") == 2, "Rollback did not restore the ready digest")
        require(json.loads(fetch(api, path)) == expected_payload, "Request failed after rollback")
        print("Rollback restored the original digest", flush=True)
        return {
            "observed_utc": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"),
            "scope": "local k3d and synthetic data",
            "kubernetes": server,
            "kubectl": client_version,
            "k3s_image": K3S,
            "rehearsal_sha256": hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
            "docker_server": call("docker", "version", "--format", "{{.Server.Version}}").stdout.strip(),
            "source_inputs_sha256": source_hash(),
            "ready_digest": images["ready"].split("@")[1],
            "blocked_digest": images["blocked"].split("@")[1],
            "checks": {
                "mutable_tag_rejected": True, "privileged_pod_rejected": True,
                "observer_reads_pods": True, "observer_cannot_read_secrets": True,
                "observer_cannot_patch_deployments": True, "synthetic_http_result": expected_payload,
                "request_counter_incremented": True, "structured_log_omits_id": True,
                "blocked_rollout": "ProgressDeadlineExceeded",
                "blocked_pod_live_http": 200, "blocked_pod_ready_http": 503,
                "ready_service_endpoints_during_failure": len(ready),
                "rolled_back_to_original_digest": True,
            },
        }
    finally:
        for process in forwards:
            stop(process)
        failures = []
        for kind, name in reversed(resources):
            result = call("k3d", kind, "delete", name, check=False)
            if result.returncode:
                failures.append(f"k3d {kind} {name}: {result.stderr.strip()}")
        for tag in tags:
            if call("docker", "image", "inspect", tag, check=False).returncode == 0:
                result = call("docker", "image", "rm", tag, check=False)
                if result.returncode:
                    failures.append(f"docker image {tag}: {result.stderr.strip()}")
        require(not failures, f"Cleanup needs attention: {failures}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--receipt", type=Path, help="new file for the successful local observation")
    args = parser.parse_args()
    if args.receipt and args.receipt.exists():
        parser.error("--receipt must be a new file")
    try:
        with tempfile.TemporaryDirectory(prefix="enterprise-rehearsal-") as directory:
            result = rehearse(Path(directory))
        if args.receipt:
            with args.receipt.open("x") as output:
                json.dump(result, output, indent=2)
                output.write("\n")
        else:
            print(json.dumps(result, indent=2))
    except (OSError, RuntimeError, subprocess.TimeoutExpired) as error:
        parser.exit(1, f"Rehearsal failed: {error}\n")


if __name__ == "__main__":
    main()
