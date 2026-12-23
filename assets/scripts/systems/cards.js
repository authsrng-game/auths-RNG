(function () {
	'use strict';

	const UNLOCK_KEY = 'cardsUnlocked';
	const INVENTORY_KEY = 'exclusiveRarityInventory';

	const CLASS_WEIGHTS = {
		common: 100,
		uncommon: 45,
		rare: 16,
		'very rare': 4,
	};

	const REWARD_COUNT_WEIGHTS = [
		{ count: 3, weight: 32 },
		{ count: 4, weight: 30 },
		{ count: 5, weight: 19 },
		{ count: 6, weight: 11 },
		{ count: 7, weight: 5 },
		{ count: 8, weight: 3 },
	];

	const PACK_DEFS = [
		// i HATE making ASCII ART!!!!!!
		{
			id: 'seren',
			name: 'seren',
			classification: 'common',
			accent: '#a9bcc4',
			glow: '#6f858d',
			baseDenom: 1500,
			denomStep: 120,
			rewards: { rollSpeed: 0.04, wellLuck: 0.01 },
			art: String.raw`
   .------------.
  / .----------. \
 | /  .-.  .-.  \ |
 | | (   )(   ) | |
 | |  '-'  '-'  | |
 |  \   .--.   /  |
 |   | seren  |   |
 |   |        |   |
 |  /   '--'   \  |
 | /  .-.  .-.  \ |
 | | (   )(   ) | |
  \ \  '-'  '-'  / /
   '.----------.'
     '--------'`,
			prefixes: [
				'Serene',
				'Quiet',
				'Still',
				'Soft',
				'Hushed',
				'Peaceful',
				'Gentle',
				'Tranquil',
				'Mellow',
				'Drifting',
			],
			nouns: ['Halo', 'Drift', 'Echo', 'Veil', 'Light', 'Tide', 'Whisper'],
		},
		{
			id: 'coma',
			name: 'coma',
			classification: 'common',
			accent: '#9d97b8',
			glow: '#665f80',
			baseDenom: 1800,
			denomStep: 130,
			rewards: { rollSpeed: 0.04, wellLuck: 0.01 },
			art: String.raw`
   .------------.
  /  .--------.  \
 |  /          \  |
 | |   zZ  Zz   | |
 | |  .------.  | |
 | |  | coma |  | |
 | |  '------'  | |
 |  \          /  |
 |   '--------'   |
 |    .-.  .-.    |
 |   (   )(   )   |
  \   '-'  '-'   /
   '------------'
     '--------'`,
			prefixes: [
				'Drowsy',
				'Heavy',
				'Slumbering',
				'Numb',
				'Foggy',
				'Static',
				'Lulling',
				'Dusky',
				'Hollow',
				'Waking',
			],
			nouns: ['Haze', 'Lullaby', 'Pulse', 'Fog', 'Dream', 'Void', 'Sleep'],
		},
		{
			id: 'aster',
			name: 'aster',
			classification: 'common',
			accent: '#c3b58d',
			glow: '#82754f',
			baseDenom: 2200,
			denomStep: 145,
			rewards: { rollSpeed: 0.04, wellLuck: 0.01 },
			art: String.raw`
   .------------.
  /      /\      \
 |      /  \      |
 |  .--/    \--.  |
 | /  /\    /\  \ |
 ||  /  \  /  \  ||
 ||  \   \/   /  ||
 | \  \      /  / |
 |  '--\    /--'  |
 |      \  /      |
 |       \/       |
 |   [ aster ]    |
  \  .--------.  /
   '-.--------.-'
     '--------'`,
			prefixes: [
				'Astral',
				'Starry',
				'Petal',
				'Nebula',
				'Cosmic',
				'Twinkling',
				'Orbiting',
				'Lunar',
				'Solar',
				'Gilded',
			],
			nouns: ['Bloom', 'Star', 'Dust', 'Spark', 'Wisp', 'Crown', 'Comet'],
		},
		{
			id: 'bloom',
			name: 'bloom',
			classification: 'uncommon',
			accent: '#9fc39b',
			glow: '#5c7f59',
			baseDenom: 12000,
			denomStep: 240,
			rewards: { rollSpeed: 0.05, wellLuck: 0.015 },
			art: String.raw`
   .------------.
  /    .-..-.    \
 |   .'  ()  '.   |
 |  /  .-'~'-.  \  |
 | |  (      )  | |
 |  \  '-..-'  /  |
 |   '.  ||  .'   |
 |     | || |     |
 |     | || |     |
 |   [ bloom ]    |
 |    /| || |\    |
 |   ( | || | )   |
  \   '------'   /
   '------------'
     '--------'`,
			prefixes: [
				'Verdant',
				'Blossom',
				'Mossy',
				'Rooted',
				'Wild',
				'Dewy',
				'Pollen',
				'Canopy',
				'Thicket',
				'Sunlit',
			],
			nouns: ['Garden', 'Sprout', 'Vine', 'Flower', 'Grove', 'Seed', 'Thorn'],
		},
		{
			id: 'life',
			name: 'life',
			classification: 'uncommon',
			accent: '#c99a9a',
			glow: '#7f5555',
			baseDenom: 15000,
			denomStep: 270,
			rewards: { rollSpeed: 0.05, wellLuck: 0.015 },
			art: String.raw`
   .------------.
  /   .-.  .-.   \
 |   /  \/  \    |
 |  |   /\   |   |
 |  |  /  \  |   |
 |   \ \  / /    |
 |    \ \/ /     |
 |   .-\__/-.    |
 |  /  life  \   |
 |  \        /   |
 |   '-.__.-'    |
 |    /|  |\     |
  \  ( |  | )   /
   '------------'
     '--------'`,
			prefixes: [
				'Living',
				'Breathing',
				'Vital',
				'Pulsing',
				'Warm',
				'Feral',
				'Ancient',
				'Budding',
				'Crimson',
				'Heartbeat',
			],
			nouns: ['Spark', 'Vein', 'Flame', 'Breath', 'Cell', 'Root', 'Bloom'],
		},
		{
			id: 'interest',
			name: 'interest',
			classification: 'rare',
			accent: '#c9b07a',
			glow: '#826c3d',
			baseDenom: 90000,
			denomStep: 3100,
			rewards: { rollSpeed: 0.06, wellLuck: 0.02 },
			art: String.raw`
   .------------.
  /   .------.   \
 |  .'  ___   '.  |
 | /   /   \    \ |
 ||   |  $  |   ||
 ||   |     |   ||
 | \   \___/    / |
 |  '.       .'  |
 |    '-----'    |
 |  [ interest ] |
 |   .--------.  |
 |  /  100000b \ |
  \ \  dollar!  / /
   '------------'
     '--------'`,
			prefixes: [
				'Curious',
				'Golden',
				'Burning',
				'Hidden',
				'Secret',
				'Coveted',
				'Radiant',
				'Deep',
				'Strange',
				'Precious',
			],
			nouns: ['Question', 'Coin', 'Glance', 'Lore', 'Ember', 'Mark', 'Fortune'],
		},
		{
			id: 'omega',
			name: 'omega',
			classification: 'rare',
			accent: '#b09ad1',
			glow: '#6e5a8f',
			baseDenom: 120000,
			denomStep: 3700,
			rewards: { rollSpeed: 0.06, wellLuck: 0.02 },
			art: String.raw`
   .------------.
  /   .------.   \
 |   /        \  |
 |  |   .--.   | |
 |  |  /    \  | |
 |  | |  /\  | | |
 |  |  \ \/ /  | |
 |  |   '--'   | |
 |   \        /  |
 |    '------'   |
 |   [ omega ]   |
 |    /\    /\   |
  \  /  \  /  \ /
   '------------'
     '--------'`,
			prefixes: [
				'Final',
				'Last',
				'Absolute',
				'Endless',
				'Supreme',
				'Ultimate',
				'Primordial',
				'Terminal',
				'Infinite',
				'Sovereign',
			],
			nouns: ['Verdict', 'Crown', 'Gate', 'Echo', 'Dawn', 'Seal', 'Horizon'],
		},
		{
			id: 'serenity',
			name: 'serenity',
			classification: 'very rare',
			accent: '#d6c8a2',
			glow: '#8a7c54',
			baseDenom: 800000,
			denomStep: 21000,
			rewards: { rollSpeed: 0.08, wellLuck: 0.03 },
			art: String.raw`
   .------------.
  /   \  |  /    \
 |  .-. \ | / .-. |
 | /   \ '-' /    |
 ||     .-.     | |
 ||    (   )    | |
 | \    '-'    /  |
 |  '--.   .--'   |
 |     |   |      |
 |  [ serenity ]  |
 |    .-.-.-.     |
 |   /       \    |
  \  \       /   /
   '------------'
     '--------'`,
			prefixes: [
				'Eternal',
				'Celestial',
				'Boundless',
				'Sacred',
				'Immaculate',
				'Seraphic',
				'Timeless',
				'Silent',
				'Transcendent',
				'Beatific',
			],
			nouns: ['Sanctuary', 'Aether', 'Prayer', 'Halo', 'Ocean', 'Star', 'Requiem'],
		},
	];

	const PACKS = PACK_DEFS.map((def) => {
		const style = `color: ${def.accent}\nglow: ${def.glow} 4\nweight: bold`;
		const rarities = [];
		let idx = 0;
		def.prefixes.forEach((prefix) => {
			def.nouns.forEach((noun) => {
				const denom = Math.round(def.baseDenom + idx * def.denomStep);
				rarities.push({
					name: prefix + ' ' + noun,
					chance: 1 / denom,
					style,
					exclusivePack: def.id,
				});
				idx++;
			});
		});
		return Object.assign({}, def, {
			weight: CLASS_WEIGHTS[def.classification],
			rarities,
		});
	});

	const PACK_BY_ID = new Map(PACKS.map((p) => [p.id, p]));
	const EXCLUSIVE_BY_NAME = new Map();
	PACKS.forEach((pack) => {
		pack.rarities.forEach((rarity) => EXCLUSIVE_BY_NAME.set(rarity.name, rarity));
	});
	const TOTAL_EXCLUSIVE = PACKS.reduce((sum, pack) => sum + pack.rarities.length, 0);

	const exclusiveInventory = new Map();

	// Generated code starts here on 2026-12-19T02:25:00Z:
	// Cache per-pack collected counts and completed-pack bonuses so hot queries do not scan the inventory.
	const _packCounts = new Map();
	let _bonusCache = null;
	// Generated code ends here on 2026-12-19T02:25:00Z:

	let activeInventoryTab = 'rarities';
	let openingTimers = [];
	let openingInterval = null;
	let _exclusiveCounterEl = null;

	function isCardsUnlocked() {
		try {
			return localStorage.getItem(UNLOCK_KEY) === '1';
		} catch (_) {
			return false;
		}
	}

	function formatPct(n) {
		return Math.round(n * 1000) / 10 + '%';
	}

	function getArtText(pack) {
		return pack.art.startsWith('\n') ? pack.art.slice(1) : pack.art;
	}

	function packCollected(pack) {
		// Generated code starts here on 2026-12-19T02:25:00Z:
		return _packCounts.get(pack.id) || 0;
		// Generated code ends here on 2026-12-19T02:25:00Z:
	}

	function isPackComplete(pack) {
		return packCollected(pack) >= pack.rarities.length;
	}

	function completedPacks() {
		return PACKS.filter((pack) => isPackComplete(pack));
	}

	// Generated code starts here on 2026-12-19T02:25:00Z:
	function getBonuses() {
		if (_bonusCache) return _bonusCache;
		let rollSpeed = 0;
		let wellLuck = 0;
		PACKS.forEach((pack) => {
			if (!isPackComplete(pack)) return;
			rollSpeed += pack.rewards.rollSpeed;
			wellLuck += pack.rewards.wellLuck;
		});
		_bonusCache = { rollSpeed, wellLuck };
		return _bonusCache;
	}

	function getRollSpeedBonus() {
		return getBonuses().rollSpeed;
	}

	function getWellLuckBonus() {
		return getBonuses().wellLuck;
	}
	// Generated code ends here on 2026-12-19T02:25:00Z:

	function loadExclusiveInventory() {
		exclusiveInventory.clear();
		// Generated code starts here on 2026-12-19T02:25:00Z:
		_packCounts.clear();
		_bonusCache = null;
		// Generated code ends here on 2026-12-19T02:25:00Z:
		try {
			const raw = localStorage.getItem(INVENTORY_KEY);
			if (!raw) return;
			const parsed = JSON.parse(raw);
			let entries = [];
			if (Array.isArray(parsed)) {
				entries = parsed;
			} else if (parsed && typeof parsed === 'object') {
				entries = Object.keys(parsed).map((name) => ({ name, count: parsed[name] }));
			}
			entries.forEach((item) => {
				const name = typeof item === 'string' ? item : item && item.name;
				const rarity = EXCLUSIVE_BY_NAME.get(name);
				if (!rarity) return;
				const rawCount = typeof item === 'string' ? 1 : Number(item.count);
				// Generated code starts here on 2026-12-22T01:53:57Z:
				const count =
					Number.isFinite(rawCount) && rawCount > 0
						? Math.min(100000, Math.max(1, Math.floor(rawCount)))
						: 1;
				// Generated code ends here on 2026-12-22T01:53:57Z:
				const existing = exclusiveInventory.get(rarity.name);
				if (existing) existing.count += count;
				else {
					// Generated code starts here on 2026-12-19T02:25:00Z:
					exclusiveInventory.set(rarity.name, { rarityObj: rarity, count });
					const packId = rarity.exclusivePack;
					_packCounts.set(packId, (_packCounts.get(packId) || 0) + 1);
					_bonusCache = null;
					// Generated code ends here on 2026-12-19T02:25:00Z:
				}
			});
		} catch (e) {
			console.warn('[cards] failed to load exclusive inventory:', e);
		}
	}

	function saveExclusiveInventory() {
		try {
			const arr = Array.from(exclusiveInventory.values()).map(({ rarityObj, count }) => ({
				name: rarityObj.name,
				pack: rarityObj.exclusivePack,
				count,
			}));
			// Generated code starts here on 2026-12-21T23:10:00Z:
			// Skip redundant writes when the persisted value already matches.
			const raw = JSON.stringify(arr);
			if (localStorage.getItem(INVENTORY_KEY) !== raw) localStorage.setItem(INVENTORY_KEY, raw);
			// Generated code ends here on 2026-12-21T23:10:00Z:
		} catch (e) {
			console.warn('[cards] failed to save exclusive inventory:', e);
		}
	}

	function updateExclusiveCollectedCounter() {
		if (!_exclusiveCounterEl)
			_exclusiveCounterEl = document.getElementById('exclusiveCollectedCounter');
		if (!_exclusiveCounterEl) return;
		const text = `${exclusiveInventory.size}/${TOTAL_EXCLUSIVE} exclusive rarities collected`;
		if (_exclusiveCounterEl.textContent !== text) _exclusiveCounterEl.textContent = text;
	}

	// Generated code starts here on 2026-12-19T02:25:00Z:
	let _openPackBtnEl = null;
	let _lastCardsUnlocked = null;

	function refreshCardsUI() {
		if (!_openPackBtnEl) _openPackBtnEl = document.getElementById('openPackBtn');
		const btn = _openPackBtnEl;
		if (!btn) return;
		const unlocked = isCardsUnlocked();
		if (_lastCardsUnlocked === unlocked) return;
		_lastCardsUnlocked = unlocked;
		btn.disabled = !unlocked;
		btn.style.display = unlocked ? 'flex' : 'none';
		btn.classList.toggle('visible', unlocked);
	}
	// Generated code ends here on 2026-12-19T02:25:00Z:

	function weightedIndex(pool, weightOf) {
		let total = 0;
		for (let i = 0; i < pool.length; i++) total += weightOf(pool[i]);
		let roll = Plush.float() * total;
		for (let i = 0; i < pool.length; i++) {
			roll -= weightOf(pool[i]);
			if (roll < 0) return i;
		}
		return pool.length - 1;
	}

	function pickPackOptions() {
		const pool = PACKS.slice();
		const picked = [];
		while (picked.length < 3 && pool.length > 0) {
			const idx = weightedIndex(pool, (pack) => pack.weight);
			picked.push(pool[idx]);
			pool.splice(idx, 1);
		}
		return Plush.shuffle(picked);
	}

	function rollRewardCount() {
		const idx = weightedIndex(REWARD_COUNT_WEIGHTS, (entry) => entry.weight);
		return REWARD_COUNT_WEIGHTS[idx].count;
	}

	function selectPackRarities(pack, count) {
		const shuffled = Plush.shuffle(pack.rarities.slice());
		const picks = shuffled.slice(0, Math.min(count, shuffled.length));
		picks.sort((a, b) => b.chance - a.chance);
		return picks;
	}

	function grantExclusiveRarity(rarity) {
		const alreadyOwned = exclusiveInventory.has(rarity.name);
		let entry = exclusiveInventory.get(rarity.name);
		if (entry) {
			entry.count++;
		} else {
			entry = { rarityObj: rarity, count: 1 };
			exclusiveInventory.set(rarity.name, entry);
			// Generated code starts here on 2026-12-19T02:25:00Z:
			const packId = rarity.exclusivePack;
			_packCounts.set(packId, (_packCounts.get(packId) || 0) + 1);
			_bonusCache = null;
			// Generated code ends here on 2026-12-19T02:25:00Z:
		}

		if (typeof shopUpgrades !== 'undefined' && shopUpgrades.duplicate > 0) {
			const dupeChance = shopUpgrades.duplicate / 100;
			if (Plush.float() < dupeChance) {
				entry.count++;
				if (typeof showAnomalyPopup === 'function') showAnomalyPopup('duplicate proc!');
			}
		}

		if (typeof ShopX !== 'undefined') {
			const echo = ShopX.val('dupeEcho');
			if (echo > 0 && Plush.float() < echo) entry.count++;
			const jackpot = ShopX.val('dupeJackpot');
			if (jackpot > 0 && Plush.float() < jackpot) {
				entry.count += 9;
				if (typeof showAnomalyPopup === 'function') showAnomalyPopup('duplicate jackpot! +9');
			}
		}

		if (
			typeof duplicateRollsLeft !== 'undefined' &&
			duplicateRollsLeft > 0 &&
			typeof buffsPaused !== 'undefined' &&
			!buffsPaused
		) {
			entry.count++;
			duplicateRollsLeft--;
			if (typeof updateActivePotionsDisplay === 'function') updateActivePotionsDisplay();
			if (typeof debouncedSave === 'function') debouncedSave();
		}

		return { isNew: !alreadyOwned, count: entry.count };
	}

	function onPackCompleted(pack) {
		if (typeof recalcShopDerivedStats === 'function') recalcShopDerivedStats();
		const text = `cards: completed the ${pack.name} pack! +${formatPct(
			pack.rewards.rollSpeed
		)} roll speed, +${formatPct(pack.rewards.wellLuck)} wishing well chances`;
		// Generated code starts here on 2026-12-19T02:15:46Z:
		// showAnomalyPopup already adds the text to the notification center.
		if (typeof showAnomalyPopup === 'function') showAnomalyPopup(text);
		// Generated code ends here on 2026-12-19T02:15:46Z:
		if (typeof window.refreshAllDisplays === 'function') window.refreshAllDisplays();
	}

	function grantExclusiveByName(name, count = 1) {
		const rarity = EXCLUSIVE_BY_NAME.get(name);
		if (!rarity) return null;
		const pack = PACK_BY_ID.get(rarity.exclusivePack);
		const wasComplete = pack ? isPackComplete(pack) : false;
		let last = { isNew: false, count: exclusiveInventory.get(name)?.count || 0 };
		// Generated code starts here on 2026-12-22T01:45:00Z:
		// Guard against non-finite or absurd counts so granting cannot hang the game.
		const parsedCount = Number(count);
		if (!Number.isFinite(parsedCount) || parsedCount <= 0) return null;
		const amount = Math.min(100000, Math.max(1, Math.floor(parsedCount)));
		// Generated code ends here on 2026-12-22T01:45:00Z:
		for (let i = 0; i < amount; i++) last = grantExclusiveRarity(rarity);
		updateExclusiveCollectedCounter();
		if (typeof window.updateCollectedCounter === 'function') window.updateCollectedCounter();
		if (pack && !wasComplete && isPackComplete(pack)) onPackCompleted(pack);
		if (activeInventoryTab === 'exclusive') renderExclusiveInventory();
		if (typeof window.refreshIndexDisplay === 'function') window.refreshIndexDisplay();
		if (typeof saveAllData === 'function') saveAllData();
		else saveExclusiveInventory();
		return last;
	}

	function sellExclusiveRarity(name, silent) {
		const data = exclusiveInventory.get(name);
		if (!data) return 0;
		if (typeof soldOutRarities === 'undefined') return 0;
		const sold = soldOutRarities.get(name);
		const available = data.count - (sold ? sold.count : 0);
		if (available <= 0) return 0;
		const earned = calculateRarityPoints(data.rarityObj) * available;
		points += earned;
		soldOutRarities.set(name, { count: data.count });
		if (!silent) {
			updatePointsDisplay();
			updateShopUI();
			saveAllData();
			showAnomalyPopup(`sold ${available}x ${name} for ${formatNum(earned)} pts`);
			if (activeInventoryTab === 'exclusive') renderExclusiveInventory();
		}
		return earned;
	}

	// Generated code starts here on 2026-12-19T02:15:46Z:
	function sellAllExclusiveRarities(silent = false) {
		// Generated code ends here on 2026-12-19T02:15:46Z:
		let total = 0;
		let kinds = 0;
		for (const name of exclusiveInventory.keys()) {
			const earned = sellExclusiveRarity(name, true);
			if (earned > 0) {
				total += earned;
				kinds++;
			}
		}
		if (kinds > 0) {
			if (!silent) {
				updatePointsDisplay();
				updateShopUI();
				saveAllData();
				showAnomalyPopup(`sold ${kinds} exclusive rarities for ${formatNum(total)} pts`);
			}
			if (activeInventoryTab === 'exclusive') renderExclusiveInventory();
		}
		return { total, kinds };
	}

	function sortEntries(entries, mode) {
		if (mode === 'rare') entries.sort((a, b) => a.rarityObj.chance - b.rarityObj.chance);
		else if (mode === 'common') entries.sort((a, b) => b.rarityObj.chance - a.rarityObj.chance);
		else if (mode === 'alpha')
			entries.sort((a, b) => a.rarityObj.name.localeCompare(b.rarityObj.name));
		return entries;
	}

	function renderExclusiveInventory() {
		const list = document.getElementById('exclusiveInventoryList');
		if (!list) return;
		const sortSelect = document.getElementById('sortSelect');
		const searchEl = document.getElementById('inventorySearch');
		const mode = sortSelect ? sortSelect.value : 'rare';
		const query = searchEl ? searchEl.value.trim().toLowerCase() : '';

		list.innerHTML = '';

		const showMessage = (text) => {
			const emptyEl = document.createElement('li');
			emptyEl.className = 'empty-inventory';
			emptyEl.style.cssText =
				'padding: 24px 10px; text-align: center; opacity: 0.45; font-size: 0.85em; list-style: none; pointer-events: none;';
			emptyEl.textContent = text;
			list.appendChild(emptyEl);
		};

		if (exclusiveInventory.size === 0) {
			showMessage('no exclusive rarities yet... open a pack to start collecting!');
			return;
		}

		const allEntries = Array.from(exclusiveInventory.values());
		let matched = 0;
		const fragment = document.createDocumentFragment();

		PACKS.forEach((pack) => {
			let entries = allEntries.filter((d) => d.rarityObj.exclusivePack === pack.id);
			if (entries.length === 0) return;
			if (query) {
				entries = entries.filter((d) => {
					const name = d.rarityObj.name.toLowerCase();
					const denom = ('1/' + Plush.denomOf(d.rarityObj)).toLowerCase();
					return name.includes(query) || denom.includes(query) || pack.name.includes(query);
				});
			}
			if (entries.length === 0) return;
			sortEntries(entries, mode);

			const collected = packCollected(pack);
			const complete = collected >= pack.rarities.length;

			const header = document.createElement('li');
			header.className = 'exclusive-pack-header';
			const title = document.createElement('span');
			title.className = 'exclusive-pack-title';
			title.textContent = pack.name + ' pack';
			const meta = document.createElement('span');
			meta.className = 'exclusive-pack-meta';
			meta.textContent =
				collected +
				'/' +
				pack.rarities.length +
				(complete
					? ' · complete ✓'
					: ' · +' +
						formatPct(pack.rewards.rollSpeed) +
						' speed · +' +
						formatPct(pack.rewards.wellLuck) +
						' well');
			header.appendChild(title);
			header.appendChild(meta);
			fragment.appendChild(header);

			entries.forEach((d) => {
				const { rarityObj, count } = d;
				const denom = Plush.denomOf(rarityObj);
				const li = document.createElement('li');
				li.className = 'exclusive-inventory-item';
				li.textContent =
					count > 1 ? `${rarityObj.name} (1/${denom}) x${count}` : `${rarityObj.name} (1/${denom})`;
				if (rarityObj.style && window.RarityStyle) {
					window.RarityStyle.apply(li, rarityObj.style);
				}
				if (typeof soldOutRarities !== 'undefined') {
					const soldData = soldOutRarities.get(rarityObj.name);
					if (soldData && soldData.count >= count) li.classList.add('sold-out');
				}
				li.addEventListener('dblclick', () => {
					if (!sellExclusiveRarity(rarityObj.name)) showAnomalyPopup('already sold');
				});
				fragment.appendChild(li);
				matched++;
			});
		});

		if (matched === 0 && query) {
			showMessage('no rarities match your search');
			return;
		}
		list.appendChild(fragment);
	}

	function renderIndex(container, searchTerm = '') {
		if (!container) return;
		container.innerHTML = '';
		const lowerTerm = searchTerm ? String(searchTerm).toLowerCase() : '';
		const fragment = document.createDocumentFragment();
		let shown = 0;

		PACKS.forEach((pack) => {
			const ownedInPack = packCollected(pack);
			const complete = ownedInPack >= pack.rarities.length;
			const group = document.createElement('div');
			group.className = 'index-pack-group';

			const header = document.createElement('div');
			header.className = 'index-pack-header';
			const title = document.createElement('span');
			title.className = 'index-pack-title';
			title.textContent = pack.name + ' pack';
			const meta = document.createElement('span');
			meta.className = 'index-pack-meta';
			meta.textContent =
				pack.classification +
				' · ' +
				ownedInPack +
				'/' +
				pack.rarities.length +
				(complete
					? ' · complete ✓'
					: ' · +' +
						formatPct(pack.rewards.rollSpeed) +
						' speed · +' +
						formatPct(pack.rewards.wellLuck) +
						' well');
			header.appendChild(title);
			header.appendChild(meta);

			const itemsWrap = document.createElement('div');
			itemsWrap.className = 'index-pack-items';

			pack.rarities.forEach((rarity) => {
				const isUnlocked = exclusiveInventory.has(rarity.name);
				if (lowerTerm && (!isUnlocked || !rarity.name.toLowerCase().includes(lowerTerm))) return;
				const count = isUnlocked ? exclusiveInventory.get(rarity.name).count : 0;

				const item = document.createElement('div');
				item.className = `index-item ${isUnlocked ? 'unlocked' : 'locked'}`;

				const leftSide = document.createElement('div');
				leftSide.style.display = 'flex';
				leftSide.style.alignItems = 'center';

				const name = document.createElement('div');
				name.className = 'index-item-name';
				name.textContent = isUnlocked ? rarity.name : '???';

				const chance = document.createElement('div');
				chance.className = 'index-item-chance';
				const denom = Plush.denomOf(rarity);
				chance.textContent = isUnlocked ? `1/${denom}` : '1/???';
				chance.style.marginLeft = '12px';

				leftSide.appendChild(name);
				leftSide.appendChild(chance);

				const rightSide = document.createElement('div');
				if (isUnlocked && count > 0) {
					const countEl = document.createElement('div');
					countEl.className = 'index-item-count';
					countEl.textContent = `x${count}`;
					rightSide.appendChild(countEl);
				}

				item.appendChild(leftSide);
				item.appendChild(rightSide);
				itemsWrap.appendChild(item);
				shown++;
			});

			if (itemsWrap.children.length > 0) {
				group.appendChild(header);
				group.appendChild(itemsWrap);
				fragment.appendChild(group);
			}
		});

		if (shown === 0 && lowerTerm) {
			const noResults = document.createElement('div');
			noResults.style.textAlign = 'center';
			noResults.style.opacity = '0.5';
			noResults.style.padding = '20px';
			noResults.textContent = 'no rarities found';
			container.appendChild(noResults);
			return;
		}
		container.appendChild(fragment);
	}

	function buildPackArt(pack, extraClass) {
		const wrap = document.createElement('div');
		wrap.className = 'pack-ascii-wrap' + (extraClass ? ' ' + extraClass : '');
		const art = getArtText(pack);
		['back', 'mid', 'front'].forEach((layer) => {
			const pre = document.createElement('pre');
			pre.className = 'pack-ascii pack-ascii-' + layer;
			pre.textContent = art;
			if (layer === 'front') pre.setAttribute('aria-label', pack.name + ' pack');
			else pre.setAttribute('aria-hidden', 'true');
			wrap.appendChild(pre);
		});
		return wrap;
	}

	function attachTilt(card) {
		// Generated code starts here on 2026-12-19T02:25:00Z:
		// Cache the card rectangle and coalesce hover style writes into the animation frame.
		const state = {
			tx: 0,
			ty: 0,
			tz: 0,
			cx: 0,
			cy: 0,
			cz: 0,
			gx: null,
			gy: null,
			rect: null,
			raf: 0,
		};
		const render = () => {
			card.style.transform = `perspective(900px) rotateX(${state.cx.toFixed(2)}deg) rotateY(${state.cy.toFixed(
				2
			)}deg) translateZ(${state.cz.toFixed(2)}px)`;
			if (state.gx !== null) {
				card.style.setProperty('--glare-x', state.gx);
				card.style.setProperty('--glare-y', state.gy);
			}
		};
		const tick = () => {
			state.raf = 0;
			const ease = 0.16;
			state.cx += (state.tx - state.cx) * ease;
			state.cy += (state.ty - state.cy) * ease;
			state.cz += (state.tz - state.cz) * ease;
			render();
			if (
				Math.abs(state.tx - state.cx) > 0.02 ||
				Math.abs(state.ty - state.cy) > 0.02 ||
				Math.abs(state.tz - state.cz) > 0.02
			) {
				state.raf = requestAnimationFrame(tick);
			} else {
				state.cx = state.tx;
				state.cy = state.ty;
				state.cz = state.tz;
				render();
			}
		};
		const kick = () => {
			if (!state.raf) state.raf = requestAnimationFrame(tick);
		};
		card.addEventListener('pointerenter', () => {
			state.rect = card.getBoundingClientRect();
		});
		card.addEventListener('pointermove', (e) => {
			const rect = state.rect || card.getBoundingClientRect();
			if (!rect.width || !rect.height) return;
			state.rect = rect;
			const nx = (e.clientX - rect.left) / rect.width - 0.5;
			const ny = (e.clientY - rect.top) / rect.height - 0.5;
			if (!document.body.classList.contains('reduce-motion')) {
				state.tx = -ny * 16;
				state.ty = nx * 18;
				state.tz = 10;
			}
			state.gx = ((nx + 0.5) * 100).toFixed(1) + '%';
			state.gy = ((ny + 0.5) * 100).toFixed(1) + '%';
			kick();
		});
		card.addEventListener('pointerleave', () => {
			state.rect = null;
			state.tx = 0;
			state.ty = 0;
			state.tz = 0;
			kick();
		});
		// Generated code ends here on 2026-12-19T02:25:00Z:
	}

	function buildPackOption(pack) {
		const btn = document.createElement('button');
		btn.type = 'button';
		btn.className = 'pack-option';
		btn.dataset.pack = pack.id;
		btn.style.setProperty('--pack-accent', pack.accent);
		btn.style.setProperty('--pack-glow', pack.glow);
		btn.setAttribute('aria-label', 'open ' + pack.name + ' pack');

		const visual = document.createElement('div');
		visual.className = 'pack-visual';
		visual.appendChild(buildPackArt(pack));
		btn.appendChild(visual);

		const name = document.createElement('div');
		name.className = 'pack-name';
		name.textContent = pack.name;
		btn.appendChild(name);

		const cls = document.createElement('div');
		cls.className = 'pack-class pack-class--' + pack.classification.replace(/\s+/g, '-');
		cls.textContent = pack.classification;
		btn.appendChild(cls);

		const progress = document.createElement('div');
		progress.className = 'pack-progress';
		const collected = packCollected(pack);
		const complete = collected >= pack.rarities.length;
		progress.textContent =
			collected + '/' + pack.rarities.length + ' collected' + (complete ? ' ✓' : '');
		btn.appendChild(progress);

		const bonus = document.createElement('div');
		bonus.className = 'pack-bonus';
		bonus.textContent =
			'complete: +' +
			formatPct(pack.rewards.rollSpeed) +
			' roll speed · +' +
			formatPct(pack.rewards.wellLuck) +
			' well chances';
		btn.appendChild(bonus);

		btn.addEventListener('click', () => openPack(pack.id));
		attachTilt(btn);
		return btn;
	}

	function clearOpeningTimers() {
		openingTimers.forEach((t) => clearTimeout(t));
		openingTimers = [];
		if (openingInterval) {
			clearInterval(openingInterval);
			openingInterval = null;
		}
	}

	function schedule(fn, ms) {
		const timer = setTimeout(() => {
			openingTimers = openingTimers.filter((t) => t !== timer);
			fn();
		}, ms);
		openingTimers.push(timer);
		return timer;
	}

	function showPackSelection() {
		if (!isCardsUnlocked()) return;
		clearOpeningTimers();
		const modal = document.getElementById('packModal');
		const body = document.getElementById('packModalBody');
		const title = document.getElementById('packModalTitle');
		if (!modal || !body) return;
		if (title) title.textContent = 'choose a rarity pack';
		body.innerHTML = '';

		const intro = document.createElement('p');
		intro.className = 'pack-select-intro';
		intro.textContent = 'three packs answered your call. choose one.';
		body.appendChild(intro);

		const grid = document.createElement('div');
		grid.className = 'pack-select-grid';
		pickPackOptions().forEach((pack) => grid.appendChild(buildPackOption(pack)));
		body.appendChild(grid);
	}

	function padCenter(text, width) {
		const value = String(text);
		if (value.length >= width) return value.slice(0, width);
		const left = Math.floor((width - value.length) / 2);
		return ' '.repeat(left) + value + ' '.repeat(width - value.length - left);
	}

	function wrapWords(text, width) {
		const words = String(text).split(' ');
		const lines = [];
		let current = '';
		words.forEach((word) => {
			if (!current) {
				current = word;
			} else if (current.length + 1 + word.length <= width) {
				current += ' ' + word;
			} else {
				lines.push(current);
				current = word;
			}
		});
		if (current) lines.push(current);
		return lines;
	}

	function asciiBox(lines, width) {
		const border = '+' + '-'.repeat(width) + '+';
		const out = [border];
		lines.forEach((line) => out.push('|' + padCenter(line, width) + '|'));
		out.push(border);
		return out.join('\n');
	}

	function buildRevealCard(result, pack) {
		const width = 27;
		const card = document.createElement('div');
		card.className = 'pack-reveal-card';

		const inner = document.createElement('div');
		inner.className = 'pack-reveal-inner';

		const back = document.createElement('pre');
		back.className = 'pack-card-face pack-card-back';
		back.textContent = asciiBox(['', '?  ?  ?  ?', '[' + pack.name + ']', '?  ?  ?  ?', ''], width);

		const front = document.createElement('pre');
		front.className = 'pack-card-face pack-card-front';
		const denom = Plush.denomOf(result.rarity);
		const frontLines = [];
		wrapWords(result.rarity.name, width - 4).forEach((line) => frontLines.push('* ' + line + ' *'));
		frontLines.push('');
		frontLines.push('1/' + denom.toLocaleString());
		frontLines.push(result.isNew ? 'new!' : 'x' + result.count + ' owned');
		front.textContent = asciiBox(frontLines, width);

		inner.appendChild(back);
		inner.appendChild(front);
		card.appendChild(inner);
		return card;
	}

	function renderOpeningView(pack, results, completed) {
		const modal = document.getElementById('packModal');
		const body = document.getElementById('packModalBody');
		const title = document.getElementById('packModalTitle');
		if (!modal || !body) return;
		modal.classList.add('show');
		modal.setAttribute('aria-hidden', 'false');
		if (title) title.textContent = 'opening ' + pack.name + ' pack';
		body.innerHTML = '';

		const reduce = document.body.classList.contains('reduce-motion');

		const wrap = document.createElement('div');
		wrap.className = 'pack-opening';

		const stage = document.createElement('div');
		stage.className = 'pack-opening-stage';

		const artWrap = document.createElement('div');
		artWrap.className = 'pack-opening-art';
		artWrap.style.setProperty('--pack-accent', pack.accent);
		artWrap.style.setProperty('--pack-glow', pack.glow);
		artWrap.appendChild(buildPackArt(pack));
		stage.appendChild(artWrap);

		const status = document.createElement('pre');
		status.className = 'pack-opening-status';
		status.setAttribute('aria-live', 'polite');
		status.textContent = '[ opening ' + pack.name + ' pack ]';
		stage.appendChild(status);
		wrap.appendChild(stage);

		const grid = document.createElement('div');
		grid.className = 'pack-reveal-grid';
		wrap.appendChild(grid);

		const actions = document.createElement('div');
		actions.className = 'pack-opening-actions';
		wrap.appendChild(actions);

		body.appendChild(wrap);

		const revealCards = () => {
			artWrap.classList.add('opened');
			status.textContent = '[ pack opened! revealing ' + results.length + ' cards ]';
			let idx = 0;
			const revealNext = () => {
				if (idx >= results.length) {
					status.textContent =
						'[ you received ' +
						results.length +
						' exclusive rarities' +
						(completed ? ' · pack complete!' : '') +
						' ]';
					const again = document.createElement('button');
					again.type = 'button';
					again.className = 'small pack-action-btn';
					again.textContent = 'open another';
					again.addEventListener('click', showPackSelection);
					const close = document.createElement('button');
					close.type = 'button';
					close.className = 'small pack-action-btn';
					close.textContent = 'close';
					close.addEventListener('click', closePackModal);
					actions.appendChild(again);
					actions.appendChild(close);
					return;
				}
				const result = results[idx];
				const card = buildRevealCard(result, pack);
				grid.appendChild(card);
				schedule(
					() => {
						card.classList.add('revealed');
						const front = card.querySelector('.pack-card-front');
						if (front && result.rarity.style && window.RarityStyle) {
							window.RarityStyle.apply(front, result.rarity.style);
						}
						status.textContent = '[ revealing ' + (idx + 1) + ' / ' + results.length + ' ]';
					},
					reduce ? 10 : 140
				);
				idx++;
				schedule(revealNext, reduce ? 45 : 520);
			};
			revealNext();
		};

		if (reduce) {
			schedule(revealCards, 40);
		} else {
			const frames = [
				'[ .         ]',
				'[ ..        ]',
				'[ ...       ]',
				'[ ....      ]',
				'[ .....     ]',
				'[ ......    ]',
				'[ .......   ]',
				'[ ........  ]',
				'[ ......... ]',
			];
			let frame = 0;
			openingInterval = setInterval(() => {
				status.textContent = '[ opening ' + pack.name + ' pack ] ' + frames[frame % frames.length];
				frame++;
			}, 85);
			schedule(() => {
				if (openingInterval) {
					clearInterval(openingInterval);
					openingInterval = null;
				}
				revealCards();
			}, 780);
		}
	}

	function openPack(packId) {
		const pack = PACK_BY_ID.get(packId);
		if (!pack || !isCardsUnlocked()) return null;
		clearOpeningTimers();

		const count = rollRewardCount();
		const picks = selectPackRarities(pack, count);
		const wasComplete = isPackComplete(pack);
		const results = picks.map((rarity) => {
			const alreadyOwned = exclusiveInventory.has(rarity.name);
			const outcome = grantExclusiveRarity(rarity);
			return { rarity, isNew: !alreadyOwned, count: outcome.count };
		});

		updateExclusiveCollectedCounter();
		if (typeof window.updateCollectedCounter === 'function') window.updateCollectedCounter();
		const completed = !wasComplete && isPackComplete(pack);
		if (completed) onPackCompleted(pack);
		if (activeInventoryTab === 'exclusive') renderExclusiveInventory();
		if (typeof window.refreshIndexDisplay === 'function') window.refreshIndexDisplay();
		if (typeof saveAllData === 'function') saveAllData();
		else saveExclusiveInventory();

		renderOpeningView(pack, results, completed);
		window.Lore?.fire('pack_opened');
		return { pack, results, completed };
	}

	function openPackModal() {
		if (!isCardsUnlocked()) return;
		const modal = document.getElementById('packModal');
		if (!modal) return;
		modal.classList.add('show');
		modal.setAttribute('aria-hidden', 'false');
		showPackSelection();
	}

	function closePackModal() {
		clearOpeningTimers();
		const modal = document.getElementById('packModal');
		if (!modal) return;
		modal.classList.remove('show');
		modal.setAttribute('aria-hidden', 'true');
		const body = document.getElementById('packModalBody');
		if (body) body.innerHTML = '';
	}

	function setInventoryTab(tab) {
		activeInventoryTab = tab === 'exclusive' ? 'exclusive' : 'rarities';
		document.querySelectorAll('.inventory-tab').forEach((btn) => {
			const on = btn.dataset.inventoryTab === activeInventoryTab;
			btn.classList.toggle('active', on);
			btn.setAttribute('aria-selected', on ? 'true' : 'false');
		});
		const normalList = document.getElementById('inventoryList');
		const exclusiveList = document.getElementById('exclusiveInventoryList');
		if (activeInventoryTab === 'exclusive') {
			if (normalList) normalList.style.display = 'none';
			if (exclusiveList) exclusiveList.style.display = '';
			renderExclusiveInventory();
		} else {
			if (normalList) normalList.style.display = '';
			if (exclusiveList) exclusiveList.style.display = 'none';
			if (typeof renderSortedInventory === 'function') {
				const sortSelect = document.getElementById('sortSelect');
				renderSortedInventory(sortSelect ? sortSelect.value : 'rare');
			}
		}
	}

	// Generated code starts here on 2026-12-19T02:15:46Z:
	function resetCardsState() {
		try {
			localStorage.removeItem(UNLOCK_KEY);
			localStorage.removeItem(INVENTORY_KEY);
		} catch (_) {}
		exclusiveInventory.clear();
		// Generated code ends here on 2026-12-19T02:15:46Z:
		// Generated code starts here on 2026-12-19T02:25:00Z:
		_packCounts.clear();
		_bonusCache = null;
		// Generated code ends here on 2026-12-19T02:25:00Z:
		updateExclusiveCollectedCounter();
		if (activeInventoryTab === 'exclusive') renderExclusiveInventory();
		if (typeof recalcShopDerivedStats === 'function') recalcShopDerivedStats();
		if (typeof window.refreshIndexDisplay === 'function') window.refreshIndexDisplay();
		refreshCardsUI();
	}

	function initUI() {
		const openBtn = document.getElementById('openPackBtn');
		if (openBtn) openBtn.addEventListener('click', openPackModal);
		const closeBtn = document.getElementById('packModalClose');
		if (closeBtn) closeBtn.addEventListener('click', closePackModal);
		const modal = document.getElementById('packModal');
		if (modal) {
			modal.addEventListener('click', (e) => {
				if (e.target === modal) closePackModal();
			});
		}
		document.addEventListener('keydown', (e) => {
			if (e.key !== 'Escape') return;
			const packModal = document.getElementById('packModal');
			if (packModal && packModal.classList.contains('show')) {
				e.preventDefault();
				closePackModal();
			}
		});
		document.querySelectorAll('.inventory-tab').forEach((btn) => {
			btn.addEventListener('click', () => setInventoryTab(btn.dataset.inventoryTab));
		});
		const search = document.getElementById('inventorySearch');
		if (search) {
			search.addEventListener('input', () => {
				if (activeInventoryTab === 'exclusive') renderExclusiveInventory();
			});
		}
		const sortSelect = document.getElementById('sortSelect');
		if (sortSelect) {
			sortSelect.addEventListener('change', () => {
				if (activeInventoryTab === 'exclusive') renderExclusiveInventory();
			});
		}
		window.addEventListener('storage', (e) => {
			if (e.key === UNLOCK_KEY) refreshCardsUI();
		});
	}

	window.getCardsRollSpeedBonus = getRollSpeedBonus;
	window.getCardsWellLuckBonus = getWellLuckBonus;
	window.refreshCardsUI = refreshCardsUI;
	window.updateExclusiveCollectedCounter = updateExclusiveCollectedCounter;
	window.sellAllExclusiveRarities = sellAllExclusiveRarities;
	window.Cards = {
		packs: PACKS,
		classWeights: CLASS_WEIGHTS,
		rewardCountWeights: REWARD_COUNT_WEIGHTS,
		isUnlocked: isCardsUnlocked,
		openModal: openPackModal,
		closeModal: closePackModal,
		openPack,
		pickPackOptions,
		rollRewardCount,
		selectPackRarities,
		getPackById: (id) => PACK_BY_ID.get(id),
		getExclusiveByName: (name) => EXCLUSIVE_BY_NAME.get(name),
		getCollectedCount: () => exclusiveInventory.size,
		getTotalCount: () => TOTAL_EXCLUSIVE,
		getPackCollected: (packOrId) => {
			const pack = typeof packOrId === 'string' ? PACK_BY_ID.get(packOrId) : packOrId;
			return pack ? packCollected(pack) : 0;
		},
		isPackComplete: (packOrId) => {
			const pack = typeof packOrId === 'string' ? PACK_BY_ID.get(packOrId) : packOrId;
			return pack ? isPackComplete(pack) : false;
		},
		getCompletedPacks: () => completedPacks().map((pack) => pack.id),
		// Generated code starts here on 2026-12-19T02:25:00Z:
		getBonuses: () => {
			const bonuses = getBonuses();
			return { rollSpeed: bonuses.rollSpeed, wellLuck: bonuses.wellLuck };
		},
		// Generated code ends here on 2026-12-19T02:25:00Z:
		getRollSpeedBonus,
		getWellLuckBonus,
		renderIndex,
		renderExclusiveInventory,
		grantRarity: grantExclusiveByName,
		sellRarity: sellExclusiveRarity,
		sellAll: sellAllExclusiveRarities,
		save: saveExclusiveInventory,
		reset: resetCardsState,
	};

	loadExclusiveInventory();
	initUI();
	refreshCardsUI();
	updateExclusiveCollectedCounter();
	if (typeof recalcShopDerivedStats === 'function') recalcShopDerivedStats();
})();
