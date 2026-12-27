import { art } from './art.js';
import { editions, localizedPath } from './languages.js';
import { projects, projectPath } from './projects.js';

const origin = 'https://muto.digital';
const github = 'https://github.com/PeppermintBoy';
const logbook = ['/work/', '/skills/', '/about/'];
const navigation = [...logbook, '/contact/'];

// Both languages use the same routes, project order and assets. Only text changes.
export const pages = {};
for (const [lang, text] of Object.entries(editions)) {
	const entries = projects.map(project => ({ ...project, ...project[lang] }));
	const shared = { lang, text, entries };
	for (const [path, [title, description]] of Object.entries(text.pages)) {
		pages[localizedPath(path, lang)] = {
			...shared, path, title, description, log: logbook.includes(path), dark: path === '/contact/',
		};
	}
	for (const project of entries) {
		pages[projectPath(project, lang)] = {
			...shared, path: projectPath(project), title: project.name, description: project.description,
			project, dark: true,
		};
	}
}

const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const number = n => String(n).padStart(2, '0');
const mark = `<svg class="mark" aria-hidden="true" viewBox="0 0 38 23"><path d="M0 22 10 1h6L6 22zm10 0L20 1h6L16 22zm10 0L30 1h6L26 22zm10 0 5-10.5L38 22z" fill="currentColor"/></svg>`;
const current = active => active ? ' aria-current="page"' : '';

function languageLink({ path, text }, icon = false) {
	const lang = text.switchTo;
	const globe = `<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65">
		<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.2" ry="9.5"/><path d="M2.5 12h19"/>
	</svg>`;
	return `<a class="language" lang="${lang}" hreflang="${lang}" href="${localizedPath(path, lang)}">${icon ? globe : ''}${text.switchLabel}</a>`;
}

function header(page) {
	const { path, lang, text, log } = page;
	return `<header class="site-header">
		<a class="brand" href="${localizedPath('/', lang)}" aria-label="${text.brand} · ${text.home}">${mark}<span>${text.brand}</span></a>
		${log ? `<span class="label log-caption">${text.log}</span>` : `<div class="location label">${text.location} <time data-japan-time>JST</time></div>`}
		<nav aria-label="${text.primary}">
			${navigation.map((url, i) => log && url !== '/contact/' ? '' :
				`<a href="${localizedPath(url, lang)}"${current(url === path)}${url === '/contact/' ? ' class="out"' : ''}>${text.nav[i]}</a>`
			).join('')}
		</nav>
		${languageLink(page, true)}
	</header>`;
}

function projectList(group, { entries, lang }) {
	const list = group === 'all' ? entries : entries.filter(p => p.group === group);
	return `<ul class="entries">${list.map((p, i) => `
		<li><a href="${projectPath(p, lang)}" class="entry">
			${group === 'ventures' && p.mark
				? `<span class="venture-mark"><img src="/art/${p.mark}" class="${p.slug}-logo" loading="lazy" alt=""></span>`
				: `<span class="label">${group === 'all' ? p.year : number(i + 1)}</span>`}
			<strong>${escape(p.name)}</strong>
			<span class="entry-note">${escape(group === 'all' ? p.category : p.summary)}</span>
			<span class="diagonal" aria-hidden="true"></span>
		</a></li>`).join('')}
	</ul>`;
}

function masthead({ path, lang, text }) {
	return `<section class="masthead" aria-label="${text.brand}">
		<div>
			<p class="signature">${text.signature}</p>
			<p>${text.tagline}</p>
		</div>
		<div class="stamp" aria-hidden="true">
			<svg viewBox="0 0 200 200">
				<defs>
					<path id="top-curve" d="M21 100a79 79 0 0 1 158 0"/>
					<path id="bottom-curve" d="M10 100a90 90 0 0 0 180 0"/>
				</defs>
				<g fill="none" stroke="currentColor">
					<circle cx="100" cy="100" r="97" stroke-width="2.6"/>
					<circle cx="100" cy="100" r="93.5" stroke-width=".8"/>
					<circle cx="100" cy="100" r="73"/>
					<path d="M41 129h118m-102 8h86m-93-73h100m-85-9h70" stroke-width="1.5"/>
				</g>
				<g fill="currentColor" text-anchor="middle" font-family="monospace" font-weight="600" font-size="14" letter-spacing="2">
					<text><textPath href="#top-curve" startOffset="50%">MUTO DIGITAL</textPath></text>
					<text><textPath href="#bottom-curve" startOffset="50%">ENGINEERING</textPath></text>
					<circle cx="17" cy="100" r="3.5"/><circle cx="183" cy="100" r="3.5"/>
				</g>
			</svg>
			<img src="/art/profile.webp" alt="">
		</div>
	</section>
	<nav class="log-nav" aria-label="${text.logNav}">${logbook.map(url =>
		`<a href="${localizedPath(url, lang)}"${current(path === url)}>${text.pages[url][0]}${url === '/work/' ? ` <sup>${number(projects.length)}</sup>` : ''}</a>`
	).join('')}</nav>`;
}

function projectNav({ project, entries, lang, text }) {
	const i = entries.indexOf(project);
	const previous = entries.at(i - 1);
	const next = entries[(i + 1) % entries.length];
	return `<nav class="project-nav" aria-label="${text.more}">
		<a href="${projectPath(previous, lang)}" rel="prev"><span class="label">${text.previous}</span>${escape(previous.name)}</a>
		<a href="${localizedPath('/work/', lang)}"><span class="label">${text.logNav}</span>${text.all}</a>
		<a href="${projectPath(next, lang)}" rel="next"><span class="label">${text.next}</span>${escape(next.name)}</a>
	</nav>`;
}

export function renderDocument(route, content) {
	const page = pages[route];
	const { lang, path, text } = page;
	const home = path === '/';
	const other = editions[text.switchTo];
	const title = escape(home ? text.brand + ' — ' + page.title : page.title + ' — ' + text.brand);
	const description = escape(page.description);
	const url = origin + route;
	const body = content
		.replace(/<!-- list:(selected|ventures|all) -->/g, (_, group) => projectList(group, page))
		.replace(/<!-- art:(\w+) -->/g, (_, name) => art[name]);
	const venture = page.project?.group === 'ventures';
	const className = venture ? 'turbine venture ' + page.project.slug
		: page.log ? 'logbook' : page.dark ? 'turbine' : 'signature-page';
	const theme = page.project?.theme ?? (page.dark ? '#141512' : '#f4f1ea');
	const website = {
		'@context': 'https://schema.org', '@type': 'WebSite',
		name: text.brand, alternateName: other.brand, inLanguage: lang, url, description: page.description,
	};
	return `<!doctype html>
<html lang="${lang}">
<head>
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<title>${title}</title>
	<meta name="description" content="${description}">
	<meta name="theme-color" content="${theme}">
	<link rel="canonical" href="${url}">
	<link rel="alternate" hreflang="en" href="${origin}${path}">
	<link rel="alternate" hreflang="ja" href="${origin}${localizedPath(path, 'ja')}">
	<link rel="alternate" hreflang="x-default" href="${origin}${path}">
	<link rel="icon" type="image/svg+xml" href="/icons/muto.svg">
	<link rel="apple-touch-icon" href="/icons/muto_digital_favicon.png">
	<meta property="og:type" content="website">
	<meta property="og:locale" content="${text.locale}">
	<meta property="og:locale:alternate" content="${other.locale}">
	<meta property="og:site_name" content="${text.brand}">
	<meta property="og:title" content="${title}">
	<meta property="og:description" content="${description}">
	<meta property="og:url" content="${url}">
	<meta property="og:image" content="${origin}/art/${page.project?.cover ?? 'signature.webp'}">
	<meta name="twitter:card" content="summary_large_image">
	${home ? `<script type="application/ld+json">${JSON.stringify(website)}</script>` : ''}
	<link rel="stylesheet" href="/style.css">
	${venture ? '<link rel="stylesheet" href="/ventures.css">' : ''}
	${lang === 'ja' ? '<link rel="stylesheet" href="/ja.css">' : ''}
	<script type="module" src="/main.js"></script>
</head>
<body class="${className}">
	<a href="#main" class="skip">${text.skip}</a>
	<div class="shell">
		${header(page)}
		<main id="main">
			${page.log ? masthead(page) : ''}
			${body}
			${page.project ? projectNav(page) : ''}
		</main>
		<footer class="site-footer">
			<span>© ${text.brand}</span>
			<a href="${localizedPath('/credits/', lang)}"${current(path === '/credits/')}>${text.credits}</a>
			<a class="out" href="${github}" target="_blank" rel="me noopener noreferrer">GitHub</a>
			${languageLink(page)}
		</footer>
	</div>
</body>
</html>`;
}

export function sitemap() {
	const urls = Object.keys(pages).map(path => `  <url><loc>${origin}${path}</loc></url>`);
	return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>\n`;
}
