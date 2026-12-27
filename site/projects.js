import { localizedPath } from './languages.js';

// Listed in logbook order. Years refer to the work shown.
export const projects = [
	{
		slug: 'vehicle-inventory',
		ja: {
			name: '中古車の在庫管理',
			category: '業務システム・AI活用',
			summary: '車検証の転記をほぼゼロに。',
			description: '車検証の情報を自動で取り込む、中古車販売店向けの在庫管理システム。AIによる文字認識で、車検証からの転記がほぼ不要になった。',
		},
		name: 'Vehicle inventory',
		category: 'Document automation',
		year: '2025',
		group: 'selected',
		summary: 'Scans replaced nearly all manual entry.',
		description: 'I automated inventory entry for a used car dealer. The system reads vehicle inspection certificates and fills in the form, leaving staff with almost nothing to type.'
	},
	{
		slug: 'xr-cockpit',
		ja: {
			name: 'XRコックピット',
			category: '航空訓練',
			summary: '手のひらに操作メニューを表示。',
			description: '手のひらを上に向けると操作メニューが現れる、航空訓練用のXRコックピット。747-100の操縦席を3Dで再現した試作。',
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
			summary: 'テクスチャを69.0 MBから2.3 MBに。',
			description: '飛行機とロボットのテクスチャ11点を合計69.0 MBから2.3 MBに軽量化。Three.jsで制作した3Dシーンをブラウザで操作できる。',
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
			description: '横にスワイプするとキャラクターが回転し、縦にスワイプするとページがスクロールする360°ビューア。マウスやキーボードにも対応。',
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
			description: '土地の賃貸と建設機械の売買を手がける企業の日本語サイト。3区画の貸地を見比べられる静的なページをAstroとTypeScriptで制作。',
		},
		name: 'Japanese company site',
		category: 'Web development',
		year: '2026',
		description: 'A static Japanese website for a land rental and construction machinery business, built with Astro and TypeScript.'
	},
	{
		slug: 'mute-motion',
		ja: {
			name: 'Mute Motion',
			category: 'スノーボード練習用品',
			summary: '自宅用のスノーボード練習セット。',
			description: 'ムトウデジタルの代表が立ち上げたスノーボード用品ブランド。自宅用の練習セットを開発し、日本向けのオンラインストアを展開。',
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
			summary: '佐倉のドライブスルー式壺焼き芋店。',
			description: 'ムトウデジタルの代表が千葉県佐倉市に開いた壺焼き芋店。壺でじっくり焼き上げたさつまいもをドライブスルーで販売。',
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
			description: 'CarMindはムトウデジタルの代表が立ち上げた3つ目の事業。詳細は後日公開。公開時期は未定。',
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
];

export const projectPath = (project, lang = 'en') => localizedPath('/work/' + project.slug + '/', lang);
