# Nathan Muto — portfolio

A static multi-page site built with Vite and Three.js. The production output in
`dist/` uses directory indexes and root-relative URLs for `https://muto.digital/`.

## Development

Use Node.js 24.18.0 (`nvm use`) and npm 11 or newer.

```sh
npm ci
npm run dev
```

Run `npm run check` to build the production site and run the Node tests. They cover
the sitemap, page metadata, internal links, project navigation, venture links
and the published WebXR texture comparison. Use `npm run preview` to serve the
result locally. The checks also cover the shared rotation controls, vertical
touch scrolling and the homepage asset sizes. `npm run build` builds the
same files without running tests.

## Editing the site

- **Signature** is the homepage in `index.html`. Its three aircraft presets use
  WebP renders in `public/art/`. The first turn loads the interactive model.
- **Logbook** covers `work/`, `skills/` and `about/`. Edit `site/projects.js` to
  change the project order, year, category or homepage summary. Use the
  `selected` or `ventures` group to feature a project on the homepage.
- **Turbine** covers `work/<slug>/index.html` and `contact/index.html`. Each
  project has its own article and links. The shared layout adds navigation to
  adjacent projects in logbook order. The three venture pages load
  `ventures.css` for their brand styles. Their homepage marks and social
  preview images are set by `mark` and `cover` in the project list.

Each HTML file contains the page's main content. The Vite plugin in
`vite.config.js` applies `site/layout.js` in development and at build time.
It also generates the sitemap, shared navigation, metadata and project lists.
To add a project, add a record to `site/projects.js` and create its matching
`work/<slug>/index.html`. Shared styles live in `style.css` and the dark
project styles in `project.css`.

## Interactive work and assets

`main.js` handles the product gallery, cockpit illustration and project demos.
`aircraft.js` loads `aircraft-renderer.js` and `public/models/aircraft.glb`
together on first rotation. The model is a single mesh derived from
`vintage_toy_airplane_2` with smaller WebP textures and Meshopt compression.
The static views remain available without WebGL. The homepage uses no
continuous render loop.

`turntable.js` handles drag, keyboard and button input for both the aircraft
and the character in `portrait.js`. `scene.js` manages the
animated WebXR scene, including optional headset entry. Check all three pages
in a WebGL-capable browser after changing models or controls.

Full-resolution textures stay in `source-assets/`. The glTF files in
`public/models/` reference their optimized WebP counterparts. Keep credits
and license links in `credits/index.html` up to date when replacing assets.
