# CraftQuest — What Should You Do Today in Minecraft?

**Live Website:** https://craftquest-mc-704537890393.europe-west2.run.app

A Minecraft-inspired server quest & project generator designed especially for long-running (5–10+ year) survival worlds, SMPs, and fresh realms.

## Features

- **Authentic Minecraft Website Aesthetic**: Sharp `0px` corners, 3D beveled Vanilla Green & Marketplace Gold buttons, stepped pixel-notch hero card, dark stone panels, and icy contrast sections.
- **World Age Bar (1 to 10+ Years)**: Automatically shifts suggestions from foundational landmarks (Year 1–2) to Industrial Automation (Year 3–4), Veteran Legacy revivals & world archaeology (Year 5–6), Elder Chronicles (Year 7–9), and Ancient Relic World projects (Year 10+) — filtering out boring starter clichés as your world matures.
- **Live Minecraft Version Selector (Java & Bedrock)**: Syncs live with Mojang's official version manifest, Java/Bedrock patch notes, and the Minecraft Wiki (including the 2026 `26.x` game drops like **26.4 Deep Freeze**, **26.3 Wilderness Bound**, **26.2 Chaos Cubed**, and **26.1 Tiny Takeover** as well as classic `1.21.x`–`1.16.5` eras).
- **AI + Live Web Grounding**: Supports live **Gemini 2.5 Flash with Google Search Grounding** (via server `GEMINI_API_KEY` environment variable or optional session API key in the in-app **AI Engine** modal) alongside a built-in Live Version Quest Engine.
- **Player Count, Mood, Focus & Surprise Me**: Tailor rolls to Solo, Duo, Squad (3–5), or Full Server (6+) sessions, current mood, build/redstone/exploration/lore focus, or click **Surprise Me** for instant inspiration.
- **Synced Server Quest Log**: Sign in with Google to save quests, check off interactive build steps, export Discord-formatted summaries, and automatically exclude completed projects from future rolls.

## Local Development

```bash
npm install
npm run build
npm start
```

Set `GEMINI_API_KEY` in your environment to enable server-wide Gemini AI + Google Search grounding:

```bash
GEMINI_API_KEY="your-key" npm start
```

## Disclaimer

CraftQuest is an unofficial community companion project. Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.
