#!/usr/bin/env python3
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
WORKFLOW = ROOT / ".github" / "workflows" / "kales-office.yml"
RULES = ROOT / "scripts" / "kales_office_rules.py"
DRY_RUN = ROOT / "scripts" / "kales_office_dry_run.py"
TESTS = ROOT / "scripts" / "test_p3_office_rules.py"
DOC = ROOT / "docs" / "operations" / "KALES_OFFICE.md"
AGENT_INSTRUCTIONS = ROOT / "docs" / "operations" / "KALES_OFFICE_AGENT_INSTRUCTIONS.md"
NOTIFIER = ROOT / ".github" / "workflows" / "notify-slack-on-failure.yml"
PR_CHECKS = ROOT / ".github" / "workflows" / "pr-checks.yml"
CMS_ADMIN = ROOT / "cms-admin.js"
CMS_ADMIN_HTML = ROOT / "cms-admin.html"
CMS_NEWS_BATCH_WORKFLOW = ROOT / "cms-news-batch-workflow.js"
CMS_NEWS_WORKFLOW = ROOT / "cms-news-workflow.js"
NEWS_TRANSLATION = ROOT / "news-translation-hook.js"
WORKER_CONFIG = ROOT / "worker" / "wrangler.toml"
WORKER_ENTRY = ROOT / "worker" / "src" / "index-v14.js"
SITE_CONTENT = ROOT / "content" / "site-content.json"
errors = []


def fail(message):
    errors.append(message)


def read(path):
    if not path.exists():
        fail(f"Required P3-6 file is missing: {path.relative_to(ROOT)}")
        return ""
    return path.read_text(encoding="utf-8")


workflow = read(WORKFLOW)
rules = read(RULES)
dry_run = read(DRY_RUN)
tests = read(TESTS)
doc = read(DOC)
agent_instructions = read(AGENT_INSTRUCTIONS)
notifier = read(NOTIFIER)
pr_checks = read(PR_CHECKS)
cms_admin = read(CMS_ADMIN)
cms_admin_html = read(CMS_ADMIN_HTML)
cms_news_batch_workflow = read(CMS_NEWS_BATCH_WORKFLOW)
cms_news_workflow = read(CMS_NEWS_WORKFLOW)
news_translation = read(NEWS_TRANSLATION)
worker_config = read(WORKER_CONFIG)
worker_entry = read(WORKER_ENTRY)
site_content = read(SITE_CONTENT)

for marker in (
    "name: Kale’s Office foundation check",
    "workflow_dispatch:",
    "permissions:",
    "contents: read",
    "python scripts/validate_p3_office.py",
    "python scripts/test_p3_office_rules.py",
    "python scripts/kales_office_dry_run.py --output office-report",
    "actions/upload-artifact@v7",
    "name: kales-office-foundation-report",
    "retention-days: 14",
):
    if marker not in workflow:
        fail(f"Kale’s Office workflow missing marker: {marker}")

for forbidden in (
    "schedule:",
    "cron:",
    "secrets.",
    "ADMIN_FULFILLMENT_KEY",
    "SLACK_WEBHOOK",
    "CLOUDFLARE_",
    "wrangler deploy",
    "git push",
    "gh pr merge",
    "contents: write",
    "actions: write",
    "pull-requests: write",
    "deployments: write",
    "id-token: write",
):
    if forbidden in workflow:
        fail(f"Kale’s Office workflow violates draft-only/no-publish contract: {forbidden}")

for marker in (
    "KALES_OFFICE_PUBLIC_EDITORIAL_ONLY",
    "FOUNDATION_DRY_RUN_REQUIRES_SYNTHETIC_INPUT",
    '"cmsPublish": False',
    '"publicPost": False',
    '"outboundCampaign": False',
    '"outboundSend": False',
    '"customerSend": False',
    '"gitWrite": False',
    '"cloudflareDeploy": False',
    "DRAFT_REQUIRES_ADMIN_APPROVAL",
    "MANUAL_EDITORIAL_REVIEW",
    "UNRELEASED_PRODUCT_NEWS_BLOCKED",
    "UNVERIFIED_GUARD_IMPROVEMENT_BLOCKED",
    "ADMIN_REQUEST_REQUIRED_FOR_SOCIAL",
    "unsupportedClaimsMustBeEscalated",
    "cms_boundary_fingerprints",
):
    if marker not in rules:
        fail(f"Kale’s Office rules missing contract marker: {marker}")

for forbidden in (
    "requests.",
    "urllib.",
    "http.client",
    "smtplib",
    "sendgrid",
    "brevo",
    "hooks.slack.com",
    "api.cloudflare.com",
    "subprocess",
):
    if forbidden.casefold() in rules.casefold() or forbidden.casefold() in dry_run.casefold():
        fail(f"Kale’s Office deterministic foundation contains external/publish capability marker: {forbidden}")

for marker in (
    "P3-6 Kale’s Office deterministic rule tests passed.",
    "Product",
    "Development",
    "Social",
    "DRAFT_REQUIRES_ADMIN_APPROVAL",
    "MANUAL_EDITORIAL_REVIEW",
    "UNRELEASED_PRODUCT_NEWS_BLOCKED",
    "SENSITIVE_SECURITY_DETAIL_BLOCKED",
    "ADMIN_REQUEST_REQUIRED_FOR_SOCIAL",
):
    if marker not in tests:
        fail(f"P3-6 deterministic rule test coverage missing marker: {marker}")

for marker in (
    "Kale’s Office — Public Editorial Foundation",
    "Mirror/Guard → Kale’s Office → Administrator approval → Publish",
    "Mirror release → Product News",
    "Guard improvement → Development News",
    "Social content only when Administrator explicitly requests it",
    "Website News has been retired",
    "must not publish",
    "sales campaign",
    "Live payments: OFF",
    "Production fulfillment: OFF",
    "Real installer customer distribution: OFF",
    "Automatic customer fulfillment mail: OFF",
    "Agent auto-merge: OFF",
    "Agent auto-release: OFF",
    "Unapproved public posting: OFF",
    "Unapproved inbound / outbound customer send: OFF",
):
    if marker not in doc:
        fail(f"Kale’s Office governance document missing marker: {marker}")

for marker in (
    "Administrator explicit approval",
    "Use connected current state before historical chat",
    "Do not publish",
    "Do not invent",
    "Mirror release → Product News",
    "Guard improvement → Development News",
    "Social content only when Administrator explicitly requests it",
    "not a sales campaign",
):
    if marker not in agent_instructions:
        fail(f"Kale’s Office agent instructions missing marker: {marker}")

if "- Kale’s Office foundation check" not in notifier:
    fail("Existing Slack failure notifier does not monitor Kale’s Office foundation failures")

for marker in (
    "python scripts/validate_p3_office.py",
    "python scripts/test_p3_office_rules.py",
):
    if marker not in pr_checks:
        fail(f"PR checks do not enforce P3-6 contract: {marker}")

for marker in (
    "new DraftStore()",
    "publisher.publish(d,token)",
    "if(!confirm(",
    "公開依頼（PR）",
):
    if marker not in cms_admin:
        fail(f"Protected CMS publication boundary marker missing: {marker}")

for marker in ("REPO='Kale1205/fde-site'", "'/git/refs'", "'/pulls'", "reviewedFingerprint", "REQUEST_CHANGED", "LOCAL_CONFLICT"):
    if marker not in cms_news_workflow:
        fail(f"Protected CMS draft/PR boundary marker missing: {marker}")
for forbidden in ("method:'PUT'", "method:'PATCH'", "force:true", "/merges", "/reviews"):
    if forbidden in cms_admin or forbidden in cms_news_workflow:
        fail(f"CMS must not overwrite main, force-update, merge or self-approve: {forbidden}")

for marker in (
    "admin_translate_fields",
    "FDE_NEWS_TRANSLATE",
):
    if marker not in news_translation:
        fail(f"Existing News translation boundary marker missing unexpectedly: {marker}")
if "prepareAndReplay" in news_translation or "btn.click()" in news_translation:
    fail("News translation must not replay save or publication actions")

if 'main = "src/index-v14.js"' not in worker_config:
    fail("Cloudflare production Worker entry changed unexpectedly during P3-6 foundation")
if "admin_translate_fields" not in worker_entry:
    fail("Current Worker CMS translation endpoint marker missing unexpectedly")
try:
    contents = json.loads(site_content)
    if not isinstance(contents, dict) or contents.get("news") != [] or contents.get("latestStrip", {}).get("enabled") is not False:
        fail("Retired News records or its public latest strip are not disabled")
except (ValueError, AttributeError):
    fail("Website data must be valid JSON")

for path in ("news.html", "ja/news.html", "zh/news.html"):
    if (ROOT / path).exists():
        fail(f"Retired website News route must not exist: {path}")
for marker in ('data-cms-news-retired="true"',):
    if marker not in cms_admin_html:
        fail(f"Current CMS defaults must disable News: {marker}")
for marker in ("if(newsRetired&&target.section==='news')return false", "new NewsPublisher({newsEnabled:!newsRetired", "new BatchPublisher({newsEnabled:!newsRetired"):
    if marker not in cms_admin:
        fail(f"Current CMS routing or publication must block News: {marker}")
for source in (cms_news_workflow, cms_news_batch_workflow):
    if source.count("if(!this.newsEnabled)throw new CmsError('NEWS_RETIRED')") < 2:
        fail("Disabled News publisher must reject processing and PR requests")

write_permission = re.compile(
    r"^\s*(contents|actions|pull-requests|id-token|checks|deployments|packages|statuses):\s*write\s*$",
    re.MULTILINE,
)
if write_permission.search(workflow):
    fail("Kale’s Office workflow contains a write-capable GitHub permission")

if errors:
    print("P3-6 Kale’s Office validation failed:\n")
    for item in errors:
        print(f"- {item}")
    sys.exit(1)

print("P3-6 Kale’s Office public-editorial/draft-only foundation validation passed.")
