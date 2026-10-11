# Filter Hermes-related GitHub repo links from a URL pool
import re

raw = """
https://github.com/avaclaw1/hermes-billing-proxy
https://github.com/ildunari/hermes-vibeproxy-claude-plugin
https://github.com/hrisanajournal/hermes-glm-tunnel
https://github.com/dansonnenburg/hermes-headroom-setup
https://github.com/ishan-parihar/hermes-plugin-browser-browsefleet
https://github.com/Oiawlm/agnes-vision-proxy
https://github.com/iceyas3301/hermes-agent-reasoning-proxy-router
https://github.com/Infisical/agent-vault
https://github.com/stranger1sag/hermes-cookie-web
https://github.com/kori-lab/hermes
https://github.com/scubamount/anthropic-cloaked-proxy
https://github.com/Iploop/proxyclaw-hermes-skill
https://github.com/cm8421/cc-proxy
https://github.com/faelsete/hy3-hermes-proxy
https://github.com/neostryder/hermes-openai-proxy
https://github.com/zeroknowledge0x/hermes-memory-proxy
https://github.com/zhuclaw/clawdbot-discord-proxy
https://github.com/gzoq500/vps-config
https://github.com/fabio80mi/omp-hermes-proxy-extension
https://github.com/xz-dev/hermes-litellm-provider
https://github.com/pselamy/hermes-infra
https://github.com/DevvGwardo/free-llm-router
https://github.com/veepee-oss/hermes
https://github.com/o-shabashov/hermes-anthropic-patch https://github.com/enochosbot-bot/hermes-backdoor https://github.com/zacdcook/openclaw-billing-proxy https://github.com/alexandephilia/kiro-claude-proxy https://github.com/sontakey/openclaw-billing-proxy https://github.com/nmarijane/claude-max-proxy https://github.com/Kazuki-0147/openclaw-billing-proxy https://github.com/vitalemazo/openclaw-billing-proxy https://github.com/openclaw-mcp-vps/subscription-billing-dunning https://github.com/nmarijane/claude-max-proxy https://github.com/clawfleet/ClawFleet https://github.com/iamtheavoc1/opencode-anthropic-auth-fix  https://github.com/vinzabe/opencode-anthropic-max-fix https://github.com/rynfar/meridian  https://github.com/Createya-ai/Createya-mcp
https://github.com/Socialpranker/agentburn
https://github.com/jcrabapple/hermes-nanogpt
https://github.com/slamdunktiger/zero-cost-hermes-augmentation
https://github.com/klarlabs-studio/mnemos
https://github.com/liudaxingtx/assistant-platform
https://github.com/vlelyavin/claude-proxy
https://github.com/3289david/continuum-agent-cloud
https://github.com/ssap-pa/free-Smart-Routing-harness
https://github.com/drgcube/runpod-hermes-kit
https://github.com/hiyenwong/hermes_error_plugin
https://github.com/slamdunktiger/hermes-free-web
https://github.com/A-Director/cc-forge
https://github.com/hermesxclaw-ctrl/O-Muse-Saver
https://github.com/hectorio1999/cadrts
https://github.com/imman-dev/bill-hq
https://github.com/Molkaat/hermes-ecommerce-skills
https://github.com/denstepa/hermes-claude-cli-plugin
https://github.com/denstepa/hermes-claude-cli-plugin
https://github.com/liaohch3/claude-tap
https://github.com/adrienbrault/hermes2pro-proxy
https://github.com/BlockRunAI/ClawRouter-Hermes
https://github.com/lixia051/zai2api
https://github.com/foryourhealth111-pixel/hermes-codex-proxy-cache-compat
https://github.com/MooreThreads/MTClaw
https://github.com/alt-glitch/hermes-telegram-proxy
https://github.com/kjames2001/hermes-router-proxy
https://github.com/piyush-tyagi-13/llm-keypool
https://github.com/mrhisyammm/hermes-antigravity-auth
https://github.com/maanimeisam/useclaudeproxy
https://github.com/photofanz/hermes-claude-proxy-v5
https://github.com/PlayForm/Aphrodite-Hermes
https://github.com/rusty4444/copilot-365-hermes-proxy
https://github.com/Golden0Voyager/anyrouter-proxy
https://github.com/Vivere-Vitalis-LLC/Ollama-Cloud-Hermes-Agent-Paperclip
https://github.com/1clawAI/1claw-hermes
https://github.com/ylytdeng/hermes-tool-proxy
https://github.com/izzoa/polyrouter
https://github.com/inexbot/hermes-skill-proxy
https://github.com/jackychanisnotme/ccNexus
https://github.com/Tamaz-sujashvili/hermes-mobile-webui
https://github.com/DYKJLL/hermes-proxy
https://github.com/paperpoon-lang/hermes-agent-proxy
https://github.com/G-Joker-G/ai-api-proxy-switch
https://github.com/syahidfrd/hermes-openai-image-proxy
https://github.com/omiinaya/hermes-proxy-relay
https://github.com/KeeVeeG/hermes-wireguard-proxy
https://github.com/Lucien-1127/hermes-proxy-console
https://github.com/AndrasSama/hermes-thinking-proxy
https://github.com/magicmadeint/wipedown
https://github.com/yuyuanzi001/hermes-network-watchdog
https://github.com/adrivansoft/hermes-webui-kanban-proxy-plugin
https://github.com/mgorb/gemini-rate-proxy
https://github.com/lckx777/hermes-kimi-code-bypass
https://github.com/kaishi00/hermes-community-plugins
https://github.com/renaxxyz/hermes-skills
https://github.com/azurejoga/hermes-bypass
https://github.com/sloemo01/hermes-skills-bundle
https://github.com/Zrk16/hermes-webui
https://github.com/mbakyul05/hermes-automation
https://github.com/adrivansoft/hermes-webui-kanban-proxy-plugin
https://github.com/vvtommy/microfish
https://github.com/joyous-coder/hermes-scrapling-backend
"""

# Extract all URLs (handles space-separated entries on the same line)
urls = re.findall(r'https://github\.com/\S+', raw)
print(f"Total URLs in pool: {len(urls)}")

# Filter: 'hermes' anywhere in the URL (case-insensitive)
matches = [u for u in urls if 'hermes' in u.lower()]

# Dedupe, preserve order
seen = set()
unique = []
dups = []
for u in matches:
    if u.lower() in seen:
        dups.append(u)
    else:
        seen.add(u.lower())
        unique.append(u)

print(f"Hermes matches: {len(matches)} (unique: {len(unique)})")
print(f"Duplicates removed: {dups}")
print("---")
for i, u in enumerate(unique, 1):
    print(f"{i}. {u}")
