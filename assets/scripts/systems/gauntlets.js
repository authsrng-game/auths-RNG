// ===== GAUNTLET SYSTEM AHHHHHH I HATE EVERYTHINGGBGNGNFJFBDKSGAJISVD =====

console.log(performance.now());

(function () {
	'use strict';
	const GAUNTLET_KEY = 'gauntletData';

	// Generated code starts here on 2026-12-09T12:00:00Z:
	function iconMarkup(name) {
		return typeof window.iconSVG === 'function' ? window.iconSVG(name) : '';
	}
	// Generated code ends here on 2026-12-09T12:00:00Z:

	const GLOBAL_POOL = [
		// --- the main entries ---
		'Lunar',
		'Deneb',
		'Regulus',
		'Hopeless',
		'Altair',
		'Spica',
		'Achernar',
		'Hadar',
		'Canopus',
		'Starlight',
		'Proxima',
		'Eclipse',
		'Constellation',
		'Gold',
		'Jellyfish',
		'Twilight',
		'Lunarity',
		'Wildfire',
		'Eagle',
		'Paradox',
		'Helix',
		'Duration',
		'Ring',
		'Despair',
		'Carina',
		'Tarantula',
		'Insanity',
		'Rosette',
		'Eskimo',
		'Lagoon',
		'Trifid',
		'Solstice',
		'Orion',
		'Crab',
		'Paralysis',
		'Veil',
		'Dumbbell',
		'Owl',
		'Butterfly',
		'funny haha',
		'Purpose',
		'Pelican',
		'Swan',
		'California',
		'Cone',
		'Iris',
		'still playing?',
		'wowie',
		'Heart',
		'Soul',
		'Aperture',
		'Flame',
		'<>',
		'Keyhole',
		'Inferno',
		'Tempered',
		'Documented',
		'Matrix',
		'Grayscale',
		'Homunculus',
		'Garden',
		'Constant',
		'Trapezium',
		'Access',
		'Betelgeuse',
		'Gladiator',
		'Rigel',
		'Sirius',
		'Amethyst',
		'Blink',
		'Cobalt',
		'Procyon',
		'Terrifying',
		'Aldebaran',
		'Heliocentric',
		'Antares',
		'Arcturus',
		'Vega',
		'anyone there?',
		'Capella',
		'Stressed',
		'Pollux',
		'Divine',
		'Fomalhaut',
		'Meteor',
		'Appalled',
		'Dreamy',
		'Index',
		'Catastropic',
		'Gravity',
		'Equations',
		'Tidal',
		'Lucky',
		'IO',
		'Merciful',
		'Worried',
		'the spooky',
		'Process',
		'Celestial',

		// --- easier end (~1/500-~1/749) ---
		'Divinity',
		'Lonely',
		'Storm',
		'Cosmos',
		'Glass',
		'Lazer',
		'Jetdroid',
		'Prism',
		'Ultra',
		'Astral',
		'Fearful',

		// --- er end (~1/2101-~1/3000) ---
		'horsehead hahahaha',
		'Pillars',
		'Verbose',
		'Coherence',
		'Thoughts',
		'Equinox',
		'Overload',
		'pale',
		'Terminal',
		'Micro',
		'kappa',
		'Peripherals',
		'bridged',
		'Alpha',
		'Daydream',
		'Experience',
		'Desire',
		'Delta',
		'Lambda',
		'Omega',
		'Upsilon',
		'Prophetic',
		'Top',
		'Bottom',
		'Nightmare',
		'Strange',
		'Charm',
		'Pixelated',
		'Quark',
		'MURDER',
		'Graviton',
		'Gluon',
		'Poltergeist',
		'Boson',
		'Spectra',
		'Fermion',
		'The End?',
	];

	// This is where you make the fucking gauntlets... it's like making a new rarity except if it took 5x longer to make one
	const TIERS = [
		{
			id: 'global',
			name: 'global',
			icon: 'globe',
			minRolls: 0,
			isGlobal: true,
			rewards: [
				{ type: 'points', amount: 5000, label: '5,000 pts' },
				{ type: 'anomaly', amount: 5, label: '5 anomalies' },
				{ type: 'luck', mult: 2, dur: 60, label: '1m 2x luck' },
			],
		},
		{
			id: 'easy',
			name: 'easy',
			icon: 'bolt',
			minRolls: 0,
			rarities: ['Common', 'Uncommon', 'Garbage', 'Blown', 'Cool', 'Tired'],
			rewards: [
				{ type: 'points', amount: 500, label: '500 pts' },
				{ type: 'anomaly', amount: 1, label: '1 anomaly' },
				{ type: 'luck', mult: 1.5, dur: 30, label: '30s 1.5x luck' },
			],
		},
		{
			id: 'medium',
			name: 'medium',
			icon: 'circle',
			minRolls: 500,
			rarities: ['Rainbow', 'Jupiter', 'Superior', 'Troubled', 'Fabled'],
			rewards: [
				{ type: 'points', amount: 5000, label: '5,000 pts' },
				{ type: 'anomaly', amount: 5, label: '5 anomalies' },
				{ type: 'luck', mult: 2, dur: 45, label: '45s 2x luck' },
			],
		},
		{
			id: 'hard',
			name: 'hard',
			icon: 'circleFilled',
			minRolls: 1500,
			rarities: ['Eclipse', 'Wildfire', 'Despair', 'Paradox', 'Lunarity'],
			rewards: [
				{ type: 'points', amount: 25000, label: '25,000 pts' },
				{ type: 'anomaly', amount: 20, label: '20 anomalies' },
				{ type: 'unlock_expeditions', label: 'unlock expeditions ⏳!!!' },
			],
		},
		// Generated code starts here on 2026-03-31T12:00:00Z:
		// Rarity denominator range: 3,000 - 3,300 (~1x minRolls)
		{
			id: 'insane',
			name: 'insane',
			icon: 'skull',
			minRolls: 3000,
			rarities: ['The End?', 'Zenith', 'Spectrum', 'Abandoned'],
			rewards: [
				{ type: 'points', amount: 100000, label: '100,000 pts' },
				{ type: 'anomaly', amount: 100, label: '100 anomalies' },
				{ type: 'unlock_dealer', label: 'unlock the dealer' },
			],
		},
		// Rarity denominator range: 10,100 - 20,000 (~3x minRolls)
		{
			id: 'godlike',
			name: 'godlike',
			icon: 'sparkle',
			minRolls: 6000,
			rarities: ['Stellar', 'Hypernova', 'Bipolar', 'Catatonia'],
			rewards: [
				{ type: 'points', amount: 500000, label: '500,000 pts' },
				{ type: 'anomaly', amount: 1000, label: '1,000 anomalies' },
				{ type: 'luck', mult: 4, dur: 180, label: '3m 4x luck' },
				{ type: 'unlock_cards', label: 'unlock cards' },
			],
		},
		// Rarity denominator range: 30,000 - 50,000 (~5x minRolls)
		{
			id: 'inferno',
			name: 'inferno',
			icon: 'flame',
			minRolls: 10000,
			rarities: ['rare rarity :3', 'Starborn', 'Nebulous', 'Intel'],
			rewards: [
				{ type: 'points', amount: 1000000, label: '1,000,000 pts' },
				{ type: 'anomaly', amount: 1800, label: '1,800 anomalies' },
				{ type: 'luck', mult: 5, dur: 300, label: '5m 5x luck' },
			],
		},
		// Rarity denominator range: 100,000 - 250,000 (~12.5x minRolls)
		{
			id: 'snowy',
			name: 'snowy',
			icon: 'snowflake',
			minRolls: 20000,
			rarities: ['kill me', 'Event Horizon', 'Neurosis', 'Cosmic'],
			rewards: [
				{ type: 'points', amount: 1200000, label: '1,200,000 pts' },
				{ type: 'anomaly', amount: 3000, label: '3,000 anomalies' },
				{ type: 'luck', mult: 7, dur: 360, label: '6m 7x luck' },
			],
		},
		// Generated code ends here on 2026-03-31T12:00:00Z:
		// Rarity denominator range: 500,000 - 1,000,000 (~25x minRolls)
		{
			id: 'eon',
			name: 'eon',
			icon: 'galaxy',
			minRolls: 40000,
			rarities: ['Mania', 'Dissociative', 'Interstellar', 'Impossible...'],
			rewards: [
				{ type: 'anomaly', amount: 10000, label: '10,000 anomalies' },
				{ type: 'luck', mult: 8, dur: 480, label: '8m 8x luck' },
				{ type: 'unlock_mutations', label: 'unlock mutations!' },
			],
		},
		// Rarity denominator range: 1,200,000 - 5,000,000 (~62.5x minRolls)
		{
			id: 'void',
			name: 'void',
			icon: 'moon',
			minRolls: 80000,
			rarities: ['Obsession', 'Kyawthuite', 'Delusion', 'Supermassive'],
			rewards: [
				{ type: 'points', amount: 5000000, label: '5,000,000 pts' },
				{ type: 'anomaly', amount: 8000, label: '8,000 anomalies' },
				{ type: 'luck', mult: 10, dur: 600, label: '10m 10x luck' },
			],
		},
		// Rarity denominator range: 8,000,000 - 30,000,000 (~170x minRolls)
		{
			id: 'abyss',
			name: 'abyss',
			icon: 'blackHole',
			minRolls: 175000,
			rarities: ['some sort of paranoia', 'STOP PLAYING', 'smoking gun', 'Extinction'],
			rewards: [
				{ type: 'points', amount: 20000000, label: '20,000,000 pts' },
				{ type: 'anomaly', amount: 25000, label: '25,000 anomalies' },
				{ type: 'unlock_runes', label: 'unlock runes' },
			],
		},
		// Rarity denominator range: 50,000,000 - 1,000,000,000 (~2,500x minRolls)
		{
			id: 'eclipse_gate',
			name: 'eclipse',
			icon: 'eclipse',
			minRolls: 400000,
			rarities: ['Psychosis', 'SCHIZOPHRENIC', 'brother what', 'Void'],
			rewards: [
				{ type: 'points', amount: 100000000, label: '100,000,000 pts' },
				{ type: 'anomaly', amount: 75000, label: '75,000 anomalies' },
				{ type: 'luck', mult: 20, dur: 900, label: '15m 20x luck' },
			],
		},
		// Rarity denominator range: 2,000,000,000 - 8,200,000,000 (~9,100x minRolls)
		{
			id: 'oblivion',
			name: 'oblivion',
			icon: 'star',
			minRolls: 900000,
			rarities: ['Dissociation', 'Antimatter', 'the world'],
			rewards: [
				{ type: 'points', amount: 500000000, label: '500,000,000 pts' },
				{ type: 'anomaly', amount: 250000, label: '250,000 anomalies' },
				{ type: 'unlock_starmap', label: 'unlock starmap ✦' },
			],
		},
		// Rarity denominator range: 10,000,000,000,000 - 1,000,000,000,000,000 (~400,000,000x minRolls)
		{
			id: 'transcendence',
			name: 'transcendence',
			icon: 'sun',
			minRolls: 2500000,
			rarities: ['pseudopseudohypoparathyroidism', 'finished.', 'SUMMER'],
			rewards: [
				{ type: 'points', amount: 1000000000, label: '1,000,000,000 pts' },
				{ type: 'anomaly', amount: 1000000, label: '1,000,000 anomalies' },
				{ type: 'luck', mult: 50, dur: 1800, label: '30m 50x luck' },
			],
		},
	];

	// pre-register gauntlet luck keys in potionData so main.js never
	// crashes on a page-reload while a gauntlet luck is still active and shit
	// Generated code starts here on 2026-09-28T12:45:00Z:
	TIERS.forEach((tier) => {
		if (typeof potionData !== 'undefined') {
			potionData['_g_' + tier.id] = {
				name: tier.id + ' luck',
				icon: 'trophy',
				mult: 1,
				duration: 0,
			};
		}
	});
	// Generated code ends here on 2026-09-28T12:45:00Z:

	function formatWellTime(ms) {
		if (typeof window.formatWellTime === 'function') return window.formatWellTime(ms);
		// local fallback
		const h = Math.floor(ms / 3600000);
		const m = Math.floor((ms % 3600000) / 60000);
		const s = Math.floor((ms % 60000) / 1000);
		if (h > 0) return h + 'h ' + m + 'm';
		if (m > 0) return m + 'm ' + s + 's';
		return s + 's';
	}

	// -- helpers ----------------------------------------------------------
	// Generated code starts here on 2026-12-21T23:10:00Z:
	// Cache parsed gauntlet state and reuse its raw JSON for the render state key.
	const TIER_BY_ID = new Map(TIERS.map((t) => [t.id, t]));
	let _gauntletRaw = null;
	let _gauntletData = null;

	function loadData() {
		let raw = '{}';
		try {
			raw = localStorage.getItem(GAUNTLET_KEY) || '{}';
		} catch (_) {}
		if (_gauntletData && raw === _gauntletRaw) return _gauntletData;
		_gauntletRaw = raw;
		try {
			// Generated code starts here on 2026-12-21T12:00:00Z:
			const parsed = JSON.parse(raw);
			_gauntletData = parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
			// Generated code ends here on 2026-12-21T12:00:00Z:
		} catch (e) {
			console.warn('[gauntlets] failed to parse gauntlet state:', e);
			_gauntletData = {};
		}
		return _gauntletData;
	}
	function saveData(d) {
		const raw = JSON.stringify(d);
		_gauntletData = d;
		_gauntletRaw = raw;
		localStorage.setItem(GAUNTLET_KEY, raw);
	}
	// Generated code ends here on 2026-12-21T23:10:00Z:

	function checkRotationChange() {
		const d = loadData();
		const current = rotIdx();
		if (d.lastSeenRot === undefined) {
			// first ever load, just store it silently
			d.lastSeenRot = current;
			saveData(d);
			return;
		}
		if (d.lastSeenRot !== current) {
			d.lastSeenRot = current;
			saveData(d);
			if (typeof addNotification === 'function') {
				addNotification('the global gauntlet rotation changed! new rarities are available.');
			}
		}
	}

	function seededRand(s) {
		const x = Math.sin(s + 1.23456789) * 10000;
		return x - Math.floor(x);
	}
	function rotIdx() {
		return Math.floor(Date.now() / (2 * 24 * 60 * 60 * 1000));
	}

	// Generated code starts here on 2026-09-17T18:00:00Z:
	// Cache rarity objects in a Map and memoize global rotation rarities to avoid ~20,000 linear array searches and redundant Fisher-Yates shuffles per render cycle.
	let _rarityMap = null;
	function getRarityByName(name) {
		if (typeof rarities === 'undefined' || !Array.isArray(rarities)) return null;
		if (!_rarityMap || _rarityMap.size !== rarities.length) {
			_rarityMap = new Map(rarities.map((r) => [r.name, r]));
		}
		return _rarityMap.get(name) || null;
	}

	let _lastGlobalRot = -1;
	let _cachedGlobalRarities = null;

	function getGlobalRarities() {
		const rot = rotIdx();
		if (_lastGlobalRot === rot && _cachedGlobalRarities) {
			return _cachedGlobalRarities;
		}
		// shuffle a copy of the pool with the seeded RNG, then take first 3
		const indices = Array.from({ length: GLOBAL_POOL.length }, (_, i) => i);
		for (let i = indices.length - 1; i > 0; i--) {
			const j = Math.floor(seededRand(rot * 97 + i * 31) * (i + 1));
			[indices[i], indices[j]] = [indices[j], indices[i]];
		}
		_cachedGlobalRarities = indices.slice(0, 3).map((i) => GLOBAL_POOL[i]);
		_lastGlobalRot = rot;
		return _cachedGlobalRarities;
	}
	// Generated code ends here on 2026-09-17T18:00:00Z.

	function getTierRarities(t) {
		return t.isGlobal ? getGlobalRarities() : t.rarities;
	}

	function isLocked(t) {
		return (typeof totalRolls !== 'undefined' ? totalRolls : 0) < t.minRolls;
	}

	/**
	 * Evaluates whether a gauntlet tier's completion requirements are currently met.
	 *
	 * For initial claims (no tier state), checks if all required rarities exist in inventory.
	 * For subsequent re-claims, requires that every required rarity was freshly obtained
	 * AFTER the tier's `lastClaimTime` using `window.rarityTimestamps` to prevent re-claiming
	 * with pre-existing inventory items.
	 *
	 * @param {Object} t - Gauntlet tier configuration object.
	 * @param {Object} d - Persisted gauntlet state data from localStorage.
	 * @returns {boolean} True if all tier rarities are satisfied for the current claim cycle.
	 */
	function isComplete(t, d) {
		if (typeof inventoryData === 'undefined') return false;

		const stateKey = t.isGlobal ? 'global' : t.id;
		const tierState = d[stateKey];

		if (!tierState || typeof tierState !== 'object' || Array.isArray(tierState)) {
			return getTierRarities(t).every((n) => inventoryData.has(n));
		}

		const rawLast = Number(tierState.lastClaimTime);
		const lastClaimTime = Number.isFinite(rawLast) && rawLast > 0 ? rawLast : 0;
		// Generated code starts here on 2026-12-19T16:30:00Z:
		return getTierRarities(t).every((n) => hasRarityForClaim(n, tierState, lastClaimTime));
		// Generated code ends here on 2026-12-19T16:30:00Z:
	}

	// Generated code starts here on 2026-12-19T16:30:00Z:
	// Use one freshness rule for completion, progress counts, and chips after a re-claim.
	function hasRarityForClaim(name, tierState, lastClaimTime) {
		if (typeof inventoryData === 'undefined' || !inventoryData.has(name)) return false;
		if (!tierState) return true;
		const rawTs =
			typeof window.rarityTimestamps !== 'undefined' ? window.rarityTimestamps.get(name) : 0;
		const ts = Number(rawTs);
		return Number.isFinite(ts) && ts > (Number.isFinite(lastClaimTime) ? lastClaimTime : 0);
	}
	// Generated code ends here on 2026-12-19T16:30:00Z:

	function canClaim(t, d) {
		if (t.isGlobal) {
			const rawRot = Number(d.global && d.global.lastRot);
			const lastRot = Number.isFinite(rawRot) ? rawRot : -1;
			return lastRot < rotIdx();
		}
		const rawLast = Number(d[t.id] && d[t.id].lastClaim);
		const last = Number.isFinite(rawLast) && rawLast > 0 ? rawLast : 0;
		return Date.now() - last >= 24 * 60 * 60 * 1000;
	}
	function getCdStr(t, d) {
		if (t.isGlobal) {
			const rawRot = Number(d.global && d.global.lastRot);
			const lastRot = Number.isFinite(rawRot) ? rawRot : -1;
			if (lastRot >= rotIdx()) {
				const next = (rotIdx() + 1) * 2 * 24 * 60 * 60 * 1000;
				return 'claimed · resets in ' + formatWellTime(next - Date.now());
			}
			return null;
		}
		const rawLast = Number(d[t.id] && d[t.id].lastClaim);
		const last = Number.isFinite(rawLast) && rawLast > 0 ? rawLast : 0;
		const rem = 24 * 60 * 60 * 1000 - (Date.now() - last);
		return rem > 0 ? 'cooldown: ' + formatWellTime(rem) : null;
	}

	// -- reward application ---------------------------rfvgbhgvfcdfvgbvfc--------------------
	function applyReward(rew, tierId) {
		if (rew.type === 'points') {
			points += rew.amount;
			updatePointsDisplay();
			saveAllData();
			showAnomalyPopup('+' + rew.amount.toLocaleString() + ' pts');
		} else if (rew.type === 'anomaly') {
			anomalies += rew.amount;
			updateAnomalyUI();
			saveAllData();
			showAnomalyPopup('+' + rew.amount + ' anomalies');
		} else if (rew.type === 'luck') {
			const key = '_g_' + tierId;
			if (typeof potionData !== 'undefined') {
				potionData[key] = {
					name: tierId + ' luck',
					icon: 'trophy',
					mult: rew.mult,
					duration: rew.dur * 1000,
				};
			}
			if (typeof activePotions !== 'undefined') {
				activePotions.push({
					type: key,
					endTime: Date.now() + rew.dur * 1000,
					multiplier: rew.mult,
				});
				if (typeof recalcPotionLuck === 'function') recalcPotionLuck();
				if (typeof updateActivePotionsDisplay === 'function') updateActivePotionsDisplay();
				saveAllData();
			}
			showAnomalyPopup(rew.mult + 'x luck · ' + rew.dur + 's');
		} else if (rew.type === 'unlock_mutations') {
			localStorage.setItem('mutationsUnlocked', '1');
			showAnomalyPopup('mutations unlocked!');
			if (typeof renderMutations === 'function') renderMutations();
			window.unlockPageDot?.(5);
		} else if (rew.type === 'unlock_starmap') {
			localStorage.setItem('starmapUnlocked', '1');
			showAnomalyPopup('✦ starmap unlocked!');
			if (typeof renderStarmap === 'function') renderStarmap();
			window.unlockPageDot?.(6);
		} else if (rew.type === 'unlock_runes') {
			localStorage.setItem('runesUnlocked', '1');
			showAnomalyPopup('runes unlocked!');
			if (typeof renderRunes === 'function') renderRunes();
			window.unlockPageDot?.(7);
		} else if (rew.type === 'unlock_expeditions') {
			localStorage.setItem('expeditionsUnlocked', '1');
			showAnomalyPopup('expeditions unlocked!');
			if (typeof renderExpeditions === 'function') renderExpeditions();
			window.unlockPageDot?.(3);
		} else if (rew.type === 'unlock_dealer') {
			localStorage.setItem('dealerUnlocked', '1');
			showAnomalyPopup('someone new is at the table...');
			if (typeof renderDealer === 'function') renderDealer();
			window.unlockPageDot?.(4);
		} else if (rew.type === 'unlock_cards') {
			localStorage.setItem('cardsUnlocked', '1');
			showAnomalyPopup('cards unlocked!');
			if (typeof window.refreshCardsUI === 'function') window.refreshCardsUI();
		}
	}

	// -- claim (exposed globally for onclick) ----------------------------
	window.claimGauntletReward = function (tierId, rewIdx) {
		// Generated code starts here on 2026-12-21T23:10:00Z:
		const tier = TIER_BY_ID.get(tierId);
		// Generated code ends here on 2026-12-21T23:10:00Z:
		if (!tier || isLocked(tier)) return;
		const d = loadData();
		if (!isComplete(tier, d) || !canClaim(tier, d)) return;
		const rew = tier.rewards[rewIdx];
		if (!rew) return;

		const now = Date.now();
		if (tier.isGlobal) {
			d.global = { ...(d.global ?? {}), lastRot: rotIdx(), lastClaimTime: now };
		} else {
			d[tier.id] = { lastClaim: now, lastClaimTime: now };
		}

		saveData(d);
		applyReward(rew, tierId);
		window.Lore?.fire('gauntlet_claim');
		renderGauntlets();
	};

	// -- render -----------------------------------------------------------
	// Generated code starts here on 2026-11-07T00:00:00Z:
	// Cache structural state key and fast-path timer text updates to avoid tearing down and rebuilding ~150 DOM nodes every 4 seconds.
	let _lastRenderStateKey = null;

	function renderGauntlets() {
		if (document.hidden) return;
		const container = document.getElementById('gauntletContainer');
		if (!container) return;
		// Generated code starts here on 2026-12-19T16:30:00Z:
		// Detect rotation changes while the page stays open, not only on load.
		checkRotationChange();
		// Generated code ends here on 2026-12-19T16:30:00Z:
		const d = loadData();
		const rolls = typeof totalRolls !== 'undefined' ? totalRolls : 0;
		const invSize = typeof inventoryData !== 'undefined' ? inventoryData.size : 0;

		const rollEl = document.getElementById('gauntletRollDisplay');
		if (rollEl) rollEl.textContent = 'your rolls: ' + rolls.toLocaleString();

		// Structural state includes rolls, inventory count, global rotation index, claim/cooldown status, and serialized gauntlet claim timestamps.
		const cdStatus = TIERS.map((t) =>
			canClaim(t, d) ? 'ready' : getCdStr(t, d) ? 'cd' : 'no'
		).join(',');
		// Generated code starts here on 2026-12-21T23:10:00Z:
		// Include freshness timestamps too: new copies gained without changing roll/rarity counts (mutations)
		// must still refresh the completion chips.
		let freshSig = '';
		if (typeof window.rarityTimestamps !== 'undefined' && window.rarityTimestamps) {
			TIERS.forEach((t) => {
				getTierRarities(t).forEach((n) => {
					const ts = Number(window.rarityTimestamps.get(n));
					if (Number.isFinite(ts) && ts > 0) freshSig += n + '=' + ts + ',';
				});
			});
		}
		const stateKey = `${rolls}:${invSize}:${rotIdx()}:${cdStatus}:${freshSig}:${_gauntletRaw || JSON.stringify(d)}`;
		// Generated code ends here on 2026-12-21T23:10:00Z:

		if (stateKey === _lastRenderStateKey && container.children.length > 0) {
			// Fast-path: update rotation and cooldown timer text nodes in-place without DOM teardown
			const rotEl = container.querySelector('.gauntlet-rotation-text');
			if (rotEl) {
				const next = (rotIdx() + 1) * 2 * 24 * 60 * 60 * 1000;
				rotEl.textContent = 'rotates in ' + formatWellTime(next - Date.now());
			}

			const cdEls = container.querySelectorAll('.gauntlet-tier');
			cdEls.forEach((tierEl) => {
				const tierId = tierEl.dataset.tier;
				// Generated code starts here on 2026-12-21T23:10:00Z:
				const tier = TIER_BY_ID.get(tierId);
				// Generated code ends here on 2026-12-21T23:10:00Z:
				if (!tier) return;
				const cdStr = getCdStr(tier, d);
				const cdNode = tierEl.querySelector('.gauntlet-cd-text');
				if (cdNode && cdStr) {
					cdNode.textContent = cdStr;
				}
			});
			return;
		}

		_lastRenderStateKey = stateKey;
		container.innerHTML = '';

		TIERS.forEach((tier) => {
			const locked = isLocked(tier);
			const rarNames = getTierRarities(tier);
			const complete = !locked && isComplete(tier, d);
			const claimable = complete && canClaim(tier, d);
			const cdStr = !locked ? getCdStr(tier, d) : null;
			// Generated code starts here on 2026-12-19T16:30:00Z:
			const tierState = d[tier.isGlobal ? 'global' : tier.id];
			const lastClaimTime = tierState ? (tierState.lastClaimTime ?? 0) : 0;
			const hasFresh = (n) => hasRarityForClaim(n, tierState, lastClaimTime);
			const got = locked ? 0 : rarNames.filter(hasFresh).length;
			// Generated code ends here on 2026-12-19T16:30:00Z:
			const pct = rarNames.length ? Math.round((got / rarNames.length) * 100) : 0;

			const el = document.createElement('div');
			el.className = 'gauntlet-tier' + (locked ? ' gauntlet-locked' : '');
			el.dataset.tier = tier.id;

			const hdr = document.createElement('div');
			hdr.className = 'gauntlet-tier-header';

			const nameWrap = document.createElement('div');
			nameWrap.style.display = 'flex';
			nameWrap.style.alignItems = 'center';
			nameWrap.style.gap = '0';

			const nameEl = document.createElement('span');
			nameEl.className = 'gauntlet-tier-name';
			nameEl.innerHTML = iconMarkup(tier.icon) + ' ' + tier.name;
			nameWrap.appendChild(nameEl);

			if (tier.isGlobal) {
				const badge = document.createElement('span');
				badge.className = 'gauntlet-tier-badge';
				badge.textContent = 'rotating';
				nameWrap.appendChild(badge);
			}

			const metaEl = document.createElement('div');
			metaEl.className =
				'gauntlet-tier-meta' +
				(!locked && (claimable || complete) ? ' gauntlet-unlocked-meta' : '');
			if (locked) metaEl.innerHTML = iconMarkup('lock') + ' ' + tier.minRolls.toLocaleString();
			else if (claimable) metaEl.textContent = '✓ ready';
			else if (complete) metaEl.textContent = '✓ done';

			hdr.appendChild(nameWrap);
			hdr.appendChild(metaEl);
			el.appendChild(hdr);

			if (tier.isGlobal && !locked) {
				const next = (rotIdx() + 1) * 2 * 24 * 60 * 60 * 1000;
				const rotEl = document.createElement('div');
				rotEl.className = 'gauntlet-rotation-text';
				rotEl.textContent = 'rotates in ' + formatWellTime(next - Date.now());
				el.appendChild(rotEl);
			}

			if (!locked) {
				const progEl = document.createElement('div');
				progEl.className = 'gauntlet-progress-text';
				progEl.textContent = got + ' / ' + rarNames.length + ' - ' + pct + '%';
				el.appendChild(progEl);

				const barWrap = document.createElement('div');
				barWrap.className = 'gauntlet-bar-wrap';
				const bar = document.createElement('div');
				bar.className = 'gauntlet-bar';
				bar.style.width = pct + '%';
				if (complete) {
					bar.style.background = '#4a8';
					bar.style.opacity = '0.7';
				}
				barWrap.appendChild(bar);
				el.appendChild(barWrap);

				const chipGrid = document.createElement('div');
				chipGrid.className = 'gauntlet-chip-grid';
				rarNames.forEach((name) => {
					// Generated code starts here on 2026-12-19T16:30:00Z:
					const has = hasFresh(name);
					// Generated code ends here on 2026-12-19T16:30:00Z:
					const chip = document.createElement('div');
					chip.className = 'gauntlet-chip ' + (has ? 'chip-has' : 'chip-missing');
					const rar = getRarityByName(name);
					const den = rar ? '1/' + Math.round(1 / rar.chance).toLocaleString() : '?';
					chip.textContent = (has ? '✓ ' : '') + name + ' · ' + den;
					chipGrid.appendChild(chip);
				});
				el.appendChild(chipGrid);

				const hr = document.createElement('hr');
				hr.className = 'gauntlet-hr';
				el.appendChild(hr);

				const rewLabel = document.createElement('div');
				rewLabel.className = 'gauntlet-reward-label';
				rewLabel.textContent = 'pick a reward';
				el.appendChild(rewLabel);

				const rewRow = document.createElement('div');
				rewRow.className = 'gauntlet-reward-row';
				tier.rewards.forEach((rew, i) => {
					const btn = document.createElement('button');
					btn.className = 'gauntlet-rew-btn' + (claimable ? ' rew-ready' : '');
					btn.disabled = !claimable;
					btn.textContent = rew.label;
					const ci = i,
						cid = tier.id;
					btn.addEventListener('click', () => {
						if (typeof showConfirmModal === 'function') {
							showConfirmModal(tier.name, 'claim: ' + rew.label + '?', () =>
								window.claimGauntletReward(cid, ci)
							);
						} else {
							window.claimGauntletReward(cid, ci);
						}
					});
					rewRow.appendChild(btn);
				});
				el.appendChild(rewRow);

				if (cdStr) {
					const cdEl = document.createElement('div');
					cdEl.className = 'gauntlet-cd-text';
					cdEl.textContent = cdStr;
					el.appendChild(cdEl);
				}
			} else {
				const prev = document.createElement('div');
				prev.className = 'gauntlet-locked-preview';
				prev.textContent = tier.rewards.map((r) => r.label).join(' · ');
				el.appendChild(prev);
			}

			container.appendChild(el);
		});
	}

	window.renderGauntlets = renderGauntlets;

	// refresh every 4 s (timers + post-roll sync) as well as check the rotation change.
	checkRotationChange(); // run once on load
	// Generated code starts here on 2026-12-21T15:00:00Z:
	setInterval(() => {
		if (!document.hidden) renderGauntlets();
	}, 4000);
	// Generated code ends here on 2026-12-21T15:00:00Z:

	// Generated code starts here on 2026-04-02T12:00:00Z:
	document.addEventListener('visibilitychange', () => {
		if (document.visibilityState === 'visible') {
			renderGauntlets();
		}
	});
	// Generated code ends here on 2026-04-02T12:00:00Z:

	// Wait for main.js to finish loading inventoryData before first render
	function tryFirstRender(attempts) {
		if (typeof inventoryData !== 'undefined' && inventoryData instanceof Map) {
			renderGauntlets();
		} else if (attempts > 0) {
			setTimeout(() => tryFirstRender(attempts - 1), 100);
		}
	}
	tryFirstRender(30); // up to 3 seconds of retries
})();
