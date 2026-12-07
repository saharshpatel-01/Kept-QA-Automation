#!/usr/bin/env python3
"""Generate docs/QA-PROCESS.docx with no third-party dependencies.

A .docx is a zip of WordprocessingML XML. We inline run formatting (bold/size/
monospace) so no styles.xml/numbering.xml is required, keeping it self-contained.
"""
import zipfile
from xml.sax.saxutils import escape

W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'


def run(text, *, bold=False, size=None, mono=False, color=None):
    rpr = "<w:rPr>"
    if bold:
        rpr += "<w:b/>"
    if size:
        rpr += f'<w:sz w:val="{size * 2}"/>'  # half-points
    if mono:
        rpr += '<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/>'
    if color:
        rpr += f'<w:color w:val="{color}"/>'
    rpr += "</w:rPr>"
    return f'<w:r>{rpr}<w:t xml:space="preserve">{escape(text)}</w:t></w:r>'


def para(runs, *, spacing_after=120):
    ppr = f'<w:pPr><w:spacing w:after="{spacing_after}"/></w:pPr>'
    return f"<w:p>{ppr}{''.join(runs)}</w:p>"


def heading(text, level):
    sizes = {1: 20, 2: 15, 3: 13}
    return para([run(text, bold=True, size=sizes.get(level, 12), color="1F3864")],
                spacing_after=160)


def bullet(text):
    return para([run("\u2022  "), run(text)], spacing_after=60)


def code_block(lines):
    out = []
    for ln in lines:
        out.append(para([run(ln, mono=True, size=10, color="333333")], spacing_after=0))
    return "".join(out)


def table(rows, widths=None):
    # Content width = page (12240) - left/right margins (1440 each) = 9360 twips.
    ncols = len(rows[0])
    if widths is None:
        widths = [9360 // ncols] * ncols
    borders = (
        "<w:tblBorders>"
        + "".join(
            f'<w:{e} w:val="single" w:sz="4" w:color="BFBFBF"/>'
            for e in ("top", "left", "bottom", "right", "insideH", "insideV")
        )
        + "</w:tblBorders>"
    )
    grid = "<w:tblGrid>" + "".join(f'<w:gridCol w:w="{w}"/>' for w in widths) + "</w:tblGrid>"
    tbl = (
        "<w:tbl><w:tblPr>"
        f'<w:tblW w:w="{sum(widths)}" w:type="dxa"/>'
        '<w:tblLayout w:type="fixed"/>'
        f"{borders}</w:tblPr>{grid}"
    )
    for i, cells in enumerate(rows):
        tbl += "<w:tr>"
        for c, w in zip(cells, widths):
            shade = '<w:shd w:val="clear" w:fill="D9E1F2"/>' if i == 0 else ""
            runs = run(c, bold=(i == 0), size=10)
            tbl += (
                f'<w:tc><w:tcPr><w:tcW w:w="{w}" w:type="dxa"/>{shade}</w:tcPr>'
                f'<w:p><w:pPr><w:spacing w:after="20"/></w:pPr>{runs}</w:p></w:tc>'
            )
        tbl += "</w:tr>"
    tbl += "</w:tbl>" + para([run("")], spacing_after=80)
    return tbl


body = []
body.append(heading("Kept \u2014 QA Automation Process & Progress", 1))
body.append(para([
    run("Owner: ", bold=True), run("Saharsh Patel    "),
    run("Status: ", bold=True), run("Active    "),
    run("Last updated: ", bold=True), run("2026-11-11"),
]))

body.append(heading("1. Summary", 2))
body.append(para([run(
    "We have a working, production-grade automated QA framework for the Kept macOS app, "
    "built on TypeScript + WebdriverIO + Appium (Mac2) using the Page Object Model. It runs "
    "real end-to-end tests against the live app \u2014 including AI chat send/receive \u2014 and "
    "has an agentic pipeline that turns Jira tickets into tests and auto-files bugs.")]))

body.append(heading("2. Tech stack", 2))
body.append(table([
    ["Layer", "Tool"],
    ["Language", "TypeScript (strict)"],
    ["Runner", "WebdriverIO 8"],
    ["Driver", "Appium 3 + Mac2 (native macOS accessibility)"],
    ["Test framework", "Mocha"],
    ["Reporting", "Allure"],
    ["AI (optional)", "OpenAI"],
    ["Issue tracking (optional)", "Jira Cloud REST API"],
], widths=[3200, 6160]))

body.append(heading("3. What's covered today", 2))
for b in [
    "All 7 app screens have E2E tests (AI Assistant, Meetings, Speech to Text, Vocabulary, "
    "Tasks, Insights, Feedback) \u2014 one spec per page, runnable individually or as a suite.",
    "AI Assistant deep coverage: layout, real chat send/receive, factual-answer correctness, "
    "multi-turn context retention, sustained-conversation performance, long/special-character "
    "input, conversation search.",
    "Page Object Model: each screen has its own page object; UI changes are fixed in one place.",
    "Self-healing locators, preflight checks, failure screenshots, Allure reports.",
]:
    body.append(bullet(b))

body.append(heading("4. Key engineering win", 2))
body.append(para([run(
    "On our bleeding-edge dev machines (macOS 26 / Xcode 27), Apple's standard automation input "
    "crashes (an OS-level bug). Instead of being blocked, we drive input through the macOS "
    "Accessibility layer, so navigation and real chat interaction work reliably today \u2014 no "
    "waiting on an Apple fix. Documented as a known limitation with a workaround.")]))

body.append(heading("5. AI + Jira automation (agentic QA)", 2))
body.append(para([run(
    "A hands-off pipeline: Jira ticket \u2192 AI-generated tests \u2192 run \u2192 auto-logged bug.")]))
for b in [
    "Fetch a Jira requirement by key.",
    "AI generates test cases from the ticket (using a safe, fixed action vocabulary \u2014 no "
    "arbitrary code execution).",
    "Tests run against the live app.",
    "On failure, AI root-causes it, files a Jira bug linked to the requirement, and comments on "
    "the ticket \u2014 automatically.",
]:
    body.append(bullet(b))
body.append(para([run(
    "Everything degrades gracefully: no OpenAI key \u2192 basic fallback plan; no Jira creds \u2192 "
    "nothing filed, run continues. Bug filing is gated by a flag (AUTO_FILE_BUGS).")]))
body.append(para([run("Verified: ", bold=True), run(
    "ran against real ticket XTHIN-55 \u2014 fetched the ticket, generated a plan, executed live, passed.")]))

body.append(heading("6. How to run", 2))
body.append(code_block([
    "npm run test:e2e                               # full E2E suite",
    "npm run e2e:assistant                          # a single page",
    "JIRA_REQUIREMENT_KEY=XTHIN-55 npm run qa:agent  # agentic Jira -> tests -> bug",
    "npm run validate                               # type-check + lint + format",
]))
body.append(para([run("(Full command reference lives in COMMANDS.md.)")]))

body.append(heading("7. Current status", 2))
body.append(table([
    ["Capability", "Status"],
    ["Framework + runner + CI-ready config", "Done"],
    ["E2E coverage, all 7 screens", "Done"],
    ["Real chat interaction (crash workaround)", "Done"],
    ["Jira integration (fetch/create/comment)", "Done"],
    ["Agentic tests from tickets", "Working (basic plan without OpenAI key)"],
    ["Rich AI-generated tests", "Pending \u2014 needs OpenAI API key"],
    ["Windows coverage", "Pending \u2014 needs a Windows host"],
], widths=[5000, 4360]))

body.append(heading("8. Known constraints / risks", 2))
for b in [
    "WebDriverAgent flakiness: occasional stale-session hang on this host; mitigated with a "
    "documented clean-restart step.",
    "OpenAI key not yet provisioned \u2192 AI test generation runs on a fallback plan until added.",
    "Input/XCUITest crash is an upstream Apple issue (worked around, not root-fixable here).",
]:
    body.append(bullet(b))

body.append(heading("9. Next steps", 2))
for i, b in enumerate([
    "Add an OpenAI API key to unlock rich AI-generated test cases.",
    "Expand the agent's action vocabulary to cover Tasks/Vocabulary interactions more deeply.",
    "Stand up a Windows host to enable the Windows suite.",
    "Wire the suite into CI (nightly) with Allure reporting.",
    "Rotate the exposed Jira token (security hygiene).",
], 1):
    body.append(bullet(f"{i}. {b}"))

document = (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    f"<w:document {W}><w:body>{''.join(body)}"
    '<w:sectPr><w:pgSz w:w="12240" w:h="15840"/>'
    '<w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr>'
    "</w:body></w:document>"
)

content_types = (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
    '<Default Extension="xml" ContentType="application/xml"/>'
    '<Override PartName="/word/document.xml" '
    'ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
    "</Types>"
)

rels = (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
    '<Relationship Id="rId1" '
    'Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" '
    'Target="word/document.xml"/></Relationships>'
)

out_path = "docs/QA-PROCESS.docx"
with zipfile.ZipFile(out_path, "w", zipfile.ZIP_DEFLATED) as z:
    z.writestr("[Content_Types].xml", content_types)
    z.writestr("_rels/.rels", rels)
    z.writestr("word/document.xml", document)

print("Wrote", out_path)
