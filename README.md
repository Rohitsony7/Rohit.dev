# Rohit Soni Studio

Source for Rohit Soni's studio site: 3D websites, SaaS builds, hosting, security checks and monthly care.
Live at https://rohitsony7.github.io/Rohit.dev/ (served from the `gh-pages` branch).

## Stack
- Vite, React 18 and TypeScript
- Three.js for the procedural stepwell in the hero (instanced boxes, no model files)
- GSAP ScrollTrigger and Lenis for scroll, Motion for interactions
- Mona Sans (variable width), self-hosted with Fontsource

## Work on it
```bash
npm install
npm run dev        # http://localhost:8080/Rohit.dev/
npm run build      # type-check and build to dist/
npm run deploy     # build and publish dist/ to the gh-pages branch
```

## Where things live
- `src/data.ts`: every piece of copy (services, work, process, experience, contact details)
- `src/three/Stepwell.ts`: the 3D scene and its scroll camera
- `src/components/`: page sections
- `src/styles.css`: design tokens at the top, then one block per section

## Notes
- The contact form has no backend. It opens the visitor's mail app with the details filled in, so no keys live in this repo.
- The production build adds a Content-Security-Policy meta tag (see `vite.config.ts`), since GitHub Pages can't send headers.
- Client work appears in `src/data.ts` only once each client agrees to it being shown.
- The previous portfolio is kept on the `gh-pages-old-site` branch (built files) and in `main`'s history.
