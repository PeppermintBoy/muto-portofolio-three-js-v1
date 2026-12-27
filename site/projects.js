import { localizedPath } from './languages.js';

// Listed in logbook order. Years refer to the work shown.
export const projects = [
	{
		slug: 'mute-motion',
		ja: {
			name: 'Mute Motion',
			category: 'スノーボード練習用品',
			summary: '自宅用のスノーボード練習セット。',
			description: '雪がなくても自宅で練習できるように立ち上げたスノーボードブランド。練習用ボードや、日本向けのオンラインストアを紹介します。',
		},
		theme: '#f7f5f1',
		cover: 'mute-motion.webp',
		mark: 'mountains.svg',
		name: 'Mute Motion',
		category: 'Snowboard training',
		year: '2026',
		group: 'ventures',
		summary: 'A home training set for snowboarders.',
		description: 'I started Mute Motion to help snowboarders practise at home. Explore the training set and the Japanese storefront.'
	},
	{
		slug: 'bokuranoyakiimo',
		ja: {
			name: 'ぼくらのやきいも',
			category: '飲食・小売',
			summary: '千葉・佐倉のドライブスルー式壺焼き芋店。',
			description: '千葉県佐倉市で開いた焼き芋店。壺でじっくり焼き上げたさつまいもを、ドライブスルーでお渡ししました。',
		},
		theme: '#8f292a',
		cover: 'kiln.webp',
		mark: 'sweet-potato.svg',
		name: 'Bokuranoyakiimo',
		category: 'Food & retail',
		year: '2026',
		group: 'ventures',
		summary: 'A drive-through sweet potato stand in Chiba.',
		description: 'I started Bokuranoyakiimo, a drive-through stand in Sakura, Japan, serving sweet potatoes roasted in clay pots.'
	},
	{
		slug: 'carmind',
		ja: {
			name: 'CarMind',
			category: '新規事業',
			year: '未定',
			summary: '3つ目の事業。詳細は後日公開。',
			description: '3つ目の事業として立ち上げたCarMind。事業内容と公開時期は、準備が整い次第お知らせします。',
		},
		theme: '#f5f6f8',
		cover: 'carmind.webp',
		mark: 'carmind.svg',
		name: 'CarMind',
		category: 'New venture',
		year: 'TBA',
		group: 'ventures',
		summary: 'My third venture. Details TBA.',
		description: 'CarMind is a new venture I started. Details and launch date to be announced.'
	},
	{
		slug: 'xr-cockpit',
		ja: {
			name: 'XRコックピット',
			category: '航空訓練',
			summary: '手のひらを上に向けてメニューを表示。',
			description: '手の向きを認識し、手のひらの上に操作メニューを表示する航空訓練用のXRコックピットを試作しました。',
		},
		cover: 'fan.webp',
		name: 'XR cockpit',
		category: 'Aircraft training',
		year: '2023',
		group: 'selected',
		summary: 'Turn your palm up to reveal the controls.',
		description: 'An XR cockpit prototype that uses hand tracking to put an interface in the palm of your hand.'
	},
	{
		slug: 'webxr-scene',
		ja: {
			name: 'WebXRシーン',
			category: '3D描画の高速化',
			summary: 'テクスチャを69.0 MBから2.3 MBに削減。',
			description: '飛行機とロボットのテクスチャ11点を合計69.0 MBから2.3 MBに軽量化。Three.jsで制作した3Dシーンをブラウザで操作できます。',
		},
		cover: 'blue.webp',
		name: 'WebXR scene',
		category: 'Rendering performance',
		year: '2026',
		group: 'selected',
		summary: 'Cut texture size from 69.0 MB to 2.3 MB.',
		description: 'Explore a live Three.js scene and see how I cut eleven texture files from 69.0 MB to 2.3 MB.'
	},
	{
		slug: 'character-viewer',
		ja: {
			name: '3Dキャラクタービューア',
			category: 'リアルタイム3D',
			summary: '指やキーでモデルを360°回転。',
			description: '横にスワイプしてキャラクターを回転させ、縦にスワイプしてページをスクロール。マウスやキーボードでも操作できます。',
		},
		cover: 'clay.webp',
		name: '3D character viewer',
		category: 'Real-time 3D',
		year: '2026',
		group: 'selected',
		summary: 'Rotate a character by touch or keyboard.',
		description: 'A 360-degree character viewer with keyboard controls and touch interaction that preserves vertical scrolling.'
	},
	{
		slug: 'company-site',
		ja: {
			name: '企業サイト制作',
			category: 'Web開発',
			description: '土地の賃貸と建設機械の売買を手がける企業のために、3区画の貸地を紹介する日本語サイトをAstroとTypeScriptで制作しました。',
		},
		name: 'Japanese company site',
		category: 'Web development',
		year: '2026',
		description: 'A static Japanese website for a land rental and construction machinery business, built with Astro and TypeScript.'
	},
];

export const projectPath = (project, lang = 'en') => localizedPath('/work/' + project.slug + '/', lang);
