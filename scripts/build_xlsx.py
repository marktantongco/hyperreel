# Build ranked xlsx deliverable: Ranking + Methodology + Review sheets.
# Styling via xlsx skill templates/base.py (design system single source of truth).
import json
import html as htmllib
import sys
import os
from datetime import datetime

XLSX_SKILL_DIR = "/home/z/my-project/skills/xlsx"
for sub in [XLSX_SKILL_DIR, os.path.join(XLSX_SKILL_DIR, "templates")]:
    if sub not in sys.path:
        sys.path.insert(0, sub)
from base import *  # noqa: F401,F403 - design tokens & style helpers
from base import (setup_sheet, style_header_row, style_data_row, auto_fit_columns,
                  font_caption, font_body, FORMATS, align_number, align_date, align_text,
                  PRIMARY)
from openpyxl import Workbook
from openpyxl.styles import Font
from openpyxl.formatting.rule import DataBarRule
from openpyxl.utils import get_column_letter

RANKED = "/home/z/my-project/scripts/gh_meta_ranked.json"
OUT = "/home/z/my-project/download/hermes_repos_ranked.xlsx"
ASOF = (2026, 9, 21)

with open(RANKED) as f:
    data = json.load(f)
repos = data["repos"]
max_stars = data["max_stars"]

HEADERS = ["Rank", "Repository", "Stars", "Forks", "Last Push", "Days Idle",
           "Activity Score", "Popularity Score", "Relevance", "Composite Score",
           "Language", "Description", "URL", "Status"]
LAST_COL = 1 + len(HEADERS)          # B..O -> 15
HDR_ROW, DATA_START = 4, 5


def clean_desc(s):
    if not s:
        return None
    s = htmllib.unescape(str(s)).strip()
    if s.startswith("="):
        s = "'" + s
    return s if len(s) <= 120 else s[:117] + "..."


def build_ranking(wb):
    ws = wb.active
    ws.title = "Ranking"
    setup_sheet(ws, title="Hermes-Related GitHub Repos - Ranked by Relevance & Activity", last_col=LAST_COL)
    for c, h in enumerate(HEADERS, 2):
        ws.cell(row=HDR_ROW, column=c, value=h)
    style_header_row(ws, HDR_ROW, 2, LAST_COL)

    for i, r in enumerate(repos):
        R = DATA_START + i
        scored = r.get("scores")
        ws.cell(row=R, column=2, value=r.get("rank"))
        ws.cell(row=R, column=3, value=r["repo"])
        ws.cell(row=R, column=4, value=r.get("stars") if r.get("stars") is not None else None)
        ws.cell(row=R, column=5, value=r.get("forks"))
        if r.get("pushed_at"):
            ws.cell(row=R, column=6, value=datetime.fromisoformat(r["pushed_at"].replace("Z", "+00:00")).replace(tzinfo=None))
            ws.cell(row=R, column=7, value=f"=MAX(0,DATE({ASOF[0]},{ASOF[1]},{ASOF[2]})-INT(F{R}))")
            ws.cell(row=R, column=8, value=f"=EXP(-G{R}/90)")
            ws.cell(row=R, column=9, value=f"=LOG10(1+D{R})/LOG10(1+Methodology!$C$7)")
        ws.cell(row=R, column=10, value=r.get("relevance"))
        if scored:
            ws.cell(row=R, column=11, value=f"=100*(0.45*H{R}+0.35*I{R}+0.2*J{R})")
        ws.cell(row=R, column=12, value=r.get("language"))
        ws.cell(row=R, column=13, value=clean_desc(r.get("description")))
        ws.cell(row=R, column=14, value=r.get("url") or f"https://github.com/{r['repo']}")
        ws.cell(row=R, column=15, value="OK" if r.get("status") == "found" else "404 not found (removed or private)")

        style_data_row(ws, R, 2, LAST_COL, i)
        # per-column formats & alignment (numbers right, dates center, text left)
        for col, fmt in ((2, FORMATS["integer"]), (4, FORMATS["integer"]), (5, FORMATS["integer"]),
                         (7, FORMATS["integer"]), (8, FORMATS["decimal_2"]), (9, FORMATS["decimal_2"]),
                         (10, FORMATS["decimal_2"]), (11, FORMATS["decimal_1"])):
            cell = ws.cell(row=R, column=col)
            cell.number_format = fmt
            cell.alignment = align_number()
        for col in (6,):
            cell = ws.cell(row=R, column=col)
            cell.number_format = FORMATS["date"]
            cell.alignment = align_date()
        # repository as hyperlink (primary color, within 3-color discipline)
        repo_cell = ws.cell(row=R, column=3)
        repo_cell.hyperlink = r.get("url") or f"https://github.com/{r['repo']}"
        repo_cell.font = Font(name=font_body().name, size=11, color=PRIMARY)
        repo_cell.alignment = align_text()
        # not-found status in accent negative
        if r.get("status") != "found":
            ws.cell(row=R, column=15).font = Font(name=font_body().name, size=11, color=ACCENT_NEGATIVE)

    last_data = DATA_START + len(repos) - 1
    ws.conditional_formatting.add(
        f"K{DATA_START}:K{last_data}",
        DataBarRule(start_type="min", end_type="max", color=PRIMARY, showValue=True))
    ws.freeze_panes = "D5"

    notes = [
        "Data fetched from GitHub on 2026-09-21 (Asia/Manila): REST API for 15 repos; repo page + commits.atom scrape for 40 (API rate-limit fallback).",
        "Composite Score = 45% Activity + 35% Popularity + 20% Relevance. Activity = exp(-days_idle/90). Popularity = log10(1+stars)/log10(1+52). Relevance: 1.0 repo-name match, 0.4 owner-name only.",
        "Descriptions truncated to 120 chars. Note: hermes2pro (adrienbrault) refers to the Hermes-2-Pro LLM; hermesxclaw-ctrl/O-Muse-Saver matches on owner name only.",
    ]
    for j, note in enumerate(notes):
        cell = ws.cell(row=last_data + 2 + j, column=2, value=note)
        cell.font = font_caption()

    auto_fit_columns(ws, min_width=8, max_width=30, header_row=HDR_ROW, data_start_row=DATA_START)
    ws.column_dimensions["M"].width = 44   # Description
    ws.column_dimensions["N"].width = 46   # URL
    return last_data


def build_methodology(wb):
    ws = wb.create_sheet("Methodology")
    setup_sheet(ws, title="Methodology & Data Notes", last_col=4)
    for c, h in enumerate(["Parameter", "Value", "Notes"], 2):
        ws.cell(row=4, column=c, value=h)
    style_header_row(ws, 4, 2, 4)
    rows = [
        ("As-of date", datetime(*ASOF), "Fixed reference date for the activity decay (Asia/Manila)."),
        ("Data source", "GitHub REST API + HTML fallback", "api.github.com/repos/*; github.com repo page + commits.atom when API rate-limited."),
        ("Max stars (normalizer)", max_stars, f"Highest-star repo in set: kaishi00/hermes-community-plugins ({max_stars} stars)."),
        ("Repos in pool", 57, "Unique Hermes-matching links after dedupe (from 100 supplied links)."),
        ("Verified found", 55, "15 fetched via REST API, 40 scraped from repo HTML page + atom feed."),
        ("Not found (404)", 2, "enochosbot-bot/hermes-backdoor; omiinaya/hermes-proxy-relay."),
        ("Activity weight", 0.45, "activity = exp(-days_idle / 90); 90-day decay constant."),
        ("Popularity weight", 0.35, "log10(1+stars) normalized by log10(1+max_stars)."),
        ("Relevance weight", 0.20, "1.0 when 'hermes' in repo name; 0.4 when owner name only."),
        ("Fetched at", "2026-09-21 ~11:15 UTC+8", "Two-pass collection: API pass, then HTML/atom fallback pass."),
    ]
    for i, (p, v, n) in enumerate(rows):
        R = 5 + i
        ws.cell(row=R, column=2, value=p)
        ws.cell(row=R, column=3, value=v)
        ws.cell(row=R, column=4, value=n)
        style_data_row(ws, R, 2, 4, i)
        c = ws.cell(row=R, column=3)
        if isinstance(v, datetime):
            c.number_format = FORMATS["date"]
            c.alignment = align_date()
        elif isinstance(v, (int, float)):
            c.number_format = FORMATS["decimal_2"] if isinstance(v, float) else FORMATS["integer"]
            c.alignment = align_number()
        else:
            c.alignment = align_text()
    ws.column_dimensions["B"].width = 24
    ws.column_dimensions["C"].width = 34
    ws.column_dimensions["D"].width = 64


def build_review(wb, total_stars):
    ws = wb.create_sheet("Review")
    ws.sheet_properties.tabColor = "FFC000"
    checks = [
        ["Check", "Expected", "Actual", "Status"],
        ["Repos listed", 57, "=COUNTA(Ranking!C5:C61)", '=IF(B2=C2,"PASS","FAIL")'],
        ["Total stars", total_stars, "=SUM(Ranking!D5:D61)", '=IF(B3=C3,"PASS","FAIL")'],
        ["Max composite <= 100", 100, "=MAX(Ranking!K5:K61)", '=IF(C4<=B4,"PASS","FAIL")'],
        ["Min days idle >= 0", 0, "=MIN(Ranking!G5:G61)", '=IF(C5>=B5,"PASS","FAIL")'],
    ]
    for i, row in enumerate(checks, 1):
        for j, val in enumerate(row, 1):
            ws.cell(row=i, column=j, value=val)
    for col, w in (("A", 24), ("B", 12), ("C", 12), ("D", 10)):
        ws.column_dimensions[col].width = w


def main():
    total_stars = sum(r.get("stars") or 0 for r in repos if r.get("status") == "found")
    wb = Workbook()
    build_ranking(wb)
    build_methodology(wb)
    build_review(wb, total_stars)
    wb.properties.creator = "Z.ai"
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    wb.save(OUT)
    print(f"Saved {OUT}  (rows: {len(repos)}, expected total stars: {total_stars})")


if __name__ == "__main__":
    main()
