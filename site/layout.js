import { projects, projectPath } from './projects.js';

const origin = 'https://muto.digital';
const github = 'https://github.com/PeppermintBoy';
const person = {
	'@context': 'https://schema.org',
	'@type': 'Person',
	name: 'Nathan Muto',
	url: origin + '/',
	jobTitle: 'Spatial Computing & AI Engineer',
	homeLocation: { '@type': 'Country', name: 'Japan' },
	sameAs: [github],
	knowsAbout: ['Applied AI', 'WebXR', 'Three.js', 'Real-time 3D', 'Aircraft maintenance', 'Industrial software'],
};

const logbook = [
	{ path: '/work/', title: 'Projects', description: 'My project logbook, from new ventures in Japan to browser-based 3D and aircraft training.' },
	{ path: '/skills/', title: 'Skills', description: 'My experience in spatial computing, applied AI, software, aircraft maintenance and running businesses.' },
	{ path: '/about/', title: 'Profile', description: 'How I moved from aircraft maintenance into software engineering and started three ventures.' },
];

export const pages = {
	'/': {
		title: 'Nathan Muto — Spatial Computing & AI Engineer',
		description: 'Japan-based engineer and founder. My work spans aircraft maintenance, spatial computing, applied AI and three ventures.',
	},
	...Object.fromEntries(logbook.map(entry => [entry.path, { ...entry, log: true }])),
	...Object.fromEntries(projects.map(project => [projectPath(project), {
		title: project.name, description: project.description, project, dark: true,
	}])),
	'/contact/': { title: 'Contact', description: 'Contact Nathan Muto about engineering work and collaborations in AI, training or simulation.', dark: true },
	'/credits/': { title: 'Credits', description: 'Attribution and licenses for the 3D models and artwork on this portfolio.' },
};

const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const number = n => String(n).padStart(2, '0');
const mark = `<svg class="mark" aria-hidden="true" viewBox="0 0 38 23"><path d="M0 22 10 1h6L6 22zm10 0L20 1h6L16 22zm10 0L30 1h6L26 22zm10 0 5-10.5L38 22z" fill="currentColor"/></svg>`;
const current = active => active ? ' aria-current="page"' : '';

function header(path, page) {
	const nav = [['/work/', 'Work'], ['/skills/', 'Skills'], ['/about/', 'About'], ['/contact/', 'Contact']];
	return `<header class="site-header">
		<a class="brand" href="/" aria-label="Nathan Muto home">${mark}${page.log ? 'Muto.digital' : 'MUTO'}</a>
		${page.log ? '<span class="label log-caption">Engineering logbook</span>' : '<div class="location label">Japan <time data-japan-time>JST</time></div>'}
		<nav aria-label="Primary">
			${nav.filter(([url]) => !page.log || url === '/contact/').map(([url, name]) =>
				`<a href="${url}"${current(url === path)}${url === '/contact/' ? ' class="out"' : ''}>${name}</a>`
			).join('')}
		</nav>
	</header>`;
}

function projectList(group) {
	const entries = group ? projects.filter(p => p.group === group) : projects;
	return `<ul class="entries">${entries.map((p, i) => `
		<li><a href="${projectPath(p)}" class="entry">
			${group === 'ventures' && p.mark
				? `<span class="venture-mark"><img src="/art/${p.mark}" class="${p.slug}-logo" loading="lazy" alt=""></span>`
				: `<span class="label">${group ? number(i + 1) : p.year}</span>`}
			<strong>${escape(p.name)}</strong>
			<span class="entry-note">${escape(group ? p.summary : p.category)}</span>
			<span class="diagonal" aria-hidden="true"></span>
		</a></li>`).join('')}
	</ul>`;
}

function masthead(path) {
	return `<section class="masthead" aria-label="Nathan Muto">
		<div>
			<p class="signature">Nathan <em>Muto</em></p>
			<p>Spatial computing &amp; AI engineer in Japan.<br>Former aircraft maintenance engineer.</p>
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
					<text><textPath href="#top-curve" startOffset="50%">MUTO · JAPAN</textPath></text>
					<text><textPath href="#bottom-curve" startOffset="50%">ENGINEERING</textPath></text>
					<circle cx="17" cy="100" r="3.5"/><circle cx="183" cy="100" r="3.5"/>
				</g>
			</svg>
			<img src="/art/profile.webp" alt="">
		</div>
	</section>
	<nav class="log-nav" aria-label="Logbook">${logbook.map(item =>
		`<a href="${item.path}"${current(path === item.path)}>${item.title}${item.path === '/work/' ? ` <sup>${number(projects.length)}</sup>` : ''}</a>`
	).join('')}</nav>`;
}

function projectNav(project) {
	const i = projects.indexOf(project);
	const previous = projects[(i + projects.length - 1) % projects.length];
	const next = projects[(i + 1) % projects.length];
	return `<nav class="project-nav" aria-label="More projects">
		<a href="${projectPath(previous)}" rel="prev"><span class="label">Previous</span>${previous.name}</a>
		<a href="/work/"><span class="label">Logbook</span>All projects</a>
		<a href="${projectPath(next)}" rel="next"><span class="label">Next</span>${next.name}</a>
	</nav>`;
}

export function renderDocument(path, content) {
	const page = pages[path];
	const title = escape(path === '/' ? page.title : page.title + ' — Nathan Muto');
	const description = escape(page.description);
	const url = origin + path;
	const body = content.replace(/<!-- list:(selected|ventures|all) -->/g, (_, group) =>
		projectList(group === 'all' ? null : group));
	const venture = page.project?.group === 'ventures';
	const className = venture ? 'turbine venture ' + page.project.slug
		: page.log ? 'logbook' : page.dark ? 'turbine' : 'signature-page';
	const theme = page.project?.theme ?? (page.dark ? '#141512' : '#f4f1ea');
	return `<!doctype html>
<html lang="en">
<head>
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<title>${title}</title>
	<meta name="description" content="${description}">
	<meta name="theme-color" content="${theme}">
	<link rel="canonical" href="${url}">
	<link rel="icon" type="image/svg+xml" href="/icons/muto.svg">
	<link rel="apple-touch-icon" href="/icons/muto_digital_favicon.png">
	<meta property="og:type" content="website">
	<meta property="og:site_name" content="Nathan Muto">
	<meta property="og:title" content="${title}">
	<meta property="og:description" content="${description}">
	<meta property="og:url" content="${url}">
	<meta property="og:image" content="${origin}/art/${page.project?.cover ?? 'signature.webp'}">
	<meta name="twitter:card" content="summary_large_image">
	${path === '/' ? `<script type="application/ld+json">${JSON.stringify(person)}</script>` : ''}
	<link rel="stylesheet" href="/style.css">
	${venture ? '<link rel="stylesheet" href="/ventures.css">' : ''}
	<script type="module" src="/main.js"></script>
</head>
<body class="${className}">
	<a href="#main" class="skip">Skip to content</a>
	<div class="shell">
		${header(path, page)}
		<main id="main">
			${page.log ? masthead(path) : ''}
			${body}
			${page.project ? projectNav(page.project) : ''}
		</main>
		<footer class="site-footer">
			<span>© Nathan Muto</span>
			<a href="/credits/"${current(path === '/credits/')}>Credits</a>
			<a class="out" href="${github}" target="_blank" rel="me noopener noreferrer">GitHub</a>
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
