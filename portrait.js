import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// This portrait only needs a frame when the camera size or the model's yaw changes.
export async function initPortrait(container) {
	const canvas = container.querySelector('canvas');
	const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
	const { scene: model } = await new GLTFLoader().loadAsync('/models/avaturn/yoyo_laydown.glb');
	const scene = new THREE.Scene();
	const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 10);
	camera.position.set(0, 1.71, 2);
	camera.lookAt(0, 1.68, 0);

	const key = new THREE.DirectionalLight(0xffecd8, 2.1);
	key.position.set(-3, 4, 4);
	const edge = new THREE.DirectionalLight(0xff9861, 3.5);
	edge.position.set(2, 2, -4);
	scene.add(model, key, edge, new THREE.HemisphereLight(0xfaf7f0, 0xc8b4a4, 1.35));

	const start = 0.55;
	const rotate = angle => {
		model.rotation.y = angle;
		renderer.render(scene, camera);
	};
	const resize = () => {
		const { clientWidth: width, clientHeight: height } = container;
		if (!width || !height) return;
		const half = .23 * width / height;
		camera.left = -half;
		camera.right = half;
		camera.top = .23;
		camera.bottom = -.23;
		camera.updateProjectionMatrix();
		renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
		renderer.setSize(width, height, false);
		rotate(model.rotation.y);
	};
	model.rotation.y = start;
	resize();
	new ResizeObserver(resize).observe(container);

	let drag;
	canvas.addEventListener('pointerdown', event => {
		if (!event.isPrimary || event.button !== 0) return;
		canvas.setPointerCapture(event.pointerId);
		drag = { x: event.clientX, angle: model.rotation.y };
	});
	canvas.addEventListener('pointermove', event => {
		if (!drag || !canvas.hasPointerCapture(event.pointerId)) return;
		rotate(drag.angle + (event.clientX - drag.x) * Math.PI * 2 / canvas.clientWidth);
	});
	canvas.addEventListener('lostpointercapture', () => { drag = null; });

	const step = direction => rotate(model.rotation.y + direction * Math.PI / 6);
	canvas.addEventListener('keydown', event => {
		if (!['ArrowLeft', 'ArrowRight', 'Home'].includes(event.key)) return;
		event.preventDefault();
		if (event.key === 'Home') rotate(start);
		else step(event.key === 'ArrowLeft' ? -1 : 1);
	});

	const controls = document.querySelector('.turn-controls');
	for (const button of controls.querySelectorAll('[data-turn]')) {
		button.addEventListener('click', () => step(Number(button.dataset.turn)));
	}
	controls.querySelector('[data-reset]').addEventListener('click', () => rotate(start));
	canvas.hidden = false;
	controls.hidden = false;
	container.querySelector('img').hidden = true;
}
