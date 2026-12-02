# Sai Lokesh Nalabothu — Portfolio

Editorial meets terminal developer portfolio built with Astro, TypeScript, Tailwind CSS 4, React islands, GSAP, Lenis, and self-hosted Fontsource typography.

## Architecture

- **Framework**: Astro (`static` output + `ClientRouter` View Transitions)
- **Interactive Islands**: React (`CommandPalette` for `Cmd/Ctrl+K`, `ThreatModelDiagram` per case study)
- **Styling & Tokens**: Tailwind CSS 4 + CSS custom properties (`#0A0A0B` dark, `#EDEBE6` light, `#FF5B1F` signal orange)
- **Typography**: Self-hosted `Instrument Serif`, `Geist Sans`, and `Geist Mono` (`font-display: swap`, preloaded)
- **Motion**: GSAP + ScrollTrigger + Lenis smooth scroll (`prefers-reduced-motion` and no-JS safe)
- **Security Headers**: Strict CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy` configured in `vercel.json` and `public/_headers`

## Local Development

```bash
npm install
npm run dev
```

Dev server runs on `http://localhost:4321`.

## Production Build & Preview

```bash
npm run build
npm run preview
```

Static output is generated in `dist/`.

## Deployment

### Vercel / Cloudflare Pages / Netlify (Recommended for HTTP Security Headers)
- **Vercel**: Uses `vercel.json` automatically for HSTS, CSP, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy`.
- **Cloudflare Pages / Netlify**: Uses `public/_headers` automatically.
- Build command: `npm run build`
- Output directory: `dist`

### GitHub Pages
Configured in `.github/workflows/deploy.yml` for pushes to `main` or `master` (note: GitHub Pages does not serve custom HTTP response headers from `_headers` or `vercel.json`, so host on Vercel, Cloudflare Pages, or Netlify if you want an A+ on `securityheaders.com`).
