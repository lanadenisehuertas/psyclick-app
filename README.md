<p align="center">
  <a href="https://psyclick-app.vercel.app">
    <img src="public/psyclick-logo.png" alt="PsyClick" width="420">
  </a>
</p>

<p align="center">
  The website for PsyClick, a typing-rhythm screening tool for mental health clinics.
</p>

<p align="center">
  <a href="https://psyclick-app.vercel.app"><b>Visit the live site</b></a>
  ·
  <a href="https://github.com/lanadenisehuertas/psyclick">See the Windows app's code</a>
</p>

## What is PsyClick?

PsyClick is a Windows desktop app for clinics that run mental health screening sessions. It is made for psychologists, psychiatrists and clinic administrators in the Philippines.

While a client answers two standard questionnaires (PHQ-9 and GAD-7) and 12 short written prompts, PsyClick times how they type and move the cursor. It compares that timing with the client's own warm-up, then flags signs of slowing or agitation for the clinician to review. It measures timing, never what the words mean.

> [!IMPORTANT]
> PsyClick supports a clinician's judgment. It does not diagnose, and it does not replace clinical care or emergency protocols.

This repo holds the website only. The app itself lives in [lanadenisehuertas/psyclick](https://github.com/lanadenisehuertas/psyclick).

## What the site shows

The page is one long scroll that follows a sample session from the first key press to the report:

1. **Opening:** a laptop opens and a sample answer types itself, pauses included.
2. **The keys:** a close-up of each key press as it is timed.
3. **The baseline:** the answer set beside the client's own warm-up.
4. **The method:** the eight steps from keystroke to flag.
5. **The report:** what the clinician sees for each of the four possible results.
6. **The evidence:** what the pilot study measured, with its limits stated.
7. **The team and the download:** who built it, and how to install it on Windows.

The session on the page is illustrative. It is not real client data.

## Built with

| Tool | Version | Used for |
| --- | --- | --- |
| [Next.js](https://nextjs.org) | 16.0.10 | App framework |
| [React](https://react.dev) | 19.2.0 | Interface |
| [TypeScript](https://www.typescriptlang.org) | ^5 | Typed code |
| [Tailwind CSS](https://tailwindcss.com) | ^4.1.9 | Base styles, alongside hand-written CSS |
| [Framer Motion](https://motion.dev) | 12.26.2 | Scroll scenes and animation |
| [Lenis](https://github.com/darkroomengineering/lenis) | 1.3.17 | Smooth scrolling |

The laptop and monitor are Blender renders, and the laptop and key scenes play back as pre-rendered frames. The site is hosted on Vercel.

## Run it locally

You need [Node.js](https://nodejs.org) 20.9 or later, which includes npm.

```bash
git clone https://github.com/lanadenisehuertas/psyclick-app.git
cd psyclick-app
npm ci
npm run dev
```

Then open http://localhost:3000.

To build and serve the production version:

```bash
npm run build
npm start
```

No environment variables are needed. The build fetches its fonts from Google Fonts, so stay online for that step.

## Folder map

```text
app/                  Page, layout and styles
components/trailer/   The sections of the page
components/film/      Scenes and helpers the sections share
lib/                  Shared copy, sample session data and installer details
public/               Logo, team photos and rendered frames
art-src/blender/      Blender scenes and scripts behind the renders
docs/                 Design notes
PRODUCT.md            Who the product is for and what it does
DESIGN.md             Colours, type and layout rules
```

## Credits

Built by ByteMe, a thesis group at FEU Institute of Technology.
