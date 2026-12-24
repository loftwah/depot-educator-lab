"""Disposable OCI rehearsal for a local containerd Docker engine on Arm or x86."""
from hashlib import sha256
from http.client import HTTPConnection
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from secrets import token_hex
from subprocess import run
from time import perf_counter, sleep
import json
import platform
import shutil
import tempfile
import os
import sys
import tarfile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
REGISTRY = "registry@sha256:5632e29d4a6e320ed59c1a137df0eb5180f5902d27f737f7ff0e337b5c4efa04"
ACCEPT = "application/vnd.oci.image.index.v1+json, application/vnd.oci.image.manifest.v1+json"


def digest(body):
    return "sha256:" + sha256(body).hexdigest()


def require(ok, message):
    if not ok:
        raise RuntimeError(message)


def rehearse():
    folder = Path(tempfile.mkdtemp(prefix="dispatch-image-"))
    print("Local evidence", folder, flush=True)
    context = folder / "input"
    desk = context / "desk"
    desk.mkdir(parents=True)
    run_id = "dispatch-" + token_hex(6)
    started = perf_counter()
    commands, containers, tags, transfers, probes = [], [], [], [], []
    receipt = dict(run=run_id, host=platform.platform(), commands=commands, transfers=transfers,
                   probes=probes, builds={}, base="scratch", cost=None, complete=False)

    def execute(*args, cwd=HERE, env=None, optional=False):
        start = perf_counter()
        result = run(args, cwd=cwd, capture_output=True, text=True, timeout=120, env=env)
        commands.append(dict(command=list(args), seconds=perf_counter()-start,
                             code=result.returncode, output=result.stdout + result.stderr))
        if not optional:
            require(result.returncode == 0, commands[-1])
        return result.stdout.strip()

    def docker(*args, **kwargs):
        return execute("docker", *args, **kwargs)

    def container(image, port, *opts):
        cid = docker("run", "-d", "--rm", "--label", "workshop="+run_id,
                     "-p", f"127.0.0.1::{port}", *opts, image)
        containers.append(cid)
        address = docker("port", cid, str(port)+"/tcp")
        require(address.startswith("127.0.0.1:"), "Expected a loopback port")
        return cid, int(address.split(":")[1])

    def request(port, path, method="GET", body=None, token=None):
        for attempt in range(35):
            conn = HTTPConnection("127.0.0.1",port,timeout=3)
            try:
                headers = {"Accept": ACCEPT, "Content-Type": "application/vnd.oci.image.index.v1+json"}
                if token:
                    headers["Authorization"] = token
                conn.request(method, path, body=body, headers=headers)
                response = conn.getresponse()
                return response.status, response.read()
            except (OSError, ConnectionError):
                if attempt == 34:
                    raise
                sleep(.1)
            finally:
                conn.close()

    gateway = None
    try:
        socket = docker("context", "inspect", "--format", "{{.Endpoints.docker.Host}}")
        require(socket.startswith("unix://") and not os.environ.get("DOCKER_HOST"),
                "Choose a local Docker context without a host override")
        require(any(line.split() == ["Driver:", "docker"] for line in docker("buildx", "inspect").splitlines()),
                "Use the local Docker builder")
        receipt["source"] = execute("git","rev-parse","HEAD")
        receipt["go"] = execute("go","version")
        receipt["docker"] = docker("version","--format","{{.Server.Version}}")
        receipt["buildx"] = docker("buildx","version")
        native = docker("version","--format","{{.Server.Arch}}")
        require(native in ("amd64","arm64"), "An Arm64 or x86-64 engine is required")
        receipt["engine"] = native
        for name in ("index.html","desk.js","desk.css","README.md"):
            shutil.copyfile(HERE.parent/"linkarooie-academy"/"desk"/name,desk/name)
        media = desk/"academy"/"linkarooie"
        media.mkdir(parents=True)
        for name in ("checks.js","dispatch-b-v1.webm","dispatch-b-poster.jpg","dispatch-b-v1.vtt"):
            shutil.copyfile(ROOT/"academy"/"linkarooie"/name,media/name)
        for path in desk.rglob("*"):
            if path.is_file():
                path.chmod(0o644)
            else:
                path.chmod(0o755)
        desk.chmod(0o755)
        for name in ("Dockerfile","main.go"):
            shutil.copyfile(HERE/name,context/name)
        files = {str(f.relative_to(context)):digest(f.read_bytes()) for f in context.rglob("*") if f.is_file()}
        receipt["inputs"] = files
        receipt["recipe"] = digest(Path(__file__).read_bytes())
        _, registry = container(REGISTRY,5000)
        require(request(registry,"/v2/")[0]==200,"Registry unavailable")
        repo = f"127.0.0.1:{registry}/{run_id}"
        actor_push, actor_pull = token_hex(16), token_hex(16)
        rights = {actor_push:"PUT", actor_pull:"GET"}

        class Gateway(BaseHTTPRequestHandler):
            def log_message(self, *args):
                pass

            def do_GET(self):
                self.forward()

            def do_PUT(self):
                self.forward()

            def forward(self):
                if rights.get(self.headers.get("Authorization")) != self.command:
                    return self.send_error(403)
                ref = self.path.removeprefix("/")
                if not ref or "/" in ref or ref in (".",".."):
                    return self.send_error(400)
                size = self.headers.get("Content-Length", "0")
                if not size.isdecimal() or int(size) > 65536:
                    return self.send_error(400)
                self.connection.settimeout(3)
                body = self.rfile.read(int(size)) if self.command == "PUT" else None
                status, data = request(registry, f"/v2/{run_id}/manifests/{ref}", self.command, body)
                self.send_response(status)
                self.end_headers()
                self.wfile.write(data)

        gateway = ThreadingHTTPServer(("127.0.0.1", 0), Gateway)
        server = Thread(target=gateway.serve_forever, args=(0.01,), daemon=True)
        server.start()

        def manifest(token, ref, body=None):
            method = "PUT" if body is not None else "GET"
            start = perf_counter()
            status,data = request(gateway.server_port, "/"+ref, method, body, token)
            transfers.append(dict(method=method,ref=ref,status=status,seconds=perf_counter()-start,
                                  size=len(body or data)))
            if status == 403:
                raise PermissionError(method)
            require(status == (201 if body else 200), "Registry request failed")
            if ref.startswith("sha256:"):
                require(digest(data) == ref,"Manifest bytes changed")
            return data

        def reject(operation):
            try:
                operation()
            except PermissionError:
                return
            raise RuntimeError("Unexpected grant")

        def build(slot):
            archive = folder/(slot+".tar")
            tag = repo+":"+slot
            seed = digest(json.dumps(files,sort_keys=True).encode())[7:19]+"-"+slot
            for arch in ("arm64","amd64"):
                execute("go","build","-trimpath","-buildvcs=false","-ldflags",
                        "-s -w -X main.version="+seed,"-o","app-"+arch,"main.go",
                        env=dict(os.environ, GOOS="linux",GOARCH=arch,CGO_ENABLED="0",
                                 GOTOOLCHAIN="local",GOPROXY="off"),cwd=context)
                (context/("app-"+arch)).chmod(0o755)
            docker("buildx","build","--network=none","--provenance=false","--platform",
                   "linux/arm64,linux/amd64","-t",tag,"--output","type=oci,dest="+str(archive),".",cwd=context)
            with tarfile.open(archive) as tar:
                index = json.load(tar.extractfile("index.json"))["manifests"][0]["digest"]
            tags.append(tag)
            docker("load","-i",str(archive))
            docker("push",tag)
            raw = manifest(actor_pull,index)
            require(digest(manifest(actor_pull,slot))==index,"Registry tag moved")
            entries = {}
            for entry in json.loads(raw)["manifests"]:
                arch = entry["platform"]["architecture"]
                info = json.loads(manifest(actor_pull,entry["digest"]))
                entries[arch] = dict(manifest=entry["digest"],config=info["config"]["digest"])
            require(set(entries)=={"arm64","amd64"},"Incomplete index")
            receipt["builds"][slot]=dict(version=seed,index=index,platforms=entries,
                                         bytes=archive.stat().st_size,archive=digest(archive.read_bytes()))
            print(slot, index, flush=True)
            return raw

        def probe(slot,arch,stage,expected=200,wrong=False):
            build_info = receipt["builds"][slot]
            idx = build_info["index"]
            digest_ref = repo+"@"+build_info["platforms"][arch]["manifest"]
            docker("pull","--platform","linux/"+arch,digest_ref)
            tags.append(digest_ref)
            target = ("amd64" if arch=="arm64" else "arm64") if wrong else arch
            start = perf_counter()
            cid,port = container(digest_ref,8080,"--platform","linux/"+arch,
                "--pull=never","--read-only","-e","TARGET_ARCH="+target,
                "-e","CHECK_FAILURE="+("yes" if stage=="unhealthy" else "no"))
            code,raw = request(port,"/release")
            elapsed = perf_counter()-start
            identity = json.loads(raw)
            engine_id = docker("inspect","--format","{{.Image}}",cid)
            descriptor = build_info["platforms"][arch]
            require(engine_id in descriptor.values(),"Wrong running image "+engine_id)
            require(code==expected and identity==dict(arch=arch,version=build_info["version"],
                    page=files["desk/index.html"]),"Unexpected response")
            for path,d in files.items():
                if path.startswith("desk/"):
                    status,body = request(port,"/" if path=="desk/index.html" else "/"+path[5:])
                    require(status==200 and digest(body)==d,"Incorrect response "+path)
            require(request(port,"/unknown")[0]==404,"Missing page accepted")
            probes.append(dict(stage=stage,index=idx,platform=arch,requested=target,descriptor=descriptor,
                               status=code,started_to_response=elapsed,engine_id=engine_id,identity=identity,
                               mode="engine-native" if arch==native else "translated"))
            print(stage,arch,code,engine_id,flush=True)
            if stage=="promoted" and "--inspect" in sys.argv:
                print("Open http://127.0.0.1:"+str(port)+"/",flush=True)
                input("Press Enter to finish the rollback. ")

        stable = build("stable")
        candidate = build("candidate")
        reject(lambda:manifest(actor_pull,"release",candidate))
        reject(lambda:manifest(actor_push,"candidate"))
        expired = actor_pull
        del rights[expired]
        reject(lambda:manifest(expired,"candidate"))
        actor_pull = token_hex(16)
        rights[actor_pull]="GET"
        manifest(actor_push,"release",stable)
        probe("stable",native,"original")
        probe("candidate",native,"wrong platform",503,True)
        probe("candidate",native,"unhealthy",503)
        require(manifest(actor_pull,"release")==stable,"Unhealthy promotion")
        probe("candidate",native,"staging")
        probe("candidate","amd64" if native=="arm64" else "arm64","second architecture")
        manifest(actor_push,"release",candidate)
        require(manifest(actor_pull,"release")==candidate,"Promotion mismatch")
        probe("candidate",native,"promoted")
        manifest(actor_push,"release",stable)
        require(manifest(actor_pull,"release")==stable,"Rollback mismatch")
        probe("stable",native,"rollback")
        receipt["complete"]=True
    finally:
        if gateway:
            gateway.shutdown()
            gateway.server_close()
            server.join()
        for cid in reversed(containers):
            docker("rm","-f","-v",cid,optional=True)
        for tag in reversed(list(dict.fromkeys(tags))):
            docker("image","rm",tag,optional=True)
        receipt["remaining"]=docker("ps","-aq","--filter","label=workshop="+run_id)
        receipt["elapsed"]=perf_counter()-started
        (folder/"release.json").write_text(json.dumps(receipt,indent=2))
        require(not receipt["remaining"],"Inspect remaining containers")


if __name__=="__main__":
    rehearse()
