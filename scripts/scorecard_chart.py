# Scorecard chart for the Hermes ecosystem report (English labels, DM-1-derived colors)
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

candidates = [
    ("izzoa/polyrouter (AGPL, reference)", 93.5),
    ("BlockRunAI/ClawRouter-Hermes", 81.0),
    ("kjames2001/hermes-router-proxy (BASE)", 82.0),
    ("piyush-tyagi-13/llm-keypool (runner-up)", 74.5),
    ("hermesxclaw-ctrl/O-Muse-Saver", 73.0),
    ("neostryder/hermes-openai-proxy", 73.0),
    ("mgorb/gemini-rate-proxy", 71.5),
    ("DevvGwardo/free-llm-router", 70.0),
]
# sort ascending for horizontal bar (highest on top)
candidates = sorted(candidates, key=lambda x: x[1])
labels = [c[0] for c in candidates]
scores = [c[1] for c in candidates]

ACCENT = "#1B6B7A"      # DM-1 darkened table accent
BASE_C = "#0F4C59"      # emphasize recommended base
REF_C = "#9AA6B2"       # reference-only (AGPL)

colors = []
for l in labels:
    if "polyrouter" in l:
        colors.append(REF_C)
    elif "BASE" in l:
        colors.append(BASE_C)
    else:
        colors.append(ACCENT)

fig, ax = plt.subplots(figsize=(10, 5.2), constrained_layout=True)
bars = ax.barh(labels, scores, color=colors, height=0.62)
for b, s in zip(bars, scores):
    ax.text(s + 0.6, b.get_y() + b.get_height() / 2, f"{s:.1f}",
            va="center", fontsize=10, color="#1C2A3D")
ax.set_xlim(0, 104)
ax.set_xlabel("Weighted technical score (0-100)", fontsize=11)
ax.set_title("Weighted Technical Scorecard - Top Candidates (65 repos audited, top 8 scored)",
             fontsize=12, color="#162235", pad=12)
ax.spines[["top", "right"]].set_visible(False)
ax.grid(axis="x", linestyle=":", alpha=0.45)
ax.tick_params(axis="y", labelsize=10)
fig.savefig("/home/z/my-project/scripts/research/scorecard.png", dpi=160)
print("chart saved")
