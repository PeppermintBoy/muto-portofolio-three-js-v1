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

const plane = document.querySelector('#airplane');
if (plane) {
	const views = {
		signature: plane.alt,
		profile: 'A vintage copper biplane in side view.',
		plan: 'A vintage copper biplane from directly above.',
	};
	enablePicker(document.querySelector('.aircraft .angles'), ({ angle }) => {
		plane.src = '/art/' + angle + '.webp';
		plane.dataset.view = angle;
		plane.alt = views[angle];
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
	loadWhenNear(portrait, async () => {
		try {
			const { initPortrait } = await import('./portrait.js');
			await initPortrait(portrait);
		} catch (error) {
			portrait.querySelector('[role="status"]').textContent = 'Still view · 3D unavailable';
			console.warn('Using the character portrait fallback', error);
		}
	});
}
