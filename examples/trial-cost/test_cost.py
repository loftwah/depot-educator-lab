import csv
from pathlib import Path
import unittest
from weigh import assess, weigh


class TrialTests(unittest.TestCase):
    def setUp(self):
        self.rows=list(csv.DictReader(Path(__file__).with_name("fern.csv").read_text().splitlines()))

    def test_decisions(self):
        for case, decision in zip(("fern","moss","reed","lark"),("pilot","keep","collect","reject")):
            self.assertEqual(assess(case)["decision"],decision)

    def test_all_attempts(self):
        result=weigh(self.rows)["lanes"]["candidate"]
        self.assertEqual((result["verified"],result["attempts"],result["cents"],result["median_s"]),(3,5,630,450))

    def test_boundary(self):
        self.rows[-1]["compute_cents"]=str(int(self.rows[-1]["compute_cents"])+30)
        self.assertEqual(weigh(self.rows)["decision"],"pilot")
        self.rows[-1]["compute_cents"]=str(int(self.rows[-1]["compute_cents"])+1)
        self.assertEqual(weigh(self.rows)["decision"],"keep")

    def test_identity_and_cost(self):
        for field, value in (("lock","v0"),("artifact","stale"),("compute_cents","-1"),
                             ("compute_cents",""),("source","pr12"),("result","failed")):
            with self.subTest(field=field,value=value), self.assertRaises(ValueError):
                weigh([*self.rows[:-1],{**self.rows[-1],field:value}])

    def test_double_credit(self):
        with self.assertRaises(ValueError):
            weigh([*self.rows,self.rows[-1]])

    def test_missing_retry(self):
        with self.assertRaises(ValueError):
            weigh(self.rows[1:])
