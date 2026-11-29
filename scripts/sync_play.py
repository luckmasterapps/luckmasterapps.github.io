#!/usr/bin/env python3
"""Update the app catalog from public Google Play listings."""

import copy
import datetime
import html
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import urllib.error
import urllib.parse
import urllib.request

CATALOG = Path(__file__).resolve().parent.parent / "data" / "apps.json"
USER_AGENT = ("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
              "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36")


class JsonLdParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.collecting = False
        self.parts = []
        self.blocks = []

    def handle_starttag(self, tag, attrs):
        if tag.lower() == "script" and dict(attrs).get("type", "").lower() == "application/ld+json":
            self.collecting = True
            self.parts = []

    def handle_data(self, data):
        if self.collecting:
            self.parts.append(data)

    def handle_endtag(self, tag):
        if tag.lower() == "script" and self.collecting:
            self.blocks.append("".join(self.parts))
            self.collecting = False


def software_application(value):
    if isinstance(value, list):
        for item in value:
            found = software_application(item)
            if found:
                return found
    elif isinstance(value, dict):
        app_type = value.get("@type")
        if app_type == "SoftwareApplication" or (isinstance(app_type, list) and "SoftwareApplication" in app_type):
            return value
        return software_application(value.get("@graph"))
    return None


def sync_app(app):
    url = "https://play.google.com/store/apps/details?" + urllib.parse.urlencode({"id": app["package"]})
    request = urllib.request.Request(url + "&hl=en_US&gl=US", headers={"User-Agent": USER_AGENT})
    try:
        with urllib.request.urlopen(request, timeout=20) as response:
            page = response.read().decode("utf-8")
        parser = JsonLdParser()
        parser.feed(page)
        listing = None
        for block in parser.blocks:
            try:
                listing = software_application(json.loads(block))
            except json.JSONDecodeError:
                continue
            if listing:
                break
        if not listing or not isinstance(listing.get("name"), str) or not listing["name"] or not isinstance(listing.get("image"), str) or not listing["image"]:
            raise ValueError("missing SoftwareApplication name or image")
        app.update(title=html.unescape(listing["name"]),
                   icon=re.sub(r"=[^/]*$", "", listing["image"]) + "=s512",
                   playUrl=url, status="live")
        return "live"
    except urllib.error.HTTPError as error:
        if error.code == 404:
            app.update(status="coming", playUrl="", icon=app["fallbackIcon"])
            return "coming (404)"
        return f"warning: HTTP {error.code}; unchanged"
    except (urllib.error.URLError, TimeoutError, OSError, UnicodeError, ValueError) as error:
        return f"warning: {error}; unchanged"


def main():
    data = json.loads(CATALOG.read_text(encoding="utf-8"))
    original = copy.deepcopy(data["apps"])
    for app in data["apps"]:
        print(f"{app['package']}: {sync_app(app)}")
    if data["apps"] != original:
        data["updated"] = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        CATALOG.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
