import assert from 'node:assert/strict';
import { existsSync, globSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { gzipSync } from 'node:zlib';

import { pages } from '../site/layout.js';
import { projects, projectPath } from '../site/projects.js';

const read = path => readFileSync(path, 'utf8');
const routes = Object.keys(pages);
const html = Object.fromEntries(routes.map(path => [path, read('dist' + path + 'index.html')]));
const origin = 'https://muto.digital';

test('every route builds a standalone page with a canonical URL in the sitemap', () => {
	const sitemap = read('dist/sitemap.xml');
	const urls = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), match => match[1]);
	assert.deepEqual(urls.sort(), routes.map(path => origin + path).sort());
	const titles = new Set();
	for (const path of routes) {
		const page = html[path];
		assert.equal(page.match(/<h1\b/g)?.length, 1, path);
		assert.ok(page.includes(`<link rel="canonical" href="${origin}${path}">`), path);
		assert.match(page, /<meta name="description" content="[^"]+">/);
		assert.doesNotMatch(page, /<!-- list:/);
		const title = page.match(/<title>([^<]+)<\/title>/)?.[1];
		assert.ok(title && !titles.has(title), path);
		titles.add(title);
	}
});

test('internal links, fragment targets and assets resolve in the production build', () => {
	for (const [path, page] of Object.entries(html)) {
		for (const [, value] of page.matchAll(/\b(?:href|src|data-photo|data-model)="([^"]*)"/g)) {
			const url = new URL(value, origin + path);
			if (url.origin !== origin) continue;
			const message = `${path} → ${value}`;
			assert.ok(value && value !== '#', message);
			if (url.pathname.endsWith('/')) {
				const target = html[url.pathname];
				assert.ok(target, message);
				if (url.hash) assert.ok(target.includes(`id="${url.hash.slice(1)}"`), message);
			} else {
				assert.ok(existsSync('dist' + url.pathname), message);
			}
		}
	}
	for (const [, view] of html['/'].matchAll(/data-angle="([^"]+)"/g)) {
		assert.ok(existsSync(`dist/art/${view}.webp`), view);
	}
	for (const project of projects) {
		if (project.cover) assert.ok(existsSync('dist/art/' + project.cover), project.cover);
	}
});

test('the homepage starts with a still and keeps the interactive plane on demand', () => {
	const home = html['/'];
	assert.match(home, /src="\/art\/signature\.webp"/);
	assert.doesNotMatch(home, /(?:href|src)="[^"]*(?:\.glb|GLTFLoader|three-core|aircraft-renderer)/);
	const entry = home.match(/<script type="module"[^>]+src="([^"]+)"/)[1];
	assert.ok(gzipSync(read('dist' + entry)).length < 5 * 1024, 'Initial JS exceeds 5 KiB gzipped');
	const model = readFileSync('dist/models/aircraft.glb');
	assert.ok(model.length < 300 * 1024, 'Homepage model exceeds 300 KiB');
	assert.equal(model.toString('ascii', 0, 4), 'glTF');
	const manifest = JSON.parse(model.toString('utf8', 20, 20 + model.readUInt32LE(12)));
	assert.equal(manifest.meshes.flatMap(mesh => mesh.primitives).length, 1);
	assert.ok(manifest.images.every(image => image.mimeType === 'image/webp' && !image.uri));
});

test('the logbook, homepage selections and circular project navigation agree', () => {
	for (const [i, project] of projects.entries()) {
		const path = projectPath(project);
		const href = `href="${path}"`;
		assert.ok(html['/work/'].includes(href), path);
		assert.equal(html['/'].includes(href), Boolean(project.group), path);
		const prev = projects.at(i - 1);
		const next = projects[(i + 1) % projects.length];
		assert.ok(html[path].includes(`href="${projectPath(prev)}" rel="prev"`), path);
		assert.ok(html[path].includes(`href="${projectPath(next)}" rel="next"`), path);
	}
});

test('the founder pages link to the public businesses and keep CarMind TBA', () => {
	const food = html['/work/bokuranoyakiimo/'];
	const snow = html['/work/mute-motion/'];
	const car = html['/work/carmind/'];
	for (const page of [food, snow, car]) assert.match(page, /Founder/);
	assert.match(food, /href="https:\/\/www\.google\.com\/maps\/place\/[^"]+!9m1!1b1!/);
	assert.ok(food.includes('href="https://www.instagram.com/bokuranoyakiimo/"'));
	assert.ok(snow.includes('href="https://jp.mutemotion.com/"'));
	assert.ok(snow.includes('href="https://www.instagram.com/mutemotion.jp/"'));
	assert.match(car, /TBA/);
	assert.doesNotMatch(car.match(/<article>[\s\S]*?<\/article>/)[0], /href="https?:/);
});

test('the WebXR comparison matches the texture files actually referenced by the models', () => {
	const files = globSync('dist/models/*/scene.gltf');
	const textures = files.flatMap(file => JSON.parse(read(file)).images.map(image => join(dirname(file), image.uri)));
	const originals = globSync('source-assets/models/*/textures/*.{png,jpeg}');
	assert.equal(textures.length, 11);
	assert.equal(originals.length, textures.length);
	const bytes = files => files.reduce((sum, file) => sum + statSync(file).size, 0);
	const before = bytes(originals);
	const after = bytes(textures);
	const study = html['/work/webxr-scene/'];
	for (const size of [before, after]) {
		const mb = (size / 1e6).toFixed(1) + ' MB';
		assert.ok(study.includes(mb), mb);
		assert.ok(html['/'].replaceAll('\u00a0', ' ').includes(mb), mb);
	}
	assert.ok(study.includes(((1 - after / before) * 100).toFixed(1) + '%'));
});
