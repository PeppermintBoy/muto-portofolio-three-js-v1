import assert from 'node:assert/strict';
import test from 'node:test';
import { bindTurntable } from '../turntable.js';

test('a vertical scroll is ignored and horizontal drags rotate until pointer capture ends', () => {
	const surface = Object.assign(new EventTarget(), { clientWidth: 400, setPointerCapture() {} });
	const turns = [];
	const send = (type, x, y) => surface.dispatchEvent(Object.assign(new Event(type), {
		pointerId: 1, pointerType: 'touch', isPrimary: true, button: 0, clientX: x, clientY: y,
	}));
	bindTurntable(surface, [], angle => turns.push(angle), () => {});
	send('pointerdown', 10, 10);
	send('pointermove', 12, 13);
	send('pointermove', 18, 65);
	send('pointermove', 80, 95);
	assert.deepEqual(turns, []);
	send('pointerdown', 50, 20);
	send('pointermove', 150, 25);
	send('pointermove', 100, 25);
	send('lostpointercapture');
	send('pointermove', 310, 20);
	assert.deepEqual(turns, [Math.PI / 2, -Math.PI / 4]);
});

test('arrows, buttons and Home work until the static fallback takes over', () => {
	const surface = new EventTarget();
	const button = Object.assign(new EventTarget(), { dataset: { turn: '1' } });
	const key = name => surface.dispatchEvent(Object.assign(new Event('keydown'), { key: name }));
	const turns = [];
	const unbind = bindTurntable(surface, [button], angle => turns.push(angle), () => turns.push('reset'));
	key('ArrowLeft');
	button.dispatchEvent(new Event('click'));
	key('Home');
	unbind();
	key('ArrowRight');
	button.dispatchEvent(new Event('click'));
	assert.deepEqual(turns, [-Math.PI / 6, Math.PI / 6, 'reset']);
});
