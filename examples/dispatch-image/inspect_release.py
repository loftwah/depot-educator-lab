"""Verify retained image bytes against the recorded release and recovery."""
from hashlib import sha256
import json
from pathlib import Path
import sys
import tarfile


def digest(data):
    return "sha256:" + sha256(data).hexdigest()


def require(value, reason):
    if not value:
        raise ValueError(reason)


def verify(folder):
    receipt = json.loads((folder / "release.json").read_text())
    require(receipt["complete"] and not receipt["remaining"], "Incomplete rehearsal")
    for slot in ("stable", "candidate"):
        build = receipt["builds"][slot]
        path = folder / (slot + ".tar")
        require(digest(path.read_bytes()) == build["archive"], "Changed archive " + slot)
        with tarfile.open(path) as archive:
            def blob(descriptor):
                data = archive.extractfile("blobs/" + descriptor["digest"].replace(":", "/")).read()
                require(digest(data) == descriptor["digest"] and len(data) == descriptor["size"], "Changed blob")
                return data

            root = json.load(archive.extractfile("index.json"))["manifests"][0]
            require(root["digest"] == build["index"], "Index mismatch")
            print(slot, "index", root["digest"])
            archs = set()
            for platform in json.loads(blob(root))["manifests"]:
                arch = platform["platform"]["architecture"]
                expected = build["platforms"][arch]
                manifest = json.loads(blob(platform))
                config = json.loads(blob(manifest["config"]))
                require(platform["digest"] == expected["manifest"], "Manifest mismatch")
                require(manifest["config"]["digest"] == expected["config"], "Config mismatch")
                require(config["os"] == "linux" and config["architecture"] == arch, "Platform mismatch")
                for layer in manifest["layers"]:
                    blob(layer)
                archs.add(arch)
                print("  linux/" + arch, expected["manifest"])
            require(archs == {"arm64", "amd64"}, "Missing platform")
    probes = {item["stage"]: item for item in receipt["probes"]}
    for stage in ("original", "wrong platform", "unhealthy", "staging", "second architecture", "promoted", "rollback"):
        probe = probes[stage]
        release = receipt["builds"]["stable" if stage in ("original", "rollback") else "candidate"]
        selected = release["platforms"][probe["platform"]]
        require(probe["index"] == release["index"] and probe["engine_id"] in selected.values(), "Identity drift")
        require(probe["identity"]["version"] == release["version"], "Runtime revision drift")
        expected_status = 503 if stage in ("wrong platform","unhealthy") else 200
        require(probe["status"] == expected_status, "Incorrect probe status")
    require(probes["staging"]["engine_id"] == probes["promoted"]["engine_id"], "Rebuilt during promotion")
    require(probes["original"]["engine_id"] == probes["rollback"]["engine_id"], "Wrong rollback")
    print("Both archives match. The promoted and restored images match their checks.")


if __name__ == "__main__":
    verify(Path(sys.argv[1]))
