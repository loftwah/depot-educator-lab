"""Compare two places to compile a read-only mirror of Maestro's public incident card."""
from hashlib import sha256
from http.client import HTTPConnection
from io import BytesIO
from pathlib import Path
from secrets import token_hex
from subprocess import run
from time import perf_counter, sleep, time
from urllib.parse import urlsplit
import json
import os
import platform
import sys
import tarfile
import tempfile

BASE = Path(__file__).resolve().parent
SOURCE = BASE.parent / "dispatch-image"
REG = "registry@sha256:5632e29d4a6e320ed59c1a137df0eb5180f5902d27f737f7ff0e337b5c4efa04"
GO = "golang@sha256:2389ebfa5b7f43eeafbd6be0c3700cc46690ef842ad962f6c5bd6be49ed82039"
SITE = "https://composer.loftwah.com"
PAGE = "/resources/v1/incident.md"
PIN = "6d1d07ea5b404bf6dd293bac6399d08deecb0b3596f541c8f02afb1d4801d34b"
TYPE = "application/vnd.oci.image."


def check(ok, reason):
    if not ok:
        raise RuntimeError(reason)


def encoded(value):
    return json.dumps(value, sort_keys=True, separators=(",", ":")).encode()


def digest(data):
    return "sha256:"+sha256(data).hexdigest()


def image(binary, page, failed=False):
    """Assemble the equivalent of the dispatch Dockerfile on the Mac."""
    file = BytesIO()
    with tarfile.open(fileobj=file, mode="w") as archive:
        for name,data in [("server",binary),("desk/index.html",page),("desk"+PAGE,page)]:
            item = tarfile.TarInfo(name)
            item.mode = 0o555 if name == "server" else 0o444
            item.size = len(data)
            archive.addfile(item, BytesIO(data))
    layer = file.getvalue()
    env = ["TARGET_ARCH=arm64","CHECK_FAILURE="+("yes" if failed else "no")]
    config = encoded(dict(architecture="arm64", os="linux",
                         config=dict(User="65532:65532", Entrypoint=["/server"], Env=env),
                         rootfs=dict(type="layers",diff_ids=[digest(layer)])))
    def desc(blob, kind):
        return dict(mediaType=TYPE+kind,digest=digest(blob),size=len(blob))
    manifest = encoded(dict(schemaVersion=2, mediaType=TYPE+"manifest.v1+json",
                            config=desc(config,"config.v1+json"), layers=[desc(layer,"layer.v1.tar")]))
    return layer, config, manifest


def rehearse(out):
    out.mkdir()
    workspace = "incident-"+token_hex(5)
    records = dict(workspace=workspace, host=platform.platform(), lanes=[], commands=[],
                   new_provider_spend_usd=0, total_cost=None, complete=False)
    containers, refs = [], []
    def command(*args, env=None):
        start = perf_counter()
        task = run(args, env=env, capture_output=True, text=True, timeout=150)
        records["commands"].append(dict(args=list(args),code=task.returncode,seconds=perf_counter()-start))
        check(task.returncode == 0, task.stderr)
        return task.stdout.strip()
    def docker(*args):
        return command("docker", *args)
    def start(*args):
        cid = docker("run","--pull=never","-d","--rm","--label","workshop="+workspace,*args)
        containers.append(cid)
        return cid
    def port(cid, number):
        addr = docker("port", cid, str(number)+"/tcp")
        check(addr.startswith("127.0.0.1:"), addr)
        return int(addr.split(":")[1])
    def site(path):
        return run(["curl","-q","--fail","--silent","--show-error","--max-time","15",SITE+path],
                   capture_output=True,check=True).stdout
    def request(number, path, method="GET", body=None, kind="application/octet-stream"):
        for attempt in range(30):
            con = HTTPConnection("127.0.0.1",number,timeout=10)
            try:
                con.request(method,path,body,{"Content-Type":kind})
                r = con.getresponse()
                return r.status,r.read(),r.headers
            except ConnectionError:
                if method!="GET" or attempt==29:
                    raise
                sleep(.1)
            finally:
                con.close()
    def publish(blobs):
        prefix="/v2/"+workspace
        for blob in blobs[:2]:
            status,_,headers=request(registry,prefix+"/blobs/uploads/","POST",b"")
            check(status==202,status)
            loc=urlsplit(headers["Location"])
            check(loc.path.startswith(prefix+"/blobs/uploads/"), "unexpected upload target")
            url=loc.path+"?"+loc.query+"&digest="+digest(blob)
            status,_,headers=request(registry,url,"PUT",blob)
            check(status==201 and headers["Docker-Content-Digest"]==digest(blob),status)
        manifest=blobs[-1]
        status,_,headers=request(registry,prefix+"/manifests/"+digest(manifest),
                                 "PUT",manifest,TYPE+"manifest.v1+json")
        check(status==201 and headers["Docker-Content-Digest"]==digest(manifest),status)
        return f"127.0.0.1:{registry}/{workspace}@{digest(manifest)}"
    def probe(ref, expected):
        before=perf_counter()
        docker("pull","--platform","linux/arm64",ref)
        refs.append(ref)
        cid=start("--read-only","--cap-drop=ALL","-p","127.0.0.1::8080",ref)
        endpoint=port(cid,8080)
        status,body,_=request(endpoint,"/release")
        assertion=json.loads(body)
        check(status==expected and assertion=={"arch":"arm64","page":digest(page),"version":commit},assertion)
        identity=docker("inspect","--format","{{.Config.Image}}",cid)
        check(identity==ref,"wrong image reference")
        if expected==200:
            code,observed,_=request(endpoint,PAGE)
            check(code==200 and observed==page,"incident card mismatch")
        return dict(image=ref,status=status,observed=assertion,seconds=perf_counter()-before),cid,endpoint
    def load():
        line=docker("exec",meter,"head","-1","/proc/stat")
        return list(map(int,line.split()[1:9]))
    try:
        check(platform.system()=="Darwin" and platform.machine()=="arm64","use Apple silicon")
        check(not os.environ.get("DOCKER_HOST") and docker("context","inspect","--format",
              "{{.Endpoints.docker.Host}}").startswith("unix://"),"use a local Docker engine")
        records["engine"]=docker("info","--format","{{.OperatingSystem}} {{.Architecture}} {{.NCPU}} {{.MemTotal}}")
        check(records["engine"].startswith("OrbStack aarch64"),"use local OrbStack")
        records["go"]=command("go","version")
        check("go1.26.1 " in records["go"],"use Go 1.26.1")
        records["source"]=command("git","-C",str(BASE),"rev-parse","HEAD")
        records["inputs"]={p.name:digest(p.read_bytes()) for p in
                            [BASE/"compare.py",SOURCE/"main.go",SOURCE/"Dockerfile"]}
        release=site("/build.json")
        commit=json.loads(release)["commit"]
        page=site(PAGE)
        check(len(commit)==40 and all(c in "0123456789abcdef" for c in commit),"bad public identity")
        check(digest(page)=="sha256:"+PIN and site("/build.json")==release,"public source moved")
        records["public"]=dict(url=SITE+PAGE,sha256=PIN,commit=commit)
        if "--pull" in sys.argv:
            for tool in (REG,GO):
                docker("pull",tool)
        meter=start("--init","--network=none","--read-only",GO,"sleep","600")
        registry=port(start("-p","127.0.0.1::5000",REG),5000)
        check(request(registry,"/v2/")[0]==200,"registry unavailable")
        with tempfile.TemporaryDirectory() as scratch:
            folder=Path(scratch).resolve()
            (folder/"main.go").write_bytes((SOURCE/"main.go").read_bytes())
            build=["go","build","-p=2","-trimpath","-buildvcs=false","-ldflags",
                   "-buildid= -X main.version="+commit,"-o","server","main.go"]
            env=dict(CGO_ENABLED="0",GOOS="linux",GOARCH="arm64",GOMAXPROCS="2",
                     GOTOOLCHAIN="local",GOPROXY="off",GOENV="off")
            order = ["on-vm","off-vm"]
            if "--reverse" in sys.argv:
                order.reverse()
            for lane in order:
                record=dict(lane=lane)
                records["lanes"].append(record)
                cpu=load()
                before=perf_counter()
                if lane=="on-vm":
                    settings=[part for k,v in env.items() for part in ("-e",k+"="+v)]
                    docker("run","--rm","--pull=never","--network=none","--label","workshop="+workspace,
                           "--cpus=2","-v",str(folder)+":/job","-w","/job",*settings,GO,*build)
                else:
                    command(*build[:-2],str(folder/"server"),str(folder/"main.go"),
                            env=dict(env,PATH=os.environ["PATH"],GOCACHE=str(folder/"cache"),HOME=str(folder)))
                compiled=perf_counter()
                binary=(folder/"server").read_bytes()
                blobs=image(binary,page)
                record["binary"]=digest(binary)
                record["manifest"]=json.loads(blobs[-1])
                packed=perf_counter()
                ref=publish(blobs)
                pushed=perf_counter()
                verified,cid,endpoint=probe(ref,200)
                end=perf_counter()
                delta=[b-a for a,b in zip(cpu,load())]
                record.update(compile=compiled-before,pack=packed-compiled,push=pushed-packed,
                              serve=verified,total=end-before,cpu_ticks=delta,
                              vm_busy_fraction=(sum(delta)-delta[3]-delta[4])/sum(delta))
                if lane==order[0]:
                    docker("stop",cid)
                    containers.remove(cid)
                    docker("image","rm",ref)
                    refs.remove(ref)
                    (folder/"server").unlink()
            check(records["lanes"][0]["serve"]["image"]==ref,"build mismatch")
            failed=publish(image(binary,page,True))
            records["unhealthy"],_,_=probe(failed,503)
            status,body,_=request(endpoint,"/release")
            records["retained"]=dict(image=ref,status=status,observed=json.loads(body))
            check(status==200 and records["retained"]["observed"]==verified["observed"],
                  "live copy lost during staging")
            records["rollback"],_,_=probe(ref,200)
            starts=docker("events","--since","15m","--until",str(int(time())+1),
                          "--filter","type=container","--filter","event=start",
                          "--filter","label=workshop="+workspace,"--format","{{.Actor.Attributes.image}}").splitlines()
            records["container_starts"]=starts
            expected=[GO,REG]
            for lane in order:
                if lane=="on-vm":
                    expected.append(GO)
                expected.append(ref)
            check(starts==expected+[failed,ref],"unexpected or missing container start")
            records["complete"]=True
    finally:
        for cid in reversed(containers):
            docker("stop",cid)
        for ref in set(refs):
            docker("image","rm",ref)
        check(not docker("ps","-aq","--filter","label=workshop="+workspace),"cleanup incomplete")
        records["clean"]=True
        (out/"receipt.json").write_text(json.dumps(records,indent=2)+"\n")
    for r in records["lanes"]:
        print(r["lane"],r["total"],r["vm_busy_fraction"],r["serve"]["image"])
    print("Staged 503, last good 200, restored 200. No traffic sent to failed copy.")


if __name__=="__main__":
    rehearse(Path(sys.argv[1]))
