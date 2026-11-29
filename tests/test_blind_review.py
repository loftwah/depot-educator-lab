import importlib.util
import json
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location("educator_blind_review", ROOT / "scripts" / "blind_review.py")
blind_review = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(blind_review)


def draft():
    return json.loads((ROOT / "templates" / "blind-review.json").read_text())


def complete():
    data = draft()
    data["reviewer"]["name"] = "Synthetic test reviewer"
    data["locked_lyric_sha256"] = "a" * 64
    for index, item in enumerate(data["variants"]):
        item.update(lyric_sha256="a" * 64, audio_sha256=str(index + 1) * 64, loudness_matched=True,
            first_listen_without_captions=True, human_listen_completed=True, would_play_twice=True,
            lesson_recalled="Synthetic test answer about changed cache inputs")
        item["scores"] = {key: 8 - index for key in blind_review.WEIGHTS}
        item["human_checks"] = {key: False for key in blind_review.DEFECTS}
    return data


class BlindReviewTests(unittest.TestCase):
    def test_unlistened_template_has_no_scores_or_winner(self):
        result = blind_review.review(draft())
        self.assertEqual(result["status"], "pending")
        self.assertIsNone(result["provisional_preference"])
        self.assertTrue(all(row["weighted_score_out_of_100"] is None for row in result["variants"]))

    def test_partial_score_never_becomes_zero_or_a_winner(self):
        data = complete()
        data["variants"][1]["scores"]["hook"] = None
        result = blind_review.review(data)
        self.assertEqual(result["status"], "pending")
        self.assertIsNone(result["provisional_preference"])
        self.assertIsNone(result["variants"][1]["weighted_score_out_of_100"])

    def test_exact_weighting_and_rank_remain_provisional(self):
        result = blind_review.review(complete())
        self.assertEqual([row["weighted_score_out_of_100"] for row in result["variants"]], [80, 70])
        self.assertEqual(result["provisional_preference"], "A")
        self.assertFalse(result["approved"])
        self.assertFalse(result["publication_performed"])

    def test_false_claim_defeats_higher_musical_score(self):
        data = complete()
        data["variants"][0]["human_checks"]["false_claim"] = True
        result = blind_review.review(data)
        self.assertEqual(result["variants"][0]["status"], "rejected")
        self.assertEqual(result["provisional_preference"], "B")

    def test_different_lyrics_or_captioned_first_listen_are_ineligible(self):
        for field, value in (("lyric_sha256", "b" * 64), ("first_listen_without_captions", False)):
            with self.subTest(field=field):
                data = complete()
                data["variants"][0][field] = value
                self.assertEqual(blind_review.review(data)["variants"][0]["status"], "rejected")

    def test_agent_scores_and_changed_weights_are_rejected(self):
        data = complete()
        data["reviewer"]["type"] = "agent"
        with self.assertRaises(ValueError):
            blind_review.review(data)
        data = complete()
        data["weights"]["hook"] = 30
        with self.assertRaises(ValueError):
            blind_review.review(data)

    def test_invalid_numeric_scores_are_not_ranked(self):
        for value in (True, 11, -1, float("nan"), "8"):
            with self.subTest(value=value):
                data = complete()
                data["variants"][0]["scores"]["hook"] = value
                with self.assertRaises(ValueError):
                    blind_review.review(data)

    def test_tie_has_no_invented_winner(self):
        data = complete()
        data["variants"][1]["scores"] = data["variants"][0]["scores"].copy()
        result = blind_review.review(data)
        self.assertEqual(result["status"], "complete")
        self.assertIsNone(result["provisional_preference"])


if __name__ == "__main__":
    unittest.main()
