import { bindTurntable } from './turntable.js';

export function setupAircraft(figure) {
	const surface = figure.querySelector('.flight');
	const poster = surface.querySelector('img');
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
	let rotation = 0;
	let loading, draw, frame;

	function select(name) {
		view = name;
		rotation = 0;
		poster.src = '/art/' + view + '.webp';
		poster.alt = views[view];
		surface.dataset.view = view;
		poster.hidden = false;
		canvas.hidden = true;
		tip.textContent = '';
		for (const button of presets) button.setAttribute('aria-pressed', button.dataset.angle === view);
	}

	function paint() {
		frame = null;
		if (!rotation || !draw) return;
		canvas.hidden = false;
		draw(view, rotation);
		if (!poster.hidden) {
			poster.hidden = true;
			tip.textContent = '';
		}
	}

	function schedule() {
		if (draw && rotation && !frame) frame = requestAnimationFrame(paint);
	}

	function fallback() {
		unbind();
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
				fetch(surface.dataset.model).then(response => {
					if (!response.ok) throw new Error('Aircraft unavailable');
					return response.arrayBuffer();
				}),
			]);
			draw = await createAircraft(canvas, data);
			canvas.addEventListener('webglcontextlost', fallback, { once: true });
			new ResizeObserver(schedule).observe(surface);
			schedule();
		} catch (error) {
			fallback();
			console.warn('Using aircraft stills', error);
		}
	}

	function turn(delta) {
		if (!rotation) {
			for (const button of presets) button.setAttribute('aria-pressed', 'false');
			tip.textContent = draw ? '' : 'Loading 3D…';
		}
		rotation += delta;
		const revolution = Math.PI * 2;
		rotation -= Math.round(rotation / revolution) * revolution;
		if (Math.abs(rotation) < 0.0001) return select(view);
		loading ??= prepare();
		schedule();
	}

	const unbind = bindTurntable(surface, turns, turn, () => select('signature'));
	for (const button of presets) button.addEventListener('click', () => select(button.dataset.angle));
	surface.tabIndex = 0;
	tip.textContent = '↔ Drag to rotate';
	figure.querySelector('.angles').hidden = false;
}
