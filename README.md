# Source

> The prompt is the interface.

Every tool you use was designed before AI existed. Notion, Slides, Gmail — you learn the tool, then you use it. The interface is the bottleneck.

Source starts from nothing. A blank page. A single cursor. You paste your data — or a URL — and describe what you need. A pitch deck appears. An investor email. A board update. Same data, any output, zero clicks.

The prompt isn't a feature inside the software. The prompt IS the software.

## Demo

![Source Demo](demo.gif)

## How it works

1. Paste your company data or a Notion URL
2. Describe what you need in plain language
3. Get a pitch deck, investor email, board update, team brief, or announcement

## Keyboard shortcuts

| Key | Action |
|-----|--------|
| `↵` | Generate |
| `/` | Change output type |
| `1-5` | Switch type directly |
| `← →` | Navigate pitch deck slides |
| `E` | Export / copy output |
| `⇥ Tab` | Remix with new prompt |
| `⌫` | Go back |

## Run locally

```bash
npm install
echo "VITE_ANTHROPIC_KEY=your_key_here" > .env
npm run dev
```

## Built with

- React + Vite
- Anthropic Claude API (claude-sonnet-4)
- Zero UI libraries
- Notion URL integration via Jina.ai

## Built at

Supercell AI Hackathon, Helsinki — April 2026
