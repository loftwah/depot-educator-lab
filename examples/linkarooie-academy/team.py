"""Two synthetic training rooms. Server holds all grants, queues and records."""
import copy
import hashlib
import json
import platform
import secrets
import sys

import support


def revision():
    return hashlib.sha256(support.SOURCE.read_bytes()).hexdigest()


def room(stage, label, budget):
    case = support.CASES[stage]
    return dict(stage=stage, label=label, revision=revision(), limit=budget, assigned=False,
                preview=(label + "\n" + case["ticket"]).encode().hex(),
                occupied=[], attempts=[], questions=[], replies=[], review=None)


class Service:
    def __init__(self):
        self.grants = {}
        self.rooms = {}
        self.queue = {}

    def provision(self, org, stage, label, budget):
        if org in self.rooms or stage not in (0, 1) or not 0 < budget <= 12:
            raise ValueError("Invalid room")
        self.rooms[org] = room(stage, label, budget)
        return self.grant(org, "admin")

    def grant(self, org, role):
        if role not in ("instructor", "learner", "admin"):
            raise ValueError("Unknown role")
        token = secrets.token_urlsafe()
        self.grants[token] = org, role
        return token

    def handle(self, token, org, action, **args):
        scope, role = self.grants.get(token, (None, None))
        if not scope or org != scope:
            raise PermissionError
        data = self.rooms[org]
        if role == "admin":
            if action == "invite" and args["role"] in ("learner", "instructor"):
                if args["role"] in data["occupied"]:
                    raise ValueError("One pair per room")
                data["occupied"].append(args["role"])
                return self.grant(org, args["role"])
            if action == "offboard":
                target = args["member"]
                if self.grants.get(target, (None,))[0] != org or target == token:
                    raise PermissionError
                del self.grants[target]
                return True
            if action == "export":
                return json.dumps(dict(org=org, room=data), sort_keys=True)
            if action == "reset":
                self.rooms[org] = room(data["stage"], data["label"], data["limit"])
                for key in list(self.grants):
                    if key != token and self.grants[key][0] == org:
                        del self.grants[key]
                self.queue = {k: v for k, v in self.queue.items() if v[1] != org}
                return True
        if data["revision"] != revision():
            raise ValueError("Public exercise changed")
        if action == "search":
            return [data["label"]] if args["text"].casefold() in data["label"].casefold() else []
        if action == "preview":
            return bytes.fromhex(data["preview"]).decode()
        if action == "brief":
            case = support.CASES[data["stage"]]
            return copy.deepcopy({**{k: data[k] for k in ("label", "assigned", "revision", "review")},
                                  "remaining": data["limit"] - len(data["attempts"]),
                                  "task": {k: case[k] for k in ("ticket", "events", "access")}})
        if role == "instructor":
            if action == "assign":
                data["assigned"] = True
                return True
            if action == "reply" and len(data["questions"]) > len(data["replies"]):
                data["replies"].append(note(args))
                return True
        if role in ("instructor", "learner") and action == "history":
            return copy.deepcopy({k: data[k] for k in ("attempts", "questions", "replies")})
        if role == "learner" and data["assigned"]:
            if action == "help":
                data["questions"].append(note(args))
                return True
            if action == "queue":
                job = secrets.token_hex(12)
                self.queue[job] = token, org, copy.deepcopy(args)
                return job
            if action == "submit":
                if data["revision"] != revision() or data["review"]:
                    raise ValueError("Review the changed public lesson first")
                if len(data["attempts"]) >= data["limit"]:
                    raise ValueError("No attempts left")
                task = support.CASES[data["stage"]]
                answer = [args[k] for k in ("job", "operation", "reason")]
                if not all(isinstance(a, str) and 0 < len(a) <= 40 for a in answer):
                    raise ValueError("Invalid answer")
                passed, feedback = support.check(task, *answer)
                receipt = dict(task=task["ticket"], revision=data["revision"], adaptation=data["label"],
                               environment=platform.python_version() + "/" + sys.platform,
                               assistance=len(data["replies"]), answer=answer, passed=passed,
                               feedback=feedback)
                data["attempts"].append(receipt)
                return copy.deepcopy(receipt)
        raise PermissionError

    def execute(self, job):
        token, org, args = self.queue.pop(job)
        return self.handle(token, org, "submit", **args)

    def refresh(self, public_revision):
        for item in self.rooms.values():
            if item["revision"] != public_revision:
                item["review"] = public_revision

    def recover(self, org, trusted_backup):
        # Operator-only recovery from a trusted local export into an empty service.
        packet = json.loads(trusted_backup)
        data = packet["room"]
        if packet["org"] != org or org in self.rooms or data["revision"] != revision():
            raise ValueError("Wrong room, occupied destination or changed lesson")
        if room(data["stage"], data["label"], data["limit"])["preview"] != data["preview"]:
            raise ValueError("Damaged preview")
        self.rooms[org] = data
        return self.grant(org, "admin")


def note(args):
    text = args["text"]
    if not isinstance(text, str) or not 0 < len(text.strip()) <= 500:
        raise ValueError("Expected a short question or reply")
    return text


def serve():
    service = Service()
    for org, stage, label, budget in [("north", 0, "Blue shift", 3), ("south", 1, "Gold shift", 2)]:
        admin = service.provision(org, stage, label, budget)
        print(json.dumps({"org": org, "admin": admin}), flush=True)
    for line in sys.stdin:
        try:
            command = json.loads(line)
            result = service.handle(**command)
        except (ValueError, KeyError, TypeError, PermissionError):
            result = {"error": "Denied or invalid operation"}
        print(json.dumps(result), flush=True)


if __name__ == "__main__":
    serve()
