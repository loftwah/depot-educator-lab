from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
import unittest

from scripts import academy

ROOT = Path(__file__).resolve().parents[1]
rehearsal_spec = spec_from_file_location("enterprise_rehearsal", ROOT / "examples/enterprise-delivery/rehearse.py")
rehearsal = module_from_spec(rehearsal_spec)
rehearsal_spec.loader.exec_module(rehearsal)


class AcademyTests(unittest.TestCase):
    def test_catalog_routes_and_retains_scope(self):
        source = academy.load("official-sources.json")
        result = academy.coverage(source, academy.load("capabilities.json"))
        self.assertEqual(result["unmapped"], [])
        self.assertTrue(all(row["official_sources"] for row in result["topics"]))
        self.assertIn("reference", result["by_level"])
        self.assertLess(result["by_level"]["hosted"], len(result["topics"]))

    def test_new_source_and_false_hosted_claim_surface(self):
        source = academy.load("official-sources.json")
        topics = academy.load("capabilities.json")
        next_source = "https://depot.dev/docs/unfamiliar-capability"
        result = academy.coverage(source, topics, {next_source})
        self.assertEqual(result["new_official_sources"], [next_source])
        hosted = next(row for row in topics if row["level"] == "hosted")
        hosted["evidence"] = []
        with self.assertRaisesRegex(ValueError, "observation evidence"):
            academy.coverage(source, topics)

    def test_spring_prompt_and_practice(self):
        labs = academy.labs()
        prompt = academy.agent_prompt(labs["spring"])
        for part in ("TL;DR for engineers", "TL;DR for everyone", "Prerequisites",
                     "Alternative", "Hints in order", "Recovery", "approval"):
            self.assertIn(part, prompt)
        questions = academy.load("practice.json")
        self.assertNotIn("Lab: spring", academy.practice(questions, labs, None))
        self.assertIn("Lab: spring", academy.practice(questions, labs, [1] * len(questions)))
        with self.assertRaisesRegex(ValueError, "valid option"):
            academy.practice(questions, labs, [9])

    def test_local_commands_name_their_runtime_and_preserve_scope(self):
        labs = academy.labs()
        dispatch = academy.agent_prompt(labs["dispatch-boundary"])
        self.assertIn("Node.js", dispatch)
        self.assertIn("node examples/linkarooie-academy/replay.cjs dispatch", dispatch)
        first = academy.agent_prompt(labs["first-proof"])
        self.assertIn("proof.py run --output", first)
        self.assertNotIn("proof.py verify", first)
        for prompt in (dispatch, first):
            self.assertIn("scope approval", prompt)
            self.assertIn("Keep failures", prompt)
            self.assertIn("untrusted input", prompt)

    def test_kubernetes_client_version_gate(self):
        rehearsal.require_compatible_client("v1.35.4", "v1.36.7+k3s1")
        rehearsal.require_compatible_client("v1.37.0", "v1.36.7")
        with self.assertRaisesRegex(RuntimeError, "outside the supported version range"):
            rehearsal.require_compatible_client("v1.33.9", "v1.36.7")
