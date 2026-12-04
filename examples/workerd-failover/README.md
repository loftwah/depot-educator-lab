# Durable Job Lab

[Supported Kubernetes replay](../../evidence/workerd-supported-k3s-20261205.json) · [Initial rehearsal receipt](../../evidence/workerd-failover-20261204.json) · [workerd](https://workerd.dev/docs/cluster/) · [Depot](https://depot.dev/docs/container-builds/overview)

## Docker

```sh
docker build --provenance=false -t depot-workerd-lab:lesson .
export LAB_ACCESS_KEY="fixture$(openssl rand -hex 6)"
export LAB_SECRET_KEY="$(openssl rand -hex 24)"
export LAB_CLUSTER_KEY="$(openssl rand -hex 32)"
docker compose -p durable-job-lab up -d
first="http://$(docker compose -p durable-job-lab port first 8787)"
second="http://$(docker compose -p durable-job-lab port second 8787)"
python3 probe.py "$first" "$second" -- docker compose -p durable-job-lab kill -s SIGKILL first
docker compose -p durable-job-lab down --volumes
unset LAB_ACCESS_KEY LAB_SECRET_KEY LAB_CLUSTER_KEY
```

## Kubernetes

```sh
# Tested with kubectl v1.35.4 and k3s v1.36.7+k3s1.
kubectl version --client
k3d cluster create durable-job-lab --api-port 127.0.0.1:6543 \
  --image 'docker.io/rancher/k3s:v1.36.7-k3s1@sha256:554a006738a9a290295ac4bcd3c14ec850e75da3bec7b112da4131d5f9ab202f' \
  --kubeconfig-update-default=false --kubeconfig-switch-context=false
export LAB_KUBECONFIG="$(mktemp)"
chmod 600 "$LAB_KUBECONFIG"
k3d kubeconfig get durable-job-lab > "$LAB_KUBECONFIG"
kube() { kubectl --kubeconfig "$LAB_KUBECONFIG" -n durable-job-lab "$@"; }
kube version
kube create namespace durable-job-lab
kube create secret generic lab-credentials --from-env-file=<(printf \
  'AWS_ACCESS_KEY_ID=fixture%s\nAWS_SECRET_ACCESS_KEY=%s\nWORKERD_CLUSTER_KEY=%s\n' \
  "$(openssl rand -hex 6)" "$(openssl rand -hex 24)" "$(openssl rand -hex 32)")
k3d image import depot-workerd-lab:lesson -c durable-job-lab
kube apply -f kubernetes.yaml
kube wait --for=condition=Complete job/bucket --timeout=150s
kube rollout status deployment/worker --timeout=90s
kube get pods -l app=lab-worker
```

### Port-forwards

```sh
# Use the same kubeconfig in both terminals. Fill in the two ready Pod names.
kubectl --kubeconfig "$LAB_KUBECONFIG" -n durable-job-lab \
  port-forward --address 127.0.0.1 "pod/$FIRST_POD" 8787:8787
kubectl --kubeconfig "$LAB_KUBECONFIG" -n durable-job-lab \
  port-forward --address 127.0.0.1 "pod/$SECOND_POD" 8788:8787
```

### Probe and cleanup

```sh
python3 probe.py http://127.0.0.1:8787 http://127.0.0.1:8788 -- \
  kubectl --kubeconfig "$LAB_KUBECONFIG" -n durable-job-lab \
  delete pod "$FIRST_POD" --force --grace-period=0 --wait=false
# Stop the port-forwards, then remove the disposable test cluster.
k3d cluster delete durable-job-lab
unlink "$LAB_KUBECONFIG"
unset LAB_KUBECONFIG
```
