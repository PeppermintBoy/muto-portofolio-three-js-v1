import { bindTurntable, fetchModel, oncePerFrame } from './turntable.js';

export function setupAircraft(figure) {
	const surface = figure.querySelector('.flight');
	const poster = surface.querySelector('img');
	const mobile = surface.querySelector('source');
	const mobileSignature = mobile.srcset;
	const canvas = surface.querySelector('canvas');
	const tip = surface.querySelector('.flight-tip');
	const presets = figure.querySelectorAll('[data-angle]');
	const turns = figure.querySelectorAll('[data-turn]');
	const views = {
		signature: poster.alt,
		profile: 'A vintage copper biplane in side view.',
		plan: 'A vintage copper biplane from directly above.',
	};
	let view = 'signature';
	// A preset uses the poster. A drag through zero stays in 3D.
	let rotation = null;
	let loading, draw;

	function select(name) {
		view = name;
		rotation = null;
		surface.style.removeProperty('--bearing');
		poster.src = '/art/' + view + '.webp';
		mobile.srcset = view === 'signature' ? mobileSignature : poster.src;
		poster.alt = views[view];
		surface.dataset.view = view;
		poster.hidden = false;
		canvas.hidden = true;
		tip.textContent = '';
		for (const button of presets) button.setAttribute('aria-pressed', button.dataset.angle === view);
	}

	const schedule = oncePerFrame(() => {
		if (rotation === null) return;
		if (!draw) {
			// Follow a first swipe on the dial even while the model downloads.
			surface.style.setProperty('--bearing', rotation + 'rad');
			return;
		}
		if (canvas.hidden) canvas.hidden = false;
		draw(view, rotation);
		if (!poster.hidden) {
			poster.hidden = true;
			surface.style.removeProperty('--bearing');
			tip.textContent = '';
		}
	});
	const resize = new ResizeObserver(schedule);

	function fallback() {
		unbind();
		resize.disconnect();
		draw = null;
		select(view);
		surface.removeAttribute('tabindex');
		surface.removeAttribute('aria-describedby');
		for (const button of turns) button.hidden = true;
		tip.textContent = '3D unavailable · Use the three views';
	}

	// Fetch geometry and renderer together, only on the first actual turn.
	async function prepare() {
		try {
			const [{ createAircraft }, data] = await Promise.all([
				import('./aircraft-renderer.js'),
				fetchModel(surface.dataset.model),
			]);
			draw = await createAircraft(canvas, data);
			canvas.addEventListener('webglcontextlost', fallback, { once: true });
			resize.observe(surface);
			schedule();
		} catch (error) {
			fallback();
			console.warn('Using aircraft stills', error);
		}
	}

	function turn(delta) {
		if (rotation === null) {
			rotation = 0;
			for (const button of presets) button.setAttribute('aria-pressed', 'false');
			tip.textContent = draw ? '' : 'Loading 3D…';
		}
		rotation += delta;
		const revolution = Math.PI * 2;
		rotation -= Math.round(rotation / revolution) * revolution;
		loading ??= prepare();
		schedule();
	}

	const unbind = bindTurntable(surface, turns, turn, () => select('signature'));
	for (const button of presets) button.addEventListener('click', () => select(button.dataset.angle));
	surface.tabIndex = 0;
	tip.textContent = '↔ Drag to rotate';
	figure.querySelector('.angles').hidden = false;
}
