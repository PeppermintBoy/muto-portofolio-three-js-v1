import assert from 'node:assert/strict';
import test from 'node:test';
import { bindTurntable, oncePerFrame } from '../turntable.js';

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

test('release, cancellation and multi-touch stop a drag without another turn', () => {
	const surface = Object.assign(new EventTarget(), { clientWidth: 320, setPointerCapture() {} });
	const turns = [];
	const send = (type, x, id = 1) => surface.dispatchEvent(Object.assign(new Event(type), {
		pointerId: id, pointerType: 'touch', isPrimary: id === 1, button: 0, clientX: x, clientY: 0,
	}));
	bindTurntable(surface, [], angle => turns.push(angle), () => {});
	for (const type of ['pointercancel', 'pointerup']) {
		send('pointerdown', 30);
		send(type, 30);
		send('pointermove', 200);
	}
	send('pointerdown', 30);
	send('pointerdown', 280, 2);
	send('pointermove', 100);
	assert.deepEqual(turns, []);
	send('pointerdown', 30);
	send('pointermove', 110);
	assert.deepEqual(turns, [Math.PI / 2]);
});

test('rapid input draws the latest angle once and stops when idle', t => {
	const frames = [];
	const previous = globalThis.requestAnimationFrame;
	globalThis.requestAnimationFrame = callback => frames.push(callback);
	t.after(() => {
		if (previous) globalThis.requestAnimationFrame = previous;
		else delete globalThis.requestAnimationFrame;
	});
	const painted = [];
	let angle = 0;
	const schedule = oncePerFrame(() => painted.push(angle));
	for (let i = 0; i < 15; i++) {
		angle++;
		schedule();
	}
	assert.equal(frames.length, 1);
	frames.shift()();
	assert.deepEqual(painted, [15]);
	assert.equal(frames.length, 0);
	angle = 0;
	schedule();
	frames.shift()();
	assert.deepEqual(painted, [15, 0]);
});
