from html.parser import HTMLParser
from unittest import TestCase
from urllib.parse import urlsplit

from scripts.export_linkarooie import export


class WorkshopLinks(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.links = []

    def handle_starttag(self, tag, attrs):
        row = dict(attrs)
        if "id" in row:
            self.ids.add(row["id"])
        if tag == "a" and "href" in row:
            self.links.append(row)


class WorkshopExportTests(TestCase):
    def test_standalone_navigation_and_fallbacks(self):
        page = WorkshopLinks()
        page.feed(export())
        for link in page.links:
            url = urlsplit(link["href"])
            if not url.scheme:
                self.assertFalse(url.path)
                self.assertIn(url.fragment, page.ids | {"dispatch"})  # Exercise route handled by course.js
        videos = [link for link in page.links if link["href"].startswith("data:video/webm;")]
        self.assertEqual(len(videos), 3)
        for link in videos:
            self.assertIn("download", link)
