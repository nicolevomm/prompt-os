# Source

> The prompt is the interface.

Every tool you use was designed before AI existed. Notion, Slides, Gmail — you learn the tool, then you use it. The interface is the bottleneck.

Source starts from nothing. A blank page. A single cursor. You paste your data — or a Notion URL — and describe what you need. A pitch deck appears. An investor email. A board update. Same data, any output, zero clicks.

The prompt is not a feature inside the software. The prompt IS the software.

## How it works

1. Paste your company data or a Notion URL
2. Describe what you need in plain language
3. Get a pitch deck, investor email, board update, team brief, or announcement

## Keyboard commands

| Key | Action |
|-----|--------|
| Enter | Generate output |
| / | Open output type menu |
| 1 | Pitch Deck |
| 2 | Investor Email |
| 3 | Board Update |
| 4 | Team Brief |
| 5 | Announcement |
| Left / Right arrows | Navigate pitch deck slides |
| E | Export deck as .html / copy email |
| Tab | Remix — re-prompt with same data |
| Backspace | Go back |
| Cmd + Enter | Confirm pasted data |

## Run locally

npm install
echo VITE_ANTHROPIC_KEY=your_key > .env
npm run dev

## Built with

- React + Vite
- Anthropic Claude API
- Zero UI libraries
- Notion URL integration
