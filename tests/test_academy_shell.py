from pathlib import Path
import json
import tempfile
import unittest
from zipfile import ZipFile

from scripts.export_maestro_academy import export


class PublicShellTests(unittest.TestCase):
    def test_rebuild_keeps_lessons_private_and_includes_the_preference(self):
        with tempfile.TemporaryDirectory() as folder:
            first, second = (Path(folder) / name for name in ("first.zip", "second.zip"))
            export(first)
            export(second)
            self.assertEqual(first.read_bytes(), second.read_bytes())
            with ZipFile(first) as package:
                manifest = json.loads(package.read("publication.json"))
                self.assertEqual(manifest["items"], [])
                self.assertCountEqual(package.namelist(), manifest["files"])
                self.assertCountEqual(package.namelist(), ["academy.css", "index.html",
                                                            "material.js", "publication.json"])
                html = package.read("index.html").decode()
                self.assertEqual(html.count("<a "), 1)
                self.assertIn('<a href="https://maestro.loftwah.com/">', html)
                self.assertIn('<h1>Maestro Academy</h1>', html)
                self.assertIn('src="./material.js"', html)
