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
		assert.doesNotMatch(page, /<!-- (?:list|art):/);
		const title = page.match(/<title>([^<]+)<\/title>/)?.[1];
		assert.ok(title && !titles.has(title), path);
		titles.add(title);
	}
});

test('each English route has a reciprocal Japanese page and English remains the default', () => {
	const english = routes.filter(path => !path.startsWith('/ja/'));
	assert.equal(routes.length, english.length * 2);
	for (const path of english) {
		const ja = '/ja' + path;
		for (const [route, lang, brand, target, label] of [
			[path, 'en', 'Muto Digital', ja, '日本語'],
			[ja, 'ja', 'ムトウデジタル', path, 'English'],
		]) {
			const page = html[route];
			assert.ok(page?.includes(`<html lang="${lang}">`), route);
			assert.ok(page.includes(`<meta property="og:site_name" content="${brand}">`), route);
			assert.ok(page.match(/<title>([^<]+)<\/title>/)[1].includes(brand), route);
			assert.ok(page.includes(`© ${brand}`), route);
			for (const [code, url] of [['en', path], ['ja', ja], ['x-default', path]]) {
				assert.ok(page.includes(`<link rel="alternate" hreflang="${code}" href="${origin}${url}">`), route);
			}
			const switches = page.match(/<a class="language"[^>]*>[\s\S]*?<\/a>/g);
			assert.equal(switches?.length, 2, route);
			for (const link of switches) {
				assert.ok(link.includes(`href="${target}"`) && link.endsWith(label + '</a>'), route);
			}
			const links = page.matchAll(/<a\s+([^>]*?)href="(\/[^"]*)"/g);
			for (const [, attrs, href] of links) {
				if (attrs.includes('class="language"')) continue;
				assert.equal(href.startsWith('/ja/'), lang === 'ja', `${route} → ${href}`);
			}
		}
	}
});

test('translations retain the same links, assets, actions and section IDs', () => {
	function references(page) {
		const body = page.slice(page.indexOf('<body'));
		const refs = body.matchAll(/\b(id|href|src|srcset|data-photo|data-model|data-portrait|data-turn|data-angle|data-pose|data-zoom)="([^"]+)"/g);
		return Array.from(refs, ([, key, value]) => key + '=' + value.replace(/^\/ja\//, '/')).sort();
	}
	for (const path of routes.filter(route => route.startsWith('/ja/'))) {
		const ja = html[path];
		const en = html[path.slice(3)];
		assert.deepEqual(references(ja), references(en), path);
		for (const [, label] of ja.matchAll(/\b(?:alt|data-alt|data-description|data-unavailable|data-loading|aria-label)="([^"]+)"/g)) {
			assert.match(label, /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u, path + ' ' + label);
		}
	}
});

test('internal links, fragment targets and assets resolve in the production build', () => {
	for (const [path, page] of Object.entries(html)) {
		for (const [, value] of page.matchAll(/\b(?:href|src|srcset|data-photo|data-model|data-portrait)="([^"]*)"/g)) {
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
	assert.doesNotMatch(home, /(?:href|src)="[^"]*(?:\.glb|model-loader|three-core|aircraft-renderer)/);
	const entry = home.match(/<script type="module"[^>]+src="([^"]+)"/)[1];
	assert.ok(gzipSync(read('dist' + entry)).length < 5 * 1024, 'Initial JS exceeds 5 KiB gzipped');
	const model = readFileSync('dist/models/aircraft.glb');
	assert.ok(model.length < 180 * 1024, 'Homepage model exceeds 180 KiB');
	assert.equal(model.toString('ascii', 0, 4), 'glTF');
	const manifest = JSON.parse(model.toString('utf8', 20, 20 + model.readUInt32LE(12)));
	assert.equal(manifest.meshes.flatMap(mesh => mesh.primitives).length, 1);
	assert.ok(manifest.images.every(image => image.mimeType === 'image/webp' && !image.uri));
});

test('phone artwork is smaller than the full-size image on each page', () => {
	for (const path of ['/', '/contact/', '/work/xr-cockpit/', '/work/webxr-scene/']) {
		const page = html[path];
		const source = page.match(/<source media="\(max-width: 480px\)" srcset="([^"]+)">\s*<img[^>]* src="([^"]+)"/);
		assert.ok(source, path);
		const [, mobile, large] = source;
		const size = statSync('dist' + mobile).size;
		assert.ok(size < statSync('dist' + large).size && size < 80 * 1024, mobile);
	}
});

test('the shared mobile avatar retains its rig and animation with valid texture filters', () => {
	const path = html['/work/character-viewer/'].match(/data-portrait="([^"]+)"/)[1];
	const load = file => {
		const bytes = readFileSync(file);
		assert.equal(bytes.readUInt32LE(8), bytes.length);
		return JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12)));
	};
	const model = load('dist' + path);
	const source = load('source-assets' + path);
	assert.ok(statSync('dist' + path).size < 420 * 1024);
	assert.equal(model.skins[0].joints.length, source.skins[0].joints.length);
	assert.ok(model.animations[0].channels.length);
	assert.ok(model.images.every(image => image.mimeType === 'image/webp'));
	assert.ok(model.samplers.every(s => !s.magFilter || [9728, 9729].includes(s.magFilter)));
});

test('the WebXR scene uses compressed geometry and matching binary buffers', () => {
	let bytes = 0;
	for (const file of globSync('dist/models/*/scene.gltf')) {
		const model = JSON.parse(read(file));
		assert.ok(model.extensionsRequired.includes('EXT_meshopt_compression'), file);
		const buffer = model.buffers[0];
		assert.equal(statSync(join(dirname(file), buffer.uri)).size, buffer.byteLength);
		bytes += buffer.byteLength;
	}
	assert.ok(bytes > 0 && bytes < 650 * 1024);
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

test('both editions show the same qualifications and work periods with a separate inventory study', () => {
	const periods = prefix => Array.from(html[prefix + '/about/'].matchAll(/<time datetime="([\d-]+)">/g), m => m[1]);
	assert.deepEqual(periods(''), periods('/ja'));
	const dates = periods('');
	assert.ok(dates.length >= 10 && dates.length % 2 === 0);
	for (let i = 0; i < dates.length; i += 2) {
		assert.ok(dates[i] <= dates[i + 1]);
		if (i) assert.ok(dates[i] < dates[i - 2]);
	}
	for (const prefix of ['', '/ja']) {
		const skills = html[prefix + '/skills/'];
		const credentials = skills.match(/<section [^>]*id="qualifications"[^>]*>([\s\S]*?)<\/section>/)?.[1];
		assert.match(credentials, /FAA A&amp;P/);
		assert.match(credentials, /TOEIC 920/);
		const study = prefix + '/work/vehicle-inventory/';
		for (const path of ['/', '/skills/', '/about/', '/work/']) {
			assert.ok(html[prefix + path].includes('href="' + study + '"'), prefix + path);
		}
		assert.match(html[study], /OCR/);
		assert.doesNotMatch(html[prefix + '/work/carmind/'].match(/<article>[\s\S]*?<\/article>/)[0], /OCR|車検証/);
	}
	for (const [path, page] of Object.entries(html)) {
		assert.doesNotMatch(page, /docs\.google\.com\/spreadsheets|スキルシート/, path);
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
