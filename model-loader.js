import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

export function modelLoader(manager) {
	return new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder);
}
