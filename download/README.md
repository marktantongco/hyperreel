Here are all the generated files.

# Hermes Gateway — Migration Plan Deliverables

Per-stage exit-gate memos (full set, Stages 0–7):

| File | Stage | Contents |
|---|---|---|
| `Stage0_Source_Audit_Memo.md` | 0 — Baseline | First-hand source audit of kjames2001/hermes-router-proxy @ 0a9560e, verified gap list, scaffold + CI + golden-fixture harness |
| `Stage1_Hardening_Memo.md` | 1 — Security | Mandatory auth, encrypted keystore, CORS lockdown, localhost bind, secrets redaction, bandit/pip-audit gates |
| `Stage2_Provider_Abstraction_Memo.md` | 2 — Providers | Provider interface, OpenAI + Anthropic adapters (translation + SSE synthesis), registry, contract tests |
| `Stage3_Pooling_Memo.md` | 3 — Pooling | 429-header-aware key rotation, capability tags, quarantine/unlock, free-tier catalog + refresh |
| `Stage4_Billing_Memo.md` | 4 — Billing | Hash-chained immutable ledger, virtual keys, blocking budgets, price snapshots |
| `Stage5_CostGuard_Memo.md` | 5 — Cost guard | Sliding-window limiters (RPM/TPM/RPD) with estimate-to-actual reconciliation, billing-leak watchdog, pacer |
| `Stage6_Ops_Memo.md` | 6 — Operations & UX | Alerting engine (6 rules + webhooks), zero-asset admin dashboard, hardened compose profile |
| `Stage7_Integration_Memo.md` | 7 — Hermes integration | GET /v1/models ingress surface, model-provider plugin package, layered exit-gate proof (mock + live Ollama) |
| `RUNBOOK.md` | 6 — Operations & UX | Day-2 operations: deploy, key rotation, alert triage, backup/restore, ledger-tamper incidents, failure drills |
| `HERMES_INTEGRATION.md` | 7 — Hermes integration | Agent onboarding guide: custom_providers (default path), optional plugin, virtual keys, streaming/tool contract, Ollama lane, troubleshooting |
| `hermes_router_plugin/` | 7 — Hermes integration | The optional model-provider plugin package (plugin.yaml + provider.py + README) |

Earlier planning deliverables (from the approval-gate phases) live in the
conversation workspace: `hermes_repos_ranked.xlsx` (ecosystem ranking) and
`Hermes_Ecosystem_Forensic_Analysis_and_Gateway_Plan.docx` (forensic
dossier with the 9-stage migration plan, risk register and D1–D4 decision
points).

The implementation itself is a git repo (branch `stage-0-baseline`,
one revertible commit range per stage) — see the memos for commit hashes.
