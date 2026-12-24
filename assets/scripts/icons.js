'use strict';
// Generated code starts here on 2026-12-09T12:00:00Z:
(function () {
	'use strict';
	const ICON_KEYS = [
		'notifBell',
		'friendsBtn',
		'messagesBtn',
		'wellVisual',
		'seasonWinter',
		'seasonSpring',
		'seasonSummer',
		'seasonFall',
	];
	// Every icon is drawn on a 24x24 grid with a 1.7px round stroke so the set
	// stays visually consistent at any font size.
	const ICON_PATHS = {
		alert: '<path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 9v5"/><path d="M12 17.5h.01"/>',
		bell: '<path d="M6 9a6 6 0 0 1 12 0c0 4.6 1.5 6.2 2 7H4c.5-.8 2-2.4 2-7Z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
		blackHole:
			'<circle cx="12" cy="12" r="3.5"/><path d="M12 2a10 10 0 0 1 10 10"/><path d="M12 22A10 10 0 0 1 2 12"/><path d="M2 12a10 10 0 0 1 6-9.2"/><path d="M22 12a10 10 0 0 1-6 9.2"/>',
		blossom:
			'<circle cx="12" cy="12" r="2.4"/><circle cx="12" cy="5.6" r="2.8"/><circle cx="17.8" cy="8.9" r="2.8"/><circle cx="17.8" cy="15.1" r="2.8"/><circle cx="12" cy="18.4" r="2.8"/><circle cx="6.2" cy="15.1" r="2.8"/><circle cx="6.2" cy="8.9" r="2.8"/>',
		bolt: '<path d="M13 2 4.5 13.5H11L9.5 22 20 9.5h-6.5L15 2Z"/>',
		bomb: '<circle cx="10" cy="14" r="7"/><path d="m15.5 8.5 3-3"/><path d="M18 3v3h3"/><path d="M7 11.5h.01"/>',
		book: '<path d="M4 4h5.5A2.5 2.5 0 0 1 12 6.5V20a3 3 0 0 0-3-2.5H4V4Z"/><path d="M20 4h-5.5A2.5 2.5 0 0 0 12 6.5V20a3 3 0 0 1 3-2.5h5V4Z"/>',
		burst:
			'<path d="m12 2 2.3 4.8L19 4l-1.6 4.9L22 12l-4.6 3.1L19 20l-4.7-2.8L12 22l-2.3-4.8L5 20l1.6-4.9L2 12l4.6-3.1L5 4l4.7 2.8L12 2Z"/>',
		cards:
			'<path d="M8 6h7a2 2 0 0 1 2 2v11H8a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z"/><path d="M8 6V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-1"/>',
		cart: '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12.4a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.6L22 7H6"/>',
		cat: '<path d="M4.5 9.5 3 4l5 2.6a9 9 0 0 1 8 0L21 4l-1.5 5.5V14a7.5 7.5 0 0 1-15 0V9.5Z"/><path d="M9 13h.01"/><path d="M15 13h.01"/><path d="M9.5 16.5h5"/><path d="M2.5 12.5 6 13.5M21.5 12.5 18 13.5"/>',
		circle: '<circle cx="12" cy="12" r="8"/>',
		circleFilled: '<circle cx="12" cy="12" r="7" fill="currentColor" stroke="none"/>',
		cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 1 1 0 9Z"/>',
		cloudSnow:
			'<path d="M17.5 16H9a6.5 6.5 0 1 1 6.2-8.4h2.3a3.5 3.5 0 0 1 0 7"/><path d="M8 20h.01"/><path d="M12 21h.01"/><path d="M16 20h.01"/>',
		compass:
			'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2.2 5.3-4.8 1.7 2.2-5.3 4.8-1.7Z"/>',
		crown: '<path d="M3 7.5 7 11l5-6.5 5 6.5 4-3.5-2 11H5L3 7.5Z"/><path d="M5 18.5h14"/>',
		dice: '<rect x="3" y="3" width="18" height="18" rx="3.5"/><circle cx="8" cy="8" r="1" fill="currentColor" stroke="none"/><circle cx="16" cy="8" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="8" cy="16" r="1" fill="currentColor" stroke="none"/><circle cx="16" cy="16" r="1" fill="currentColor" stroke="none"/>',
		dna: '<path d="M8 3c0 4 8 5 8 9s-8 5-8 9"/><path d="M16 3c0 4-8 5-8 9s8 5 8 9"/><path d="M8.5 7h7"/><path d="M8 12h8"/><path d="M8.5 17h7"/>',
		dog: '<path d="M5 9a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v3.5a7 7 0 0 1-14 0V9Z"/><path d="M9 12h.01"/><path d="M15 12h.01"/><path d="M10.5 15.5h3"/><path d="M12 15.5v2"/><path d="M5 8.5 2.5 11l3 2M19 8.5 21.5 11l-3 2"/>',
		eclipse:
			'<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17 6 6 0 0 0 0-17Z" fill="currentColor" stroke="none"/>',
		eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
		flame:
			'<path d="M12 22c3.9 0 7-2.7 7-6.6 0-3.5-2.4-5.7-3.8-8.1-.7-1.2-1.1-2.4-1.1-4.3-2.9 1.7-5 4.5-5 7.2 0 1.2.4 2.2 1 3-1.5-.3-2.6-1.4-3.3-2.7-.4 1.5-.8 3-.8 4.5C6 19.3 8.8 22 12 22Z"/>',
		droplet: '<path d="M12 2.5s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11Z"/>',
		galaxy:
			'<circle cx="12" cy="12" r="2.5"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(-28 12 12)"/><circle cx="19.2" cy="7.4" r="1.2" fill="currentColor" stroke="none"/>',
		gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
		gem: '<path d="M6 3h12l4 6-10 12L2 9l4-6Z"/><path d="M2 9h20"/><path d="m9 3-3 6 6 12 6-12-3-6"/>',
		globe:
			'<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.5 2.6 4 5.6 4 9s-1.5 6.4-4 9c-2.5-2.6-4-5.6-4-9s1.5-6.4 4-9Z"/>',
		heart:
			'<path d="M20.8 5.6a5 5 0 0 0-7.1 0L12 7.3l-1.7-1.7a5 5 0 1 0-7.1 7.1L12 21.5l8.8-8.8a5 5 0 0 0 0-7.1Z"/>',
		horseshoe:
			'<path d="M6.5 21v-7a5.5 5.5 0 0 1 11 0v7"/><path d="M6.5 17.5h3M14.5 17.5h3"/><circle cx="8" cy="12.5" r=".8" fill="currentColor" stroke="none"/><circle cx="16" cy="12.5" r=".8" fill="currentColor" stroke="none"/>',
		hourglass:
			'<path d="M6 2h12M6 22h12"/><path d="M7 2c0 5 5 6 5 10s-5 5-5 10M17 2c0 5-5 6-5 10s5 5 5 10"/>',
		image:
			'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m3.5 17 5-5 3.5 3.5 3-3L21 18"/>',
		laugh:
			'<circle cx="12" cy="12" r="9"/><path d="M8 14.5s1.4 2.5 4 2.5 4-2.5 4-2.5"/><path d="M9 9.5h.01M15 9.5h.01"/>',
		leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10Z"/><path d="M2 21c0-3 1.9-5.4 5-7"/>',
		link: '<path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.2 1.2"/><path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1.2-1.2"/>',
		lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
		mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
		mask: '<path d="M4.5 5h15v5.5a7.5 7.5 0 0 1-15 0V5Z"/><path d="M7.5 9.5c.8 1 1.8 1 2.6 0M13.9 9.5c.8 1 1.8 1 2.6 0"/><path d="M9 14c1.8 1.2 4.2 1.2 6 0"/>',
		megaphone:
			'<path d="M4 10v4h3l8 4V6L7 10H4Z"/><path d="M18 9a5 5 0 0 1 0 6"/><path d="M7 14v4"/>',
		menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
		mirror: '<circle cx="12" cy="8" r="5.5"/><path d="M12 13.5V22"/><path d="M9.5 6h2"/>',
		moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z"/>',
		orb: '<circle cx="12" cy="10" r="7"/><path d="M7.5 19h9"/><path d="M9 16.5l.6 2.5M15 16.5l-.6 2.5"/><path d="M10 7.5h.01M14 11h.01"/>',
		palette:
			'<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-.5-2 1-2h2a4 4 0 0 0 4-4c0-5.5-4-10-9-10Z"/><circle cx="8" cy="9" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="7" r="1" fill="currentColor" stroke="none"/><circle cx="16" cy="9" r="1" fill="currentColor" stroke="none"/><circle cx="7" cy="13" r="1" fill="currentColor" stroke="none"/>',
		pause:
			'<rect x="6.5" y="4" width="4" height="16" rx="1"/><rect x="13.5" y="4" width="4" height="16" rx="1"/>',
		pencil: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4 11.5-11.5Z"/>',
		play: '<path d="M7 4.5v15L20 12 7 4.5Z"/>',
		prev: '<path d="M19 5v14L8 12l11-7Z"/><path d="M5 5v14"/>',
		next: '<path d="M5 5v14l11-7L5 5Z"/><path d="M19 5v14"/>',
		pumpkin:
			'<path d="M12 7c3.5 0 6 2.4 6 5.5S15.5 18 12 18s-6-2.4-6-5.5S8.5 7 12 7Z"/><path d="M12 7c-.8-1-1.2-2-1.2-3.2 0-.7.5-1.3 1.2-1.8.7.5 1.2 1.1 1.2 1.8C13.2 5 12.8 6 12 7Z"/><path d="M12 8c-1 2.5-1 6.5 0 9M8.5 8.5c-1 2.2-1 6.3 0 8.5M15.5 8.5c1 2.2 1 6.3 0 8.5"/>',
		rainbow:
			'<path d="M3 20a9 9 0 0 1 18 0"/><path d="M6.5 20a5.5 5.5 0 0 1 11 0"/><path d="M10 20a2 2 0 0 1 4 0"/>',
		rocket:
			'<path d="M5 15c-1 3-1 5-1 5s2 0 5-1"/><path d="M8.5 14.5 6 12c1.2-5 4.5-8.7 9-9.9 2.8-.7 4.5 1 3.8 3.8-1.2 4.5-4.9 7.8-9.9 9L8.5 14.5Z"/><circle cx="14.5" cy="9.5" r="1.6"/>',
		sad: '<circle cx="12" cy="12" r="9"/><path d="M8.5 16c.9-1.4 2.1-2 3.5-2s2.6.6 3.5 2"/><path d="M9 9.5h.01M15 9.5h.01"/>',
		shield: '<path d="M12 2.5 20 5v6.2c0 5-3.4 8.8-8 10.8-4.6-2-8-5.8-8-10.8V5l8-2.5Z"/>',
		skull:
			'<path d="M5 11a7 7 0 0 1 14 0c0 2.2-.9 3.7-2 4.8V19a1 1 0 0 1-1 1h-2v-2h-4v2H7a1 1 0 0 1-1-1v-3.2C5 14.7 5 13.2 5 11Z"/><circle cx="9.5" cy="11" r="1.2" fill="currentColor" stroke="none"/><circle cx="14.5" cy="11" r="1.2" fill="currentColor" stroke="none"/><path d="M12 14v1.5"/>',
		snowflake:
			'<path d="M12 2v20"/><path d="m8.5 4 3.5 2.8L15.5 4"/><path d="m8.5 20 3.5-2.8 3.5 2.8"/><path d="M3.2 7.2 20.8 16.8"/><path d="m3.6 11.4 3.6-1 1-3.6"/><path d="m20.4 12.6-3.6 1-1 3.6"/><path d="M20.8 7.2 3.2 16.8"/><path d="m20.4 11.4-3.6-1-1-3.6"/><path d="m3.6 12.6 3.6 1 1 3.6"/>',
		speaker:
			'<path d="M4 9.5v5h4l5 4v-13l-5 4H4Z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5.5a9 9 0 0 1 0 13"/>',
		sparkle:
			'<path d="M12 2c.7 5.4 4.6 9.3 10 10-5.4.7-9.3 4.6-10 10-.7-5.4-4.6-9.3-10-10 5.4-.7 9.3-4.6 10-10Z"/>',
		star: '<path d="m12 2.5 2.9 5.9 6.6.9-4.8 4.6 1.2 6.6L12 17.3l-5.9 3.2 1.2-6.6-4.8-4.6 6.6-.9L12 2.5Z"/>',
		sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>',
		sunFilled:
			'<circle cx="12" cy="12" r="4.5" fill="currentColor" stroke="none"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>',
		target:
			'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
		thumbsUp:
			'<path d="M7 10v10H4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1h3Z"/><path d="M7 10l4-7a2 2 0 0 1 3.2 2.2L13 9.5h5a2 2 0 0 1 2 2.4l-1.5 7A2 2 0 0 1 16.5 20H7"/>',
		trophy:
			'<path d="M8 3h8v6a4 4 0 0 1-8 0V3Z"/><path d="M8 5H4v2a4 4 0 0 0 4 4M16 5h4v2a4 4 0 0 1-4 4"/><path d="M12 13v4"/><path d="M8 21h8M9.5 17h5l.5 4h-6l.5-4Z"/>',
		tulip:
			'<path d="M7 4c0 2 .5 4 1.5 5.5S11 12 12 12s2.5-1 3.5-2.5S17 6 17 4c0 0-2 .5-2.5 2C14 4.5 13 4 12 4s-2 .5-2.5 2C9 4.5 7 4 7 4Z"/><path d="M12 12v10"/><path d="M12 18c-2.5 0-4.5-1.2-5.5-3 2.8 0 4.5 1.2 5.5 3Z"/><path d="M12 18c2.5 0 4.5-1.2 5.5-3-2.8 0-4.5 1.2-5.5 3Z"/>',
		users:
			'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/>',
		usersFilled:
			'<circle cx="9" cy="7" r="4" fill="currentColor" stroke="none"/><path d="M2 21v-1.5A5.5 5.5 0 0 1 7.5 14h3A5.5 5.5 0 0 1 16 19.5V21Z" fill="currentColor" stroke="none"/><circle cx="17.5" cy="8" r="3.2" fill="currentColor" stroke="none"/><path d="M17.5 13c2.8 0 5 2.2 5 5V21h-4.2v-1.5a6.8 6.8 0 0 0-1.5-4.3c.2-.1.5-.2.7-.2Z" fill="currentColor" stroke="none"/>',
		wallet:
			'<path d="M3 6a2 2 0 0 1 2-2h14v4"/><path d="M3 6v12a2 2 0 0 0 2 2h16V8H5a2 2 0 0 1-2-2Z"/><circle cx="16.5" cy="14" r="1" fill="currentColor" stroke="none"/>',
		waves:
			'<path d="M2 7c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.5 5 0"/><path d="M2 12c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.5 5 0"/><path d="M2 17c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.5 5 0"/>',
		wow: '<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1.1" fill="currentColor" stroke="none"/><circle cx="15" cy="10" r="1.1" fill="currentColor" stroke="none"/><ellipse cx="12" cy="15" rx="2" ry="2.4"/>',
	};
	const ICON_PACKS = {
		default: {
			notifBell: 'bell',
			friendsBtn: 'users',
			messagesBtn: 'mail',
			wellVisual: 'waves',
			seasonWinter: 'snowflake',
			seasonSpring: 'blossom',
			seasonSummer: 'sun',
			seasonFall: 'leaf',
		},
		retro: {
			notifBell: 'megaphone',
			friendsBtn: 'usersFilled',
			messagesBtn: 'mail',
			wellVisual: 'droplet',
			seasonWinter: 'cloudSnow',
			seasonSpring: 'tulip',
			seasonSummer: 'sunFilled',
			seasonFall: 'pumpkin',
		},
		minimal: {
			notifBell: 'bell',
			friendsBtn: 'users',
			messagesBtn: 'mail',
			wellVisual: 'waves',
			seasonWinter: 'snowflake',
			seasonSpring: 'blossom',
			seasonSummer: 'sun',
			seasonFall: 'leaf',
		},
	};
	const PACK_WEIGHTS = {
		default: 1.7,
		retro: 1.7,
		minimal: 1.15,
	};
	let activeSettings = {};
	// Generated code starts here on 2026-12-21T15:00:00Z:
	let _lastAppliedIconKey = null;
	// Generated code ends here on 2026-12-21T15:00:00Z:
	// Generated code starts here on 2026-12-23T00:00:00Z:
	// Icon markup is pure and rebuilt very often (potions, lists, popups), so cache it.
	const _svgCache = new Map();
	const _dataUriCache = new Map();

	function cacheSet(cache, key, value) {
		if (cache.size >= 500) cache.clear();
		cache.set(key, value);
		return value;
	}

	function iconSVG(name, weight) {
		const key = ICON_PATHS[name] ? name : 'circle';
		const w = weight || PACK_WEIGHTS.default || 1.7;
		const cacheKey = key + '|' + w;
		const cached = _svgCache.get(cacheKey);
		if (cached !== undefined) return cached;
		return cacheSet(
			_svgCache,
			cacheKey,
			'<svg class="icon" data-icon-name="' +
				key +
				'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' +
				w +
				'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
				ICON_PATHS[key] +
				'</svg>'
		);
	}
	function iconDataUri(name, color) {
		const key = ICON_PATHS[name] ? name : 'circle';
		const stroke = color || '#dcdcdc';
		const cacheKey = key + '|' + stroke;
		const cached = _dataUriCache.get(cacheKey);
		if (cached !== undefined) return cached;
		const svg =
			'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="' +
			stroke +
			'" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
			ICON_PATHS[key] +
			'</svg>';
		return cacheSet(
			_dataUriCache,
			cacheKey,
			'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
		);
	}
	// Generated code ends here on 2026-12-23T00:00:00Z:
	function resolveIcon(key) {
		const overrides = activeSettings.iconOverrides || {};
		const override = overrides[key];
		if (override && ICON_PATHS[override]) return override;
		const pack = ICON_PACKS[activeSettings.iconPack || 'default'] || ICON_PACKS.default;
		return (pack && pack[key]) || ICON_PACKS.default[key];
	}
	function activeWeight() {
		return PACK_WEIGHTS[activeSettings.iconPack || 'default'] || PACK_WEIGHTS.default || 1.7;
	}
	function fillSlots() {
		document.querySelectorAll('[data-icon]').forEach((node) => {
			const name = node.getAttribute('data-icon') || '';
			node.innerHTML = iconSVG(name);
		});
	}
	function applyIconSettings(settings) {
		activeSettings = settings && typeof settings === 'object' ? settings : {};
		const weight = activeWeight();
		// Generated code starts here on 2026-12-21T15:00:00Z:
		// Skip re-rendering every icon node when the pack, weight, and overrides did not change.
		const overrides = activeSettings.iconOverrides || {};
		const iconKey =
			(activeSettings.iconPack || 'default') +
			'|' +
			weight +
			'|' +
			ICON_KEYS.map((key) => overrides[key] || '').join('|');
		if (_lastAppliedIconKey === iconKey) return;
		_lastAppliedIconKey = iconKey;
		// Generated code ends here on 2026-12-21T15:00:00Z:
		const resolved = {};
		ICON_KEYS.forEach((key) => {
			resolved[key] = resolveIcon(key);
		});
		window.ICONS = resolved;
		document.querySelectorAll('[data-icon-key]').forEach((node) => {
			const key = node.getAttribute('data-icon-key');
			if (key && ICON_KEYS.indexOf(key) !== -1) {
				node.innerHTML = iconSVG(resolved[key], weight);
			}
		});
		fillSlots();
		document.dispatchEvent(new CustomEvent('authsrng:iconsUpdated', { detail: resolved }));
	}
	window.ICON_KEYS = ICON_KEYS;
	window.ICON_NAMES = Object.keys(ICON_PATHS);
	window.ICON_PACKS = ICON_PACKS;
	window.applyIconSettings = applyIconSettings;
	window.applyIconSlots = fillSlots;
	window.getIconName = resolveIcon;
	window.iconName = resolveIcon;
	window.iconSVG = iconSVG;
	window.iconHTML = iconSVG;
	window.iconDataUri = iconDataUri;
	window.getIcon = function (key) {
		return iconSVG(resolveIcon(key));
	};
	window.setIcon = function (node, name) {
		if (node) node.innerHTML = iconSVG(name);
	};
	applyIconSettings({});
})();
// Generated code ends here on 2026-12-09T12:00:00Z:
//# sourceMappingURL=icons.js.map
