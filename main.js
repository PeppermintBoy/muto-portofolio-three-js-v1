import { setupAircraft } from './aircraft.js';
import { bindTurntable, fetchModel, oncePerFrame } from './turntable.js';

// Preserve old bookmarks and link to the same section in the other language.
if (['/', '/ja/'].includes(location.pathname) && ['#about', '#skills', '#contact'].includes(location.hash)) {
	location.replace(location.pathname + location.hash.slice(1) + '/');
}
function syncLanguageLinks() {
	const hash = document.getElementById(location.hash.slice(1)) ? location.hash : '';
	for (const link of document.querySelectorAll('a.language')) {
		if (link.hash !== hash) link.hash = hash;
	}
}
syncLanguageLinks();
window.addEventListener('hashchange', syncLanguageLinks);

const clock = document.querySelector('[data-japan-time]');
if (clock) {
	const formatter = new Intl.DateTimeFormat('en-GB', {
		hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Tokyo',
	});
	const tick = () => {
		const now = new Date();
		clock.dateTime = now.toISOString();
		clock.textContent = formatter.format(now) + ' JST';
	};
	tick();
	setInterval(tick, 30_000);
}

function enablePicker(container, select) {
	const buttons = container.querySelectorAll('button');
	for (const button of buttons) {
		button.addEventListener('click', () => {
			for (const option of buttons) option.setAttribute('aria-pressed', option === button);
			select(button.dataset);
		});
	}
	container.hidden = false;
}

const aircraft = document.querySelector('.aircraft');
if (aircraft) setupAircraft(aircraft);

const kit = document.querySelector('.kit');
if (kit) {
	const photo = kit.querySelector('img');
	enablePicker(kit.querySelector('figcaption'), ({ photo: src, description }) => {
		photo.src = src;
		photo.alt = description;
	});
}

const hand = document.querySelector('.gesture');
if (hand) {
	enablePicker(hand.querySelector('.angles'), ({ pose, description }) => {
		hand.dataset.palm = pose;
		hand.querySelector('svg').setAttribute('aria-label', description);
	});
}

function loadWhenNear(element, load) {
	if (!('IntersectionObserver' in window)) {
		load();
		return;
	}
	const observer = new IntersectionObserver(entries => {
		if (!entries.some(entry => entry.isIntersecting)) return;
		observer.disconnect();
		load();
	}, { rootMargin: '180px' });
	observer.observe(element);
}

const scene = document.querySelector('[data-scene]');
if (scene) {
	const status = scene.querySelector('[data-status]');
	status.textContent = status.dataset.loading;
	loadWhenNear(scene, async () => {
		try {
			const { initSceneExperience } = await import('./scene.js');
			await initSceneExperience(scene);
		} catch (error) {
			status.textContent = status.dataset.unavailable;
			document.querySelector('#scene-help').hidden = true;
			console.error('Unable to open the WebXR scene', error);
		}
	});
}

const portrait = document.querySelector('[data-portrait]');
if (portrait) {
	const canvas = portrait.querySelector('canvas');
	const poster = portrait.querySelector('img');
	const status = portrait.querySelector('[role="status"]');
	const controls = document.querySelector('.turn-controls');
	const resetButton = controls.querySelector('[data-reset]');
	let rotation = 0;
	let draw;
	const schedule = oncePerFrame(() => {
		if (!draw) return;
		if (canvas.hidden) canvas.hidden = false;
		draw(rotation);
		if (!poster.hidden) {
			poster.hidden = true;
			status.textContent = '';
		}
	});
	const resize = new ResizeObserver(schedule);
	function reset() {
		rotation = 0;
		schedule();
	}
	function fallback() {
		draw = null;
		resize.disconnect();
		unbind();
		resetButton.removeEventListener('click', reset);
		portrait.removeAttribute('tabindex');
		controls.hidden = canvas.hidden = true;
		poster.hidden = false;
		status.textContent = status.dataset.unavailable;
	}
	// Keep early swipes and taps while the first frame is being prepared.
	portrait.tabIndex = 0;
	controls.hidden = false;
	resetButton.addEventListener('click', reset);
	const unbind = bindTurntable(portrait, controls.querySelectorAll('[data-turn]'), delta => {
		rotation += delta;
		schedule();
	}, reset);
	loadWhenNear(portrait, async () => {
		status.textContent = status.dataset.loading;
		try {
			const [{ createPortrait }, data] = await Promise.all([
				import('./portrait.js'),
				fetchModel(portrait.dataset.portrait),
			]);
			draw = await createPortrait(canvas, data);
			canvas.addEventListener('webglcontextlost', fallback, { once: true });
			resize.observe(portrait);
			schedule();
		} catch (error) {
			fallback();
			console.warn('Using the character portrait fallback', error);
		}
	});
}
