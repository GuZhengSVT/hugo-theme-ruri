"""Check article notices and RSS with and without a site policy."""
from pathlib import Path
import subprocess
import tempfile
import xml.etree.ElementTree as ET

THEME = Path(__file__).resolve().parents[1]
BASE = "https://example.org/blog/"
DC = "{http://purl.org/dc/elements/1.1/}"


def build(site):
    subprocess.run(["hugo", "--source", str(site)], check=True, stdout=subprocess.DEVNULL)
    return ET.parse(site / "public/index.xml").find("channel")


with tempfile.TemporaryDirectory(prefix="ruri-license-") as tmp:
    root = Path(tmp)
    (root / "themes").mkdir()
    (root / "themes/ruri").symlink_to(THEME)
    posts = root / "content/post"
    posts.mkdir(parents=True)
    config = root / "hugo.toml"
    config.write_text(f'''baseURL = "{BASE}"
theme = "ruri"
[params]
author = "Editor"
email = "editor@example.org"
mainSections = ["post"]
[params.rss]
showCopyright = true
showFullContent = true
[params.article_copyright]
enable = true
[params.article_copyright.content]
title = true
link = true
author = true
license = true
license_type = "by-nc-sa"
''')
    for slug, extra in {
        "sample": "",
        "essay": "license: by-nc-nd\nauthor: [A, B]",
        "excerpt": "excerpt_source: Original writer, 1920",
        "plain": "article_copyright:\n  content:\n    code_license: false",
        "off": "copyright: false",
    }.items():
        (posts / f"{slug}.md").write_text(
            f"---\ntitle: {slug}\ndate: 2025-01-01\n{extra}\n---\nExample `code`."
        )
    before = build(root)
    assert "CC BY-NC-SA 4.0" in before.findtext("copyright")
    assert "/license/" not in before.findtext("copyright")
    assert "MIT" not in before.findtext("item/description")
    assert "CC BY" not in (root / "public/post/excerpt/index.html").read_text()

    config.write_text(config.read_text() + 'code_license = "MIT"\ncode_license_url = "#code"\n')
    (root / "content/license.md").write_text("---\ntitle: Policy\nlayout: license\n---\n## Code {#code}\n")
    channel = build(root)
    policy = BASE + "license/"
    assert policy in channel.findtext("copyright")
    assert 'href="/blog/license/"' in (root / "public/index.html").read_text()
    page = (root / "public/license/index.html").read_text()
    assert 'id="code"' in page and "article-copyright" not in page
    items = {i.findtext("title"): i for i in channel.findall("item")}
    assert len(items) == 5
    assert items["sample"].findtext("author") == "editor@example.org (Editor)"
    assert items["essay"].findtext(DC + "creator") == "A / B"
    assert items["excerpt"].findtext(DC + "contributor") == "Editor"
    assert items["excerpt"].find("author") is None
    for slug, item in items.items():
        for html in [(root / f"public/post/{slug}/index.html").read_text(), item.findtext("description")]:
            if slug == "off":
                assert "article-copyright" not in html
                continue
            assert f'href="{BASE}post/{slug}/" rel="bookmark"' in html
            assert policy in html
            assert (policy + "#code" in html) == (slug in ("sample", "essay"))
            if slug == "excerpt":
                assert "Compiled by" in html and "Original writer, 1920" in html
                assert "creativecommons.org" not in html and "MIT" not in html
            else:
                assert ("CC BY-NC-ND 4.0" if slug == "essay" else "CC BY-NC-SA 4.0") in html
    print("PASS license page, code opt-in, excerpts, credits and RSS")
