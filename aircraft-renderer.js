import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

// Elevation, bearing and roll of the three studio renders, in degrees.
const poses = {
	signature: [31.75, 41, 2.5],
	profile: [0.86, 90, 12],
	plan: [90, 0, -90],
};

export async function createAircraft(canvas, data) {
	const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
	const { scene: aircraft } = await loader.parseAsync(data, '');
	const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
	renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
	const scene = new THREE.Scene();
	const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 6);
	camera.position.z = 3;

	const model = new THREE.Group();
	const bounds = new THREE.Box3().setFromObject(aircraft, true);
	const size = bounds.getSize(new THREE.Vector3());
	const center = bounds.getCenter(new THREE.Vector3());
	aircraft.position.sub(center);
	model.scale.setScalar(1 / size.x);
	model.add(aircraft);
	const key = new THREE.DirectionalLight(0xfff7ee, 2.5);
	key.position.set(-3, 5, 4);
	const edge = new THREE.DirectionalLight(0xffe3c6, 2.6);
	edge.position.set(3, 4, -4);
	scene.add(model, key, edge, new THREE.HemisphereLight(0xfffcf6, 0xffdfc4, 1.5));

	let width, height;
	return (view, offset) => {
		if (width !== canvas.clientWidth || height !== canvas.clientHeight) {
			width = canvas.clientWidth;
			height = canvas.clientHeight;
			renderer.setSize(width, height, false);
		}
		const [pitch, yaw, roll] = poses[view].map(THREE.MathUtils.degToRad);
		model.rotation.set(pitch, offset - yaw, roll, 'ZXY');
		// Fit the real silhouette so the tail and wingtips stay in frame.
		bounds.setFromObject(model, true);
		bounds.getCenter(center);
		bounds.getSize(size);
		const unit = Math.max(size.x / width, size.y / height) * 0.52;
		camera.left = center.x - width * unit;
		camera.right = center.x + width * unit;
		camera.top = center.y + height * unit;
		camera.bottom = center.y - height * unit;
		camera.updateProjectionMatrix();
		renderer.render(scene, camera);
	};
}
