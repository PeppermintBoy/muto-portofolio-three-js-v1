import * as THREE from 'three';
import './style.css';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';

// Variables
let yoyoMixer;
let yoyoModel;
let yoyoRevealProgress = 0;
const MAX_PIXEL_RATIO = 1.5;
const MAX_REFLECTION_SIZE = 1024;
const screenSize = {
	width: window.innerWidth,
	height: window.innerHeight,
};

init();

function init() {
	const canvas = document.querySelector('.webgl');
	const scene = initScene();
	const camera = initCamera();
	const renderer = initRenderer(canvas);
	const controls = initControls(camera, canvas);
	const loadingManager = initLoadingManager(renderer, () => initYoyo(scene));
	initLights(scene);
	initPrimaryModels(scene, loadingManager);
	initText(scene, loadingManager);
	const groundMirror = initFloor(scene, renderer);
	initWebXR(renderer, scene, camera);
	watchScreenResize(camera, renderer, groundMirror);
	// showGridHelper(scene); //For development only

	animate(renderer, scene, camera, controls);
}

function initLoadingManager(renderer, onSceneReady) {
	const _loadingScreen = document.getElementById('loading-screen');
	const _loadingProgress = document.getElementById('loading-progress');
	const _loadingProgressBar = document.getElementById('loading-progress-bar');
	const _loadingManager = new THREE.LoadingManager();
	let highestProgress = 0;

	_loadingManager.onProgress = (_url, loaded, total) => {
		const progress = Math.max(
			highestProgress,
			Math.round((loaded / total) * 100)
		);
		highestProgress = progress;
		_loadingProgress.textContent = `${progress}%`;
		_loadingProgressBar.style.transform = `scaleX(${progress / 100})`;
	};

	_loadingManager.onError = url => {
		console.error(`Error loading asset: ${url}`);
	};

	_loadingManager.onLoad = () => {
		_loadingProgress.textContent = '100%';
		_loadingProgressBar.style.transform = 'scaleX(1)';

		requestAnimationFrame(() => {
			_loadingScreen.classList.add('fade-out');
			_loadingScreen.addEventListener(
				'transitionend',
				() => _loadingScreen.remove(),
				{ once: true }
			);
		});

		initVRButton(renderer);
		setTimeout(onSceneReady, 50);
	};

	return _loadingManager;
}

async function initVRButton(renderer) {
	try {
		const { VRButton } = await import('three/examples/jsm/webxr/VRButton.js');
		document.body.appendChild(VRButton.createButton(renderer));
	} catch (error) {
		console.error('Error initializing WebXR', error);
	}
}

function initScene() {
	return new THREE.Scene();
}

function initCamera() {
	const _camera = new THREE.PerspectiveCamera(
		45,
		screenSize.width / screenSize.height,
		0.1,
		500
	);
	_camera.position.set(30, 30, 60); // Set the initial positions
	return _camera;
}

function initLights(scene) {
	// PointLight
	const _light = new THREE.PointLight(0xffffff, 1, 100);
	_light.position.set(10, 10, 10);
	scene.add(_light);
	// DirectionalLight
	const _directionalLight = new THREE.DirectionalLight(0xffffff, 1);
	_directionalLight.position.set(1, 1, 1);
	scene.add(_directionalLight);
}

function initPrimaryModels(scene, loadingManager) {
	const _modelLoader = new GLTFLoader(loadingManager);
	// load aircraft
	_modelLoader.load(
		'/models/vintage_toy_airplane_2/scene.gltf',
		gltf => {
			gltf.scene.position.set(0, 0, 0);
			gltf.scene.scale.set(0.02, 0.02, 0.02);
			gltf.scene.visible = true;
			scene.add(gltf.scene);
		},
		undefined,
		function (error) {
			console.error('Error loading GLTF file', error);
		}
	);

	// load robot
	_modelLoader.load(
		'/models/baby_robot__3dcoat/scene.gltf',
		gltf => {
			gltf.scene.position.set(-5, 0, 10);
			gltf.scene.scale.set(0.05, 0.05, 0.05);
			gltf.scene.visible = true;
			scene.add(gltf.scene);
		},
		undefined,
		function (error) {
			console.error('Error loading GLTF file', error);
		}
	);
}

function initYoyo(scene) {
	const _modelLoader = new GLTFLoader();
	_modelLoader.load(
		'/models/avaturn/yoyo_laydown.glb',
		glb => {
			glb.scene.position.set(5, 0, 5);
			glb.scene.rotateY(0.5);
			glb.scene.scale.setScalar(0.001);
			glb.scene.visible = true;
			yoyoModel = glb.scene;
			yoyoRevealProgress = 0;
			scene.add(glb.scene);

			// Add yoyo's animation
			const animations = glb.animations;
			yoyoMixer = new THREE.AnimationMixer(glb.scene);
			if (animations && animations.length > 0) {
				for (let i = 0; i < animations.length; i++) {
					const animation = animations[i];
					yoyoMixer.clipAction(animation).play();
				}
			}
		},
		undefined,
		function (error) {
			console.error('Error loading YOYO GLB file', error);
		}
	);
}

function initText(scene, loadingManager) {
	const _fontLoader = new FontLoader(loadingManager);
	_fontLoader.load('/fonts/Oswald_Medium_Regular.json', font => {
		const _textGeometry = new TextGeometry('Nathan Muto', {
			font: font, // Specify the font for the text
			size: 1.2, // Adjust the size of the text
			height: 0.1, // Adjust the thickness of the text
		});

		const _textMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
		const _textMesh = new THREE.Mesh(_textGeometry, _textMaterial);
		_textMesh.position.set(8, 0, 6); // Position the text on the floor
		scene.add(_textMesh);
	});
}

function initFloor(scene, renderer) {
	// Create a reflective floor
	const _geometry = new THREE.CircleGeometry(40, 64);
	const _groundMirror = new Reflector(_geometry, {
		clipBias: 0.003,
		textureWidth: 512,
		textureHeight: 512,
		color: 0x889999,
	});
	_groundMirror.position.y = -0.1;
	_groundMirror.rotateX(-Math.PI / 2);
	_groundMirror.material.envMapIntensity = 1;
	updateReflectorSize(_groundMirror, renderer);
	scene.add(_groundMirror);
	return _groundMirror;
}

function initRenderer(canvas) {
	const _renderer = new THREE.WebGLRenderer({
		canvas,
		powerPreference: 'high-performance',
	});
	_renderer.setPixelRatio(getPixelRatio());
	_renderer.setSize(screenSize.width, screenSize.height);
	_renderer.xr.enabled = true;
	return _renderer;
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
	const _controls = new OrbitControls(camera, canvas);
	_controls.maxPolarAngle = Math.PI / 2.5; // prevent from going below the ground
	_controls.enableDamping = true;
	_controls.enablePan = false;
	_controls.enableZoom = true;
	_controls.minDistance = 10;
	_controls.maxDistance = 100;
	return _controls;
}

function watchScreenResize(camera, renderer, groundMirror) {
	let resizeFrame;
	window.addEventListener('resize', () => {
		cancelAnimationFrame(resizeFrame);
		resizeFrame = requestAnimationFrame(() => {
			// Update screenSize
			screenSize.width = window.innerWidth;
			screenSize.height = window.innerHeight;
			// Update Camera and render targets
			camera.aspect = screenSize.width / screenSize.height;
			camera.updateProjectionMatrix();
			renderer.setPixelRatio(getPixelRatio());
			renderer.setSize(screenSize.width, screenSize.height);
			updateReflectorSize(groundMirror, renderer);
		});
	}, { passive: true });
}

function initWebXR(renderer, scene, camera) {
	const _cameraGroup = new THREE.Group();
	_cameraGroup.position.set(5, 5, 25); //Set the initial VR Headset Position.

	//When the user turns on VR mode.
	renderer.xr.addEventListener('sessionstart', () => {
		scene.add(_cameraGroup);
		_cameraGroup.add(camera);
	});
	//When the user turns off VR mode.
	renderer.xr.addEventListener('sessionend', () => {
		scene.remove(_cameraGroup);
		_cameraGroup.remove(camera);
	});
}

function animate(renderer, scene, camera, controls) {
	const clock = new THREE.Clock();
	renderer.setAnimationLoop(() => {
		const delta = Math.min(clock.getDelta(), 0.1);
		controls.update();
		if (yoyoMixer) {
			yoyoMixer.update(delta);
		}
		if (yoyoModel && yoyoRevealProgress < 1) {
			yoyoRevealProgress = Math.min(1, yoyoRevealProgress + delta / 0.6);
			const easedProgress = 1 - Math.pow(1 - yoyoRevealProgress, 3);
			yoyoModel.scale.setScalar(10 * easedProgress);
		}
		renderer.render(scene, camera);
	});
}

function showGridHelper(scene) {
	// For development. Adds visual grid and axis indicators
	const _gridHelper = new THREE.GridHelper(200, 50);
	scene.add(_gridHelper);
	const axesHelper = new THREE.AxesHelper(100);
	scene.add(axesHelper);
}
