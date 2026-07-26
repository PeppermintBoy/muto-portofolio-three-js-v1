import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';

let yoyoMixer;

const MAX_PIXEL_RATIO = 1.5;
const MAX_REFLECTION_SIZE = 1024;
const screenSize = {
	width: 1,
	height: 1,
};

export function initSceneExperience(container) {
	const canvas = container.querySelector('.webgl');

	if (!canvas) {
		return;
	}

	updateScreenSize(container);

	const scene = initScene();
	const camera = initCamera();
	const renderer = initRenderer(canvas);
	const controls = initControls(camera, canvas);
	const loadingManager = initLoadingManager(renderer, container);

	initLights(scene);
	initModels(scene, loadingManager);
	initText(scene, loadingManager);

	const groundMirror = initFloor(scene, renderer);

	initWebXR(renderer, scene, camera);
	watchSceneResize(container, camera, renderer, groundMirror);
	animate(container, renderer, scene, camera, controls);
}

function updateScreenSize(container) {
	const bounds = container.getBoundingClientRect();
	screenSize.width = Math.max(1, Math.round(bounds.width));
	screenSize.height = Math.max(1, Math.round(bounds.height));
}

function initLoadingManager(renderer, container) {
	const loadingScreen = container.querySelector('[data-loading-screen]');
	const loadingProgress = container.querySelector('[data-loading-progress]');
	const loadingProgressBar = container.querySelector('[data-loading-progress-bar]');
	const loadingManager = new THREE.LoadingManager();
	let highestProgress = 0;

	loadingManager.onProgress = (_url, loaded, total) => {
		const progress = Math.max(
			highestProgress,
			Math.round((loaded / total) * 100)
		);

		highestProgress = progress;
		loadingProgress.textContent = `${progress}%`;
		loadingProgressBar.style.transform = `scaleX(${progress / 100})`;
	};

	loadingManager.onError = url => {
		console.error(`Error loading asset: ${url}`);
	};

	loadingManager.onLoad = () => {
		loadingProgress.textContent = '100%';
		loadingProgressBar.style.transform = 'scaleX(1)';
		container.dataset.sceneState = 'ready';

		requestAnimationFrame(() => {
			loadingScreen.classList.add('fade-out');
			loadingScreen.addEventListener(
				'transitionend',
				() => loadingScreen.remove(),
				{ once: true }
			);
		});

		initVRButton(renderer, container);
	};

	return loadingManager;
}

async function initVRButton(renderer, container) {
	if (!navigator.xr) {
		return;
	}

	try {
		const isSupported = await navigator.xr.isSessionSupported('immersive-vr');

		if (!isSupported) {
			return;
		}

		const { VRButton } = await import('three/addons/webxr/VRButton.js');
		container.appendChild(VRButton.createButton(renderer));
	} catch (error) {
		console.error('Error initializing WebXR', error);
	}
}

function initScene() {
	const scene = new THREE.Scene();
	scene.background = new THREE.Color(0x080807);
	return scene;
}

function initCamera() {
	const camera = new THREE.PerspectiveCamera(
		42,
		screenSize.width / screenSize.height,
		0.1,
		500
	);

	camera.position.set(28, 22, 52);
	return camera;
}

function initLights(scene) {
	const fillLight = new THREE.HemisphereLight(0xffffff, 0x202030, 2.4);
	scene.add(fillLight);

	const pointLight = new THREE.PointLight(0xfff4e8, 450, 100, 2);
	pointLight.position.set(10, 20, 20);
	scene.add(pointLight);

	const directionalLight = new THREE.DirectionalLight(0xffffff, 2.8);
	directionalLight.position.set(5, 10, 7.5);
	scene.add(directionalLight);
}

function initModels(scene, loadingManager) {
	const modelLoader = new GLTFLoader(loadingManager);

	modelLoader.load(
		'/models/vintage_toy_airplane_2/scene.gltf',
		gltf => {
			gltf.scene.position.set(0, 0, 0);
			gltf.scene.scale.setScalar(0.02);
			scene.add(gltf.scene);
		},
		undefined,
		error => console.error('Error loading aircraft GLTF file', error)
	);

	modelLoader.load(
		'/models/baby_robot__3dcoat/scene.gltf',
		gltf => {
			gltf.scene.position.set(-5, 0, 10);
			gltf.scene.scale.setScalar(0.05);
			scene.add(gltf.scene);
		},
		undefined,
		error => console.error('Error loading robot GLTF file', error)
	);

	modelLoader.load(
		'/models/avaturn/yoyo_laydown.glb',
		glb => {
			glb.scene.position.set(5, 0, 5);
			glb.scene.rotateY(0.5);
			glb.scene.scale.setScalar(10);
			scene.add(glb.scene);

			yoyoMixer = new THREE.AnimationMixer(glb.scene);
			glb.animations.forEach(animation => {
				yoyoMixer.clipAction(animation).play();
			});
		},
		undefined,
		error => console.error('Error loading Avaturn GLB file', error)
	);
}

function initText(scene, loadingManager) {
	const fontLoader = new FontLoader(loadingManager);

	fontLoader.load('/fonts/Oswald_Medium_Regular.json', font => {
		const textGeometry = new TextGeometry('Nathan Muto', {
			font,
			size: 1.2,
			depth: 0.1,
		});
		const textMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
		const textMesh = new THREE.Mesh(textGeometry, textMaterial);

		textMesh.position.set(8, 0, 6);
		scene.add(textMesh);
	});
}

function initFloor(scene, renderer) {
	const geometry = new THREE.CircleGeometry(40, 64);
	const groundMirror = new Reflector(geometry, {
		clipBias: 0.003,
		textureWidth: 512,
		textureHeight: 512,
		color: 0x889999,
	});

	groundMirror.position.y = -0.1;
	groundMirror.rotateX(-Math.PI / 2);
	updateReflectorSize(groundMirror, renderer);
	scene.add(groundMirror);

	return groundMirror;
}

function initRenderer(canvas) {
	const renderer = new THREE.WebGLRenderer({
		canvas,
		powerPreference: 'high-performance',
	});

	renderer.setPixelRatio(getPixelRatio());
	renderer.setSize(screenSize.width, screenSize.height, false);
	renderer.xr.enabled = true;

	return renderer;
}

function getPixelRatio() {
	return Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
}

function updateReflectorSize(reflector, renderer) {
	const pixelRatio = renderer.getPixelRatio();
	const textureWidth = Math.min(
		MAX_REFLECTION_SIZE,
		Math.max(512, Math.ceil(screenSize.width * pixelRatio * 0.5))
	);
	const textureHeight = Math.min(
		MAX_REFLECTION_SIZE,
		Math.max(512, Math.ceil(screenSize.height * pixelRatio * 0.5))
	);

	reflector.getRenderTarget().setSize(textureWidth, textureHeight);
}

function initControls(camera, canvas) {
	const controls = new OrbitControls(camera, canvas);

	controls.target.set(2, 2, 4);
	controls.maxPolarAngle = Math.PI / 2.5;
	controls.enableDamping = true;
	controls.enablePan = false;
	controls.enableZoom = true;
	controls.minDistance = 10;
	controls.maxDistance = 100;
	controls.update();

	return controls;
}

function watchSceneResize(container, camera, renderer, groundMirror) {
	let resizeFrame;
	const resizeObserver = new ResizeObserver(() => {
		cancelAnimationFrame(resizeFrame);
		resizeFrame = requestAnimationFrame(() => {
			updateScreenSize(container);
			camera.aspect = screenSize.width / screenSize.height;
			camera.updateProjectionMatrix();
			renderer.setPixelRatio(getPixelRatio());
			renderer.setSize(screenSize.width, screenSize.height, false);
			updateReflectorSize(groundMirror, renderer);
		});
	});

	resizeObserver.observe(container);
}

function initWebXR(renderer, scene, camera) {
	const cameraGroup = new THREE.Group();
	cameraGroup.position.set(5, 5, 25);

	renderer.xr.addEventListener('sessionstart', () => {
		scene.add(cameraGroup);
		cameraGroup.add(camera);
	});

	renderer.xr.addEventListener('sessionend', () => {
		scene.remove(cameraGroup);
		cameraGroup.remove(camera);
	});
}

function animate(container, renderer, scene, camera, controls) {
	const timer = new THREE.Timer();
	const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
	let isVisible = true;

	const visibilityObserver = new IntersectionObserver(entries => {
		isVisible = entries[0]?.isIntersecting ?? true;
	});

	visibilityObserver.observe(container);

	renderer.setAnimationLoop(() => {
		if ((!isVisible || document.hidden) && !renderer.xr.isPresenting) {
			return;
		}

		timer.update();
		const delta = Math.min(timer.getDelta(), 0.1);

		controls.update();

		if (yoyoMixer && !reduceMotion.matches) {
			yoyoMixer.update(delta);
		}

		renderer.render(scene, camera);
	});
}
