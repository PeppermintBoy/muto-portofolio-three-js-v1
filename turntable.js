// Fetch in parallel with the renderer, without putting Three.js in the page entry.
export async function fetchModel(url) {
	const response = await fetch(url);
	if (!response.ok) throw new Error(`Model unavailable (${response.status})`);
	return response.arrayBuffer();
}

// Accumulate all input, but only draw the latest angle once per display frame.
export function oncePerFrame(paint) {
	let pending = false;
	return () => {
		if (pending) return;
		pending = true;
		requestAnimationFrame(() => {
			pending = false;
			paint();
		});
	};
}

// One revolution per horizontal swipe. Let the browser handle scrolling and pinching.
export function bindTurntable(surface, buttons, onTurn, onReset) {
	const events = new AbortController();
	const listen = (el, name, fn) => el.addEventListener(name, fn, { signal: events.signal });
	let drag;
	listen(surface, 'pointerdown', event => {
		if (event.pointerType === 'touch' && !event.isPrimary) drag = null;
		if (!event.isPrimary || event.button !== 0) return;
		surface.setPointerCapture(event.pointerId);
		drag = {
			id: event.pointerId, x: event.clientX, y: event.clientY,
			width: surface.clientWidth, checkingDirection: event.pointerType === 'touch',
		};
	});
	listen(surface, 'pointermove', event => {
		if (drag?.id !== event.pointerId) return;
		const distance = event.clientX - drag.x;
		// A swipe down the page should never trigger a model download.
		if (drag.checkingDirection) {
			const vertical = Math.abs(event.clientY - drag.y);
			if (Math.max(Math.abs(distance), vertical) < 5) return;
			if (vertical >= Math.abs(distance)) {
				drag = null;
				return;
			}
			drag.checkingDirection = false;
		}
		drag.x = event.clientX;
		if (distance) onTurn(distance * Math.PI * 2 / drag.width);
	});
	const end = event => {
		if (event.pointerId === drag?.id) drag = null;
	};
	listen(surface, 'pointerup', end);
	listen(surface, 'pointercancel', end);
	listen(surface, 'lostpointercapture', end);

	const step = direction => onTurn(direction * Math.PI / 6);
	listen(surface, 'keydown', event => {
		if (!['ArrowLeft', 'ArrowRight', 'Home'].includes(event.key)) return;
		event.preventDefault();
		if (event.key === 'Home') onReset();
		else step(event.key === 'ArrowLeft' ? -1 : 1);
	});
	for (const button of buttons) {
		listen(button, 'click', () => step(Number(button.dataset.turn)));
	}
	return () => events.abort();
}
