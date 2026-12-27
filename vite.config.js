import { defineConfig } from 'vite';
import { pages, renderDocument, sitemap } from './site/layout.js';

// Wrap each page at build time. Every route is a real index.html on static hosts.
export default defineConfig({
	appType: 'mpa',
	build: {
		rolldownOptions: {
			input: Object.keys(pages).map(path => path.slice(1) + 'index.html'),
			// Keep Three's shared math and scene graph cacheable apart from the renderer and loaders.
			output: {
				codeSplitting: {
					groups: [{ name: 'three-core', test: /\/three\/build\/three\.core\.js$/ }],
				},
			},
		},
	},
	plugins: [{
		name: 'portfolio-pages',
		transformIndexHtml: {
			order: 'pre',
			handler(html, context) {
				const path = context.path.replace(/index\.html$/, '');
				return pages[path] ? renderDocument(path, html) : html;
			},
		},
		generateBundle() {
			this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap() });
		},
		configureServer(server) {
			server.middlewares.use('/sitemap.xml', (_request, response) => {
				response.setHeader('Content-Type', 'application/xml');
				response.end(sitemap());
			});
		},
	}],
});
