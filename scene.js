import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { modelLoader } from './model-loader.js';
import { Reflector } from 'three/addons/objects/Reflector.js';

export async function initSceneExperience(container) {
	const viewport = container.querySelector('[data-viewport]');
	const canvas = viewport.querySelector('canvas');
	const renderer = new THREE.WebGLRenderer({ canvas, powerPreference: 'high-performance' });
	renderer.xr.enabled = true;

	const scene = new THREE.Scene();
	scene.background = new THREE.Color(0x080807);
	const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 500);
	camera.position.set(28, 22, 52);

	// Let normal scrolling pass through the embedded viewer. Trackpad pinches
	// and touch gestures can still zoom, as can the buttons below the canvas.
	canvas.addEventListener('wheel', event => {
		if (!event.ctrlKey) event.stopImmediatePropagation();
	}, { passive: true, capture: true });
	const controls = new OrbitControls(camera, canvas);
	// OrbitControls disables page scrolling by default. Keep horizontal orbit
	// and two-finger zoom available without trapping vertical swipes.
	canvas.style.touchAction = 'pan-y';
	controls.target.set(2, 2, 4);
	controls.maxPolarAngle = Math.PI / 2.5;
	controls.enablePan = false;
	controls.minDistance = 10;
	controls.maxDistance = 110;
	controls.update();
	controls.saveState();

	const point = new THREE.PointLight(0xfff4e8, 450, 100, 2);
	point.position.set(10, 20, 20);
	const sun = new THREE.DirectionalLight(0xffffff, 2.8);
	sun.position.set(5, 10, 7.5);
	scene.add(new THREE.HemisphereLight(0xffffff, 0x202030, 2.4), point, sun);

	const floor = new Reflector(new THREE.CircleGeometry(40, 64), {
		clipBias: 0.003, textureWidth: 512, textureHeight: 512, color: 0x889999,
	});
	floor.position.y = -0.1;
	floor.rotateX(-Math.PI / 2);
	scene.add(floor);

	const mixer = await addModels(scene, viewport.querySelector('[data-status]'));
	let needsRender = true;
	controls.addEventListener('change', () => { needsRender = true; });
	const resize = () => {
		if (renderer.xr.isPresenting) return;
		const { clientWidth: width, clientHeight: height } = viewport;
		if (!width || !height) return;
		camera.aspect = width / height;
		camera.fov = THREE.MathUtils.clamp(42 / camera.aspect, 30, 50);
		camera.updateProjectionMatrix();
		const ratio = Math.min(devicePixelRatio, 1.5);
		renderer.setPixelRatio(ratio);
		renderer.setSize(width, height, false);
		const size = dimension => THREE.MathUtils.clamp(Math.round(dimension * ratio / 2), 256, 1024);
		floor.getRenderTarget().setSize(size(width), size(height));
		needsRender = true;
	};
	resize();
	new ResizeObserver(resize).observe(viewport);

	const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
	const motionButton = container.querySelector('[data-motion]');
	let paused = motion.matches;
	const setPaused = value => {
		paused = value;
		motionButton.textContent = paused ? motionButton.dataset.play : motionButton.dataset.pause;
		controls.enableDamping = !motion.matches;
	};
	setPaused(paused);
	motion.addEventListener('change', () => setPaused(motion.matches));
	motionButton.addEventListener('click', () => setPaused(!paused));
	container.querySelector('[data-reset]').addEventListener('click', () => {
		// Finish any residual orbit momentum before restoring the saved pose.
		controls.enableDamping = false;
		controls.update();
		controls.reset();
		controls.enableDamping = !motion.matches;
	});
	container.querySelector('[data-zoom="in"]').addEventListener('click', () => controls.dollyIn(0.8));
	container.querySelector('[data-zoom="out"]').addEventListener('click', () => controls.dollyOut(0.8));
	for (const button of container.querySelectorAll('[data-turn]')) {
		button.addEventListener('click', () => controls.rotateLeft(Number(button.dataset.turn) * Math.PI / 6));
	}

	const timer = new THREE.Timer();
	let visible = true;
	if ('IntersectionObserver' in window) {
		new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(viewport);
	}

	renderer.setAnimationLoop(() => {
		if (!renderer.xr.isPresenting && (!visible || document.hidden)) return;
		timer.update();
		if (!renderer.xr.isPresenting) {
			controls.update();
			if (paused && !needsRender) return;
		}
		if (!paused) mixer.update(Math.min(timer.getDelta(), 0.1));
		renderer.render(scene, camera);
		needsRender = false;
	});

	viewport.querySelector('.loading').hidden = true;
	container.querySelector('.scene-controls').hidden = false;
	enableVR(renderer, viewport, scene, camera, controls, resize);
}

async function addModels(scene, status) {
	const manager = new THREE.LoadingManager();
	manager.onProgress = (_, loaded, total) => {
		status.textContent = `${status.dataset.loading} ${loaded} / ${total}`;
	};
	const loader = modelLoader(manager);
	const [plane, robot, avatar] = await Promise.all([
		loader.loadAsync('/models/vintage_toy_airplane_2/scene.gltf'),
		loader.loadAsync('/models/baby_robot__3dcoat/scene.gltf'),
		loader.loadAsync('/models/avaturn/yoyo_laydown.glb'),
	]);

	plane.scene.scale.setScalar(0.02);
	robot.scene.position.set(-5, 0, 10);
	robot.scene.scale.setScalar(0.05);
	avatar.scene.position.set(5, 0, 5);
	avatar.scene.rotateY(0.5);
	avatar.scene.scale.setScalar(10);
	const mixer = new THREE.AnimationMixer(avatar.scene);
	for (const clip of avatar.animations) mixer.clipAction(clip).play();
	mixer.update(0);

	scene.add(plane.scene, robot.scene, avatar.scene, brandLabel());
	return mixer;
}

// Draw the localized wordmark once using the system's Latin or Japanese glyphs.
function brandLabel() {
	const canvas = document.createElement('canvas');
	canvas.width = 1024;
	canvas.height = 192;
	const ctx = canvas.getContext('2d');
	ctx.font = 'bold 136px sans-serif';
	ctx.textBaseline = 'middle';
	ctx.textAlign = 'center';
	ctx.fillStyle = 'white';
	ctx.fillText(document.querySelector('.brand span').textContent, 512, 96, 1000);
	const label = new THREE.Mesh(
		new THREE.PlaneGeometry(10, 1.875),
		new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, side: THREE.DoubleSide })
	);
	label.position.set(13, .9, 6);
	return label;
}

async function enableVR(renderer, viewport, scene, camera, controls, resize) {
	if (!navigator.xr) return;
	try {
		if (!await navigator.xr.isSessionSupported('immersive-vr')) return;
		const { VRButton } = await import('three/addons/webxr/VRButton.js');
		const rig = new THREE.Group();
		rig.position.set(5, 5, 25);
		renderer.xr.addEventListener('sessionstart', () => {
			controls.enabled = false;
			scene.add(rig);
			rig.add(camera);
		});
		renderer.xr.addEventListener('sessionend', () => {
			rig.remove(camera);
			scene.remove(rig);
			controls.enabled = true;
			controls.reset();
			resize();
		});
		const button = VRButton.createButton(renderer);
		if (document.documentElement.lang === 'ja') {
			// Three updates this button asynchronously when a headset session changes.
			const labels = {
				'ENTER VR': 'VRを開始', 'EXIT VR': 'VRを終了',
				'VR NOT SUPPORTED': 'VR非対応', 'VR NOT ALLOWED': 'VRが許可されていません',
			};
			const translate = () => {
				const label = labels[button.textContent];
				if (label) button.textContent = label;
			};
			new MutationObserver(translate).observe(button, { childList: true });
			translate();
		}
		viewport.append(button);
	} catch (error) {
		console.warn('Immersive VR is unavailable', error);
	}
}
