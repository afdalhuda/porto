# Portfolio — M. Afdal Huda

Personal portfolio built with **React** and **Vite**, deployed on **Vercel**.

## Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```

Output is generated in `dist/` with minified, hashed JS/CSS bundles and a clean `index.html` entry point.

## Project Structure

- `index.html` — HTML entry point, SEO/Open Graph meta tags, and initial theme script
- `public/` — Static assets (`assets/images/`, `assets/cv/cv.pdf`, `robots.txt`, `sitemap.xml`)
- `src/components/` — UI components (`Navbar`, `Hero`, `Lanyard`, `About`, `Skills`, `Projects`, `Education`, `Contact`, `Footer`, `Spotlight`)
- `src/data/` — Portfolio content (`portfolio.js`) and EN/ID dictionary (`translations.js`)
- `src/hooks/` — Custom React hooks (`useTheme`, `useLanguage`, `useScrollReveal`, `useScrollspy`)
- `src/styles/global.css` — Theme tokens, layout, glassmorphism, animations, and responsive styles
