# Payment Method Animation

A checkout where **the card is the form**.

**[→ Live demo](https://hasib41.github.io/payment-method-animation/)**

![The checkout: a white titanium card on the left with the number embossed on its face, the payment form on the right](public/og.jpg)

Everything you type lands on a real card in the left pane. The name embosses,
the digits roll into their groups, the scheme mark resolves itself out of the
first few digits, and reaching for the CVC turns the card over so the number
being asked for is the one facing you.

Press **Pay** and the form gets out of the way: the card flies to the middle of
the panel, grows, and takes a sweep of light across its face while the
authorisation runs — blue while it thinks, green when the bank approves, red
when it doesn't.

Underneath it is a real payment form. Luhn, a genuine expiry check, per-scheme
grouping and CVC length, caret-safe formatting, the correct `autocomplete`
tokens, a live region for every outcome, reserved space for every error message
so nothing ever jumps, a reduced-motion path that lands every state without a
move, and a form that still works with JavaScript off.

**Zero runtime dependencies.** ~10.6 kB of JS (4.2 kB gzipped), transform and
opacity only.

## Try it

Two chips under the panel fill a card in one click:

| Number | What happens |
| --- | --- |
| `4242 4242 4242 4242` | approved |
| `4000 0000 0000 0002` | declined by the bank |

Both are Stripe's test numbers — the ones a developer recognises — and both are
Luhn-valid, so they pass the client-side check and fail (or don't) at the
"bank". No network request is made; there is no backend.

> **This is a front-end demo.** Nothing here is PCI-compliant and nothing is
> transmitted. A production checkout must hand card data straight to a payment
> provider's hosted fields or SDK, never to your own JavaScript.

## The one idea

**Every visible thing is reporting something true about the form.** The turn is
not a flourish, it is where the CVC is printed — type an Amex and the card
*doesn't* turn, because Amex prints its code on the front. The grouping changes
to 4-6-5 for the same reason, the CVC field becomes four digits long, and its
label changes to *front of card*. One derived object — the scheme — decides all
four.

## Run it

You need [Node.js](https://nodejs.org) 20.19 or newer — that's Vite's floor, not
the site's. Then:

```bash
git clone https://github.com/hasib41/payment-method-animation.git
cd payment-method-animation
npm install
npm run dev
```

Open the URL it prints — usually <http://localhost:5173>. Saving any file
reloads the page.

To build the production files:

```bash
npm run build     # → dist/
npm run preview   # serve what you just built, exactly as it'll deploy
```

`npm install` only pulls Vite, and only to run the dev server and minify the
output. Nothing ships to the browser but the three files below.

## What's in here

| File | What it does |
| --- | --- |
| `index.html` | The markup, including the card's resting face — the form is complete and usable with JavaScript off |
| `app.css` | §1 tokens … §10 the phase table … §12 reduced motion |
| `app.js` | §1 scheme · §2 card face · §3 tilt · §4 flip · §5 formatting · §6 validation · §8 flight · §9 phase |
| `vite.config.js` | One entry, and the `base` path this deploys under |
| `.github/workflows/deploy.yml` | Builds `dist/` and publishes it to GitHub Pages on every push to `main` |

## How it is built

**One attribute is the state.** `[data-phase]` on `.checkout` is
`idle → authorising → approved | declined`. Everything that looks different at
each phase is one table in `app.css` §10. `app.js` never writes a style that
isn't a number.

**One transform declaration per layer.** The pointer writes two numbers; the
stylesheet owns what the card does with them.

```
.card-slot   never transformed — the layout box the flight is measured from
  └ .card    the flight (translate + scale) and the perspective; holds the halo
      └ .card__tilt    rotateX / rotateY from the pointer
          └ .card__inner   rotateY(180deg) for the turn
```

Measuring off `.card-slot` is what makes the flight reliable:
`getBoundingClientRect()` on a rotated element returns its axis-aligned bounding
box, which is *bigger* than the card. The slot is the one box in here that never
moves, so its rect means the same thing whatever the card is currently doing.

**The halo travels with the card**, because it lives inside `.card` rather than
in the slot — otherwise it stays behind at the card's old position. It is three
stacked layers cross-faded by opacity, not one shadow being recoloured, and each
one is a *spread shadow* on a card-shaped box rather than a radial fill: a
gradient inset behind an opaque card puts all of its light under the card, where
nobody can see it. The only part of a halo that reads is the part outside the
silhouette.

**The card's decoration is explicitly stacked below its content.** The wash, the
engine-turning and the sheen are absolutely positioned, and auto z-index puts
absolutely-positioned elements *above* their non-positioned siblings — so left
alone the guilloche's white hairlines cross the digits. The content is lifted to
`z-index: 1`; the authorisation sweep, which is meant to cross the face, sits
at `2`.

**Only the characters that changed animate.** The number on the card face is a
pool of one `<span>` per position rather than one text node, so typing a digit
rolls that digit and leaves the other fifteen alone.

**Caret-safe formatting.** Reformatting an input on every keystroke throws the
caret to the end unless you put it back, and the only stable measure is *how
many digits were to the left of it* — separators come and go, digits don't.
Backspace next to a separator eats the digit behind it rather than the space the
formatter is about to put straight back.

**Real validation.** Luhn on the number, a genuine expiry check (a card is good
through the last day of its month), per-scheme length and CVC length. The prefix
bands are enough to pick a grouping and a mark — which is all a front end is
entitled to decide on its own.

**Nothing jumps.** Room for a message is reserved permanently under every field,
so the panel is the same height whether or not something is wrong, and the icon
row above the verdict is reserved too, so authorising, approved and declined all
put their text on the same pixel.

## Layout

Side by side, the form fades in place — the card takes the space it vacates, and
the whole panel washes to the stage pane's cool slate so the card has the whole
surface. Note the direction: it is the **white** half that goes, not the tinted
one, because a white card washed onto a white panel loses its edge.

Stacked (below 860px), there is no such trade: a faded-but-present form would
leave half a screen of empty panel under the card. So the form is taken out of
flow entirely and the panel is given exactly the room the verdict needs
*underneath*, added to the bottom, so nothing above the card can move. The
flight is therefore measured on the frame *after* the phase change, against the
geometry it will actually land in.

## Re-skinning it

The brand lives in **two lines** — `--brand` and `--brand-rgb` — and everything
tinted with it (focus rings, the room glow, the selection, the halo, the Pay
button) mixes from the channel triple rather than repeating a literal `rgba()`.
The card's engraved ink is the same idea (`--ink-deep` / `--ink-rgb`). Changing
the palette is editing those four values at the top of `app.css`.

## Accessibility

- Correct autocomplete tokens throughout (`cc-name`, `cc-number`, `cc-exp`,
  `cc-csc`) and `inputmode="numeric"` on the numeric fields.
- The card is `aria-hidden` — everything on its face is also in a labelled input
  two inches to the right.
- A live region announces scheme detection, every refusal, and both outcomes.
- The turn is driven by **focus**, not by clicking, so tabbing into the CVC
  turns the card exactly the same way.
- Errors set `aria-invalid` and are wired with `aria-describedby`.
- The form pane is `inert` while a payment is in flight; the verdict is `inert`
  until there is one. Focus lands on **Run it again** once it is actually on
  screen, not while it is still fading in.
- `prefers-reduced-motion` lands every state without a single move.
- With JavaScript off it degrades to a plain, complete card form.

## Deploying

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds and
publishes `dist/` to GitHub Pages. The raw source is never served — an
un-bundled Vite project cannot run in a browser.

If you fork this to a repo with a different name, change `base` in
`vite.config.js` to `'/<your-repo-name>/'` (or `'/'` for a user site or a custom
domain), and update the absolute `og:image` / `og:url` in `index.html`.

## Credit

Built from a reference reel of a blue "Payment Checkout Animation". The
structure — card left, form right, fly-to-centre on pay — follows it. The card
is white titanium rather than the reference's solid navy plate, and the decline
path, the scheme detection, Luhn, and the Amex no-turn rule are additions.

SABLE is a fictional issuer; any resemblance to a real bank is coincidental.
Card scheme names are the property of their owners and are used here only to
identify the scheme a test number belongs to — the marks on the card face are
the names typeset in the page's own font, not the schemes' official logo art. If
you ship this, swap in whatever marks your payment provider licenses you to use.

## License

[MIT](LICENSE) © Hasib
