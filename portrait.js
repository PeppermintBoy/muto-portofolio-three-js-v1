import * as THREE from 'three';
import { modelLoader } from './model-loader.js';

// This portrait only needs a frame when the camera size or the model's yaw changes.
export async function createPortrait(canvas, data) {
	const { scene: model } = await modelLoader().parseAsync(data, '');
	const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
	renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
	const scene = new THREE.Scene();
	const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 10);
	camera.position.set(0, 1.71, 2);
	camera.lookAt(0, 1.68, 0);

	const key = new THREE.DirectionalLight(0xffecd8, 2.1);
	key.position.set(-3, 4, 4);
	const edge = new THREE.DirectionalLight(0xff9861, 3.5);
	edge.position.set(2, 2, -4);
	scene.add(model, key, edge, new THREE.HemisphereLight(0xfaf7f0, 0xc8b4a4, 1.35));

	let width, height;
	return angle => {
		if (width !== canvas.clientWidth || height !== canvas.clientHeight) {
			width = canvas.clientWidth;
			height = canvas.clientHeight;
			if (!width || !height) return;
			const half = .23 * width / height;
			camera.left = -half;
			camera.right = half;
			camera.top = .23;
			camera.bottom = -.23;
			camera.updateProjectionMatrix();
			renderer.setSize(width, height, false);
		}
		model.rotation.y = .55 + angle;
		renderer.render(scene, camera);
	};
}
