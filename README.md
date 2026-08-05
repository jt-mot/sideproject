# James Trollope — Poetry landing page

A quiet, single-page website for a poet's bio and contact details. No poems
are published yet; the **Selected Work** section shows a "coming soon" note
until you're ready to add them.

Built with React 19, Vite, and Tailwind CSS v4.

## Editing your content

All the text on the page lives in one place — the `site` object at the top of
[`src/App.tsx`](src/App.tsx). Change your name, tagline, bio paragraphs, and
email there. A couple of bio placeholders (`[your city]`, `[number]`) are
waiting for you to fill in.

## Running locally

```bash
npm install
npm run dev      # start the dev server (http://localhost:5173)
npm run build    # type-check and build for production into dist/
npm run preview  # preview the production build
npm run lint     # run eslint
```

## Deploying

`npm run build` produces a static site in `dist/` that you can host anywhere —
GitHub Pages, Netlify, Vercel, Cloudflare Pages, etc.
