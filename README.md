# DM Tours Prototype

Prototype React/Vite app with multiple demo screens (agent intake, map, admin workflow, listing sheet).

## Prerequisites
- Node.js 20+
- npm 10+

## Local development
```bash
npm install
npm run dev -- --host --port 5173
```
Open http://localhost:5173 .

## Production build
```bash
npm run build
npm run preview -- --host --port 4173
```
Preview serves the built `dist/` bundle.

## Docker
Build the image (from repo root):
```bash
docker build -t dm-prototype .
```

Run the container:
```bash
docker run --rm -p 4173:4173 dm-prototype
```

Container details:
- Base image: `node:20-alpine`
- Build: `npm ci` then `npm run build`
- Serve: `serve -s dist -l 4173`
- Exposed port: `4173` (mapped to host as needed)
- Working dir: `/app`
- Required files at build: `package.json`, `package-lock.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/**`

If you need a different port:
```bash
docker run --rm -p 8080:4173 dm-prototype
```
