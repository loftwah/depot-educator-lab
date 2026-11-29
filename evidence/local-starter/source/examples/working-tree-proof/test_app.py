import unittest

from app import elapsed_seconds, execution_seconds


class TimelineTests(unittest.TestCase):
    def test_elapsed_includes_queue(self):
        # Synthetic example: 8 seconds waiting and 12 seconds executing.
        self.assertEqual(elapsed_seconds(0, 8, 20), 20)

    def test_execution_excludes_queue(self):
        self.assertEqual(execution_seconds(0, 8, 20), 12)

    def test_immediate_and_empty_jobs(self):
        self.assertEqual(elapsed_seconds(3, 3, 10), 7)
        self.assertEqual(elapsed_seconds(3, 3, 3), 0)

    def test_impossible_timeline_is_rejected(self):
        for timeline in ((-1, 0, 1), (5, 4, 10), (0, 8, 7)):
            with self.subTest(timeline=timeline):
                with self.assertRaises(ValueError):
                    elapsed_seconds(*timeline)


if __name__ == "__main__":
    unittest.main()
