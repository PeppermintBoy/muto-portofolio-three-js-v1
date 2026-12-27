import { setupAircraft } from './aircraft.js';
import { bindTurntable, fetchModel, oncePerFrame } from './turntable.js';

// Preserve bookmarks to the sections moved out of the original one-page site.
if (location.pathname === '/' && ['#about', '#skills', '#contact'].includes(location.hash)) {
	location.replace('/' + location.hash.slice(1) + '/');
}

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
	enablePicker(hand.querySelector('.angles'), ({ pose }) => {
		hand.dataset.palm = pose;
		hand.querySelector('svg').setAttribute('aria-label', pose === 'up'
			? 'Palm up, with a menu above the hand.'
			: 'Palm down, with the menu hidden.');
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
	scene.querySelector('[data-status]').textContent = 'Loading 3D scene…';
	loadWhenNear(scene, async () => {
		try {
			const { initSceneExperience } = await import('./scene.js');
			await initSceneExperience(scene);
		} catch (error) {
			scene.querySelector('[data-status]').textContent = 'The 3D scene is unavailable. Please check your connection and WebGL support.';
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
		status.textContent = 'Still view · 3D unavailable';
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
		status.textContent = 'Loading 3D…';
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
