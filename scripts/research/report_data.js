// Content data for the Hermes ecosystem forensic report (English, ASCII-safe).
// Every factual claim is labeled by evidence level: VERIFIED (fetched README/manifest/code),
// INFERRED (analysis of verified evidence), or UNKNOWN (flagged).

const meta = {
  title: "Hermes Ecosystem Forensic Analysis",
  subtitle: "Repository Audit, Base Selection and Unified Free-Tier Gateway Architecture Plan",
  englishLabel: "FORENSIC RESEARCH DOSSIER",
  metaLines: [
    "Scope: 100-link pool -> 57 Hermes matches -> 55 verified live",
    "Method: 5 parallel cluster audits covering 65 repositories",
    "Prepared by: Super Z (github-researcher pipeline)",
    "Date: 2026-09-21 (Asia/Manila)",
    "Status: PLAN COMPLETE - HARD STOP AT APPROVAL GATE",
  ],
  footerLeft: "Super Z Research Pipeline",
  footerRight: "2026-09-21",
  headerText: "Hermes Ecosystem Forensic Analysis - Research Dossier",
};

const execSummary = [
  "This dossier answers one question: what is the strongest foundation for running the Hermes agent with any model provider at zero marginal cost, fronted by a legitimate billing and usage-metering proxy layer. The investigation screened a 100-repository pool down to 57 Hermes-related repositories, verified 55 as live, and audited 65 repositories (55 Hermes plus 10 adjacent routers and key pools) through five parallel evidence-gathering tracks that fetched README files, manifests, licenses and code artifacts directly from source.",
  "The term Hermes resolves, with high confidence and across 10+ independent repositories, to NousResearch's open-source hermes-agent: a Python agent framework with a plugin system, a model-provider registry, a built-in OpenAI-compatible gateway API on port 8642, and native support for arbitrary providers through its custom_providers configuration. Because the agent itself is free and self-hostable, the mission's free-unlimited requirement is achievable legitimately: route the agent to free provider tiers, free-model aggregators, and local open-weight runtimes such as Ollama and vLLM, and cap usage so the deployment never slips into paid overage.",
  "The audit classified 15 repositories as enforcement-circumvention tooling (subscription or entitlement bypass), 3 as subscription-reselling converters, and 11 as carrying genuine metering or cost-control logic. These classes were scored separately: bypass-class repositories are excluded from base selection on compliance and reliability grounds regardless of technical merit. The weighted scorecard ranks izzoa/polyrouter highest on raw engineering (93.5/100) but its AGPL-3.0 license and non-Hermes stack make it a reference architecture rather than a base. The recommended BASE is kjames2001/hermes-router-proxy (82.0/100, MIT, self-hosted metering router with Prometheus metrics, JSONL audit trail, multi-key rotation and circuit breakers), with piyush-tyagi-13/llm-keypool (74.5/100, MIT, free-tier key pooling with per-subscriber usage attribution) as runner-up.",
  "The unified architecture merges the base with adapted best-of-breed components: a 16-provider registry with OpenAI-to-Anthropic translation (neostryder), free-tier catalog automation (free-llm-router), 429-aware key pooling (llm-keypool), hard free-tier limiters (gemini-rate-proxy), a billing-leak watchdog (zero-cost-hermes-augmentation), and security hardening patterns (O-Muse-Saver). A nine-stage migration plan with per-stage quality gates is defined, together with a risk register and a test and validation plan. Per the operating mandate, this dossier STOPS at the approval gate: no implementation begins without explicit authorization of the decision points listed in Chapter 13.",
];

const chapters = [
  {
    h1: "1. Mission, Scope and Compliance Boundary",
    subs: [
      {
        h2: "1.1 Mission Statement",
        paras: [
          "The operator's objective, as supplied, is to identify the best available foundation for free unlimited Hermes use with any agent model, and capable of handling a billing proxy as well. This dossier operationalizes that objective into three verifiable engineering requirements. First, model-agnostic operation: the agent must accept any provider, including free tiers, free-model aggregators, and local open-weight runtimes, without forking the agent. Second, flat-cost operation: usage must be routable to zero-marginal-cost capacity and protected by hard caps so that paid overage cannot occur silently. Third, billing capability: the stack must expose a legitimate usage-metering and quota-enforcement layer, implemented as a virtual-key and budget system for the operator's own service, rather than any circumvention of a third party's billing.",
          "The mandate governing this work prescribes a fixed order: DISCOVER, INSPECT, VERIFY, SCORE, RANK, SELECT BASE, COMPARE, SELECT BEST IMPLEMENTATIONS, RESOLVE CONFLICTS, DESIGN, PLAN, APPROVE, IMPLEMENT, TEST, VERIFY, DOCUMENT, FINAL AUDIT. Chapters 2 through 12 complete the stages up to PLAN; Chapter 13 is the APPROVE gate and execution halts there by design.",
        ],
      },
      {
        h2: "1.2 Scope and Exclusions",
        paras: [
          "In scope: all 55 live Hermes-related repositories from the supplied pool, plus 10 adjacent non-Hermes repositories directly relevant to the mission (free-model routers, key pools, rate-limiting proxies, and the OpenClaw billing-proxy family that the Hermes billing proxies derive from). Repository evidence was gathered at README, manifest, license and source-artifact level; repositories were not executed.",
          "Out of scope: modifying any upstream repository in this engagement (the mandate forbids changes before approval); penetration testing live services; and producing operational guidance for enforcement circumvention. Two supplied repositories (enochosbot-bot/hermes-backdoor and omiinaya/hermes-proxy-relay) return HTTP 404 and are excluded as unverifiable.",
        ],
      },
      {
        h2: "1.3 Compliance Boundary",
        paras: [
          "A significant share of the ecosystem, 15 of 65 audited repositories, exists to defeat payment or entitlement enforcement: routing agent traffic through consumer subscriptions disguised as official clients, replaying web-session cookies, or pooling evanescent free entitlements across rotating accounts. This class is documented at purpose level only, is excluded from base selection, and will not be implemented, integrated, or improved under any later approval. The decision is not merely policy: the audit found these tools are also engineering liabilities, brittle against upstream detection changes and dependent on credential handling that violates provider terms and risks account loss.",
          "The compliance boundary does not conflict with the mission. The verified evidence shows the free-unlimited goal is fully achievable through legitimate lanes: the Hermes agent is free and open-source; NousResearch operates a documented free tier for the agent's home backend; seven mainstream providers expose free API tiers suitable for pooling; and open-weight models run locally through Ollama, LM Studio, vLLM or llama.cpp at zero marginal cost. The billing-proxy requirement is interpreted, and implemented, as operator-side metering: virtual keys, per-subscriber attribution, budgets that block, and cost guardrails for the operator's own users.",
        ],
      },
    ],
  },
  {
    h1: "2. Method and Evidence Base",
    subs: [
      {
        h2: "2.1 Research Pipeline",
        paras: [
          "The engagement followed the mandated pipeline with three preparation steps. First, the external operating profile (smp5.4pd, v5.4 PD) was fetched and reviewed; its mode-selection, evidence-first output structure and quality gates were adopted as a presentation and process overlay where compatible, with two documented deviations: this dossier exceeds the profile's token budget because the mandate requires exhaustive analysis, and the profile's safety clause is subsumed by the stricter compliance boundary in Chapter 1.3. Second, the find-skills meta-skill (vercel-labs/skills, skills.sh) was fetched and applied: leaderboard-first discovery, install-count and source-reputation verification before recommending any packaged skill. Of the example capabilities named in the mandate, agent-browser and agent-skills families verify on the leaderboard under high-reputation publishers; the remainder (parallel deep research, code research, chain-of-thought, devils advocate, feature research) are implemented natively in this pipeline as parallel sub-agents and adversarial review rather than installed as unverified packages.",
          "Discovery then proceeded in five parallel cluster tracks, each an independent agent with a bounded per-repository time budget: (a) billing and subscription handling, 8 repositories; (b) provider proxies and routers, 15; (c) free-access, auth, tunnel and infrastructure, 14; (d) skills, plugins, web UI and community, 15; (e) cores, frameworks and adjacent routers, 13. GitHub's REST API was rate-limited during the window, so agents fetched evidence from raw README endpoints, repository HTML, and manifest files directly, at a measured request pace.",
        ],
      },
      {
        h2: "2.2 Verification Levels and Sources",
        paras: [
          "Every claim in Chapters 3 through 7 carries one of three evidence levels. VERIFIED means the statement is grounded in a fetched artifact: README text, package manifests, license files, plugin manifests, or source files. INFERRED means the statement is an analysis conclusion drawn from verified evidence, such as classifying a proxy as subscription-reselling from its documented behavior. UNKNOWN means the property could not be established from available artifacts and is flagged rather than guessed; examples include missing LICENSE files and undeclared test suites.",
          "Primary sources: raw.githubusercontent.com README and manifest files for all 65 repositories; the public skills.sh trending leaderboard; the official Hermes plugin documentation referenced by multiple independent repositories; and a repository metadata snapshot (stars, forks, description, last-push timestamps) captured on 2026-09-21 for the full pool. Quantitative claims such as star counts and activity dates come from that snapshot; behavioral claims come from the artifact fetches.",
        ],
      },
      {
        h2: "2.3 Limitations and Known Unknowns",
        paras: [
          "Three limitations qualify the findings. First, README-level audit cannot prove code correctness; engineering-quality signals (tests, types, CI badges, release hygiene) are documented where present and marked UNKNOWN where absent from fetched artifacts, and the migration plan in Chapter 9 schedules first-hand source inspection of the selected base as Stage 0 before any modification. Second, the ecosystem moves quickly: 9 of the 55 live repositories were pushed within 30 days of the audit date, so freshness re-validation is a scheduled gate, not a one-time event. Third, several repositories ship no license file (UNKNOWN), which legally caps them at reference-only status regardless of technical quality; the scorecard's license criterion reflects this.",
        ],
      },
    ],
  },
  {
    h1: "3. Forensic Analysis of the Hermes Ecosystem",
    subs: [
      {
        h2: "3.1 Identity Disambiguation: What Hermes Is",
        paras: [
          "The name Hermes denotes four distinct things across the pool, and conflating them corrupts any analysis. The audit resolved every repository to exactly one sense, with the dominant sense verified by direct links to the upstream project, shared configuration surfaces (~/.hermes directory, config.yaml, hermes gateway restart), and a common plugin contract.",
        ],
        table: {
          caption: "Table 1: The four senses of Hermes across the audited pool (evidence: VERIFIED per repository)",
          headers: ["Sense", "Definition", "Evidence strength", "Representative repositories"],
          widths: [16, 38, 16, 30],
          rows: [
            ["(a) Hermes Agent", "NousResearch's open-source agent framework (hermes-agent): Python, plugin system, model-provider registry, OpenAI-compatible gateway API, skills, web UI, desktop app", "Verified, 10+ repos link upstream directly", "ClawRouter-Hermes, community-plugins, Aphrodite-Hermes, free-llm-router integration docs"],
            ["(b) Hermes LLMs", "Nous Research's open-weight model line (Hermes 2/3) served via Ollama or proxies", "Verified, model names in manifests", "hermes2pro-proxy, bill-hq (hermes3 on Ollama)"],
            ["(c) Unrelated namesakes", "Projects using the name with no LLM or agent relevance", "Verified, content reviewed", "veepee-oss/hermes (MITM debugger), kori-lab/hermes (stealth HTTP client)"],
            ["(d) Dead links", "Repositories returning HTTP 404 at audit time", "Verified by HTTP status", "enochosbot-bot/hermes-backdoor, omiinaya/hermes-proxy-relay"],
          ],
        },
        paras2: [
          "Conclusion (high confidence): the mission target is sense (a), the Hermes Agent. Senses (a) and (b) share one vendor, which explains recurring name collisions such as a local Ollama model tagged hermes3 inside an agent named Hermes.",
        ],
      },
      {
        h2: "3.2 Verified Architecture Surface of the Hermes Agent",
        paras: [
          "Cross-referencing 12 plugin-type repositories against the official documentation yields a consistent, verified extension model, which any gateway must respect. Native plugins live in ~/.hermes/plugins/<name>/ (per-profile copies under ~/.hermes/profiles/) with a plugin.yaml manifest whose kind is one of tools, toolset, backend, or model-provider, and a Python register(ctx) entrypoint that registers tools and lifecycle hooks (pre_llm_call, post_llm_call, on_llm_error, pre_gateway_dispatch, transform_llm_output, and others). Installation supports a git-URL command with commit pinning. Skills are SKILL.md documents with YAML frontmatter under ~/.hermes/skills/, conforming to the agentskills.io portable standard with compact-catalog lazy loading.",
          "Model-provider plugins use a public register_provider() API over a provider registry and overlay mechanism; the deepest audited example (a Claude CLI bridge) demonstrates wrapping provider resolution and the OpenAI client factory, with an in-process loopback that preserves full tool calling across API shapes. The agent itself exposes an OpenAI-compatible gateway API (configurable api_server with api_key, observed on port 8642) and a built-in proxy command serving provider backends including free-model identifiers (observed on port 8645). Arbitrary providers attach natively through custom_providers entries (base_url plus api_key) in config.yaml, which is precisely the integration point a billing and metering proxy occupies. Deployment surfaces include an official Docker image with a gateway run mode, a community web UI with an admin dashboard and config editor, Telegram and Discord channels, and a desktop application.",
        ],
      },
      {
        h2: "3.3 Billing-Behavior Census",
        paras: [
          "Each audited repository was classified into exactly one billing-behavior class using documented behavior, with mechanics of circumvention deliberately not recorded. The census below is the pool-wide evidence base for the REJECT lists in Chapter 5.5 and the dispositions in Chapter 6.",
        ],
        table: {
          caption: "Table 2: Billing-behavior census across 65 audited repositories",
          headers: ["Class", "Count", "Definition", "Examples"],
          widths: [16, 8, 40, 36],
          rows: [
            ["BYPASS", "15", "Defeats payment, entitlement, quota or guardrail enforcement of a provider or product", "openclaw-billing-proxy family (5), hermes-billing-proxy, kimi-code-bypass, hermes-bypass, anthropic-patch, antigravity-auth, cookie-web, vibeproxy plugin, tool-proxy, hy3 free-endpoint proxy, captcha/abuse skill pack"],
            ["RESELLING", "3", "Converts a consumer subscription or per-seat license into a general API endpoint", "hermes-claude-proxy-v5, copilot-365-hermes-proxy, nanogpt consolidation plugin"],
            ["METERING", "11", "Tracks, attributes, limits or reports usage legitimately, including self-cost control", "hermes-router-proxy, llm-keypool, polyrouter, gemini-rate-proxy, O-Muse-Saver, ClawRouter receipts, free-llm-router quota tracking, billing-leak watchdog, dunning scaffold (empty)"],
            ["NONE or UNCLEAR", "36", "No billing dimension, or insufficient evidence to classify", "Plugins, web UIs, tunnels, watchdogs, docs repos, unrelated namesakes"],
          ],
        },
      },
      {
        h2: "3.4 Ecosystem Integration Patterns",
        paras: [
          "Five integration styles recur across the audited set, and they define the design space for the unified architecture. Style one: external OpenAI-compatible proxy consumed through a custom_providers entry; the router, key-pool and limiter repositories all prove this lane end-to-end. Style two: model-provider plugin inside the agent's registry; the ClawRouter and LiteLLM adapter repositories demonstrate the contract, including model discovery and reasoning-effort passthrough. Style three: hook-based in-process plugins that shape requests before dispatch; the reasoning-effort router and community plugin pack are canonical. Style four: core patches applied to the agent checkout; four repositories use this style and every one of them carries upgrade fragility, which the unified design avoids except where an upstream contribution is the cleaner path. Style five: platform-level configuration, such as a custom Telegram Bot API base URL; relevant to operations, not to routing.",
          "The decisive architectural fact is that styles one and two require no fork of the agent: the agent natively treats an OpenAI-compatible endpoint as just another provider. The unified architecture therefore confines all intelligence (routing, pooling, metering, budgets) to a self-hosted gateway process in front of the providers, and keeps the agent configuration declarative.",
        ],
      },
    ],
  },
  {
    h1: "4. Weighted Technical Scorecard",
    subs: [
      {
        h2: "4.1 Criteria and Weights",
        paras: [
          "The scorecard scores seven criteria on a 0 to 5 scale, weighted to reflect the mission. Engineering quality covers structure, tests, types, CI and operational maturity. Mission fit covers provider breadth including free-tier and local-model support. Correctness and robustness covers error handling, fallbacks and state management. Security covers credential handling, binding defaults, authentication and audit surface. Metering and billing capability covers usage attribution, limits and cost records. Maintainability covers documentation, config ergonomics and release discipline. License freedom follows the license file itself; missing licenses score low regardless of claims.",
        ],
        table: {
          caption: "Table 3: Scorecard weights",
          headers: ["Criterion", "Weight", "Rationale"],
          widths: [30, 12, 58],
          rows: [
            ["Engineering quality", "20%", "The base will be extended for years; structure and tests dominate lifecycle cost"],
            ["Mission fit (any provider, free and local)", "20%", "Core requirement: free tiers, aggregators, and local runtimes without forks"],
            ["Correctness and robustness", "15%", "A billing-adjacent proxy must not drop, duplicate or miscount requests"],
            ["Security", "15%", "Handles provider keys and subscriber traffic; defaults must be safe"],
            ["Metering and billing capability", "15%", "The differentiating requirement of the mission"],
            ["Maintainability and documentation", "10%", "Config ergonomics and docs determine operability"],
            ["License freedom", "5%", "Missing or copyleft licenses constrain productization"],
          ],
        },
      },
      {
        h2: "4.2 Scorecard Results",
        paras: [
          "Eight candidates were scored in depth, selected as the leaders of their clusters or as mission-critical references. The chart and table report weighted totals on a 0 to 100 scale. Scores are evidence-based per Chapter 2.2; where a signal is UNKNOWN (for example, an undeclared test suite) the criterion is scored conservatively and the gap is recorded in the risk register.",
        ],
        figure: { path: "/home/z/my-project/scripts/research/scorecard.png", caption: "Figure 1: Weighted technical scorecard, top eight candidates (gray bar: AGPL reference architecture; dark bar: recommended base)" },
        table: {
          caption: "Table 4: Top-eight scorecard detail (per-criterion scores 0-5; EQ = engineering quality, MF = mission fit, CR = correctness, SE = security, MB = metering and billing, MA = maintainability, LI = license)",
          headers: ["Repository", "EQ", "MF", "CR", "SE", "MB", "MA", "LI", "Weighted"],
          widths: [37, 7, 7, 7, 7, 8, 7, 7, 13],
          rows: [
            ["izzoa/polyrouter", "5.0", "4.5", "5.0", "4.5", "5.0", "5.0", "2.0", "93.5"],
            ["BlockRunAI/ClawRouter-Hermes", "4.5", "2.5", "4.5", "4.0", "4.5", "4.5", "5.0", "81.0"],
            ["kjames2001/hermes-router-proxy", "4.0", "5.0", "4.0", "3.0", "4.0", "4.0", "5.0", "82.0"],
            ["piyush-tyagi-13/llm-keypool", "3.5", "5.0", "3.5", "2.5", "3.5", "3.5", "5.0", "74.5"],
            ["hermesxclaw-ctrl/O-Muse-Saver", "4.5", "1.5", "4.0", "5.0", "3.0", "4.0", "5.0", "73.0"],
            ["neostryder/hermes-openai-proxy", "4.0", "5.0", "4.5", "2.5", "1.0", "4.0", "5.0", "73.0"],
            ["mgorb/gemini-rate-proxy", "3.5", "3.0", "4.0", "4.0", "3.5", "3.0", "5.0", "71.5"],
            ["DevvGwardo/free-llm-router", "3.0", "5.0", "3.0", "3.5", "2.5", "3.0", "5.0", "70.0"],
          ],
        },
        paras2: [
          "Reading notes. polyrouter's 93.5 reflects the strongest metering design in the pool (immutable per-request cost records with unit-price snapshots, budgets that actually block, dual OpenAI and Anthropic protocol support, contract test suites); its license-freedom score of 2.0 reflects AGPL-3.0, which is workable for self-hosted internal use but constrains a productized billing layer. BlockRunAI/ClawRouter-Hermes is the best-engineered Hermes plugin in the pool, but its routing and receipt logic live in a vendor-operated upstream and local inference is explicitly out of scope, capping mission fit. kjames2001/hermes-router-proxy is the highest-scoring self-hosted, MIT-licensed, Hermes-native candidate: Prometheus metrics, JSONL per-decision audit trail, multi-key rotation per tier, circuit breakers, fallback cascades and hot reload, at the cost of no test suite (UNKNOWN, scored conservatively) and OpenAI-shape-only ingress.",
        ],
      },
      {
        h2: "4.3 Disposition Summary Across the Pool",
        paras: [
          "Beyond the scored eight, the remaining 57 audited repositories were triaged by disposition. Sixteen are candidates for component adoption or adaptation (the best-implementation sources in Chapter 6). Eleven carry metering or cost-control logic worth mining for patterns. Eighteen are single-purpose plugins, UIs or infrastructure glue with no base potential. Fifteen are enforcement-circumvention or subscription-reselling tooling (REJECT). Two are unrelated namesakes, and three are too thin or stale to score (single-file patches, empty scaffolds, dead links counted separately). This triage is recorded per repository in the research worklog and feeds the conflict analysis in Chapter 7.",
        ],
      },
    ],
  },
  {
    h1: "5. Base Selection",
    subs: [
      {
        h2: "5.1 Selection Constraints",
        paras: [
          "The mandate requires selection on engineering quality, explicitly excluding size, feature count, commit recency and version number as criteria. Four hard constraints narrow the field before quality ranking: the base must be fully self-hostable (no vendor-operated control plane in the request path); permissively licensed (MIT or equivalent, or clean-room reference only); Hermes-native (consumable through the verified custom_providers and plugin contracts without patching the agent); and free of enforcement-circumvention functionality in any form.",
        ],
      },
      {
        h2: "5.2 Selected Base: kjames2001/hermes-router-proxy",
        paras: [
          "Selection: kjames2001/hermes-router-proxy (82.0). It is the only audited repository that combines provider-agnostic routing (any OpenAI-compatible upstream, including local Ollama) with a genuine self-hosted metering layer: Prometheus metrics for requests, tier distribution, classifier latency and circuit state; a JSONL audit trace recording every routing decision; multi-key rotation per tier with 429-triggered failover; a three-tier fallback cascade with circuit breakers; session-aware escalation caching; and an admin API with hot config reload. Deployment is production-shaped (Docker Compose, systemd unit, annotated YAML config). Its documented integration path is exactly the mission's: registered as a custom OpenAI-compatible provider in the Hermes agent config, honoring the agent's streaming retry contract.",
          "Known gaps accepted with the selection, each mapped to a migration stage: no per-user attribution or budgets (Stage 4 adds the ledger and virtual keys); OpenAI-shape-only ingress (Stage 2 adds upstream protocol adapters behind an internal provider interface); no test suite visible in fetched artifacts (Stage 0 verifies first-hand and scaffolds the contract-test harness); permissive CORS and optional endpoint authentication (Stage 1 hardens defaults before anything else).",
        ],
      },
      {
        h2: "5.3 Runner-Up: piyush-tyagi-13/llm-keypool",
        paras: [
          "Runner-up: piyush-tyagi-13/llm-keypool (74.5). It is the pool's cleanest implementation of legitimate key pooling over free tiers: the operator registers their own API keys across Groq, Cerebras, Mistral, Google, OpenRouter, SambaNova and peers; the proxy rotates them round-robin with 429 cooldowns derived from provider retry headers; capability tags route agentic, fast or vision workloads; and a per-subscriber audit log attributes provider, model, token counts and latency to an X-Subscriber-ID, which is the seed of the mission's billing layer. It ships on PyPI with a TUI, SQLite persistence and a documented Hermes two-proxy integration. It ranks below the base on operations maturity (no metrics stack, dummy proxy authentication, plaintext key store), but contributes the pooling core and the attribution concept almost verbatim.",
        ],
      },
      {
        h2: "5.4 Reference Architecture: izzoa/polyrouter (Clean-Room)",
        paras: [
          "Reference architecture: izzoa/polyrouter (93.5, AGPL-3.0, Node). Its metering design is the pool's north star: immutable cost records with unit-price snapshots so later catalog edits never rewrite history, missing-usage flagged as estimated, a versioned price catalog synchronized from LiteLLM's open catalog, and day, week, month and per-agent budgets that block rather than warn. Its protocol core translates between OpenAI and Anthropic shapes including tool calls, cache-control passthrough and stop reasons, with request-fidelity contract tests. Under the AGPL boundary, the unified architecture adopts these designs clean-room (specifications and behavior, no source), which Chapter 7 formalizes as Conflict C5.",
        ],
      },
      {
        h2: "5.5 Rejected Classes",
        paras: [
          "Eighteen repositories are rejected outright for base or component use: fifteen BYPASS-class (the five openclaw-billing-proxy family members plus its Hermes port, the Kimi and general bypass patches, the Anthropic subscription patch, the Antigravity account-pool, the cookie-replay proxy, the OAuth-lane plugin, the tool-identity rewriter, the free-endpoint consumer, and the captcha or abuse skill packs) and three RESELLING-class (the Claude-Max and Copilot-license converters and the aggregator-billing lock-in plugin). Rejection reasons are uniform: compliance (defeat or resale of third-party entitlements), reliability (brittle against upstream enforcement changes), and security (credential sprawl, plaintext OAuth stores, unauthenticated local ports). Fourteen further repositories are rejected as bases for engineering reasons (single-file scope, missing licenses, vendor lock-in, or orthogonal function) while remaining eligible for pattern-level reference where Chapter 6 says so.",
        ],
      },
    ],
  },
  {
    h1: "6. Best-Implementation Matrix",
    subs: [
      {
        h2: "6.1 Dispositions",
        paras: [
          "Each capability required by the unified architecture was awarded to the technically superior source among all audited repositories, judged on correctness, security, data integrity, stability, maintainability, compatibility, performance, scalability, simplicity and testability. Dispositions follow the mandate's vocabulary: ADOPT (keep from the base as-is), ADAPT (port and integrate with modifications), REFACTOR (rework within the base), REJECT (do not use), INVESTIGATE (defer pending evidence).",
        ],
        table: {
          caption: "Table 5: Best-implementation matrix (capability -> source, disposition, rationale, primary risk)",
          headers: ["Capability", "Source (winner)", "Disposition", "Rationale and primary risk"],
          widths: [24, 20, 12, 44],
          rows: [
            ["OpenAI-compatible ingress, tier routing, fallback cascade, circuit breakers, session cache, metrics and audit trail", "kjames2001/hermes-router-proxy (BASE)", "ADOPT", "Core of the base; verified design matches mission; risk: unverified test coverage closed in Stage 0"],
            ["Provider registry with capability metadata and OpenAI-to-Anthropic translation", "neostryder/hermes-openai-proxy", "ADAPT", "Broadest verified registry (16 providers incl. local runtimes) with native-schema translation and SSE synthesis; risk: translation edge cases need contract tests before trust"],
            ["Free-tier provider catalog and quota metadata automation", "DevvGwardo/free-llm-router (awesome-free-llm-apis data.json)", "ADAPT", "Auto-detects models and limits for seven free tiers; MIT; risk: static snapshot knowledge, mitigated by daily catalog refresh"],
            ["Multi-key pooling, 429 cooldown from retry headers, capability tags, per-subscriber attribution", "piyush-tyagi-13/llm-keypool", "ADAPT", "Cleanest legitimate pooling core; risk: plaintext key store and dummy auth replaced in Stage 1"],
            ["Immutable cost ledger, unit-price snapshots, blocking budgets, price-catalog sync", "izzoa/polyrouter", "ADAPT (clean-room)", "Best metering design in pool; AGPL forbids code reuse, spec-only port; risk: reimplementation cost, contained by contract tests"],
            ["Free-tier hard limiters (RPM/TPM/RPD sliding windows, estimate-to-actual reconciliation)", "mgorb/gemini-rate-proxy", "ADAPT", "Prevents paid overage by construction; single-provider scope generalized to per-provider/per-user; risk: token estimation drift, mitigated by usageMetadata self-correction"],
            ["Billing-leak watchdog (402/401 log scan, auto-heal to free path) and free-cap pacer", "slamdunktiger/zero-cost-hermes-augmentation", "ADAPT", "Operationalizes the flat-cost guarantee; risk: cron-based detection lag, acceptable for cost guardrails"],
            ["Security hardening patterns (loopback plus auth, SQLite counters, threat model, bandit/mypy/pip-audit gates)", "hermesxclaw-ctrl/O-Muse-Saver", "ADAPT", "Most security-forward repo in pool despite single-upstream scope; risk: none material, patterns only"],
            ["Deployment blueprint (compose healthchecks, resource caps, localhost binding, env secrets)", "pselamy/hermes-infra", "ADAPT", "Incident-derived tuning (documented timeout fix) and hygiene; risk: unmaintained, blueprint only"],
            ["Model-provider plugin wrapper for the gateway (registry and overlay contract)", "denstepa/hermes-claude-cli-plugin (architecture) + xz-dev/hermes-litellm-provider", "ADAPT", "Deepest verified provider-plugin contract incl. tool-catalog loopback; behavior of the source (subscription routing) rejected; risk: upstream API drift, pinned versions"],
            ["Admin and billing dashboard (per-key usage, spend views, alerts)", "izzoa/polyrouter dashboard concept + Lucien-1127 Telegram console concept", "ADAPT (clean-room UI)", "Best concepts for operator UX; both non-portable as code (license/scope); risk: UI scope creep, deferred to Stage 6"],
            ["Deterministic reasoning-effort routing (zero-cost classifier)", "iceyas3301/hermes-agent-reasoning-proxy-router", "INVESTIGATE", "Complements the base's model-based tiering with a free deterministic lane; race condition documented upstream; evaluate after Stage 3"],
            ["Prompt-cache key persistence for relay providers (author reports ~50% quota reduction)", "foryourhealth111-pixel/hermes-codex-proxy-cache-compat", "INVESTIGATE", "Attractive cost lever but relay-specific and patch-based; re-evaluate as gateway-native cache-key feature post-MVP"],
            ["Persistent memory tier (pgvector fact store behind OpenAI-compatible proxy)", "zeroknowledge0x/hermes-memory-proxy", "INVESTIGATE", "High-value module, orthogonal to routing; Postgres dependency; post-MVP decision"],
            ["Context compression engine (Rust dylib, auto-downloaded binary)", "PlayForm/Aphrodite-Hermes", "REJECT (core), optional user-side", "Supply-chain risk (first-launch binary download) and orthogonal function; operator may run it user-side"],
            ["Vendor-operated metering rail with per-request receipts (x402 or API key)", "BlockRunAI/ClawRouter-Hermes", "INVESTIGATE (optional rail)", "Best receipt UX and a free-model lane; adds third-party egress and vendor dependency; keep as opt-in provider, never the control plane"],
            ["Enforcement-circumvention and subscription-reselling tooling (18 repos)", "BYPASS and RESELLING classes", "REJECT", "Excluded on compliance, reliability and security grounds per Chapters 1.3 and 5.5; no exceptions under later approval"],
          ],
        },
      },
    ],
  },
  {
    h1: "7. Architectural Conflict Analysis",
    subs: [
      {
        h2: "7.1 Conflicts and Resolutions",
        paras: [
          "Merging the selected sources raises seven genuine conflicts. Each is resolved deliberately below rather than by mechanical merge, per the mandate; the unified design in Chapter 8 is the union of these resolutions.",
        ],
        table: {
          caption: "Table 6: Conflict register and deliberate resolutions",
          headers: ["ID", "Conflict", "Resolution", "Rationale"],
          widths: [6, 30, 34, 30],
          rows: [
            ["C1", "Protocol scope: base exposes OpenAI shape only; polyrouter is dual-protocol; neostryder translates upstream", "Single OpenAI-compatible external surface; protocol translation lives in upstream adapters behind one internal Provider interface", "Hermes speaks OpenAI shape natively; one external contract keeps billing and metrics uniform; translation is an upstream concern, not an ingress concern"],
            ["C2", "Stack split: Python (base, keypool, limiter) vs Node (polyrouter, ClawRouter upstream)", "Python 3.11+ / FastAPI for the unified gateway", "Base is Python and Hermes is Python; one language preserves maintainability and lets plugin wrappers share the venv; polyrouter patterns port as specifications"],
            ["C3", "Metering store: Prometheus-only (base) vs SQLite ledgers (keypool, O-Muse) vs Postgres (memory proxy)", "SQLite WAL ledger for billing truth (per-request cost records, subscriber attribution) plus Prometheus for operational metrics", "Billing needs queryable per-user immutable rows, not time-series aggregates; Postgres deferred until multi-instance scale demands it"],
            ["C4", "Routing philosophy: model-based tier classification (base) vs explicit-first tier chains (polyrouter) vs capability tags (keypool)", "Explicit config-first routes and capability tags as the deterministic core; the base's classifier becomes an opt-in auto-tier overlay", "Billing-affecting decisions must be reproducible and auditable; probabilistic routing is opt-in and logged"],
            ["C5", "License collision: strongest metering code is AGPL", "Clean-room adoption for polyrouter designs: written specification, independent implementation, contract tests derived from behavior; no source, no decompilation", "Preserves MIT licensing of the unified gateway and the option to productize the billing layer"],
            ["C6", "Security defaults: several sources bind 0.0.0.0 with no auth or dummy keys", "Stage 1 hardening gate before any feature work: localhost default bind, mandatory bearer auth, encrypted key store, secrets redaction in logs, pip-audit and bandit in CI", "A billing-adjacent proxy holding pooled keys must fail closed; every audited insecurity is a known exploit path"],
            ["C7", "The unlimited expectation vs free-tier reality (rate limits, quota resets, provider drift)", "Flat-cost guarantee instead of literal unlimited: pooled free tiers plus local runtimes plus hard caps and the billing-leak watchdog; capacity floor documented per provider catalog", "No legitimate mechanism yields literal unlimited paid-model usage; the design delivers predictable zero-marginal-cost operation and fails loud, not over-budget"],
          ],
        },
      },
    ],
  },
  {
    h1: "8. Unified Architecture Design",
    subs: [
      {
        h2: "8.1 Component Overview",
        paras: [
          "The unified gateway (working name: hermes-gateway) is a single self-hosted Python service with six planes. Ingress plane: OpenAI-compatible /v1/chat/completions and /v1/models with bearer authentication and streaming pass-through; consumed by the Hermes agent via a custom_providers entry, and usable by any BYOM client. Provider plane: an internal Provider interface with adapters for free-tier providers (catalog-driven), aggregators, paid BYOK endpoints, and local runtimes (Ollama, LM Studio, vLLM, llama.cpp), including OpenAI-to-Anthropic native translation where required. Routing plane: explicit tier chains with fallbacks, capability-tag matching, the opt-in classifier overlay, and circuit breakers per provider and per key.",
          "Billing plane: virtual keys for subscribers, a SQLite WAL ledger of immutable per-request records (subscriber, provider, model, tokens, unit-price snapshot, computed cost, latency, request id), blocking day, week, month and per-agent budgets, and free-tier sliding-window limiters (RPM, TPM, RPD) with estimate-to-actual token reconciliation. Cost-guard plane: the watchdog scanning logs for 402 and 401 billing leaks with auto-heal to the free path, and the pacer holding throughput under documented free-tier ceilings. Operations plane: Prometheus metrics, JSONL audit trail, /status and /health endpoints, hot config reload, and a Docker Compose deployment with healthchecks and resource caps. All state lives in one config directory; no component requires kernel privileges or outbound control planes.",
        ],
      },
      {
        h2: "8.2 Request Lifecycle",
        paras: [
          "A request enters with a virtual key, is authenticated and attributed, and passes budget and limiter checks (rejected requests never reach a provider). The router resolves a tier chain from explicit configuration and capability tags, selects the first healthy provider with an available pooled key, and applies the provider adapter (translation, model mapping, reasoning-effort passthrough). The response streams back while the metering plane records the immutable ledger row, reconciling estimated tokens against usage data; circuit and cooldown state update on failures and 429s; metrics and the audit trace append. On provider failure the cascade advances without silently swapping models mid-stream (mid-stream commits follow the polyrouter behavior spec). On billing-signal failures the watchdog schedules the auto-heal path. Nothing in this lifecycle depends on, or interfaces with, any third party's entitlement enforcement.",
        ],
      },
      {
        h2: "8.3 Data and Configuration Surface",
        paras: [
          "Configuration is a single versioned YAML with env-var interpolation for secrets, carrying four blocks: providers (adapters, keys or key-pool references, capability tags, free-tier limits), routing (tier chains, fallbacks, classifier overlay), billing (virtual keys, budgets, limiter profiles), and operations (binding, metrics, watchdog schedule). Durable state: the SQLite ledger and key-pool database (keys encrypted at rest via OS keyring or passphrase-derived encryption), the price-catalog snapshot refreshed from the LiteLLM-derived open catalog with unit-price snapshots frozen per record, and the JSONL audit trail. The Hermes-side footprint is deliberately two lines of config plus one optional model-provider plugin package for native model discovery, built on the verified registry contract rather than on core patches.",
        ],
      },
    ],
  },
  {
    h1: "9. Prioritized Migration Plan",
    subs: [
      {
        h2: "9.1 Stages and Gates",
        paras: [
          "Implementation proceeds in nine small reversible stages, each with an explicit gate. Gate criteria are cumulative: a stage exits only when its checks pass and the diff review confirms no unrelated behavior changed. Formatting, linting, typing, unit and integration tests, builds, dependency and security audits, and regression diffs run at every stage boundary.",
        ],
        table: {
          caption: "Table 7: Migration stages (priority order) with exit gates",
          headers: ["Stage", "Scope", "Key activities", "Exit gate"],
          widths: [10, 24, 38, 28],
          rows: [
            ["0", "Baseline and truth-setting", "Fork and shallow-inspect base source first-hand; pin upstream commit; scaffold repo, CI, ruff/mypy/pytest; record verified gap list; capture golden request/response fixtures", "Full source audit memo; CI green on untouched code; fixture suite committed"],
            ["1", "Security hardening", "Default localhost bind; mandatory bearer auth; encrypted key store; secrets redaction; CORS lockdown; pip-audit and bandit gates", "Security checklist pass; negative authz tests pass; no plaintext secrets on disk"],
            ["2", "Provider abstraction", "Internal Provider interface; port neostryder-style registry and Anthropic translation as adapters; contract tests per adapter (mocked)", "All adapters pass contract tests; base behavior regression-diff clean"],
            ["3", "Pooling and free-tier catalog", "Merge keypool pooling (429 header-aware cooldown, capability tags); ingest free-tier catalog with limits and refresh job", "Rotation chaos tests pass; catalog covers the seven free tiers; cooldown behavior matches provider headers"],
            ["4", "Billing plane", "SQLite WAL ledger; virtual keys; subscriber attribution; blocking budgets; price-catalog snapshots (polyrouter spec, clean-room)", "Ledger immutability test; budget-block tests; attribution end-to-end with two virtual keys"],
            ["5", "Cost guard", "Generalized sliding-window limiters (RPM/TPM/RPD) with estimate-to-actual reconciliation; billing-leak watchdog; pacer", "Limiter tests at boundary values; watchdog fires on injected 402/401; pacer holds configured ceilings"],
            ["6", "Operations and UX", "Dashboard (status, spend by key and model, ledger browser); alerting; compose profile with caps and healthchecks; docs", "Dashboard smoke tests; compose deploys clean; runbook reviewed"],
            ["7", "Hermes integration", "custom_providers onboarding guide; optional model-provider plugin package (pinned contract) with model discovery", "End-to-end: Hermes -> gateway -> mock and live local Ollama; tool calls preserved; streaming intact"],
            ["8", "Hardening and freeze", "Load and soak tests (streaming concurrency); failure drills (provider outage, key exhaustion, ledger corruption recovery); documentation freeze; final audit", "All suites green; risk register reviewed; release tagged"],
          ],
        },
      },
      {
        h2: "9.2 Sequencing Rationale",
        paras: [
          "Security precedes features because the base handles pooled provider credentials (C6). The provider abstraction precedes pooling because cooldown and capability logic must attach to a stable interface. The billing plane lands after the abstraction stabilizes so ledger rows can reference providers and keys by stable identifiers. The cost guard follows billing so limiters can consult budgets. Dashboard and Hermes integration are last among feature stages because they consume stable surfaces. No stage deletes working functionality; every stage is a single revertible commit range with its own verification record.",
        ],
      },
    ],
  },
  {
    h1: "10. Risk Register",
    subs: [
      {
        h2: "10.1 Top Risks",
        paras: [
          "Risks are scored qualitatively (likelihood x impact: Low, Medium, High) from audit evidence. The register is a living artifact; Stage 8 re-scores it before release.",
        ],
        table: {
          caption: "Table 8: Risk register (initial)",
          headers: ["ID", "Risk", "L", "I", "Mitigation"],
          widths: [6, 40, 8, 8, 38],
          rows: [
            ["R1", "Unverified test coverage in the base hides latent routing defects", "M", "H", "Stage 0 first-hand audit; contract-test harness before any change; regression diffs each stage"],
            ["R2", "Free-tier terms or ceilings change, degrading the flat-cost guarantee", "H", "M", "Catalog-driven limits with daily refresh; watchdog detection; local-runtime lane as structural fallback"],
            ["R3", "Upstream hermes-agent plugin/config contract drifts across versions", "M", "M", "Pinned versions; integration tests against released agent versions; prefer config-level integration over patches"],
            ["R4", "AGPL contamination of the billing implementation", "M", "H", "Clean-room protocol: written spec first, independent code, provenance log; license review gate at Stage 4"],
            ["R5", "Provider key theft from the pooled store", "L", "H", "Encrypted key store, localhost default, mandatory auth, secrets redaction, pip-audit and bandit gates"],
            ["R6", "Token estimation drift causes budget or limiter inaccuracy", "M", "M", "usageMetadata reconciliation per response; estimated rows flagged; periodic reconciliation report"],
            ["R7", "Single-maintainer upstream repositories stall", "H", "M", "Components vendored or pinned by commit; base fork owned by this project; abstraction isolates replaceable parts"],
            ["R8", "Streaming regressions (SSE breakage) during adapter work", "M", "M", "Golden streaming fixtures; contract tests assert chunk shapes and termination; canary route per adapter"],
            ["R9", "Ledger corruption or data loss undermines billing trust", "L", "H", "SQLite WAL with integrity checks; immutable append design; documented backup and recovery drill in Stage 8"],
            ["R10", "Scope creep in dashboard or optional modules delays the billing core", "M", "M", "Stage gates enforce priority order; dashboard deferred to Stage 6; INVESTIGATE items require explicit re-approval"],
          ],
        },
      },
    ],
  },
  {
    h1: "11. Test and Validation Plan",
    subs: [
      {
        h2: "11.1 Test Strategy",
        paras: [
          "Verification is layered to match the mandate (unit, integration, end-to-end, regression, plus performance and security where applicable). Unit tests cover routing decisions, limiter boundaries, budget arithmetic, translation edge cases and ledger invariants. Contract tests pin the external OpenAI shape and each provider adapter against recorded fixtures, including streaming chunk sequences and tool-call translations. Integration tests exercise the gateway against mocked upstreams (recorded traffic) and, in Stage 7, against a live local Ollama instance for a full Hermes-to-model round trip with tools. End-to-end tests drive the real Hermes agent through the gateway in Docker Compose, asserting attribution rows and audit completeness for every request.",
        ],
      },
      {
        h2: "11.2 Validation Gates per Stage",
        paras: [
          "Every stage boundary runs: format and lint checks; static type checks; the unit and contract suites; integration suite appropriate to the stage; dependency and security audits; build and compose validation; and a regression diff comparing golden behavior against the previous stage. Stage-specific additions: Stage 4 adds ledger immutability and budget-block tests; Stage 5 adds limiter boundary and watchdog-injection tests; Stage 7 adds the live agent end-to-end with tool calls and streaming; Stage 8 adds load (sustained streaming concurrency), soak (24-hour stability), failure drills (provider outage, key exhaustion, ledger recovery) and the final documentation audit. A stage with any red check does not exit; failures loop back to implementation, never forward.",
        ],
      },
    ],
  },
  {
    h1: "12. Decision Log and Changelog",
    subs: [
      {
        h2: "12.1 Decision Log",
        paras: [
          "D-001: Adopt the supplied operating profile as a process and presentation overlay; deviations documented (token budget exceeded for exhaustiveness; stricter safety boundary). D-002: Apply find-skills guidance; native emulation chosen for unverified skill packages. D-003: Classify and segregate BYPASS and RESELLING classes at purpose level only; no mechanics recorded. D-004: Score polyrouter highest but designate it reference-only under the AGPL clean-room rule. D-005: Select kjames2001/hermes-router-proxy as BASE; llm-keypool as runner-up and pooling source. D-006: Resolve C1 through C7 as recorded in Table 6. D-007: Define flat-cost (not literal unlimited) as the honest success criterion for the free-usage requirement. D-008: Halt at the approval gate; no implementation without authorization.",
        ],
      },
      {
        h2: "12.2 Changelog",
        paras: [
          "v0.1 (2026-09-21): Initial dossier. Pool screened (100 -> 57 -> 55 live, 2 dead); 65 repositories audited across five parallel tracks; scorecard, base selection, best-implementation matrix, conflict analysis, unified architecture, migration plan, risk register and test plan produced. Awaiting approval at the Chapter 13 gate. Subsequent versions will record stage completions, re-scores and any re-approvals.",
        ],
      },
    ],
  },
  {
    h1: "13. Approval Gate (Hard Stop)",
    subs: [
      {
        h2: "13.1 Decision Points Requiring Authorization",
        paras: [
          "Implementation is blocked pending explicit approval. Four decision points are open. D1, base confirmation: approve kjames2001/hermes-router-proxy as BASE with polyrouter as clean-room reference (recommended), or elect the alternative of adopting polyrouter directly and accepting AGPL-3.0 obligations with a Node stack. D2, v1 scope: approve the Stage 0-5 core (secure, pooled, metered, budget-capped gateway) as the first releasable increment, with Stages 6-8 (dashboard, Hermes integration package, hardening) following. D3, optional modules: accept or defer the INVESTIGATE items (deterministic effort router, cache-key feature, memory tier, vendor metering rail as opt-in provider). D4, distribution posture: internal self-hosted only, or productized multi-tenant billing (which raises the AGPL clean-room requirement from precaution to hard rule and adds subscriber-data protection obligations).",
          "On approval, execution proceeds exactly per Chapter 9: Stage 0 begins with a first-hand source audit of the base, every stage lands as a revertible increment behind its gate, and the decision log and changelog in Chapter 12 are maintained throughout. On partial approval, the approved stages execute and the remainder return to this gate. On rejection of D1's recommended option, the scorecard's runner-up path (llm-keypool base, kjames demoted to routing reference) is pre-analyzed and can be re-planned without repeating the research stages.",
        ],
      },
    ],
  },
];

module.exports = { meta, execSummary, chapters };
