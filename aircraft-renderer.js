import * as THREE from 'three';
import { modelLoader } from './model-loader.js';

// Studio angles in degrees. Frame each complete orbit in units of wingspan
// so the camera stays still as the wingtips turn towards the viewer.
const poses = {
	signature: { angles: [31.75, 41, 2.5], height: .81, center: .025 },
	profile: { angles: [.86, 90, 12], height: .52, center: .02 },
	plan: { angles: [90, 0, -90], height: 1.14, center: 0 },
};

export async function createAircraft(canvas, data) {
	const { scene: aircraft } = await modelLoader().parseAsync(data, '');
	const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
	renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
	const scene = new THREE.Scene();
	const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 6);
	camera.position.z = 3;

	const model = new THREE.Group();
	const bounds = new THREE.Box3().setFromObject(aircraft);
	const span = bounds.max.x - bounds.min.x;
	const center = bounds.getCenter(new THREE.Vector3());
	// Place the turn axis just forward of the center of the fuselage.
	center.z += .05 * span;
	aircraft.position.sub(center);
	model.scale.setScalar(1 / span);
	model.add(aircraft);
	const key = new THREE.DirectionalLight(0xfff7ee, 2.5);
	key.position.set(-3, 5, 4);
	const edge = new THREE.DirectionalLight(0xffe3c6, 2.6);
	edge.position.set(3, 4, -4);
	scene.add(model, key, edge, new THREE.HemisphereLight(0xfffcf6, 0xffdfc4, 1.5));

	let width, height, pose, yaw;
	return (view, offset) => {
		if (pose !== poses[view] || width !== canvas.clientWidth || height !== canvas.clientHeight) {
			width = canvas.clientWidth;
			height = canvas.clientHeight;
			if (!width || !height) return;
			pose = poses[view];
			const [pitch, bearing, roll] = pose.angles.map(THREE.MathUtils.degToRad);
			yaw = bearing;
			model.rotation.set(pitch, 0, roll, 'ZXY');
			renderer.setSize(width, height, false);
			const unit = Math.max(1.14 / width, pose.height / height) * .52;
			camera.left = -width * unit;
			camera.right = width * unit;
			camera.top = pose.center + height * unit;
			camera.bottom = pose.center - height * unit;
			camera.updateProjectionMatrix();
		}
		model.rotation.y = offset - yaw;
		renderer.render(scene, camera);
	};
}
