import './style.css';

const sceneContainer = document.querySelector('[data-scene]');

if (sceneContainer) {
	let sceneRequested = false;

	const loadScene = async () => {
		if (sceneRequested) {
			return;
		}

		sceneRequested = true;
		sceneContainer.dataset.sceneState = 'loading';

		try {
			const { initSceneExperience } = await import('./scene.js');
			initSceneExperience(sceneContainer);
		} catch (error) {
			sceneContainer.dataset.sceneState = 'error';
			const status = sceneContainer.querySelector('[data-loading-status]');

			if (status) {
				status.textContent = 'The 3D preview could not be loaded.';
			}

			console.error('Error initializing 3D scene', error);
		}
	};

	if ('IntersectionObserver' in window) {
		const sceneObserver = new IntersectionObserver(
			entries => {
				if (entries.some(entry => entry.isIntersecting)) {
					sceneObserver.disconnect();
					loadScene();
				}
			},
			{ rootMargin: '320px 0px' }
		);

		sceneObserver.observe(sceneContainer);
	} else {
		loadScene();
	}
}
