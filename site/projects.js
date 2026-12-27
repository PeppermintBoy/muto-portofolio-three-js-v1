// Listed in logbook order. Years refer to the work shown, not incorporation dates.
export const projects = [
	{
		slug: 'mute-motion',
		name: 'Mute Motion',
		category: 'Snowboard training',
		year: '2026',
		group: 'ventures',
		summary: 'A home training set for snowboarders.',
		description: 'I started Mute Motion to help snowboarders practise at home. Explore the training set and the Japanese storefront.'
	},
	{
		slug: 'bokuranoyakiimo',
		name: 'Bokuranoyakiimo',
		category: 'Food & retail',
		year: '2026',
		group: 'ventures',
		summary: 'A drive-through sweet potato stand in Chiba.',
		description: 'I started Bokuranoyakiimo, a drive-through stand in Sakura, Japan, serving sweet potatoes roasted in clay pots.'
	},
	{
		slug: 'carmind',
		name: 'CarMind',
		category: 'New venture',
		year: 'TBA',
		group: 'ventures',
		summary: 'My third venture. Details TBA.',
		description: 'CarMind is a new venture I started. Details and launch date to be announced.'
	},
	{
		slug: 'xr-cockpit',
		name: 'XR cockpit',
		category: 'Aircraft training',
		year: '2023',
		group: 'selected',
		summary: 'Turn your palm up to reveal the controls.',
		description: 'An XR cockpit prototype that uses hand tracking to put an interface in the palm of your hand.'
	},
	{
		slug: 'webxr-scene',
		name: 'WebXR scene',
		category: 'Rendering performance',
		year: '2026',
		group: 'selected',
		summary: 'Cut texture size from 69.0 MB to 2.3 MB.',
		description: 'Explore a live Three.js scene and see how I cut eleven texture files from 69.0 MB to 2.3 MB.'
	},
	{
		slug: 'character-viewer',
		name: '3D character viewer',
		category: 'Real-time 3D',
		year: '2026',
		group: 'selected',
		summary: 'Rotate a character by touch or keyboard.',
		description: 'A 360-degree character viewer with keyboard controls and touch interaction that preserves vertical scrolling.'
	},
	{
		slug: 'company-site',
		name: 'Japanese company site',
		category: 'Web development',
		year: '2026',
		description: 'A static Japanese website for a land rental and construction machinery business, built with Astro and TypeScript.'
	},
];

export const projectPath = project => '/work/' + project.slug + '/';
