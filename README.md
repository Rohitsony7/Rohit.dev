# Rohit Soni Studio

Source for Rohit Soni's studio site: 3D websites, SaaS products, hosting and cloud, security checks and monthly care.
Hosted on GitHub Pages at https://rohitsony7.github.io/Rohit.dev/ (served from the `gh-pages` branch).

## Stack
- Vite, React 18 and TypeScript
- Three.js for the hero: five rendered slabs (glass, chrome, aluminium, satin black, ceramic), one per service, that open as you scroll
- GSAP ScrollTrigger and Lenis for scroll, Motion for interactions
- Instrument Sans (variable width), self-hosted with Fontsource

## Work on it
```bash
npm install
npm run dev        # http://localhost:8080/Rohit.dev/
npm run build      # type-check and build to dist/
npm run deploy     # publish dist/ to the gh-pages branch
```

## Where things live
- `src/data/resume.ts`: experience, education, skills, bio and contact details (carried over from the old portfolio)
- `src/data/studio.ts`: services, process steps and links
- `src/three/Stack.ts`: the 3D hero scene
- `src/components/`: page sections (Hero, Services, Sections, Contact, Nav)
- `src/styles.css`: design tokens at the top, then one block per section

## Notes
- The contact form has no backend. It opens the visitor's mail app with the details filled in, so no keys live in this repo.
- The production build adds a Content-Security-Policy meta tag (see `vite.config.ts`), since GitHub Pages can't send headers.
- GitHub projects load live from the public GitHub API in the visitor's browser.
- Client work is added only once each client agrees to it being shown.
- The previous portfolio is kept on the `gh-pages-old-site` branch (built files) and in `main`.
