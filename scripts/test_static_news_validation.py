import json
from pathlib import Path
import subprocess
import unittest
from xml.etree import ElementTree
from static_news_validation import complete_static_news_lead

ROOT = Path(__file__).resolve().parents[1]
HISTORICAL_NEWS_BASELINE = "5be30949c7908d4c84adf0d216cf30e28871d4e7"


class StaticNewsTests(unittest.TestCase):
    def test_historical_localized_real_stories(self):
        for file, title, terms in [
            ("news.html", "IMS updated to two products plus a License Updates add-on", ("License", "License Plus", "source code", "Updates")),
            ("ja/news.html", "IMSを2商品＋Updates追加オプションへ更新", ("License", "License Plus", "ソースコード", "Updates")),
        ]:
            with self.subTest(file=file):
                source = subprocess.check_output(
                    ["git", "show", f"{HISTORICAL_NEWS_BASELINE}:{file}"],
                    cwd=ROOT, encoding="utf-8", timeout=15,
                )
                self.assertTrue(complete_static_news_lead(source, title, terms))

    def test_current_news_has_no_public_routes_or_published_articles(self):
        ns = {"sitemap": "http://www.sitemaps.org/schemas/sitemap/0.9",
              "xhtml": "http://www.w3.org/1999/xhtml"}
        sitemap = ElementTree.parse(ROOT / "sitemap.xml")
        indexed = {entry.text for entry in sitemap.findall(".//sitemap:loc", ns)}
        alternates = {entry.get("href") for entry in sitemap.findall(".//xhtml:link", ns)}
        manifest = json.loads((ROOT / "sitemap-lastmod.json").read_text(encoding="utf-8"))
        content = json.loads((ROOT / "content/site-content.json").read_text(encoding="utf-8"))
        for route in ("news.html", "ja/news.html", "zh/news.html"):
            with self.subTest(route=route):
                self.assertFalse((ROOT / route).exists())
                self.assertNotIn(route, manifest)
                self.assertFalse(any(url and url.endswith(f"/{route}") for url in indexed | alternates))
        self.assertEqual(content.get("news"), [])

    def test_attributes_cannot_replace_a_heading_or_body(self):
        for body in ["", "Short", "x" * 400]:
            html = '<a id="cmsNewsLead" title="IMS news" data-copy="License source code Updates"><p>' + body + '</p></a>'
            self.assertFalse(complete_static_news_lead(html, "IMS news", ("License", "source code", "Updates")))

    def test_product_facts_are_required_even_with_long_text(self):
        html = '<a id="cmsNewsLead"><h2>IMS news</h2><p>' + "x" * 400 + '</p></a>'
        self.assertFalse(complete_static_news_lead(html, "IMS news", ("License", "License Plus", "Updates")))

    def test_unclosed_or_missing_lead_is_rejected(self):
        self.assertFalse(complete_static_news_lead('<a id="cmsNewsLead"><h2>IMS news</h2>', "IMS news", ("License",)))
        self.assertFalse(complete_static_news_lead('<article><h2>IMS news</h2></article>', "IMS news", ("License",)))

    def test_hidden_code_does_not_count_as_article_copy(self):
        for tag in ("script", "style", "template"):
            html = '<a id="cmsNewsLead"><h2>IMS news</h2><p><' + tag + '>' + "License " * 80 + '</' + tag + '></p></a>'
            self.assertFalse(complete_static_news_lead(html, "IMS news", ("License",)))

    def test_bookshelf_requires_complete_article_in_noscript_not_json(self):
        article = '<article data-static-news-id="real"><h2>IMS news</h2><p>' + 'License source code Updates ' * 20 + '</p></article>'
        self.assertTrue(complete_static_news_lead('<noscript>' + article + '</noscript>', 'IMS news', ('License', 'source code', 'Updates')))
        for html in [article, '<script>' + article + '</script>', '<noscript>' + article.replace('<p>', '<p><template>').replace('</p>', '</template></p>') + '</noscript>']:
            self.assertFalse(complete_static_news_lead(html, 'IMS news', ('License',)))


if __name__ == "__main__":
    unittest.main()
