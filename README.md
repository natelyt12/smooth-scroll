# expo smooth scroll

a lightweight chrome extension (mv3) for smooth scrolling across any website — powered by a critically damped spring, expo out easing, or instant jump.

```text
spring: u(t) = (u0 + (v0 + ω·u0)·t) · e^(-ω·t),  ω = 10 / (duration / 1000)
expo:   easeOutExpo(t) = 1 - 2^(-10t)
```

## what's inside

- **3 motion modes:** critically damped spring ($\zeta = 1$, keeps velocity across mid-scroll retargets), expo out curve, or no animation (instant).
- **nested containers:** works on `window` and inner scrollable panes (sidebars, modals, chat panels, code blocks), plus `shift + wheel` for horizontal scroll.
- **stays out of the way:** respects browser zoom (`ctrl/cmd + wheel`), scrollbar dragging, range sliders, and page-handled events (`e.defaultPrevented`).
- **popup controls:**
  - global on/off toggle & per-site exclude button
  - motion curve picker (`spring` / `expo out` / `no animation`)
  - settle duration (`200ms` – `1500ms`) & step scale (`0.5x` – `2.5x`)
  - optional keyboard smooth scroll (arrows, `space`, `pageup` / `pagedown`)

## install (developer mode)

1. clone or download this folder.
2. open `chrome://extensions/` in chrome.
3. turn on **developer mode** (top right).
4. click **load unpacked** and pick this folder.

## files

- `manifest.json` — extension manifest (mv3)
- `content.js` — scroll physics & event engine
- `popup.html`, `popup.css`, `popup.js` — monochrome + ocean blue popup ui
- `icons/` — extension icons (`16px`, `48px`, `128px`)
