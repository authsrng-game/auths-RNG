console.log(performance.now());

// Generated code starts here on 2026-03-31T20:00:00Z:
window.addEventListener('unhandledrejection', (event) => {
	console.error('[main] Unhandled promise rejection:', {
		reason: event.reason,
		promise: event.promise,
	});
});

window.addEventListener('error', (event) => {
	console.error('[main] Uncaught runtime error:', {
		message: event.message,
		filename: event.filename,
		lineno: event.lineno,
		colno: event.colno,
		error: event.error,
	});
});
// Generated code ends here on 2026-03-31T20:00:00Z:

const rollBtn = document.getElementById('rollBtn'),
	spinner = document.getElementById('spinner'),
	inventoryList = document.getElementById('inventoryList'),
	resetBtn = document.getElementById('resetBtn'),
	totalRollsEl = document.getElementById('totalRolls'),
	achievementsContainer = document.getElementById('achievementsContainer');

const POINTS_KEY = 'shopPoints';
const SHOP_UPGRADES_KEY = 'shopUpgrades';
const SOLD_OUT_KEY = 'soldOutRarities';

const RARITY_TIMESTAMPS_KEY = 'rarityTimestamps';
let rarityTimestamps = new Map();

const NUM_SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc']; // thats a lot of suffixes!

function formatBig(n) {
	if (!Number.isFinite(n)) return n > 0 ? 'inf' : String(n);
	let tier = Math.floor(Math.log10(Math.abs(n)) / 3);
	if (tier >= NUM_SUFFIXES.length) return n.toExponential(2).replace('e+', 'e');
	let scaled = n / Math.pow(10, tier * 3);
	if (Math.round(scaled * 10) / 10 >= 1000 && tier + 1 < NUM_SUFFIXES.length) {
		tier++;
		scaled = n / Math.pow(10, tier * 3);
	}
	return scaled.toFixed(1).replace(/\.0$/, '') + NUM_SUFFIXES[tier];
}

window.formatNum = function (n) {
	if (window.rawNumbers) return String(Math.round(n));
	if (Math.abs(n) < 1e3) return String(Math.round(n));
	return formatBig(n);
};

window.formatMult = function (n) {
	if (window.rawNumbers || Math.abs(n) < 1e3) return n.toFixed(1);
	return formatBig(n);
};

let points = 0;
const BASE_UPGRADES = { luck: 0, speed: 0, pointMult: 0, magnet: 0, printer: 0, duplicate: 0 };
const freshUpgrades = () => Object.assign({}, BASE_UPGRADES, ShopX.zeroes());
let shopUpgrades = freshUpgrades();
ShopX.bind(() => shopUpgrades);
let soldOutRarities = new Map();
let rollSpeed = 1.0;
let shopLuckMultiplier = 1.0;
let pointDivisor = 3.0;

let _rollClickTimer = null;
let _rollFinalizeTimer = null;

const STORAGE_KEY = 'rarityInventory',
	TOTAL_ROLLS_KEY = 'totalRolls',
	ACHIEVEMENTS_KEY = 'achievementsUnlocked';

const ANOMALIES_KEY = 'anomalies';
const ANOMALIES_USED_KEY = 'anomaliesUsed';
let anomalies = 0;
let anomaliesUsed = 0;

const POTIONS_KEY = 'playerPotions';

// notification center state
const NOTIF_KEY = 'notifications';
const NOTIF_MAX = 200; // cap stored; badge shows 100+ beyond 99

// load immediately so addNotification() works before initNotifCenter() runs
// Generated code starts here on 2026-12-21T12:00:00Z:
let notifications = (() => {
	try {
		const parsed = JSON.parse(localStorage.getItem(NOTIF_KEY) || '[]');
		if (!Array.isArray(parsed)) return [];
		const now = Date.now();
		return parsed
			.filter((n) => n && typeof n === 'object' && !Array.isArray(n))
			.map((n, i) => {
				const ts = Number(n.ts);
				return {
					id: typeof n.id === 'string' && n.id ? n.id : now.toString(36) + i.toString(36),
					text: typeof n.text === 'string' ? n.text : String(n.text ?? ''),
					ts: Number.isFinite(ts) && ts > 0 ? ts : now,
					read: n.read === true || n.read === 'true' || n.read === 1,
				};
			})
			.slice(-NOTIF_MAX);
	} catch (_) {
		return [];
	}
})();
// Generated code ends here on 2026-12-21T12:00:00Z:
let notifPanelOpen = false;

// Generated code starts here on 2026-12-19T02:25:00Z:
// Batch state lets background catch-up rolls defer full saves, notification writes, and DOM collection updates until the whole batch finishes.
let _deferredBatchDepth = 0;
let _deferredSavePending = false;
let _deferredNotifSavePending = false;
let _deferredAchievementsUIPending = false;
let _deferredInventoryRenderPending = false;
let _deferredItemUpdates = new Set();
// Generated code starts here on 2026-12-21T15:00:00Z:
let _deferredNotifBadgePending = false;
let _deferredNotifListPending = false;
let _deferredPopupText = null;
Object.defineProperty(window, '_deferredBatchDepth', {
	get: () => _deferredBatchDepth,
	configurable: true,
});
// Generated code ends here on 2026-12-21T15:00:00Z:
// Generated code ends here on 2026-12-19T02:25:00Z:

const ACTIVE_POTIONS_KEY = 'activePotions';
// Generated code starts here on 2026-12-09T00:00:00Z:
const PRINTER_LAST_TICK_KEY = 'printerLastTick';
// Generated code ends here on 2026-12-09T00:00:00Z:

let playerPotions = {
	luck2x: 0,
	luck4x: 0,
	luck10x: 0,
	luck50x: 0,
	luck100x: 0,
	luck150x: 0,
	luck250x: 0,
	luck300x: 0,
	luck800x: 0,
	luck1500x: 0,
	luck3000x: 0,
	duplicate: 0,
};

let activePotions = [];
let buffsPaused = false;
let pauseStartedAt = 0;
let luckWasCapped = false;
let potionLuckMultiplier = 1;
let duplicateRollsLeft = 0;

// Generated code starts here on 2026-12-09T12:00:00Z:
// Generated code starts here on 2026-12-23T00:00:00Z:
const _potionIconMarkupCache = new Map();
function potionIconMarkup(name) {
	let markup = _potionIconMarkupCache.get(name);
	if (markup === undefined) {
		if (typeof window.iconSVG !== 'function') return '';
		markup = window.iconSVG(name);
		_potionIconMarkupCache.set(name, markup);
	}
	return markup;
}
// Generated code ends here on 2026-12-23T00:00:00Z:
// Generated code ends here on 2026-12-09T12:00:00Z:

const potionData = {
	luck2x: {
		name: '2x luck',
		mult: 2,
		duration: 30000,
		cost: 2000,
		icon: 'sparkle',
	},
	luck4x: {
		name: '4x luck',
		mult: 4,
		duration: 30000,
		cost: 5000,
		icon: 'star',
	},
	luck10x: {
		name: '10x luck',
		mult: 10,
		duration: 30000,
		cost: 15000,
		icon: 'sun',
	},
	luck50x: {
		name: '50x luck',
		mult: 50,
		duration: 30000,
		cost: 30000,
		icon: 'crown',
	},
	luck100x: {
		name: '100x luck',
		mult: 100,
		duration: 30000,
		cost: 45000,
		icon: 'flame',
	},
	luck150x: {
		name: '150x luck',
		mult: 150,
		duration: 30000,
		cost: 60000,
		icon: 'burst',
	},
	luck250x: {
		name: '250x luck',
		mult: 250,
		duration: 30000,
		cost: 80000,
		icon: 'bolt',
	},
	luck300x: {
		name: 'OMEGA LUCK',
		mult: 300,
		duration: 30000,
		cost: 150000,
		icon: 'gem',
	},
	luck800x: {
		name: 'HEAVENLY LUCK',
		mult: 800,
		duration: 20000,
		cost: 500000,
		icon: 'cloud',
	},
	luck1500x: {
		name: 'RAW LUCK',
		mult: 1500,
		duration: 30000,
		cost: 1500000,
		icon: 'horseshoe',
	},
	luck3000x: {
		name: 'philosopher luck',
		mult: 3000,
		duration: 40000,
		cost: 2500000,
		icon: 'orb',
	},
	duplicate: { name: 'duplicate', rolls: 10, cost: 5000, icon: 'mask' },
};

let buyQty = 1;
window.setBuyQty = function (q) {
	buyQty = q;
	document
		.querySelectorAll('.buyqty-btn')
		.forEach((b) => b.classList.toggle('on', b.dataset.qty === String(q)));
	updateShopUI();
};
function bulkUpgrade(key, costFn, max) {
	const want = buyQty === 'max' ? Infinity : buyQty;
	let n = 0;
	// Generated code starts here on 2026-12-21T23:10:00Z:
	// Use the closed-form quadratic sum for printer levels so max-buy does not loop hundreds of thousands of times.
	if (key === 'printer') {
		const start = shopUpgrades[key] || 0;
		const remaining = Number.isFinite(max) ? Math.max(0, max - start) : Infinity;
		const effectiveWant = Number.isFinite(want) ? Math.min(want, remaining) : remaining;
		const res = printerBulkAffordable(start, points, effectiveWant);
		n = res.n;
		if (n) {
			if (start <= 0) window._lastPrinterTick = Date.now();
			points -= res.total;
			shopUpgrades[key] = start + n;
		}
	} else {
		// Generated code ends here on 2026-12-21T23:10:00Z:
		while (n < want && (shopUpgrades[key] || 0) < max) {
			const cost = costFn(shopUpgrades[key] || 0);
			if (points < cost) break;
			points -= cost;
			shopUpgrades[key] = (shopUpgrades[key] || 0) + 1;
			n++;
		}
		// Generated code starts here on 2026-12-21T23:10:00Z:
	}
	// Generated code ends here on 2026-12-21T23:10:00Z:
	if (!n) return;
	// Generated code starts here on 2026-12-07T12:00:00Z:
	recalcShopDerivedStats();
	// Generated code ends here on 2026-12-07T12:00:00Z:
	recalcLuckMultiplier();
	updatePointsDisplay();
	updateShopUI();
	saveAllData();
}

const UPGRADE_DEFS = {
	luck: { cost: (l) => Math.floor(25 + l * l * 15), max: 100 },
	speed: { cost: (l) => Math.floor(50 + l * l * 55), max: 3 },
	pointMult: { cost: (l) => Math.floor(100 + l * l * 35), max: 10 },
	magnet: { cost: (l) => 500 + l * 1000, max: 5 },
	printer: { cost: (l) => 1000 + l * l * 500, max: Infinity },
	duplicate: { cost: (l) => 800 + l * l * 400, max: 10 },
};

// Generated code starts here on 2026-12-21T23:10:00Z:
// Cache full max-buy costs and use an exact closed-form for the unbounded printer upgrade.
const _fullMaxCostCache = new WeakMap();

function sumSquaresUpTo(n) {
	return n <= 0 ? 0 : (n * (n + 1) * (2 * n + 1)) / 6;
}

function printerCostSum(start, count) {
	if (count <= 0) return 0;
	const end = start + count - 1;
	return count * 1000 + 500 * (sumSquaresUpTo(end) - sumSquaresUpTo(start - 1));
}

function printerBulkAffordable(start, budget, want) {
	const limit = Number.isFinite(want) ? Math.max(0, Math.floor(want)) : Infinity;
	if (limit === 0) return { n: 0, total: 0 };
	if (Number.isFinite(limit)) {
		const full = printerCostSum(start, limit);
		if (full <= budget) return { n: limit, total: full };
	}
	const MAX_LEVELS = 1e7;
	let hi = 1;
	while (hi < limit && hi < MAX_LEVELS && printerCostSum(start, hi) <= budget) hi *= 2;
	if (hi > limit) hi = limit;
	if (hi > MAX_LEVELS) hi = MAX_LEVELS;
	let lo = 0;
	while (lo < hi) {
		const mid = Math.ceil((lo + hi) / 2);
		if (printerCostSum(start, mid) <= budget) lo = mid;
		else hi = mid - 1;
	}
	return { n: lo, total: printerCostSum(start, lo) };
}

function fullCostToMax(def, lvl) {
	if (lvl >= def.max) return 0;
	let map = _fullMaxCostCache.get(def);
	if (!map) {
		map = new Map();
		_fullMaxCostCache.set(def, map);
	}
	if (map.has(lvl)) return map.get(lvl);
	let total = 0;
	for (let l = lvl; l < def.max; l++) total += def.cost(l);
	map.set(lvl, total);
	return total;
}
// Generated code ends here on 2026-12-21T23:10:00Z:

// total cost of what a click would actually buy right now
function bulkPreview(key) {
	const def = UPGRADE_DEFS[key];
	const want = buyQty === 'max' ? Infinity : buyQty;
	let lvl = shopUpgrades[key] || 0;
	let budget = points;
	// Generated code starts here on 2026-12-21T23:10:00Z:
	if (key === 'printer') {
		const res = printerBulkAffordable(lvl, budget, want);
		if (res.n === 0) return { n: 0, total: lvl < def.max ? def.cost(lvl) : 0 };
		return { n: res.n, total: res.total };
	}
	if (Number.isFinite(def.max) && (want === Infinity || def.max - lvl <= want)) {
		const fullCost = fullCostToMax(def, lvl);
		if (budget >= fullCost) return { n: Math.max(0, def.max - lvl), total: fullCost };
	}
	// Generated code ends here on 2026-12-21T23:10:00Z:
	let total = 0;
	let n = 0;
	while (n < want && lvl < def.max) {
		const c = def.cost(lvl);
		if (budget < c) break;
		budget -= c;
		total += c;
		lvl++;
		n++;
	}
	// can't afford any: show the next single cost so the label isn't 0
	if (n === 0) return { n: 0, total: lvl < def.max ? def.cost(lvl) : 0 };
	return { n, total };
}

const _bind = (id, key, costFn, max) =>
	document.getElementById(id)?.addEventListener('click', () => bulkUpgrade(key, costFn, max));

_bind('buyLuckBtn', 'luck', (l) => Math.floor(25 + l * l * 15), 100);
_bind('buySpeedBtn', 'speed', (l) => Math.floor(50 + l * l * 55), 3);
_bind('buyPointBtn', 'pointMult', (l) => Math.floor(100 + l * l * 35), 10);
_bind('buyMagnetBtn', 'magnet', (l) => 500 + l * 1000, 5);
_bind('buyPrinterBtn', 'printer', (l) => 1000 + l * l * 500, Infinity);
_bind('buyDupeBtn', 'duplicate', (l) => 800 + l * l * 400, 10);

// roll sound
function playRollSound() {
	if (window.muteAll) return;
	const sound = window.rollSoundSetting || 'none';
	if (sound === 'none') return;
	try {
		const ctx = window.audioContext || new (window.AudioContext || window.webkitAudioContext)();
		window.audioContext = ctx;
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();
		osc.connect(gain);
		gain.connect(ctx.destination);
		const t = ctx.currentTime;
		if (sound === 'click') {
			osc.frequency.setValueAtTime(600, t);
			osc.frequency.exponentialRampToValueAtTime(300, t + 0.08);
			gain.gain.setValueAtTime(0.25, t);
			gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
			osc.start(t);
			osc.stop(t + 0.08);
		} else if (sound === 'whoosh') {
			osc.type = 'sawtooth';
			osc.frequency.setValueAtTime(150, t);
			osc.frequency.exponentialRampToValueAtTime(600, t + 0.25);
			gain.gain.setValueAtTime(0.15, t);
			gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
			osc.start(t);
			osc.stop(t + 0.25);
		} else if (sound === 'coin') {
			osc.frequency.setValueAtTime(1400, t);
			osc.frequency.setValueAtTime(1800, t + 0.04);
			gain.gain.setValueAtTime(0.25, t);
			gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
			osc.start(t);
			osc.stop(t + 0.18);
		}
	} catch (e) {}
}

// rolls since last rare
// Generated code starts here on 2026-11-04T00:00:00Z:
// Lazily cache DOM element and guard style.display to avoid repeated DOM element lookups and style invalidations on every roll.
let rollsSinceLastRare = 0;
let _rollsSinceRareEl = null;

function renderRollsSinceRare() {
	const thresh = window.rareThreshold ?? 1000;
	if (!_rollsSinceRareEl) _rollsSinceRareEl = document.getElementById('rollsSinceRare');
	if (!_rollsSinceRareEl) return;
	if (thresh > 0) {
		if (_rollsSinceRareEl.style.display !== 'block') {
			_rollsSinceRareEl.style.display = 'block';
		}
		const text = `rolls since last rare: ${rollsSinceLastRare}`;
		if (_rollsSinceRareEl.textContent !== text) _rollsSinceRareEl.textContent = text;
	} else {
		if (_rollsSinceRareEl.style.display !== 'none') {
			_rollsSinceRareEl.style.display = 'none';
		}
	}
}

function updateRollsSinceRare(rolledRarity, skipRender) {
	const thresh = window.rareThreshold ?? 1000;
	const denom = Plush.denomOf(rolledRarity);
	if (denom >= thresh) {
		rollsSinceLastRare = 0;
	} else {
		rollsSinceLastRare++;
	}
	if (!skipRender) renderRollsSinceRare();
}
// Generated code ends here on 2026-11-04T00:00:00Z:

function calculateRarityPoints(rarity) {
	const denom = Plush.denomOf(rarity);
	return Math.ceil(
		(denom / pointDivisor) *
			(window.Lategame ? window.Lategame.sellMult() : 1) *
			ShopX.val('haggler')
	);
}

// Generated code starts here on 2026-12-19T02:25:00Z:
// Cache the points readout element and avoid writing identical text on repeated updates.
let _pointsValueEl = null;
let _lastPointsText = null;
// Generated code starts here on 2026-12-23T00:00:00Z:
let _lastDispatchedPoints;
// Generated code ends here on 2026-12-23T00:00:00Z:

function updatePointsDisplay() {
	if (!_pointsValueEl) _pointsValueEl = document.getElementById('pointsValue');
	const text = formatNum(points);
	if (_pointsValueEl && _lastPointsText !== text) {
		_lastPointsText = text;
		_pointsValueEl.textContent = text;
	}
	// Generated code starts here on 2026-12-23T00:00:00Z:
	// Do not notify listeners when the value did not change; this avoids running
	// shop and lategame UI work for redundant update calls.
	if (_lastDispatchedPoints !== points) {
		_lastDispatchedPoints = points;
		document.dispatchEvent(new CustomEvent('pointsChanged', { detail: { points } }));
	}
	// Generated code ends here on 2026-12-23T00:00:00Z:
}
// Generated code ends here on 2026-12-19T02:25:00Z:

window.getPoints = function () {
	return points;
};

window.spendPoints = function (amount) {
	if (!Number.isFinite(amount) || amount < 1) {
		console.warn('[addon] spendPoints expects a positive integer, got:', amount);
		return false;
	}
	if (amount > points) return false;
	points -= amount;
	updatePointsDisplay();
	updateShopUI();
	saveAllData();
	return true;
};

window.awardPoints = function (amount) {
	if (!Number.isFinite(amount) || amount < 1) {
		console.warn('[addon] awardPoints expects a positive integer, got:', amount);
		return false;
	}
	points += amount;
	updatePointsDisplay();
	updateShopUI();
	saveAllData();
	return true;
};

const SHOP_ROWS = [
	{ key: 'luck', level: 'luckLevel', cost: 'luckCost', btn: 'buyLuckBtn', pips: null },
	{ key: 'speed', level: 'speedLevel', cost: 'speedCost', btn: 'buySpeedBtn', pips: 'speedPips' },
	{
		key: 'pointMult',
		level: 'pointLevel',
		cost: 'pointCost',
		btn: 'buyPointBtn',
		pips: 'pointPips',
	},
	{
		key: 'magnet',
		level: 'magnetLevel',
		cost: 'magnetCost',
		btn: 'buyMagnetBtn',
		pips: 'magnetPips',
	},
	{ key: 'printer', level: 'printerLevel', cost: 'printerCost', btn: 'buyPrinterBtn', pips: null },
	{ key: 'duplicate', level: 'dupeLevel', cost: 'dupeCost', btn: 'buyDupeBtn', pips: 'dupePips' },
];

const shopExtraBox = document.getElementById('extraUpgrades');
if (shopExtraBox) {
	ShopX.build(shopExtraBox).forEach((r) => {
		UPGRADE_DEFS[r.key] = { cost: r.cost, max: r.max };
		SHOP_ROWS.push(r.row);
		document
			.getElementById(r.row.btn)
			.addEventListener('click', () => bulkUpgrade(r.key, r.cost, r.max));
	});
}

// Generated code starts here on 2026-12-19T02:25:00Z:
// Cache per-row DOM references, preview results, and last rendered values so repeated shop updates skip redundant lookups and DOM writes.
const _shopRowCache = new WeakMap();
let _luckBarFillEl = null;
let _lastLuckBarWidth = null;

function getShopRowCache(row) {
	let cache = _shopRowCache.get(row);
	if (!cache) {
		cache = {};
		_shopRowCache.set(row, cache);
	}
	return cache;
}

function updateShopUI() {
	for (const row of SHOP_ROWS) {
		const def = UPGRADE_DEFS[row.key];
		const lvl = shopUpgrades[row.key] || 0;
		const maxed = lvl >= def.max;
		const singleCost = maxed ? 0 : def.cost(lvl);
		const cache = getShopRowCache(row);

		if (cache.previewPoints !== points || cache.previewLvl !== lvl || cache.previewQty !== buyQty) {
			cache.preview = bulkPreview(row.key);
			cache.previewPoints = points;
			cache.previewLvl = lvl;
			cache.previewQty = buyQty;
		}
		const preview = cache.preview;

		if (!cache.levelEl) cache.levelEl = document.getElementById(row.level);
		if (cache.levelEl && cache.lastLvl !== lvl) {
			cache.lastLvl = lvl;
			cache.levelEl.textContent = lvl;
		}

		if (!cache.costEl) cache.costEl = document.getElementById(row.cost);
		const costText = maxed ? 'max' : formatNum(preview.total);
		if (cache.costEl && cache.lastCostText !== costText) {
			cache.lastCostText = costText;
			cache.costEl.textContent = costText;
		}

		if (!cache.btnEl) cache.btnEl = document.getElementById(row.btn);
		if (cache.btnEl) {
			const btnText = maxed
				? 'maxed'
				: `upgrade x${preview.n || 1} (${formatNum(preview.total)} pts)`;
			if (cache.lastBtnText !== btnText) {
				cache.lastBtnText = btnText;
				cache.btnEl.textContent = btnText;
			}
			// disabled only depends on whether one level is affordable
			const disabled = maxed || points < singleCost;
			if (cache.lastBtnDisabled !== disabled) {
				cache.lastBtnDisabled = disabled;
				cache.btnEl.disabled = disabled;
			}
		}

		if (row.pips) {
			if (!cache.pipsEl) cache.pipsEl = document.getElementById(row.pips);
			if (cache.pipsEl && cache.lastPipsLvl !== lvl) {
				if (!cache.pips) cache.pips = cache.pipsEl.querySelectorAll('.level-pip');
				cache.pips.forEach((pip, i) => {
					pip.classList.toggle('on', i < lvl);
				});
				cache.lastPipsLvl = lvl;
			}
		}

		if (row.bar) {
			if (!cache.barEl) cache.barEl = document.getElementById(row.bar);
			const width = (lvl / def.max) * 100 + '%';
			if (cache.barEl && cache.lastBarWidth !== width) {
				cache.lastBarWidth = width;
				cache.barEl.style.width = width;
			}
		}
		if (row.now) {
			if (!cache.nowEl) cache.nowEl = document.getElementById(row.now);
			if (cache.nowEl) {
				const t = 'now: ' + ShopX.describe(row.key, lvl);
				if (cache.nowEl.textContent !== t) cache.nowEl.textContent = t;
			}
		}
	}

	if (!_luckBarFillEl) _luckBarFillEl = document.getElementById('luckBarFill');
	if (_luckBarFillEl) {
		const width = ((shopUpgrades.luck || 0) / UPGRADE_DEFS.luck.max) * 100 + '%';
		if (_lastLuckBarWidth !== width) {
			_lastLuckBarWidth = width;
			_luckBarFillEl.style.width = width;
		}
	}
}
// Generated code ends here on 2026-12-19T02:25:00Z:

// Generated code starts here on 2026-12-07T12:00:00Z:
// Register the points listener exactly once. Calling addEventListener inside updateShopUI re-registered
// the same handler on every points change, doubling the listener count each time and eventually
// freezing the page.
document.addEventListener('pointsChanged', updateShopUI);
// Generated code ends here on 2026-12-07T12:00:00Z:

// Generated code starts here on 2026-12-21T23:10:00Z:
// Cache potion count elements and skip redundant text writes.
const _potionCountEls = new Map();
const _potionCountLast = new Map();

function updatePotionUI() {
	for (const [key, count] of Object.entries(playerPotions)) {
		let countEl = _potionCountEls.get(key);
		if (!countEl || !countEl.isConnected) {
			countEl = document.getElementById(`potion-${key}-count`);
			if (countEl) {
				_potionCountEls.set(key, countEl);
				_potionCountLast.delete(key);
			} else continue;
		}
		if (_potionCountLast.get(key) === count) continue;
		_potionCountLast.set(key, count);
		countEl.textContent = count;
	}
}
// Generated code ends here on 2026-12-21T23:10:00Z:

function countSaved(n) {
	const chance = ShopX.val('potionSaver');
	if (chance <= 0) return 0;
	if (n > 5000) return Math.floor(n * chance);
	let saved = 0;
	for (let i = 0; i < n; i++) if (Plush.float() < chance) saved++;
	return saved;
}

function usePotion(potionType) {
	const data = potionData[potionType];
	if (!data) return;
	const owned = playerPotions[potionType] || 0;
	if (owned <= 0) {
		window.showAlert(`you don't have any ${data.name} potions!`);
		return;
	}
	const n = buyQty === 'max' ? owned : Math.min(buyQty, owned);
	const used = n - countSaved(n);

	if (potionType === 'duplicate') {
		const perPotion = ShopX.val('dupeRolls');
		duplicateRollsLeft += perPotion * n;
		playerPotions[potionType] -= used;
		updatePotionUI();
		updateActivePotionsDisplay();
		// Generated code starts here on 2026-12-19T23:38:09Z:
		// Update the luck breakdown so the duplicate rolls count shows right away.
		updateLuckDisplay();
		// Generated code ends here on 2026-12-19T23:38:09Z:
		saveAllData();
		showAnomalyPopup(`+${perPotion * n} duplicate rolls!`);
		return;
	}

	activePotions.push({
		type: potionType,
		endTime: buffNow() + data.duration * ShopX.val('potionDuration'),
		multiplier:
			Math.round((1 + Math.sqrt(n) * (data.mult - 1) * ShopX.val('potionPotency')) * 100) / 100,
	});
	playerPotions[potionType] -= used;
	recalcPotionLuck();
	updatePotionUI();
	updateActivePotionsDisplay();
	saveAllData();
	showAnomalyPopup(`${n}x ${data.name} activated!`);
}
window.usePotion = usePotion;

function recalcPotionLuck(now = Date.now()) {
	// Generated code starts here on 2026-12-07T13:10:00Z:
	// Background catch-up simulates rolls at past timestamps; use that timestamp instead of wall time
	// so a potion is not expired before it actually ran out in the simulated timeline.
	const at = Number.isFinite(now) ? now : Date.now();
	// Generated code ends here on 2026-12-07T13:10:00Z:
	if (activePotions.length === 0 && potionLuckMultiplier === 1) return;
	// Generated code starts here on 2026-12-23T00:00:00Z:
	const previousMultiplier = potionLuckMultiplier;
	const hadPotions = activePotions.length > 0;
	// Generated code ends here on 2026-12-23T00:00:00Z:
	potionLuckMultiplier = 1;
	if (!buffsPaused) {
		if (!isCutscenePlaying) activePotions = activePotions.filter((p) => p.endTime > at);
		activePotions.forEach((p) => {
			potionLuckMultiplier += p.multiplier - 1;
		});
	}
	// Generated code starts here on 2026-12-23T00:00:00Z:
	// The 1s tick calls this constantly; only recompute full luck when a potion
	// expired or the potion multiplier changed.
	if (potionLuckMultiplier !== previousMultiplier || (hadPotions && activePotions.length === 0)) {
		recalcLuckMultiplier();
	}
	// Generated code ends here on 2026-12-23T00:00:00Z:
	updateActivePotionsDisplay();
}
// Generated code ends here on 2026-10-21T03:15:00Z:

function buffNow() {
	return buffsPaused ? pauseStartedAt : Date.now();
}

function potionTimerText(p) {
	const left = Math.ceil((p.endTime - buffNow()) / 1000);
	return buffsPaused ? `${left}s (paused)` : `${left}s remaining`;
}

function setBuffsPaused(paused) {
	paused = !!paused;
	if (paused === buffsPaused) return;
	if (paused) {
		// Generated code starts here on 2026-12-09T00:00:00Z:
		pauseStartedAt = Date.now();
		// Expired potions must not be frozen into an indefinitely active paused state.
		activePotions = activePotions.filter((p) => p.endTime > pauseStartedAt);
		// Generated code ends here on 2026-12-09T00:00:00Z:
		buffsPaused = true;
	} else {
		// Generated code starts here on 2026-12-09T00:00:00Z:
		const gap = Math.max(0, Date.now() - pauseStartedAt);
		pauseStartedAt = 0;
		// Generated code ends here on 2026-12-09T00:00:00Z:
		buffsPaused = false;
		activePotions.forEach((p) => {
			p.endTime += gap;
		});
		if (luckBoostActive) {
			luckBoostEndTime += gap;
			localStorage.setItem(LUCK_KEY, JSON.stringify({ active: true, endTime: luckBoostEndTime }));
		}
	}
	recalcPotionLuck();
	recalcLuckMultiplier();
	updateActivePotionsDisplay();
	updateLuckTimer();
	saveAllData();
}
window.setBuffsPaused = setBuffsPaused;

// Lazily cache DOM elements and update textContent on active potion list items in-place to prevent DOM churn and redundant style setter calls on periodic timer ticks.
let _activePotionsDisplayEl = null;
let _activePotionsListEl = null;

function updateActivePotionsDisplay() {
	if (!_activePotionsDisplayEl)
		_activePotionsDisplayEl = document.getElementById('activePotionsDisplay');
	if (!_activePotionsListEl) _activePotionsListEl = document.getElementById('activePotionsList');

	if (!_activePotionsDisplayEl || !_activePotionsListEl) return;

	if (activePotions.length === 0 && duplicateRollsLeft === 0) {
		if (_activePotionsDisplayEl.style.display !== 'none') {
			_activePotionsDisplayEl.style.display = 'none';
		}
		return;
	}

	if (_activePotionsDisplayEl.style.display !== 'block') {
		_activePotionsDisplayEl.style.display = 'block';
	}

	const totalItems = activePotions.length + (duplicateRollsLeft > 0 ? 1 : 0);
	const children = _activePotionsListEl.children;

	if (children.length === totalItems) {
		for (let i = 0; i < activePotions.length; i++) {
			const p = activePotions[i];
			const data = potionData[p.type];
			const icon = data?.icon || 'trophy';
			// Generated code starts here on 2026-12-21T23:40:00Z:
			// Coerce the stored multiplier so it cannot inject markup into innerHTML.
			const rawMult = Number(p.multiplier ?? data?.mult ?? 1);
			const mult = Number.isFinite(rawMult) ? rawMult : 1;
			// Generated code ends here on 2026-12-21T23:40:00Z:
			const nameStr = `${potionIconMarkup(icon)} ${mult}x luck`;
			const timerStr = potionTimerText(p);

			const div = children[i];
			const nameEl = div.children[0];
			const timerEl = div.children[1];

			// Generated code starts here on 2026-12-23T00:00:00Z:
			// Cache the last markup string instead of serializing innerHTML every tick.
			if (nameEl && nameEl._htmlCache !== nameStr) {
				nameEl._htmlCache = nameStr;
				nameEl.innerHTML = nameStr;
			}
			// Generated code ends here on 2026-12-23T00:00:00Z:
			if (timerEl && timerEl.textContent !== timerStr) timerEl.textContent = timerStr;
		}

		if (duplicateRollsLeft > 0) {
			const div = children[activePotions.length];
			const nameEl = div.children[0];
			const timerEl = div.children[1];
			const nameStr = `${potionIconMarkup('mask')} duplicate`;
			const timerStr = `${duplicateRollsLeft} rolls left`;

			// Generated code starts here on 2026-12-23T00:00:00Z:
			if (nameEl && nameEl._htmlCache !== nameStr) {
				nameEl._htmlCache = nameStr;
				nameEl.innerHTML = nameStr;
			}
			// Generated code ends here on 2026-12-23T00:00:00Z:
			if (timerEl && timerEl.textContent !== timerStr) timerEl.textContent = timerStr;
		}
		return;
	}

	_activePotionsListEl.innerHTML = '';
	const fragment = document.createDocumentFragment();

	activePotions.forEach((p) => {
		const data = potionData[p.type];
		const icon = data?.icon || 'trophy';
		// Generated code starts here on 2026-12-21T23:40:00Z:
		// Coerce the stored multiplier so it cannot inject markup into innerHTML.
		const rawMult = Number(p.multiplier ?? data?.mult ?? 1);
		const mult = Number.isFinite(rawMult) ? rawMult : 1;
		// Generated code ends here on 2026-12-21T23:40:00Z:

		const div = document.createElement('div');
		div.className = 'active-potion';

		const nameDiv = document.createElement('div');
		nameDiv.className = 'active-potion-name';
		// Generated code starts here on 2026-12-23T00:00:00Z:
		nameDiv._htmlCache = `${potionIconMarkup(icon)} ${mult}x luck`;
		nameDiv.innerHTML = nameDiv._htmlCache;
		// Generated code ends here on 2026-12-23T00:00:00Z:

		const timerDiv = document.createElement('div');
		timerDiv.className = 'active-potion-timer';
		timerDiv.textContent = potionTimerText(p);

		div.appendChild(nameDiv);
		div.appendChild(timerDiv);
		fragment.appendChild(div);
	});

	if (duplicateRollsLeft > 0) {
		const div = document.createElement('div');
		div.className = 'active-potion';

		const nameDiv = document.createElement('div');
		nameDiv.className = 'active-potion-name';
		// Generated code starts here on 2026-12-23T00:00:00Z:
		nameDiv._htmlCache = `${potionIconMarkup('mask')} duplicate`;
		nameDiv.innerHTML = nameDiv._htmlCache;
		// Generated code ends here on 2026-12-23T00:00:00Z:

		const timerDiv = document.createElement('div');
		timerDiv.className = 'active-potion-timer';
		timerDiv.textContent = `${duplicateRollsLeft} rolls left`;

		div.appendChild(nameDiv);
		div.appendChild(timerDiv);
		fragment.appendChild(div);
	}

	_activePotionsListEl.appendChild(fragment);
}

// Icons load after main.js, so refresh saved active potion rows once they are ready.
document.addEventListener('authsrng:iconsUpdated', () => {
	updateActivePotionsDisplay();
});
// Update potion timers
// Deferred past script evaluation: the 1s interval can otherwise tick while
// the script is still loading and hit `let` declarations below in their
// temporal dead zone (isCutscenePlaying, globalLuckMultiplier, ...).
setTimeout(() => {
	setInterval(() => {
		// Generated code starts here on 2026-12-19T02:25:00Z:
		if (document.hidden) return;
		// Generated code ends here on 2026-12-19T02:25:00Z:
		recalcPotionLuck(); // handles filter + multiplier reset internally
		// Generated code starts here on 2026-12-23T00:00:00Z:
		// recalcPotionLuck already refreshes the display while potions are active.
		if (activePotions.length === 0) updateActivePotionsDisplay();
		// Generated code ends here on 2026-12-23T00:00:00Z:
	}, 1000);
}, 0);

function buyPotion(type) {
	const data = potionData[type];
	if (!data) return;
	const want = buyQty === 'max' ? Infinity : buyQty;
	const unit = Math.max(1, Math.floor(data.cost * ShopX.val('potionDiscount')));
	const n = Math.min(want, Math.floor(points / unit));
	if (n < 1) {
		window.showAlert(`not enough points for ${data.name}!`);
		return;
	}
	points -= unit * n;
	playerPotions[type] = (playerPotions[type] || 0) + n;
	updatePointsDisplay();
	updateShopUI();
	updatePotionUI();
	saveAllData();
}

// Make functions global
window.buyPotion = buyPotion;
window.usePotion = usePotion;

function showConfirmModal(title, text, onConfirm) {
	const modal = document.getElementById('confirmModal');
	const modalTitle = document.getElementById('modalTitle');
	const modalText = document.getElementById('modalText');
	const confirmBtn = document.getElementById('modalConfirm');
	const cancelBtn = document.getElementById('modalCancel');

	if (!modal || !modalTitle || !modalText || !confirmBtn || !cancelBtn) return;

	modalTitle.textContent = title;
	modalText.textContent = text;
	modal.style.display = 'flex';

	const newConfirmBtn = confirmBtn.cloneNode(true);
	const newCancelBtn = cancelBtn.cloneNode(true);
	confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
	cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);

	// clear any leftover handler from a previous invocation
	if (modal._bgClickHandler) {
		modal.removeEventListener('click', modal._bgClickHandler);
		modal._bgClickHandler = null;
	}

	const close = () => {
		modal.style.display = 'none';
		if (modal._bgClickHandler) {
			modal.removeEventListener('click', modal._bgClickHandler);
			modal._bgClickHandler = null;
		}
	};

	newConfirmBtn.addEventListener('click', () => {
		close();
		onConfirm();
	});
	newCancelBtn.addEventListener('click', close);

	const bgClickHandler = (e) => {
		if (e.target === modal) close();
	};
	modal._bgClickHandler = bgClickHandler;
	modal.addEventListener('click', bgClickHandler);
}

function anomalyLuckMult() {
	return 1 + anomaliesUsed * ShopX.val('anomalyResonance');
}

let globalLuckMultiplier = 1;

// Generated code starts here on 2026-12-07T12:00:00Z:
// Single source of truth for the values derived from core shop upgrade levels. Anything that
// changes those levels (loading, resetting, the dealer taking a level away) must refresh them.
function recalcShopDerivedStats() {
	shopLuckMultiplier = 1 + shopUpgrades.luck * 0.1;
	const baseRollSpeed = Math.max(0.25, 1.0 - shopUpgrades.speed * 0.2);
	const cardsSpeedBonus =
		typeof window.getCardsRollSpeedBonus === 'function' ? window.getCardsRollSpeedBonus() : 0;
	rollSpeed = Math.max(0.25, baseRollSpeed * (1 - cardsSpeedBonus));
	pointDivisor = Math.max(1.0, 3.0 - shopUpgrades.pointMult * 0.2);
}
// Generated code ends here on 2026-12-07T12:00:00Z:

function recalcLuckMultiplier() {
	shopLuckMultiplier = 1 + shopUpgrades.luck * 0.1;
	const anomalyMult = anomalyLuckMult();
	const starmapMult =
		typeof window.getStarmapLuckBonus === 'function' ? window.getStarmapLuckBonus() : 1;
	const runeTripMult =
		typeof window.getRuneTripleLuckMultiplier === 'function'
			? window.getRuneTripleLuckMultiplier()
			: 1;
	const runeGiftMult =
		typeof window.getRuneGiftLuckMultiplier === 'function' ? window.getRuneGiftLuckMultiplier() : 1;
	const runeCloverMult =
		typeof window.getRuneDoubleCloverLuckMultiplier === 'function'
			? window.getRuneDoubleCloverLuckMultiplier()
			: 1;
	globalLuckMultiplier =
		shopLuckMultiplier * anomalyMult * starmapMult * runeTripMult * runeGiftMult * runeCloverMult;
	if (luckBoostActive && !buffsPaused) globalLuckMultiplier *= ShopX.val('boostPower');
	globalLuckMultiplier *= potionLuckMultiplier;
	globalLuckMultiplier *= ShopX.val('luckMult');
	if (window.Lategame) globalLuckMultiplier = window.Lategame.applyLuck(globalLuckMultiplier);
	const cap = window.luckCap || 0;
	luckWasCapped = cap > 0 && globalLuckMultiplier > cap;
	if (luckWasCapped) globalLuckMultiplier = cap;
	// Generated code starts here on 2026-12-19T02:15:46Z:
	// The custom cursor script reads the luck value from window.
	window.globalLuckMultiplier = globalLuckMultiplier;
	// Generated code ends here on 2026-12-19T02:15:46Z:
	updateLuckDisplay();
}

// Generated code starts here on 2026-11-15T00:00:00Z:
// Lazily cache DOM element references and guard text node updates to prevent redundant DOM queries and style/layout invalidations on repeat luck updates.
let _luckEl = null;
let _breakdownEl = null;

function updateLuckDisplay() {
	if (!_luckEl) _luckEl = document.getElementById('luckMultiplier');
	if (!_breakdownEl) _breakdownEl = document.getElementById('luckBreakdown');
	if (!_luckEl || !_breakdownEl) return;

	const luckText = `luck multiplier: ${formatMult(globalLuckMultiplier)}x`;
	if (_luckEl.textContent !== luckText) {
		_luckEl.textContent = luckText;
	}

	const parts = [];
	if (anomaliesUsed > 0) {
		// Generated code starts here on 2026-12-07T12:00:00Z:
		const anomalyMult = 1 + anomaliesUsed * ShopX.val('anomalyResonance');
		// Generated code ends here on 2026-12-07T12:00:00Z:
		parts.push(`anomalies: ${formatMult(anomalyMult)}x (${anomaliesUsed} consumed)`);
	}
	if (shopUpgrades.luck > 0)
		parts.push(`shop: ${formatMult(shopLuckMultiplier)}x (level ${shopUpgrades.luck})`);
	// Generated code starts here on 2026-12-07T12:00:00Z:
	if (luckBoostActive) parts.push(`boost: ${formatMult(ShopX.val('boostPower'))}x (active)`);
	// Generated code ends here on 2026-12-07T12:00:00Z:
	if (potionLuckMultiplier > 1) parts.push(`potions: ${formatMult(potionLuckMultiplier)}x`);
	if (duplicateRollsLeft > 0) parts.push(`duplicate: ${duplicateRollsLeft} rolls left`);
	if (buffsPaused) parts.push('buffs paused');
	if (luckWasCapped) parts.push(`capped at ${formatMult(globalLuckMultiplier)}x`);

	// starmap bonus
	const starmapMult =
		typeof window.getStarmapLuckBonus === 'function' ? window.getStarmapLuckBonus() : 1;
	if (starmapMult > 1) {
		// Generated code starts here on 2026-12-21T13:30:00Z:
		let constCount = 0;
		if (typeof window.getStarmapConstellationsCount === 'function') {
			constCount = window.getStarmapConstellationsCount();
		} else {
			try {
				const parsed = JSON.parse(localStorage.getItem('starmapData') || '{}');
				constCount = parsed?.constellations?.length || 0;
			} catch (_) {}
		}
		// Generated code ends here on 2026-12-21T13:30:00Z:
		parts.push(`starmap: +${formatMult(starmapMult - 1)}x (${constCount} constellations)`);
	}

	if (window.Lategame) parts.push(...window.Lategame.breakdown());

	const breakdownText = parts.length ? parts.join(' • ') : 'base luck (no modifiers active)';
	if (_breakdownEl.textContent !== breakdownText) {
		_breakdownEl.textContent = breakdownText;
	}
}
// Generated code ends here on 2026-11-15T00:00:00Z:

let luckBoostActive = false;
let luckBoostEndTime = 0;
let luckInterval = null;

const LUCK_KEY = 'luckBoostState';

let totalRolls = 0;
const inventoryData = new Map();
const achievementsUnlocked = new Set();

const backgroundMusic = new Audio();
backgroundMusic.preload = 'none';
backgroundMusic.loop = true;
backgroundMusic.volume = 0.3;

const runId = Math.floor(Math.random() * 1e10);

const playtimeKey = 'totalPlaytime';
let storedSeconds = parseInt(localStorage.getItem(playtimeKey)) || 0;
let sessionStart = Date.now();

function formatTimeDisplay(seconds) {
	const h = Math.floor(seconds / 3600);
	const m = Math.floor((seconds % 3600) / 60);
	const s = seconds % 60;
	return [h > 0 ? `${h}h` : '', m > 0 ? `${m}m` : '', `${s}s`].filter(Boolean).join(' ');
}

// Generated code starts here on 2026-04-02T12:00:00Z:
/**
 * Calculates total playtime in seconds by adding active session duration to `storedSeconds`.
 *
 * `window.totalSeconds` is exposed via `Object.defineProperty` as a getter-only property
 * mapping to this function. Direct assignment to `totalSeconds = x` will fail or be ignored.
 * To update playtime, modify `storedSeconds` or call `flushPlaytime()`.
 *
 * @returns {number} Current total playtime in seconds.
 */
// Generated code ends here on 2026-04-02T12:00:00Z:
function getCurrentTotalSeconds() {
	return storedSeconds + Math.floor((Date.now() - sessionStart) / 1000);
}

window.getCurrentTotalSeconds = getCurrentTotalSeconds;
Object.defineProperty(window, 'totalSeconds', {
	get: getCurrentTotalSeconds,
	configurable: true,
	enumerable: true,
});

function flushPlaytime() {
	storedSeconds = getCurrentTotalSeconds();
	sessionStart = Date.now();
	// Generated code starts here on 2026-12-21T23:10:00Z:
	if (localStorage.getItem(playtimeKey) !== String(storedSeconds))
		localStorage.setItem(playtimeKey, storedSeconds);
	// Generated code ends here on 2026-12-21T23:10:00Z:
}

// Generated code starts here on 2026-11-08T00:00:00Z:
// Lazily cache DOM element reference, guard scalar state updates, skip background tab renders,
// and remove flushPlaytime from the 1s interval to avoid 3,600 synchronous localStorage.setItem calls/hr.
let _playtimeDisplayEl = null;
let _lastPlaytimeSecs = -1;

function updatePlaytimeDisplay() {
	if (document.hidden) return;
	const secs = getCurrentTotalSeconds();
	if (secs === _lastPlaytimeSecs) return;
	_lastPlaytimeSecs = secs;

	if (!_playtimeDisplayEl) {
		_playtimeDisplayEl = document.getElementById('playtimeDisplay');
	}
	if (_playtimeDisplayEl) {
		_playtimeDisplayEl.textContent = 'total playtime: ' + formatTimeDisplay(secs);
	}
}

updatePlaytimeDisplay();

setInterval(() => {
	updatePlaytimeDisplay();
}, 1000);
// Generated code ends here on 2026-11-08T00:00:00Z:

let isCutscenePlaying = false;
let cutsceneStartedAt = 0;

function showCutsceneCaption(overlay, rarityName) {
	let cap = overlay.querySelector('.cutscene-caption');
	if (!cap) {
		cap = document.createElement('div');
		cap.className = 'cutscene-caption';
		const name = document.createElement('div');
		name.className = 'cutscene-caption-name';
		const sub = document.createElement('div');
		sub.className = 'cutscene-caption-sub';
		const hint = document.createElement('div');
		hint.className = 'cutscene-caption-hint';
		hint.textContent = 'click or press esc to skip!';
		cap.append(name, sub, hint);
		overlay.appendChild(cap);
	}
	const r = rarities.find((x) => x.name === rarityName);
	cap.children[0].textContent = rarityName;
	cap.children[1].textContent = r ? `1/${Plush.denomOf(r).toLocaleString()}` : '';
}

// Generated code starts here on 2026-12-19T23:38:09Z:
let _cutsceneCustomGainValue = null;
// Generated code ends here on 2026-12-19T23:38:09Z:

function playCutscene(rarityName, callback) {
	const videoUrl = cutsceneMap[rarityName];
	if (!videoUrl) {
		callback();
		return;
	}

	isCutscenePlaying = true;
	cutsceneStartedAt = Date.now();
	rollBtn.disabled = true;
	rollQueued = false;

	const wasBackgroundMusicPlaying = !backgroundMusic.paused;
	backgroundMusic.pause();
	// Generated code starts here on 2026-12-19T23:38:09Z:
	// Mute custom music during the cutscene so it does not mix with the video audio.
	_cutsceneCustomGainValue =
		window.customAudioSource && window.customAudioGain ? window.customAudioGain.gain.value : null;
	if (_cutsceneCustomGainValue !== null) window.customAudioGain.gain.value = 0;
	// Generated code ends here on 2026-12-19T23:38:09Z:

	const overlay = document.getElementById('cutsceneOverlay');
	const video = document.getElementById('cutsceneVideo');
	showCutsceneCaption(overlay, rarityName);

	let armedAt = Date.now() + 3000;
	let lastInput = Date.now();
	let finished = false;

	const onSkip = () => {
		const now = Date.now();
		const idle = now - lastInput;
		lastInput = now;
		if (now >= armedAt && idle > 500) finish();
	};
	const onKey = (e) => {
		if (e.key !== 'Escape') return;
		e.preventDefault();
		e.stopImmediatePropagation();
		if (!e.repeat && Date.now() >= armedAt) finish();
	};
	const finish = () => {
		if (finished) return;
		finished = true;
		video.onended = null;
		video.onerror = null;
		video.onplaying = null;
		overlay.removeEventListener('pointerdown', onSkip);
		document.removeEventListener('keydown', onKey, true);
		endCutscene(overlay, callback, wasBackgroundMusicPlaying);
	};

	video.onplaying = () => {
		armedAt = Math.min(armedAt, Date.now() + 700);
	};
	video.onended = finish;
	video.onerror = () => {
		console.error('video failed to load');
		finish();
	};
	overlay.addEventListener('pointerdown', onSkip);
	document.addEventListener('keydown', onKey, true);

	video.muted = !!window.muteAll;
	video.src = videoUrl;
	overlay.classList.add('active');

	setTimeout(() => {
		if (finished) return;
		video.play().catch((err) => {
			console.error('Video playback failed:', err);
			finish();
		});
	}, 100);
}

function endCutscene(overlay, callback, wasBackgroundMusicPlaying) {
	overlay.classList.add('fadeout');

	setTimeout(() => {
		overlay.classList.remove('active', 'fadeout');
		const video = document.getElementById('cutsceneVideo');
		video.pause();
		video.removeAttribute('src');
		video.load();
		// Generated code starts here on 2026-12-19T23:38:09Z:
		// Restore custom music volume after the cutscene.
		if (_cutsceneCustomGainValue !== null && window.customAudioGain) {
			try {
				window.customAudioGain.gain.value = _cutsceneCustomGainValue;
			} catch (_) {}
			_cutsceneCustomGainValue = null;
		}
		// Generated code ends here on 2026-12-19T23:38:09Z:

		const pausedFor = Date.now() - cutsceneStartedAt;
		if (luckBoostActive) {
			luckBoostEndTime += pausedFor;
			localStorage.setItem(LUCK_KEY, JSON.stringify({ active: true, endTime: luckBoostEndTime }));
		}
		activePotions.forEach((p) => {
			p.endTime += pausedFor;
		});
		isCutscenePlaying = false;
		recalcPotionLuck();
		updateActivePotionsDisplay();
		updateLuckTimer();

		callback();

		const isMuted = checkMuteSettings();
		if (!isMuted && wasBackgroundMusicPlaying) {
			backgroundMusic.play().catch(() => {});
		}
	}, 500);
}

const achievementsList = [
	{
		id: 'roller',
		name: 'Roller',
		subtitle: 'Get 100 Rolls',
		check: () => totalRolls >= 100,
	},
	{
		id: 'gambler',
		name: 'Gambler',
		subtitle: 'Get 200 Rolls',
		check: () => totalRolls >= 200,
	},
	{
		id: 'discordMod',
		name: 'Discord Mod',
		subtitle: 'Get 300 Rolls',
		check: () => totalRolls >= 300,
	},
	{
		id: 'touchGrass',
		name: 'Touch Grass Please',
		subtitle: 'Get 400 Rolls',
		check: () => totalRolls >= 400,
	},
	{
		id: 'addicted',
		name: 'Addicted',
		subtitle: 'Get 500 Rolls',
		check: () => totalRolls >= 500,
	},
	{
		id: 'insane',
		name: 'Insane',
		subtitle: 'Get 600 Rolls',
		check: () => totalRolls >= 600,
	},
	{
		id: 'joel',
		name: 'Joel',
		subtitle: 'Get 700 Rolls',
		check: () => totalRolls >= 700,
	},
	{
		id: 'crazyAddicted',
		name: 'Crazy Addicted',
		subtitle: 'Get 800 Rolls',
		check: () => totalRolls >= 800,
	},
	{
		id: 'funkyTown',
		name: 'Funky Town',
		subtitle: 'Get 900 Rolls',
		check: () => totalRolls >= 900,
	},
	{
		id: 'outsideTime',
		name: "It's Outside Time Now",
		subtitle: 'Get 1000 Rolls',
		check: () => totalRolls >= 1000,
	},
	{
		id: 'actually-addicted',
		name: 'Actually Addicted',
		subtitle: 'Get 5000 Rolls',
		check: () => totalRolls >= 5000,
	},
	{
		id: 'what',
		name: '..what',
		subtitle: 'Get 7000 Rolls',
		check: () => totalRolls >= 7000,
	},
	{
		id: 'devoted',
		name: 'Devoted',
		subtitle: 'Get 10000 Rolls',
		check: () => totalRolls >= 10000,
	},
	{
		id: 'get-a-job',
		name: 'get a job',
		subtitle: 'Get 15000 Rolls',
		check: () => totalRolls >= 15000,
	},
	{
		id: 'genuinely-insane',
		name: 'Genuinely Insane',
		subtitle: 'Get 25000 Rolls',
		check: () => totalRolls >= 25000,
	},
	{
		id: 'roll-factory',
		name: 'Roll Factory',
		subtitle: 'Get 30000 Rolls',
		check: () => totalRolls >= 30000,
	},
	{
		id: 'just-one-more-roll',
		name: 'Just One More Roll',
		subtitle: 'Get 50000 Rolls',
		check: () => totalRolls >= 50000,
	},
	{
		id: 'got-no-life',
		name: 'Got No LIfe',
		subtitle: 'Get 70000 Rolls',
		check: () => totalRolls >= 70000,
	},
	{
		id: 'introverted',
		name: 'Introverted',
		subtitle: 'Get 150000 Rolls',
		check: () => totalRolls >= 150000,
	},
	{
		id: 'holy-hell',
		name: 'HOLY HELL',
		subtitle: 'Get 500000 Rolls',
		check: () => totalRolls >= 500000,
	},
	{
		id: 'dude',
		name: 'dude',
		subtitle: 'Get 1000000 Rolls',
		check: () => totalRolls >= 1000000,
	},
	{
		id: 'please-just-stop',
		name: 'PLEASE JUST STOP',
		subtitle: 'Get 5000000 Rolls',
		check: () => totalRolls >= 5000000,
	},
	{
		id: 'you-will-pay',
		name: 'you will pay',
		subtitle: 'Get 10000000 Rolls',
		check: () => totalRolls >= 10000000,
	},
	{
		id: 'startingOut',
		name: 'Starting Out',
		subtitle: 'Get A Rarity Under 1/70',
		check: (rarity) => rarity && Plush.denomOf(rarity) < 70,
	},
	{
		id: 'lucky',
		name: 'Lucky',
		subtitle: 'Get A Rarity Above 1/70',
		check: (rarity) => rarity && Plush.denomOf(rarity) >= 70,
	},
	{
		id: 'spammin',
		name: 'Spammin',
		subtitle: 'Get A Rarity Above 1/300',
		check: (rarity) => rarity && Plush.denomOf(rarity) >= 300,
	},
	{
		id: 'leftHanded',
		name: 'Left Handed',
		subtitle: 'Get A Rarity Above 1/600',
		check: (rarity) => rarity && Plush.denomOf(rarity) >= 600,
	},
	{
		id: 'insanelyLucky',
		name: 'Insanely Lucky',
		subtitle: 'Get A Rarity Above 1/800',
		check: (rarity) => rarity && Plush.denomOf(rarity) >= 800,
	},
	{
		id: 'jackpot',
		name: 'Jackpot',
		subtitle: 'Get A Rarity Above 5000',
		check: (rarity) => rarity && Plush.denomOf(rarity) >= 5000,
	},
	{
		id: 'antimatter',
		name: 'Antimatter',
		subtitle: 'Get A Rarity Above 15000',
		check: (rarity) => rarity && Plush.denomOf(rarity) >= 15000,
	},
	{
		id: 'oh-my-god',
		name: 'oh my god',
		subtitle: 'Get A Rarity Above 50000',
		check: (rarity) => rarity && Plush.denomOf(rarity) >= 50000,
	},
	{
		id: 'market-crash',
		name: 'Market Crash',
		subtitle: 'Get A Rarity Above 100000',
		check: (rarity) => rarity && Plush.denomOf(rarity) >= 100000,
	},
	{
		id: 'phenomenon',
		name: 'Phenomenon',
		subtitle: 'Get A Rarity Above 10000000',
		check: (rarity) => rarity && Plush.denomOf(rarity) >= 10000000,
	},
	{
		id: 'ok-bro',
		name: 'ok bro',
		subtitle: 'Get A Rarity Above 1000000000',
		check: (rarity) => rarity && Plush.denomOf(rarity) >= 1000000000,
	},
	{
		id: 'lunar',
		name: 'Lunar',
		subtitle: 'Get Lunar',
		check: (rarity) => rarity && rarity.name === 'Lunar',
	},
	{
		id: 'summer',
		name: 'SUMMER',
		subtitle: 'Get SUMMER',
		check: (rarity) => rarity && rarity.name === 'SUMMER',
	},
];

// keyed by achievement id. any combo of points / anomalies / potions
const ACHIEVEMENT_REWARDS = {
	outsideTime: { points: 2000 },
	devoted: { points: 10000, potions: { luck10x: 1 } },
	'genuinely-insane': { points: 50000, potions: { luck50x: 1 } },
	'just-one-more-roll': { points: 150000, potions: { luck100x: 1 } },
	'holy-hell': { points: 500000, potions: { luck300x: 1 }, anomalies: 1 },
	dude: { points: 2000000, potions: { luck800x: 1 }, anomalies: 2 },
	jackpot: { points: 5000, potions: { luck4x: 1 } },
	'oh-my-god': { points: 100000, anomalies: 1 },
	'market-crash': { points: 300000, potions: { luck250x: 1 }, anomalies: 2 },
	phenomenon: { points: 1000000, potions: { luck1500x: 1 }, anomalies: 3 },
	'ok-bro': { points: 5000000, potions: { luck3000x: 1 }, anomalies: 5 },
	lunar: { points: 100000 },
	summer: { points: 1000000000000, anomalies: 50000000 },
};

function describeReward(r) {
	if (!r) return '';
	const parts = [];
	if (r.points) parts.push(`+${formatNum(r.points)} pts`);
	if (r.anomalies) parts.push(`+${r.anomalies} anomal${r.anomalies > 1 ? 'ies' : 'y'}`);
	for (const [k, n] of Object.entries(r.potions || {})) {
		parts.push(`${n}x ${potionData[k]?.name || k} potion`);
	}
	return parts.join(', ');
}

function grantAchievementReward(r) {
	if (!r) return;
	if (r.points) points += r.points;
	if (r.anomalies) anomalies += r.anomalies;
	for (const [k, n] of Object.entries(r.potions || {})) {
		playerPotions[k] = (playerPotions[k] || 0) + n;
	}
	updatePointsDisplay();
	updateShopUI();
	updatePotionUI();
	updateAnomalyUI();
}

const _achToastQueue = [];
let _achToastBusy = false;

function showAchievementToast(ach, reward) {
	if (_achToastQueue.length >= 5) return; // don't spam after autoroll catchup
	_achToastQueue.push({ ach, reward });
	if (!_achToastBusy) _drainAchToasts();
}

function _drainAchToasts() {
	const next = _achToastQueue.shift();
	if (!next) {
		_achToastBusy = false;
		return;
	}
	_achToastBusy = true;

	const el = document.createElement('div');
	el.className = 'ach-toast';
	el.setAttribute('role', 'status');

	const label = document.createElement('div');
	label.className = 'ach-toast-label';
	label.textContent = 'achievement unlocked';
	const name = document.createElement('div');
	name.className = 'ach-toast-name';
	name.textContent = next.ach.name;
	const sub = document.createElement('div');
	sub.className = 'ach-toast-sub';
	sub.textContent = next.ach.subtitle;
	el.append(label, name, sub);

	const rewardText = describeReward(next.reward);
	if (rewardText) {
		const rw = document.createElement('div');
		rw.className = 'ach-toast-reward';
		rw.textContent = rewardText;
		el.appendChild(rw);
	}

	document.body.appendChild(el);
	requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('show')));

	const hold = rewardText ? 4200 : 3000;
	setTimeout(() => {
		el.classList.remove('show');
		setTimeout(() => {
			el.remove();
			_drainAchToasts();
		}, 400);
	}, hold);
}

function onAchievementUnlocked(ach) {
	const reward = ACHIEVEMENT_REWARDS[ach.id];
	grantAchievementReward(reward);
	if (window.Lore && window.Lore.quiet()) return;
	const rt = describeReward(reward);
	addNotification(`achievement: ${ach.name}${rt ? ' (' + rt + ')' : ''}`);
	if (!document.hidden) showAchievementToast(ach, reward);
}

// Generated code starts here on 2026-10-14T00:00:00Z:
// Generated code starts here on 2026-12-21T15:00:00Z:
let _lastAchievementsRenderKey = null;
// Generated code ends here on 2026-12-21T15:00:00Z:
// Batch achievement card DOM element insertions into a DocumentFragment to eliminate per-item layout reflows when rendering achievement lists.
function updateAchievementsUI() {
	updateLockedAchievements();
	// Generated code starts here on 2026-12-21T15:00:00Z:
	// Skip rebuilding identical achievement cards when the unlocked set did not change.
	let unlockKey = '';
	for (let i = 0; i < achievementsList.length; i++) {
		unlockKey += achievementsUnlocked.has(achievementsList[i].id) ? '1' : '0';
	}
	if (
		_lastAchievementsRenderKey === unlockKey &&
		achievementsContainer.childElementCount === achievementsList.length
	) {
		return;
	}
	_lastAchievementsRenderKey = unlockKey;
	// Generated code ends here on 2026-12-21T15:00:00Z:
	achievementsContainer.innerHTML = '';
	const fragment = document.createDocumentFragment();
	achievementsList.forEach((ach) => {
		const unlocked = achievementsUnlocked.has(ach.id);
		const div = document.createElement('div');
		div.className = 'achievement' + (unlocked ? ' unlocked' : '');
		const nameEl = document.createElement('div');
		nameEl.className = 'achievement-name';
		nameEl.textContent = ach.name;
		const subEl = document.createElement('div');
		subEl.className = 'achievement-subtitle';
		subEl.textContent = ach.subtitle;
		div.appendChild(nameEl);
		div.appendChild(subEl);
		const rt = describeReward(ACHIEVEMENT_REWARDS[ach.id]);
		if (rt) {
			const rwEl = document.createElement('div');
			rwEl.className = 'achievement-subtitle';
			rwEl.style.color = 'var(--points-color, #ffb86b)';
			rwEl.textContent = `reward: ${rt}`;
			div.appendChild(rwEl);
		}
		fragment.appendChild(div);
	});
	achievementsContainer.appendChild(fragment);
}
// Generated code ends here on 2026-10-14T00:00:00Z:

// Generated code starts here on 2026-12-21T23:10:00Z:
// Skip writing keys whose stored value already matches the serialized state.
function setStorageIfChanged(key, raw) {
	try {
		const value = String(raw);
		if (localStorage.getItem(key) !== value) localStorage.setItem(key, value);
	} catch (_) {}
}
// Generated code ends here on 2026-12-21T23:10:00Z:

function saveAllData() {
	// Generated code starts here on 2026-12-19T02:25:00Z:
	if (_deferredBatchDepth > 0) {
		_deferredSavePending = true;
		return;
	}
	// Generated code ends here on 2026-12-19T02:25:00Z:
	flushPlaytime();
	const arr = Array.from(inventoryData.values()).map(({ rarityObj, count }) => ({
		name: rarityObj.name,
		chance: rarityObj.chance,
		denom: Plush.denomOfString(rarityObj),
		count,
	}));
	// Generated code starts here on 2026-12-21T23:10:00Z:
	const write = setStorageIfChanged;
	write(STORAGE_KEY, JSON.stringify(arr.concat(window._orphanInventory || [])));
	write(TOTAL_ROLLS_KEY, totalRolls);
	write(ACHIEVEMENTS_KEY, JSON.stringify(Array.from(achievementsUnlocked)));
	write(ANOMALIES_KEY, anomalies);
	write(ANOMALIES_USED_KEY, anomaliesUsed);
	write(POINTS_KEY, points);
	write(SHOP_UPGRADES_KEY, JSON.stringify(shopUpgrades));
	write(RARITY_TIMESTAMPS_KEY, JSON.stringify([...rarityTimestamps.entries()]));
	write(SOLD_OUT_KEY, JSON.stringify(Array.from(soldOutRarities.entries())));
	write(POTIONS_KEY, JSON.stringify(playerPotions));
	write(
		ACTIVE_POTIONS_KEY,
		JSON.stringify({
			active: activePotions,
			duplicateLeft: duplicateRollsLeft,
			// Generated code starts here on 2026-12-09T00:00:00Z:
			buffsPaused: !!buffsPaused,
			pauseStartedAt: buffsPaused ? pauseStartedAt : 0,
			// Generated code ends here on 2026-12-09T00:00:00Z:
		})
	);
	// Generated code starts here on 2026-12-09T00:00:00Z:
	// Persist the last credited printer tick so closing the tab does not discard offline printing.
	write(PRINTER_LAST_TICK_KEY, window._lastPrinterTick || Date.now());
	// Generated code ends here on 2026-12-09T00:00:00Z:
	// Generated code ends here on 2026-12-21T23:10:00Z:
	if (window.Cards && typeof window.Cards.save === 'function') window.Cards.save();
	Plush.save(true);
}

function loadAllData() {
	console.log('[main] loading all data...');

	const sr = localStorage.getItem(TOTAL_ROLLS_KEY);
	if (sr !== null) {
		// Generated code starts here on 2026-12-21T12:00:00Z:
		const parsedRolls = parseInt(sr, 10);
		totalRolls = Number.isFinite(parsedRolls) ? Math.max(0, parsedRolls) : 0;
		// Generated code ends here on 2026-12-21T12:00:00Z:
		updateTotalRolls();
	}

	const sv = localStorage.getItem(STORAGE_KEY);
	if (sv) {
		try {
			// Generated code starts here on 2026-12-21T12:00:00Z:
			const parsedInventory = JSON.parse(sv);
			if (Array.isArray(parsedInventory)) {
				// Generated code starts here on 2026-12-23T00:00:00Z:
				// Avoid a linear rarity scan for every saved inventory entry.
				const rarityByName = new Map(rarities.map((r) => [r.name, r]));
				// Generated code ends here on 2026-12-23T00:00:00Z:
				parsedInventory.forEach((item) => {
					if (!item || typeof item !== 'object') return;
					const o = rarityByName.get(item.name);
					if (o) {
						const parsedCount = Math.floor(Number(item.count));
						const count = Number.isFinite(parsedCount) ? Math.max(1, parsedCount) : 1;
						// Generated code starts here on 2026-12-09T00:00:00Z:
						// Merge repeated entries instead of overwriting them. Saving an inventory plus orphaned
						// entries can produce duplicate names, and overwriting silently lost copies.
						const existing = inventoryData.get(o.name);
						if (existing) {
							existing.count = (Number(existing.count) || 0) + count;
							updateItem(existing);
						} else {
							const li = document.createElement('li');
							inventoryData.set(o.name, {
								rarityObj: o,
								count,
								liElement: li,
							});
							updateItem(inventoryData.get(o.name));
							inventoryList.appendChild(li);
						}
						// Generated code ends here on 2026-12-09T00:00:00Z:
					} else {
						(window._orphanInventory = window._orphanInventory || []).push(item);
					}
				});
			}
			// Generated code ends here on 2026-12-21T12:00:00Z:
		} catch (e) {
			console.error('[main] failed to parse inventory:', e);
		}
	}

	const sa = localStorage.getItem(ACHIEVEMENTS_KEY);
	if (sa) {
		try {
			// Generated code starts here on 2026-12-21T12:00:00Z:
			const parsedAchievements = JSON.parse(sa);
			if (Array.isArray(parsedAchievements)) {
				parsedAchievements.forEach((id) => {
					if (typeof id === 'string') achievementsUnlocked.add(id);
				});
			}
			// Generated code ends here on 2026-12-21T12:00:00Z:
		} catch (e) {
			console.error('[main] failed to parse achievements:', e);
		}
	}
	updateAchievementsUI();

	const saAnom = localStorage.getItem(ANOMALIES_KEY);
	// Generated code starts here on 2026-12-22T01:53:57Z:
	if (saAnom !== null) {
		const n = parseInt(saAnom, 10);
		anomalies = Number.isFinite(n) && n >= 0 ? n : 0;
	}
	const saAnomUsed = localStorage.getItem(ANOMALIES_USED_KEY);
	if (saAnomUsed !== null) {
		const n = parseInt(saAnomUsed, 10);
		anomaliesUsed = Number.isFinite(n) && n >= 0 ? n : 0;
	}
	// Generated code ends here on 2026-12-22T01:53:57Z:

	// Generated code starts here on 2026-12-09T00:00:00Z:
	// Restore the printer clock before the first interval tick. Invalid or future timestamps fall
	// back to now so clock changes cannot produce negative or runaway offline income.
	const savedPrinterTick = Number(localStorage.getItem(PRINTER_LAST_TICK_KEY));
	if (
		(shopUpgrades.printer || 0) > 0 &&
		Number.isFinite(savedPrinterTick) &&
		savedPrinterTick > 0
	) {
		window._lastPrinterTick = Math.min(savedPrinterTick, Date.now());
	} else {
		window._lastPrinterTick = Date.now();
	}
	// Generated code ends here on 2026-12-09T00:00:00Z:

	// re-derive upgrade-dependent values from loaded shopUpgrades
	// Generated code starts here on 2026-12-07T12:00:00Z:
	recalcShopDerivedStats();
	// Generated code ends here on 2026-12-07T12:00:00Z:

	recalcLuckMultiplier();
	console.log('[main] all data loaded.');
}

function updateTotalRolls() {
	// Generated code starts here on 2026-12-21T15:00:00Z:
	const text = `total rolls: ${formatNum(totalRolls)}`;
	if (totalRollsEl.textContent !== text) totalRollsEl.textContent = text;
	// Generated code ends here on 2026-12-21T15:00:00Z:
}

function addCopies(o, extra) {
	const d = inventoryData.get(o.name);
	if (!d) return;
	d.count += extra;
	updateItem(d);
}

function addToInventory(o, skipAutoSell = false) {
	if (o.name === 'SUMMER' && window.Lore) window.Lore.summerPulled();
	rarityTimestamps.set(o.name, Date.now());
	if (typeof window.tryDropRune === 'function') window.tryDropRune(o);

	if (inventoryData.has(o.name)) {
		const d = inventoryData.get(o.name);
		d.count++;
		updateItem(d);
	} else {
		const li = document.createElement('li');
		inventoryData.set(o.name, { rarityObj: o, count: 1, liElement: li });
		updateItem(inventoryData.get(o.name));
		renderSortedInventory(sortSelect ? sortSelect.value : 'rare');
	}

	updateCollectedCounter();
	checkAchievements(o);

	// Generated code starts here on 2026-12-21T13:30:00Z:
	const rareThresh = window.rareThreshold ?? 1000;
	const d = inventoryData.get(o.name);
	if (d) {
		const denom = Plush.denomOf(o);
		d.liElement.classList.toggle('item-rare', rareThresh > 0 && denom >= rareThresh);
	}
	// Generated code ends here on 2026-12-21T13:30:00Z:

	if (shopUpgrades.duplicate > 0) {
		const dupeChance = shopUpgrades.duplicate / 100;
		if (Plush.float() < dupeChance) {
			const d2 = inventoryData.get(o.name);
			if (d2) {
				d2.count++;
				updateItem(d2);
			}
			showAnomalyPopup('duplicate proc!');
		}
	}

	const echo = ShopX.val('dupeEcho');
	if (echo > 0 && Plush.float() < echo) addCopies(o, 1);
	const jackpot = ShopX.val('dupeJackpot');
	if (jackpot > 0 && Plush.float() < jackpot) {
		addCopies(o, 9);
		showAnomalyPopup('duplicate jackpot! +9');
	}

	if (duplicateRollsLeft > 0 && !buffsPaused) {
		const d2 = inventoryData.get(o.name);
		if (d2) {
			d2.count++;
			updateItem(d2);
		}
		duplicateRollsLeft--;
		updateActivePotionsDisplay();
		// Generated code starts here on 2026-12-19T23:38:09Z:
		// Keep the luck breakdown duplicate counter in sync after each roll.
		updateLuckDisplay();
		// Generated code ends here on 2026-12-19T23:38:09Z:
		debouncedSave();
	}

	if (skipAutoSell) return;

	const autoSellThresh = window.autoSellThreshold || 0;
	if (autoSellThresh > 0) {
		const denom = Plush.denomOf(o);
		if (denom < autoSellThresh) {
			const d2 = inventoryData.get(o.name);
			if (d2) {
				const alreadySold = soldOutRarities.has(o.name) ? soldOutRarities.get(o.name).count : 0;
				const sellable = d2.count - alreadySold;
				if (sellable > 0) {
					const earned = calculateRarityPoints(o) * sellable;
					soldOutRarities.set(o.name, { count: d2.count });
					points += earned;
					updatePointsDisplay();
					updateShopUI();
					updateItem(d2);
					showAnomalyPopup(`auto-sold ${o.name} for ${formatNum(earned)} pts`);
				}
			}
		}
	}
}

function showRollChoice(res, onDone) {
	const modal = document.getElementById('rollChoiceModal');
	const denom = Plush.denomOf(res);
	const pts = calculateRarityPoints(res);

	document.getElementById('rollChoiceRarity').textContent = res.name;
	document.getElementById('rollChoiceChance').textContent = `1/${denom.toLocaleString()}`;
	document.getElementById('rollChoiceSellAmt').textContent = `sell value: ${formatNum(pts)} pts`;
	modal.style.display = 'flex';

	let finished = false;
	const cleanup = (fn) => {
		if (finished) return;
		finished = true;
		modal.style.display = 'none';
		fn();
		onDone();
	};

	document.getElementById('rollChoiceSell').onclick = () =>
		cleanup(() => {
			addToInventory(res, true);
			// Generated code starts here on 2026-12-07T12:00:00Z:
			// Sell every unsold copy via the shared path. The old code paid for one copy but marked
			// every existing copy sold, silently destroying any earlier unsold duplicates.
			const earned = sellRarity(res.name, true);
			updatePointsDisplay();
			updateShopUI();
			saveAllData();
			showAnomalyPopup(
				earned > 0 ? `sold ${res.name} for ${formatNum(earned)} pts` : `already sold ${res.name}`
			);
			// Generated code ends here on 2026-12-07T12:00:00Z:
		});

	document.getElementById('rollChoiceKeep').onclick = () =>
		cleanup(() => {
			addToInventory(res, true);
		});

	document.getElementById('rollChoicePass').onclick = () =>
		cleanup(() => {
			showAnomalyPopup(`passed on ${res.name}`);
		});
}

// Point printer passive generation
// Generated code starts here on 2026-11-03T12:00:00Z:
window._lastPrinterTick = Date.now();

function updatePrinterPoints() {
	if (shopUpgrades.printer <= 0) {
		window._lastPrinterTick = Date.now();
		return;
	}

	// Generated code starts here on 2026-12-07T12:00:00Z:
	// Credit the printer exactly once per tick. The old version paid a base amount and then paid a
	// second boosted amount, and the first payment ignored both printerBoost and printerStorage.
	const now = Date.now();
	const elapsedMs = now - (window._lastPrinterTick || now);
	const elapsedSeconds = Math.floor(elapsedMs / 1000);
	if (elapsedSeconds <= 0) return;

	const cappedSeconds = Math.min(ShopX.val('printerStorage'), elapsedSeconds);
	window._lastPrinterTick = now - (elapsedMs % 1000);
	const earned = Math.floor(
		shopUpgrades.printer *
			cappedSeconds *
			ShopX.val('printerBoost') *
			(window.Lategame ? window.Lategame.printerMult() : 1)
	);
	if (earned > 0) {
		points += earned;
		updatePointsDisplay();
	}
	// Generated code ends here on 2026-12-07T12:00:00Z:
}

// Generated code starts here on 2026-12-19T02:25:00Z:
setInterval(() => {
	if (!document.hidden) updatePrinterPoints();
}, 1000);
// Generated code ends here on 2026-12-19T02:25:00Z:

document.addEventListener('visibilitychange', () => {
	if (document.visibilityState === 'visible') {
		updatePrinterPoints();
	}
});
// Generated code ends here on 2026-11-03T12:00:00Z.

function sellRarity(name, silent) {
	const data = inventoryData.get(name);
	if (!data) return 0;
	const sold = soldOutRarities.get(name);
	const available = data.count - (sold ? sold.count : 0);
	if (available <= 0) return 0;
	const earned = calculateRarityPoints(data.rarityObj) * available;
	points += earned;
	soldOutRarities.set(name, { count: data.count });
	data.liElement.classList.add('sold-out');
	if (!silent) {
		updatePointsDisplay();
		updateShopUI();
		saveAllData();
		showAnomalyPopup(`sold ${available}x ${name} for ${formatNum(earned)} pts`);
	}
	return earned;
}

function sellAll() {
	let total = 0;
	let kinds = 0;
	for (const name of inventoryData.keys()) {
		const earned = sellRarity(name, true);
		if (earned > 0) {
			total += earned;
			kinds++;
		}
	}
	if (typeof window.sellAllExclusiveRarities === 'function') {
		const exclusive = window.sellAllExclusiveRarities(true);
		total += exclusive.total;
		kinds += exclusive.kinds;
	}
	if (!kinds) {
		showAnomalyPopup('nothing to sell');
		return;
	}
	const bulkBonus = Math.floor(total * (ShopX.val('bulkSeller') - 1));
	points += bulkBonus;
	total += bulkBonus;
	updatePointsDisplay();
	updateShopUI();
	saveAllData();
	showAnomalyPopup(`sold ${kinds} rarities for ${formatNum(total)} pts`);
}

function updateItem(d) {
	// Generated code starts here on 2026-12-19T02:25:00Z:
	// Defer per-item DOM writes while a background batch is running; flush once updated at the end.
	if (_deferredBatchDepth > 0) {
		_deferredItemUpdates.add(d);
		return;
	}
	// Generated code ends here on 2026-12-19T02:25:00Z:
	const { rarityObj, count, liElement } = d;
	const denom = Plush.denomOf(rarityObj);

	// Generated code starts here on 2026-12-19T02:25:00Z:
	const text =
		count > 1 ? `${rarityObj.name} (1/${denom}) x${count}` : `${rarityObj.name} (1/${denom})`;
	if (liElement.textContent !== text) liElement.textContent = text;
	// Generated code ends here on 2026-12-19T02:25:00Z:

	if (!liElement._rarityStyleAC || liElement._rarityStyleAC.signal.aborted) {
		if (rarityObj.style && window.RarityStyle) {
			liElement._rarityStyleAC = window.RarityStyle.apply(liElement, rarityObj.style);
		}
	}

	liElement.classList.add('new-roll');
	if (liElement._newRollTimer) clearTimeout(liElement._newRollTimer);
	liElement._newRollTimer = setTimeout(() => {
		liElement.classList.remove('new-roll');
		liElement._newRollTimer = null;
	}, 2000);

	const soldData = soldOutRarities.get(rarityObj.name);
	if (soldData && soldData.count >= count) {
		liElement.classList.add('sold-out');
	} else {
		liElement.classList.remove('sold-out');
	}

	if (!liElement._sellHandler) {
		liElement._sellHandler = () => {
			if (!sellRarity(rarityObj.name)) showAnomalyPopup('already sold');
		};
		liElement.addEventListener('dblclick', liElement._sellHandler);
	}
}

// Generated code starts here on 2026-10-29T16:38:33Z:
function getRandomRarity(now = Date.now()) {
	// Generated code starts here on 2026-12-07T12:00:00Z:
	// While buffs are paused their timers are frozen, so do not expire them based on wall-clock time.
	const at = Number.isFinite(now) ? now : Date.now();
	if (!buffsPaused) {
		if (luckBoostActive && at >= luckBoostEndTime) {
			endLuckBoost();
		}
		if (activePotions.length > 0 && activePotions.some((p) => p.endTime <= at)) {
			recalcPotionLuck(at);
		}
	}
	// Generated code ends here on 2026-12-07T12:00:00Z:
	return Plush.roll(
		rarities,
		globalLuckMultiplier,
		inventoryData,
		shopUpgrades,
		luckBoostActive,
		totalRolls
	);
}
// Generated code ends here on 2026-10-29T16:38:33Z:

// Generated code starts here on 2026-12-19T02:25:00Z:
function flushDeferredBatchWork() {
	if (_deferredAchievementsUIPending) {
		_deferredAchievementsUIPending = false;
		updateAchievementsUI();
	}
	if (_deferredItemUpdates.size > 0) {
		const items = Array.from(_deferredItemUpdates);
		_deferredItemUpdates.clear();
		for (let i = 0; i < items.length; i++) updateItem(items[i]);
	}
	if (_deferredInventoryRenderPending) {
		_deferredInventoryRenderPending = false;
		renderSortedInventory(sortSelect ? sortSelect.value : 'rare');
	}
	if (_deferredNotifSavePending) {
		_deferredNotifSavePending = false;
		try {
			localStorage.setItem(NOTIF_KEY, JSON.stringify(notifications));
		} catch (_) {}
	}
	// Generated code starts here on 2026-12-21T15:00:00Z:
	if (_deferredNotifBadgePending) {
		_deferredNotifBadgePending = false;
		updateNotifBadge();
	}
	if (_deferredNotifListPending) {
		_deferredNotifListPending = false;
		if (notifPanelOpen) renderNotifList();
	}
	if (_deferredPopupText !== null) {
		const popupText = _deferredPopupText;
		_deferredPopupText = null;
		displayAnomalyPopup(popupText);
	}
	if (typeof window.flushRunesPendingSave === 'function') window.flushRunesPendingSave();
	// Generated code ends here on 2026-12-21T15:00:00Z:
	if (_deferredSavePending) {
		_deferredSavePending = false;
		saveAllData();
	}
}
// Generated code ends here on 2026-12-19T02:25:00Z:

// Generated code starts here on 2026-10-19T03:07:20Z:
function performBackgroundRoll(count = 1, delayOverride = null) {
	if (typeof isCutscenePlaying !== 'undefined' && isCutscenePlaying) return 0;
	const rollsToExecute = Math.max(0, Math.floor(count));
	if (rollsToExecute === 0) return 0;

	const delay =
		delayOverride ?? (typeof getAutoRollDelay === 'function' ? getAutoRollDelay() : 1400);
	const now = Date.now();
	let simulatedNow = now - rollsToExecute * delay;

	let lastRolledRarity = null;
	// Generated code starts here on 2026-12-19T02:25:00Z:
	// Hoist invariant shop lookups and batch persistence/DOM work across the whole catch-up loop.
	const boostCycle = ShopX.val('boostCycle');
	const rollBounty = ShopX.val('rollBounty');
	_deferredBatchDepth++;
	try {
		// Generated code ends here on 2026-12-19T02:25:00Z:
		for (let i = 0; i < rollsToExecute; i++) {
			simulatedNow += delay;

			if (luckBoostActive && simulatedNow >= luckBoostEndTime) {
				endLuckBoost();
			}

			if (activePotions.length > 0 && activePotions.some((p) => p.endTime <= simulatedNow)) {
				recalcPotionLuck(simulatedNow);
				updateActivePotionsDisplay();
			}

			// Generated code starts here on 2026-12-07T13:10:00Z:
			const result = getRandomRarity(simulatedNow);
			// Generated code ends here on 2026-12-07T13:10:00Z:
			// Generated code starts here on 2026-12-19T03:30:00Z:
			// Increment after rolling so gate numbers and milestone boost timing match manual rolls.
			totalRolls++;
			if (boostCycle > 0 && totalRolls > 0 && totalRolls % boostCycle === 0) {
				startLuckBoost(simulatedNow);
			}
			// Generated code ends here on 2026-12-19T03:30:00Z:
			const res = result.rarity;
			lastRolledRarity = res;
			addToInventory(res);
			// Generated code starts here on 2026-12-19T02:15:46Z:
			// Match manual rolls by paying roll bounty for each simulated roll.
			if (rollBounty > 0) points += rollBounty;
			// Generated code ends here on 2026-12-19T02:15:46Z:
			awardAnomalyIfEligible(res);
			// Generated code starts here on 2026-12-19T02:25:00Z:
			// addToInventory already calls checkAchievements for this rarity; batch the DOM update instead of re-checking.
			updateRollsSinceRare(res, true);
			// Generated code ends here on 2026-12-19T02:25:00Z:
		}
		// Generated code starts here on 2026-12-19T02:25:00Z:
	} finally {
		_deferredBatchDepth--;
	}
	// Generated code ends here on 2026-12-19T02:25:00Z:

	if (luckBoostActive && Date.now() >= luckBoostEndTime) {
		endLuckBoost();
	}

	if (activePotions.length > 0) {
		recalcPotionLuck(Date.now());
		updateActivePotionsDisplay();
	}

	// Generated code starts here on 2026-12-19T02:25:00Z:
	// Flush the batched inventory/achievement/notification/save work once after the loop.
	if (_deferredBatchDepth === 0) flushDeferredBatchWork();
	renderRollsSinceRare();
	// Generated code ends here on 2026-12-19T02:25:00Z:

	updateTotalRolls();
	updateCollectedCounter();
	updatePointsDisplay();
	updateShopUI();
	updateLuckDisplay();
	debouncedSave();

	if (lastRolledRarity && typeof addTrailItem === 'function') {
		const pillColor = lastRolledRarity.style
			? (lastRolledRarity.style.match(/color\s*:\s*(#[0-9a-fA-F]{3,8}|[a-z]+)/)?.[1] ?? null)
			: null;
		addTrailItem(lastRolledRarity.name, pillColor);
	}

	return rollsToExecute;
}
window.performBackgroundRoll = performBackgroundRoll;
// Generated code ends here on 2026-10-19T03:07:20Z:

// Generated code starts here on 2026-10-25T00:00:00Z:
// Maintain active list of locked achievements to avoid iterating over all 37 achievement items and evaluating Set lookups on every RNG roll.
let _lockedAchievements = null;
function updateLockedAchievements() {
	_lockedAchievements = achievementsList.filter((ach) => !achievementsUnlocked.has(ach.id));
}

function checkAchievements(currentRarity) {
	if (!_lockedAchievements) updateLockedAchievements();
	if (_lockedAchievements.length === 0) return;

	let newlyUnlocked = false;
	for (let i = _lockedAchievements.length - 1; i >= 0; i--) {
		const ach = _lockedAchievements[i];
		if (ach.check(currentRarity)) {
			achievementsUnlocked.add(ach.id);
			_lockedAchievements.splice(i, 1);
			newlyUnlocked = true;
			onAchievementUnlocked(ach);
		}
	}
	if (newlyUnlocked) {
		if (window.playThemeSound && !(window.Lore && window.Lore.quiet()))
			window.playThemeSound('achievement');
		// Generated code starts here on 2026-12-19T02:25:00Z:
		if (_deferredBatchDepth > 0) {
			_deferredAchievementsUIPending = true;
		} else {
			updateAchievementsUI();
		}
		// Generated code ends here on 2026-12-19T02:25:00Z:
		saveAllData();
	}
}
// Generated code ends here on 2026-10-25T00:00:00Z:

// Generated code starts here on 2026-12-19T02:25:00Z:
// Cache anomaly UI elements and guard DOM writes against unchanged values.
let _anomalyCountEl = null;
let _consumeAnomalyBtnEl = null;
let _consumeAllAnomaliesBtnEl = null;
let _lastAnomalyText = null;
let _lastAnomalyDisabled = null;

function updateAnomalyUI() {
	if (!_anomalyCountEl) _anomalyCountEl = document.getElementById('anomalyCount');
	if (!_anomalyCountEl) return;
	const text = `anomalies: ${anomalies}`;
	if (_lastAnomalyText !== text) {
		_lastAnomalyText = text;
		_anomalyCountEl.textContent = text;
	}

	if (!_consumeAnomalyBtnEl) _consumeAnomalyBtnEl = document.getElementById('consumeAnomalyBtn');
	if (!_consumeAllAnomaliesBtnEl)
		_consumeAllAnomaliesBtnEl = document.getElementById('consumeAllAnomaliesBtn');
	const disabled = anomalies <= 0;
	if (_lastAnomalyDisabled !== disabled) {
		_lastAnomalyDisabled = disabled;
		if (_consumeAnomalyBtnEl) _consumeAnomalyBtnEl.disabled = disabled;
		if (_consumeAllAnomaliesBtnEl) _consumeAllAnomaliesBtnEl.disabled = disabled;
	}
}
// Generated code ends here on 2026-12-19T02:25:00Z:

function awardAnomalyIfEligible(rarityObj) {
	if (!rarityObj) return false;
	const denom = Plush.denomOf(rarityObj);
	if (denom > 10000) {
		anomalies++;
		// Generated code starts here on 2026-12-19T23:38:09Z:
		// Show one popup that includes the magnet bonus instead of two popups that overwrite each other.
		const magnetBonus = Plush.float() < ShopX.val('anomalyMagnet');
		if (magnetBonus) anomalies++;
		// Generated code ends here on 2026-12-19T23:38:09Z:
		// Generated code starts here on 2026-12-19T02:25:00Z:
		if (_deferredBatchDepth === 0) {
			try {
				localStorage.setItem(ANOMALIES_KEY, String(anomalies));
			} catch {}
		}
		// Generated code ends here on 2026-12-19T02:25:00Z:
		// Generated code starts here on 2026-12-19T23:38:09Z:
		showAnomalyPopup(magnetBonus ? '+2 anomalies (magnet!)' : '+1 anomaly');
		// Generated code ends here on 2026-12-19T23:38:09Z:
		updateAnomalyUI();
		saveAllData();
		return true;
	}
	return false;
}

// Generated code starts here on 2026-12-19T02:25:00Z:
let _anomalyPopupEl = null;
// Generated code starts here on 2026-12-19T23:38:09Z:
let _anomalyPopupTimer = null;
// Generated code ends here on 2026-12-19T23:38:09Z:

// Generated code starts here on 2026-12-21T15:00:00Z:
function displayAnomalyPopup(text) {
	let p = _anomalyPopupEl;
	if (!p || !p.isConnected) {
		p = document.getElementById('anomalyPopup');
		if (!p) {
			p = document.createElement('div');
			p.id = 'anomalyPopup';
			document.body.appendChild(p);
		}
		_anomalyPopupEl = p;
	}
	p.textContent = text;
	p.classList.add('show');
	// Generated code starts here on 2026-12-19T23:38:09Z:
	// A new popup must not be hidden early by the previous popup's timer.
	if (_anomalyPopupTimer) clearTimeout(_anomalyPopupTimer);
	_anomalyPopupTimer = setTimeout(() => {
		_anomalyPopupTimer = null;
		p.classList.remove('show');
	}, 1500);
	// Generated code ends here on 2026-12-19T23:38:09Z:
}
// Generated code ends here on 2026-12-21T15:00:00Z:

function showAnomalyPopup(text) {
	// Generated code starts here on 2026-12-21T15:00:00Z:
	// During a background batch only keep the last popup text and update the DOM once at the end.
	if (_deferredBatchDepth > 0) {
		addNotification(text);
		_deferredPopupText = text;
		return;
	}
	// Generated code ends here on 2026-12-21T15:00:00Z:
	displayAnomalyPopup(text);

	// feed into notification center
	addNotification(text);
}
// Generated code ends here on 2026-12-19T02:25:00Z:

// the notification center itself
function addNotification(text) {
	notifications.push({
		id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
		text,
		ts: Date.now(),
		read: false,
	});
	// trim oldest if over cap
	if (notifications.length > NOTIF_MAX) notifications.shift();
	// Generated code starts here on 2026-12-19T02:25:00Z:
	// Write notifications once at the end of a background batch instead of on every popup.
	if (_deferredBatchDepth > 0) {
		_deferredNotifSavePending = true;
		// Generated code starts here on 2026-12-21T15:00:00Z:
		_deferredNotifBadgePending = true;
		if (notifPanelOpen) _deferredNotifListPending = true;
		// Generated code ends here on 2026-12-21T15:00:00Z:
	} else {
		try {
			localStorage.setItem(NOTIF_KEY, JSON.stringify(notifications));
		} catch (_) {}
	}
	// Generated code ends here on 2026-12-19T02:25:00Z:
	// Generated code starts here on 2026-12-21T15:00:00Z:
	if (_deferredBatchDepth === 0) {
		updateNotifBadge();
		if (notifPanelOpen) renderNotifList();
	}
	// Generated code ends here on 2026-12-21T15:00:00Z:
}

function formatNotifTime(ts) {
	const tsNum = Number(ts);
	if (!Number.isFinite(tsNum)) return '';
	const d = new Date(tsNum);
	if (Number.isNaN(d.getTime())) return '';
	const now = new Date();
	const isToday = d.toDateString() === now.toDateString();
	const h = d.getHours(),
		m = String(d.getMinutes()).padStart(2, '0');
	const ampm = h >= 12 ? 'pm' : 'am';
	const time = `${h % 12 || 12}:${m}${ampm}`;

	if (isToday) return time;

	const days = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
	const months = [
		'jan',
		'feb',
		'mar',
		'apr',
		'may',
		'jun',
		'jul',
		'aug',
		'sep',
		'oct',
		'nov',
		'dec',
	];
	const diffDays = Math.floor((now - d) / 86400000);
	if (diffDays < 7) return `${days[d.getDay()]} ${time}`;
	return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear().toString().slice(2)} · ${time}`;
}

// Generated code starts here on 2026-12-19T02:25:00Z:
// Cache notification badge elements and skip identical text/class writes.
let _notifBadgeEl = null;
let _notifBellEl = null;
let _lastNotifBadgeText = null;
let _lastNotifBadgeVisible = null;

function updateNotifBadge() {
	if (!_notifBadgeEl) _notifBadgeEl = document.getElementById('notifBadge');
	if (!_notifBellEl) _notifBellEl = document.getElementById('notifBell');
	const badge = _notifBadgeEl;
	if (!badge) return;
	const bell = _notifBellEl;
	const unread =
		notifications.filter((n) => !n.read).length +
		(typeof window.getSystemUnread === 'function' ? window.getSystemUnread() : 0);
	const text = unread === 0 ? '' : unread > 99 ? '100+' : String(unread);
	const visible = unread > 0;
	if (_lastNotifBadgeText !== text) {
		_lastNotifBadgeText = text;
		badge.textContent = text;
	}
	if (_lastNotifBadgeVisible !== visible) {
		_lastNotifBadgeVisible = visible;
		badge.classList.toggle('visible', visible);
		if (bell) bell.classList.toggle('has-unread', visible);
	}
}
// Generated code ends here on 2026-12-19T02:25:00Z:

function renderNotifList() {
	const list = document.getElementById('notifList');
	const empty = document.getElementById('notifEmpty');
	if (!list) return;
	list.innerHTML = '';
	[...notifications].reverse().forEach((notif) => {
		const item = document.createElement('div');
		item.className = 'notif-item ' + (notif.read ? 'notif-read' : 'notif-unread');
		const body = document.createElement('div');
		body.className = 'notif-body';
		const txt = document.createElement('div');
		txt.className = 'notif-text';
		txt.textContent = notif.text;
		const time = document.createElement('div');
		time.className = 'notif-time';
		time.textContent = formatNotifTime(notif.ts);
		body.appendChild(txt);
		body.appendChild(time);
		const acts = document.createElement('div');
		acts.className = 'notif-actions';
		if (!notif.read) {
			const readBtn = document.createElement('button');
			readBtn.className = 'notif-btn notif-check';
			readBtn.title = 'mark as read';
			readBtn.textContent = '✓';
			readBtn.onclick = (e) => {
				e.stopPropagation();
				notifMarkRead(notif.id);
			};
			acts.appendChild(readBtn);
		}
		const delBtn = document.createElement('button');
		delBtn.className = 'notif-btn notif-del';
		delBtn.title = 'delete';
		delBtn.textContent = '×';
		delBtn.onclick = (e) => {
			e.stopPropagation();
			notifDelete(notif.id);
		};
		acts.appendChild(delBtn);
		item.appendChild(body);
		item.appendChild(acts);
		item.addEventListener('click', () => notifMarkRead(notif.id));
		list.appendChild(item);
	});
	if (typeof window.renderSystemMessages === 'function') window.renderSystemMessages();
	const hasSystem =
		typeof window.getSystemUnread === 'function' && list.querySelector('.sysmsg-item');
	if (empty) empty.style.display = notifications.length || hasSystem ? 'none' : 'block';
}

function notifMarkRead(id) {
	const n = notifications.find((n) => n.id === id);
	if (n && !n.read) {
		n.read = true;
		try {
			localStorage.setItem(NOTIF_KEY, JSON.stringify(notifications));
		} catch (_) {}
		updateNotifBadge();
		renderNotifList();
	}
}

function notifMarkAllRead() {
	notifications.forEach((n) => (n.read = true));
	try {
		localStorage.setItem(NOTIF_KEY, JSON.stringify(notifications));
	} catch (_) {}
	updateNotifBadge();
	renderNotifList();
}

function notifDelete(id) {
	notifications = notifications.filter((n) => n.id !== id);
	try {
		localStorage.setItem(NOTIF_KEY, JSON.stringify(notifications));
	} catch (_) {}
	updateNotifBadge();
	renderNotifList();
}

function notifClearAll() {
	notifications = [];
	try {
		localStorage.removeItem(NOTIF_KEY);
	} catch (_) {}
	updateNotifBadge();
	renderNotifList();
}

function initNotifCenter() {
	const bell = document.getElementById('notifBell');
	const panel = document.getElementById('notifPanel');
	const markAllBtn = document.getElementById('notifMarkAllRead');
	const clearBtn = document.getElementById('notifClearAll');
	if (!bell || !panel) return;

	// Generated code starts here on 2026-09-16T00:45:00Z:
	const setPanelOpenState = (isOpen) => {
		notifPanelOpen = isOpen;
		panel.classList.toggle('open', isOpen);
		bell.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
		if (isOpen) renderNotifList();
	};

	bell.addEventListener('click', (e) => {
		e.stopPropagation();
		setPanelOpenState(!notifPanelOpen);
	});

	document.addEventListener('pointerdown', (e) => {
		if (!notifPanelOpen) return;
		if (!panel.contains(e.target) && !bell.contains(e.target)) {
			setPanelOpenState(false);
		}
	});

	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape' && notifPanelOpen) {
			setPanelOpenState(false);
		}
	});

	if (markAllBtn) markAllBtn.addEventListener('click', notifMarkAllRead);
	if (clearBtn) clearBtn.addEventListener('click', notifClearAll);

	updateNotifBadge();
	// Generated code ends here on 2026-09-16T00:45:00Z:
}

function consumeAnomaly() {
	if (anomalies <= 0) {
		window.showAlert('no anomalies to consume :(');
		return;
	}
	anomalies--;
	anomaliesUsed++;
	window.Lore?.fire('anomaly_consumed');
	recalcLuckMultiplier();
	updateAnomalyUI();
	updateLuckDisplay();
	saveAllData();
	showAnomalyPopup('ANOMALY CONSUMED! permanent boost');
}

function consumeAllAnomalies() {
	if (anomalies <= 0) {
		window.showAlert('no anomalies to consume :(');
		return;
	}

	const count = anomalies;
	anomaliesUsed += count;
	window.Lore?.fire('anomaly_consumed');
	anomalies = 0;

	recalcLuckMultiplier();
	updateAnomalyUI();
	updateLuckDisplay();
	saveAllData();
	showAnomalyPopup(
		`CONSUMED ${count} ANOMALIES! +${(count * ShopX.val('anomalyResonance')).toFixed(2)}x permanent luck!`
	);
}

let inventoryFilter = '';

function inventoryMatches(d, q) {
	if (d.rarityObj.name.toLowerCase().includes(q)) return true;
	return ('1/' + Plush.denomOf(d.rarityObj)).includes(q);
}

function renderSortedInventory(mode) {
	// Generated code starts here on 2026-12-19T02:25:00Z:
	// Coalesce full inventory rebuilds triggered by newly discovered rarities during a background batch.
	if (_deferredBatchDepth > 0) {
		_deferredInventoryRenderPending = true;
		return;
	}
	// Generated code ends here on 2026-12-19T02:25:00Z:
	const savedScroll = inventoryList.scrollTop;
	inventoryList.innerHTML = '';

	let items = Array.from(inventoryData.values());

	const showMessage = (text) => {
		const emptyEl = document.createElement('li');
		emptyEl.className = 'empty-inventory';
		emptyEl.style.cssText =
			'padding: 24px 10px; text-align: center; opacity: 0.45; font-size: 0.85em; list-style: none; pointer-events: none;';
		emptyEl.textContent = text;
		inventoryList.appendChild(emptyEl);
	};

	if (items.length === 0) {
		showMessage('your inventory is empty... click roll to start collecting!');
		return;
	}

	if (inventoryFilter) {
		items = items.filter((d) => inventoryMatches(d, inventoryFilter));
		if (items.length === 0) {
			showMessage('no rarities match your search');
			return;
		}
	}

	if (mode === 'rare') {
		items.sort((a, b) => a.rarityObj.chance - b.rarityObj.chance);
	}

	if (mode === 'common') {
		items.sort((a, b) => b.rarityObj.chance - a.rarityObj.chance);
	}

	if (mode === 'alpha') {
		items.sort((a, b) => a.rarityObj.name.localeCompare(b.rarityObj.name));
	}

	const fragment = document.createDocumentFragment();
	items.forEach((d) => fragment.appendChild(d.liElement));
	inventoryList.appendChild(fragment);
	inventoryList.scrollTop = savedScroll;
}

const savedPoints = localStorage.getItem(POINTS_KEY);
// Generated code starts here on 2026-12-22T01:53:57Z:
if (savedPoints !== null) {
	const p = Number(savedPoints);
	points = Number.isFinite(p) && p >= 0 ? p : 0;
}
// Generated code ends here on 2026-12-22T01:53:57Z:

const savedUpgrades = localStorage.getItem(SHOP_UPGRADES_KEY);
if (savedUpgrades) {
	try {
		// Generated code starts here on 2026-12-21T12:00:00Z:
		const parsedUpgrades = JSON.parse(savedUpgrades);
		if (parsedUpgrades && typeof parsedUpgrades === 'object' && !Array.isArray(parsedUpgrades)) {
			const fresh = freshUpgrades();
			Object.keys(parsedUpgrades).forEach((key) => {
				const n = Number(parsedUpgrades[key]);
				if (Number.isFinite(n) && n >= 0) fresh[key] = Math.floor(n);
			});
			shopUpgrades = fresh;
		}
		// Generated code ends here on 2026-12-21T12:00:00Z:
	} catch {}
}

const savedSoldOut = localStorage.getItem(SOLD_OUT_KEY);
if (savedSoldOut) {
	try {
		// Generated code starts here on 2026-12-21T12:00:00Z:
		const parsedSoldOut = JSON.parse(savedSoldOut);
		if (Array.isArray(parsedSoldOut)) {
			soldOutRarities = new Map(
				parsedSoldOut
					.filter(
						(e) => Array.isArray(e) && typeof e[0] === 'string' && e[1] && typeof e[1] === 'object'
					)
					.map((e) => {
						const n = Math.floor(Number(e[1].count));
						return [e[0], { count: Number.isFinite(n) && n > 0 ? n : 0 }];
					})
			);
		}
		// Generated code ends here on 2026-12-21T12:00:00Z:
	} catch {}
}

// Generated code starts here on 2026-12-07T12:00:00Z:
recalcShopDerivedStats();
// Generated code ends here on 2026-12-07T12:00:00Z:

const savedPotions = localStorage.getItem(POTIONS_KEY);
if (savedPotions) {
	try {
		const loaded = JSON.parse(savedPotions);
		// merge into defaults so missing/NaN keys fall back to 0
		// Generated code starts here on 2026-12-22T01:53:57Z:
		if (loaded && typeof loaded === 'object' && !Array.isArray(loaded)) {
			for (const key of Object.keys(playerPotions)) {
				const v = loaded[key];
				playerPotions[key] =
					typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;
			}
		}
		// Generated code ends here on 2026-12-22T01:53:57Z:
	} catch {}
}

const savedActive = localStorage.getItem(ACTIVE_POTIONS_KEY);
if (savedActive) {
	try {
		const data = JSON.parse(savedActive);
		// Generated code starts here on 2026-12-21T12:00:00Z:
		if (data && typeof data === 'object' && !Array.isArray(data)) {
			const parsedActive = Array.isArray(data.active) ? data.active : [];
			activePotions = parsedActive
				.filter(
					(p) =>
						p &&
						typeof p === 'object' &&
						typeof p.type === 'string' &&
						Number.isFinite(Number(p.endTime)) &&
						Number.isFinite(Number(p.multiplier)) &&
						Number(p.multiplier) >= 0
				)
				.map((p) => ({
					type: p.type,
					endTime: Number(p.endTime),
					multiplier: Number(p.multiplier),
				}));
			const parsedDuplicate = Number(data.duplicateLeft);
			duplicateRollsLeft = Number.isFinite(parsedDuplicate)
				? Math.max(0, Math.floor(parsedDuplicate))
				: 0;
		}
		// Generated code ends here on 2026-12-21T12:00:00Z:
		// Generated code starts here on 2026-12-09T00:00:00Z:
		// Restore a paused buff state before recalculating potion luck. Otherwise a reload expiring
		// potions by wall-clock time can silently end a pause or leave expired potions active.
		if (data && data.buffsPaused) {
			buffsPaused = true;
			const parsedPauseAt = Number(data.pauseStartedAt);
			pauseStartedAt =
				Number.isFinite(parsedPauseAt) && parsedPauseAt > 0 ? parsedPauseAt : Date.now();
			// Only potions that were still running when the pause started belong in the frozen list.
			activePotions = activePotions.filter((p) => p.endTime > pauseStartedAt);
		}
		// Generated code ends here on 2026-12-09T00:00:00Z:
		recalcPotionLuck();
		updateActivePotionsDisplay();
	} catch {}
}

const savedTimestamps = localStorage.getItem(RARITY_TIMESTAMPS_KEY);
if (savedTimestamps) {
	try {
		// Generated code starts here on 2026-12-21T12:00:00Z:
		const parsedTimestamps = JSON.parse(savedTimestamps);
		if (Array.isArray(parsedTimestamps)) {
			rarityTimestamps = new Map(
				parsedTimestamps
					.filter(
						(e) =>
							Array.isArray(e) &&
							typeof e[0] === 'string' &&
							Number.isFinite(Number(e[1])) &&
							Number(e[1]) >= 0
					)
					.map((e) => [e[0], Number(e[1])])
			);
		}
		// Generated code ends here on 2026-12-21T12:00:00Z:
	} catch {}
}
window.rarityTimestamps = rarityTimestamps;

// Called by starmap.js after crystallizing - clears inventory, keeps everything else
window.doCrystallizeReset = function () {
	inventoryData.clear();
	// Generated code starts here on 2026-12-09T00:00:00Z:
	// Crystallizing empties the inventory, so old entries preserved for removed rarities must not
	// be written back on the next save.
	window._orphanInventory = [];
	// Generated code ends here on 2026-12-09T00:00:00Z:
	_lastCollectedCount = -1;
	updateCollectedCounter();
	renderSortedInventory(sortSelect ? sortSelect.value : 'rare');
	rarityTimestamps = new Map();
	window.rarityTimestamps = rarityTimestamps;
	localStorage.setItem(RARITY_TIMESTAMPS_KEY, JSON.stringify([]));
	// Generated code starts here on 2026-12-07T12:00:00Z:
	// The inventory is emptied, so old "sold out" counts no longer describe anything. Leaving them
	// behind marked fresh copies as sold and made every new roll of those rarities unsellable.
	soldOutRarities.clear();
	localStorage.removeItem(SOLD_OUT_KEY);
	// Generated code ends here on 2026-12-07T12:00:00Z:
	saveAllData();
};

// Called by starmap.js when luck changes
window.applyStarmapLuck = function () {
	recalcLuckMultiplier();
};

// Generated code starts here on 2026-12-19T16:30:00Z:
// Clear IndexedDB stores (custom music/sounds, theme assets, shrine images) on a full data reset.
function clearGameIndexedDB() {
	const stores = [
		['authsrng_music', 'tracks'],
		['authsrng_sounds', 'sounds'],
		['authsrng-theme', 'assets'],
		['authsrng_catshrine', 'cats'],
		['authsrng_dogshrine', 'dogs'],
	];
	if (typeof indexedDB === 'undefined') return Promise.resolve();
	return Promise.all(
		stores.map(
			([dbName, storeName]) =>
				new Promise((resolve) => {
					try {
						const req = indexedDB.open(dbName);
						req.onerror = () => resolve();
						req.onsuccess = () => {
							const db = req.result;
							if (!db.objectStoreNames.contains(storeName)) {
								db.close();
								resolve();
								return;
							}
							try {
								const tx = db.transaction(storeName, 'readwrite');
								tx.objectStore(storeName).clear();
								tx.oncomplete = () => {
									db.close();
									resolve();
								};
								tx.onerror = () => {
									db.close();
									resolve();
								};
								tx.onabort = () => {
									db.close();
									resolve();
								};
							} catch (_) {
								db.close();
								resolve();
							}
						};
					} catch (_) {
						resolve();
					}
				})
		)
	);
}
// Generated code ends here on 2026-12-19T16:30:00Z:

async function resetInventory() {
	const confirmed = await window.showConfirm(
		'are you comfortably sure that you will delete your sweet sweet data???',
		'reset data'
	);
	if (!confirmed) return;
	if (window.Sync) window.Sync.markReset();
	// Generated code starts here on 2026-12-19T16:30:00Z:
	localStorage.removeItem('customMusic');
	await clearGameIndexedDB();
	// Generated code ends here on 2026-12-19T16:30:00Z:
	window._orphanInventory = [];
	// Generated code starts here on 2026-12-09T00:00:00Z:
	window._lastPrinterTick = Date.now();
	localStorage.removeItem(PRINTER_LAST_TICK_KEY);
	// Generated code ends here on 2026-12-09T00:00:00Z:
	localStorage.removeItem(STORAGE_KEY);
	localStorage.removeItem(TOTAL_ROLLS_KEY);
	localStorage.removeItem(ACHIEVEMENTS_KEY);
	localStorage.removeItem(ANOMALIES_KEY);
	localStorage.removeItem(ANOMALIES_USED_KEY);
	localStorage.removeItem(POINTS_KEY);
	localStorage.removeItem(SHOP_UPGRADES_KEY);
	localStorage.removeItem(SOLD_OUT_KEY);
	localStorage.removeItem(LUCK_KEY);
	localStorage.removeItem('daily_lastClaim');
	localStorage.removeItem('daily_streak');
	localStorage.removeItem('weekly_lastClaim');
	localStorage.removeItem('weekly_streak');
	localStorage.removeItem(playtimeKey);
	localStorage.removeItem('userSettings');
	window.invalidateUserSettingsCache();
	localStorage.removeItem('wishingWell');
	localStorage.removeItem('gauntletData');
	localStorage.removeItem('cardsUnlocked');
	localStorage.removeItem('exclusiveRarityInventory');
	localStorage.removeItem('_beacon_v2');
	localStorage.removeItem('_plush_v3');
	localStorage.removeItem('mutationsUnlocked');
	localStorage.removeItem('starmapData');
	localStorage.removeItem('starmapUnlocked');
	localStorage.removeItem(NOTIF_KEY);
	localStorage.removeItem(RARITY_TIMESTAMPS_KEY);
	localStorage.removeItem('mutationTrust');
	localStorage.removeItem('mutationTrustOwned');
	localStorage.removeItem('mutationTrustActive');
	localStorage.removeItem('mutationHistory');
	localStorage.removeItem('mutationBestResult');
	// Generated code starts here on 2026-12-07T13:05:00Z:
	localStorage.removeItem('mutationLastTime');
	// Generated code ends here on 2026-12-07T13:05:00Z:
	localStorage.removeItem('runesData');
	// Generated code starts here on 2026-03-29T12:00:00Z:
	localStorage.removeItem('runesUnlocked');
	// Generated code ends here on 2026-03-29T12:00:00Z:
	localStorage.removeItem('runeBlocks');
	localStorage.removeItem('runeGift');
	localStorage.removeItem('runeUpgrades');
	localStorage.removeItem('expeditionData');
	localStorage.removeItem('expeditionsUnlocked');
	localStorage.removeItem('dealerData');
	localStorage.removeItem('dealerUnlocked');
	localStorage.removeItem('lategameData');
	localStorage.removeItem('loreData');
	// Generated code starts here on 2026-03-29T12:00:00Z:
	localStorage.removeItem('catShrineUnlocked');
	localStorage.removeItem('catShrineEquipped');
	localStorage.removeItem('catShrineToggle');
	localStorage.removeItem('dogShrineUnlocked');
	localStorage.removeItem('dogShrineEquipped');
	localStorage.removeItem('dogShrineToggle');
	localStorage.removeItem('infoTipsRead');
	// Generated code ends here on 2026-03-29T12:00:00Z:
	// Generated code starts here on 2026-10-30T00:00:00Z:
	localStorage.removeItem('themeEditorPresets');
	localStorage.removeItem('themeEditorActive');
	localStorage.removeItem('startAnimConfig');
	localStorage.removeItem('startAnimCustomApproval');
	// Generated code ends here on 2026-10-30T00:00:00Z:
	// Generated code starts here on 2026-12-07T12:00:00Z:
	// Void-market and cosmetic unlock keys are dynamic, so remove them by prefix on a full reset.
	for (let i = localStorage.length - 1; i >= 0; i--) {
		const key = localStorage.key(i);
		if (key && (key.startsWith('voidUnlock_') || key.startsWith('cosmeticUnlock_'))) {
			localStorage.removeItem(key);
		}
	}
	// Generated code ends here on 2026-12-07T12:00:00Z:
	rarityTimestamps = new Map();
	window.rarityTimestamps = rarityTimestamps;
	notifications = [];
	// Generated code starts here on 2026-12-19T23:38:09Z:
	// Clear the notification badge and list right away on a reset.
	updateNotifBadge();
	renderNotifList();
	// Generated code ends here on 2026-12-19T23:38:09Z:
	inventoryData.clear();
	_lastCollectedCount = -1;
	renderSortedInventory(sortSelect ? sortSelect.value : 'rare');
	// Generated code starts here on 2026-12-19T23:38:09Z:
	// Refresh the collected counter immediately instead of waiting for the reload.
	updateCollectedCounter();
	// Generated code ends here on 2026-12-19T23:38:09Z:
	achievementsUnlocked.clear();
	window.hidePageDot?.(3);
	window.hidePageDot?.(4);
	updateAchievementsUI();
	totalRolls = 0;
	updateTotalRolls();
	points = 0;
	anomalies = 0;
	anomaliesUsed = 0;
	shopUpgrades = freshUpgrades();
	playerPotions = {
		luck2x: 0,
		luck4x: 0,
		luck10x: 0,
		luck50x: 0,
		luck100x: 0,
		luck150x: 0,
		luck250x: 0,
		luck300x: 0,
		luck800x: 0,
		luck1500x: 0,
		luck3000x: 0,
		duplicate: 0,
	};
	activePotions = [];
	duplicateRollsLeft = 0;
	potionLuckMultiplier = 1;
	// Generated code starts here on 2026-12-19T23:38:09Z:
	// Clear in-memory buff, boost, and tracker state so an autosave before reload cannot restore it.
	buffsPaused = false;
	pauseStartedAt = 0;
	luckBoostActive = false;
	luckBoostEndTime = 0;
	_lastLuckSecondsLeft = -1;
	if (luckInterval) {
		clearInterval(luckInterval);
		luckInterval = null;
	}
	const _resetLuckBadge = document.getElementById('luckBoostBadge');
	if (_resetLuckBadge) _resetLuckBadge.style.display = 'none';
	if (window.Plush) {
		['pity', 'streak', 'momentum', 'fortune', 'resistance'].forEach((key) => {
			const tracker = window.Plush[key];
			if (tracker && typeof tracker.deserialize === 'function') tracker.deserialize({});
		});
		if (typeof window.Plush.save === 'function') window.Plush.save();
	}
	// Generated code ends here on 2026-12-19T23:38:09Z:
	localStorage.removeItem(POTIONS_KEY);
	localStorage.removeItem(ACTIVE_POTIONS_KEY);
	updatePotionUI();
	updateActivePotionsDisplay();
	soldOutRarities.clear();
	shopLuckMultiplier = 1.0;
	rollSpeed = 1.0;
	pointDivisor = 3.0;
	storedSeconds = 0;
	sessionStart = Date.now();
	localStorage.setItem(playtimeKey, 0);
	recalcLuckMultiplier();
	updatePointsDisplay();
	updateShopUI();
	updateAnomalyUI();
	updatePlaytimeDisplay();
	updateLuckDisplay();
	if (window.Cards && typeof window.Cards.reset === 'function') window.Cards.reset();
	if (window.Sync) await window.Sync.flush();
	await window.showAlert('all data reset! it was your choice btw', 'reset complete');
	location.reload();
}

// Generated code starts here on 2026-11-06T00:00:00Z:
// Lazily cache DOM element references and guard scalar state updates in the 200ms luck boost timer loop
// to eliminate redundant DOM lookups and avoid unnecessary text node assignments when secondsLeft is unchanged.
let _luckTimerEl = null;
let _luckBoostBadgeEl = null;
let _lastLuckSecondsLeft = -1;

function startLuckBoost(atTime) {
	// Generated code starts here on 2026-12-07T13:10:00Z:
	// An explicit timestamp means a background catch-up roll is simulating the boost start.
	// Its duration must be anchored to that roll, not to the wall clock when the tab reopens.
	const simulated = Number.isFinite(atTime);
	const now = simulated ? atTime : buffNow();
	luckBoostActive = true;
	luckBoostEndTime = now + ShopX.val('boostLength');
	// Generated code ends here on 2026-12-07T13:10:00Z:
	_lastLuckSecondsLeft = -1;
	recalcLuckMultiplier();

	_luckBoostBadgeEl = _luckBoostBadgeEl || document.getElementById('luckBoostBadge');
	if (_luckBoostBadgeEl) _luckBoostBadgeEl.style.display = 'block';
	// Generated code starts here on 2026-12-07T13:10:00Z:
	// A simulated boost that has already ended by now needs no timer or persisted state; the final
	// catch-up reconciliation ends it. One that is still running takes over the normal UI timer.
	if (!simulated || luckBoostEndTime > Date.now()) {
		updateLuckTimer();

		localStorage.setItem(
			LUCK_KEY,
			JSON.stringify({
				active: luckBoostActive,
				endTime: luckBoostEndTime,
			})
		);

		if (luckInterval) clearInterval(luckInterval);
		luckInterval = setInterval(updateLuckTimer, 200);
	}
	// Generated code ends here on 2026-12-07T13:10:00Z:
}

function updateLuckTimer() {
	// Generated code starts here on 2026-12-21T23:10:00Z:
	if (document.hidden) return;
	// Generated code ends here on 2026-12-21T23:10:00Z:
	if (isCutscenePlaying || buffsPaused) return;
	_luckTimerEl = _luckTimerEl || document.getElementById('luckTimer');
	_luckBoostBadgeEl = _luckBoostBadgeEl || document.getElementById('luckBoostBadge');

	// Generated code starts here on 2026-12-07T00:00:00Z:
	const msLeft = luckBoostEndTime - buffNow();
	// Generated code ends here on 2026-12-07T00:00:00Z:

	if (msLeft <= 0) {
		endLuckBoost();
		return;
	}

	const secondsLeft = Math.ceil(msLeft / 1000);
	if (secondsLeft === _lastLuckSecondsLeft) return;
	_lastLuckSecondsLeft = secondsLeft;

	if (_luckTimerEl) _luckTimerEl.textContent = secondsLeft;
	// Generated code starts here on 2026-12-07T12:00:00Z:
	if (_luckBoostBadgeEl)
		_luckBoostBadgeEl.textContent = `${formatMult(ShopX.val('boostPower'))}x luck active > ${secondsLeft}s left`;
	// Generated code ends here on 2026-12-07T12:00:00Z:
}
// Generated code ends here on 2026-10-23T03:08:00Z:

function endLuckBoost() {
	luckBoostActive = false;
	luckBoostEndTime = 0;
	_lastLuckSecondsLeft = -1;
	recalcLuckMultiplier();

	_luckBoostBadgeEl = _luckBoostBadgeEl || document.getElementById('luckBoostBadge');
	if (_luckBoostBadgeEl) _luckBoostBadgeEl.style.display = 'none';

	if (luckInterval) clearInterval(luckInterval);

	localStorage.removeItem(LUCK_KEY);
}
// Generated code ends here on 2026-11-06T00:00:00Z:

// Generated code starts here on 2026-11-05T00:00:00Z:
// Cache userSettings in memory or read window.savedSettings to avoid repeated synchronous localStorage reads and JSON parsing on hot roll paths.
let _cachedUserSettings = null;

function getUserSettings() {
	if (window.savedSettings) return window.savedSettings;
	if (_cachedUserSettings !== null) return _cachedUserSettings;
	try {
		const settingsStr = localStorage.getItem('userSettings');
		if (settingsStr) {
			const parsed = JSON.parse(settingsStr);
			if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
				_cachedUserSettings = parsed;
				return _cachedUserSettings;
			}
		}
	} catch (e) {}
	_cachedUserSettings = {};
	return _cachedUserSettings;
}

window.invalidateUserSettingsCache = function () {
	_cachedUserSettings = null;
};

window.addEventListener('storage', (e) => {
	if (e.key === 'userSettings' || e.key === null) {
		window.invalidateUserSettingsCache();
	}
});

function checkMuteSettings() {
	try {
		const settings = getUserSettings();
		const isTrue = (v) => v === true || v === 1 || v === 'true';
		if (settings && (isTrue(settings.muted) || isTrue(settings.muteAll))) {
			backgroundMusic.pause();
			backgroundMusic.volume = 0;
			return true;
		}
	} catch (e) {}
	return false;
}
// Generated code ends here on 2026-11-05T00:00:00Z:

function spinAndReveal(res) {
	if (window._spinnerResultAC) {
		window._spinnerResultAC.abort();
		window._spinnerResultAC = null;
	}
	const style = window.spinnerStyleSetting || 'slot';
	const reduceMotion = document.body.classList.contains('reduce-motion');
	const effectiveStyle = reduceMotion && style === 'slot' ? 'none' : style;
	const background = document.hidden;

	if (!background) {
		playRollSound();
		if (window.playThemeSound) window.playThemeSound('roll');
	}

	const finalize = () => {
		document.getElementById('spinnerContainer')?.classList.remove('roll-pending');
		totalRolls++;
		updateTotalRolls();
		// Generated code starts here on 2026-12-19T03:30:00Z:
		// Trigger the milestone boost after the Nth roll completes, matching background catch-up rolls.
		const boostCycle = ShopX.val('boostCycle');
		if (boostCycle > 0 && totalRolls > 0 && totalRolls % boostCycle === 0) startLuckBoost();
		// Generated code ends here on 2026-12-19T03:30:00Z:
		if (window.recheckDefaultMusicTier) window.recheckDefaultMusicTier();
		const firstTime = !inventoryData.has(res.name);
		addToInventory(res);
		const bounty = ShopX.val('rollBounty');
		if (bounty > 0) {
			points += bounty;
			updatePointsDisplay();
		}
		if (res.name === 'gone') {
			window._goneLink = true;
			if (window._showGoneLink) window._showGoneLink();
		} else if (window._goneLink) {
			window._goneLink = false;
			if (window._hideGoneLink) window._hideGoneLink();
		}
		awardAnomalyIfEligible(res);
		updateRollsSinceRare(res);
		maybeFireCutscene(res, firstTime);
		if (window.setCursorRolling) window.setCursorRolling(false);

		const pillColor = res.style
			? (res.style.match(/color\s*:\s*(#[0-9a-fA-F]{3,8}|[a-z]+)/)?.[1] ?? null)
			: null;

		if (!background && typeof addTrailItem === 'function') {
			addTrailItem(res.name, pillColor);
		}

		const denom = Plush.denomOf(res);
		// Generated code starts here on 2026-12-21T13:30:00Z:
		const thresh = window.rareThreshold ?? 1000;
		const isRareSound =
			!background && thresh > 0 && denom >= thresh && !(window.Lore && window.Lore.quiet());
		// Generated code ends here on 2026-12-21T13:30:00Z:

		if (isRareSound) {
			if (window.playThemeSound) window.playThemeSound('rare');
		}
	};

	if (background) {
		finalize();
		return;
	}

	if (effectiveStyle === 'none' || effectiveStyle === 'fade') {
		spinner.innerHTML = '';
		spinner.style.transition = 'none';
		void spinner.offsetWidth;
		spinner.style.transform = 'translateY(0)';

		const d = document.createElement('div');
		d.className = 'spin-item' + (effectiveStyle === 'fade' ? ' result-item' : '');
		d.textContent = res.name;
		spinner.classList.toggle('fade-style', effectiveStyle === 'fade');
		spinner.appendChild(d);

		const delay = effectiveStyle === 'fade' ? 350 : 50;
		_rollFinalizeTimer = setTimeout(() => {
			_rollFinalizeTimer = null;
			spinner.classList.remove('fade-style');
			if (res.style && window.RarityStyle) {
				window._spinnerResultAC = window.RarityStyle.apply(d, res.style);
			}
			finalize();
		}, delay);
		return;
	}

	spinner.innerHTML = '';
	void spinner.offsetWidth;
	const items = [];
	for (let i = 0; i < 50; i++) {
		items.push(rarities[Math.floor(Math.random() * rarities.length)]);
	}
	items.push(res);

	let _resultSpinDiv = null;
	// Generated code starts here on 2026-12-23T00:00:00Z:
	// Build all spin rows in a fragment so the live spinner gets one DOM insertion.
	const spinFragment = document.createDocumentFragment();
	items.forEach((o, idx) => {
		const d = document.createElement('div');
		d.className = 'spin-item';
		d.textContent = o.name;
		spinFragment.appendChild(d);
		if (idx === items.length - 1) _resultSpinDiv = d;
	});
	spinner.appendChild(spinFragment);
	// Generated code ends here on 2026-12-23T00:00:00Z:

	const h = _resultSpinDiv.offsetHeight,
		total = items.length,
		scroll = h * (total - 1);
	const duration = rollSpeed;
	spinner.style.transition = `transform ${duration}s ease-out`;
	spinner.style.transform = `translateY(-${scroll}px)`;

	_rollFinalizeTimer = setTimeout(
		() => {
			_rollFinalizeTimer = null;
			if (res.style && window.RarityStyle && _resultSpinDiv) {
				window._spinnerResultAC = window.RarityStyle.apply(_resultSpinDiv, res.style);
			}
			finalize();
		},
		duration * 1000 + 200
	);
}

// Yeah guys, maybe guys! maybe fire the cutscene!
function maybeFireCutscene(res, firstTime) {
	const denom = Plush.denomOf(res);
	const cutsceneThresh = window.cutsceneThreshold || 0;
	const mode = window.cutsceneMode || 'first';
	const hidden = document.hidden;

	const wanted = mode === 'always' || (mode === 'first' && firstTime);
	const cutsceneAllowed =
		!hidden &&
		wanted &&
		!!cutsceneMap[res.name] &&
		(cutsceneThresh === 0 || denom >= cutsceneThresh) &&
		!(res.name === 'SUMMER' && window.Lore && window.Lore.quiet());

	const afterReveal = () => {
		const isMuted = checkMuteSettings();
		if (!isMuted) backgroundMusic.play().catch(() => {});
		// Generated code starts here on 2026-12-19T02:15:46Z:
		setRollButtonIdle();
		// Generated code ends here on 2026-12-19T02:15:46Z:
		drainRollQueue();
		debouncedSave();
	};

	if (cutsceneAllowed) {
		playCutscene(res.name, afterReveal);
	} else {
		afterReveal();
	}
}
let _saveTimer = null;
function debouncedSave(delay = 1500) {
	clearTimeout(_saveTimer);
	_saveTimer = setTimeout(saveAllData, delay);
}

// Force immediate save when tab is hidden or closing
document.addEventListener('visibilitychange', () => {
	if (document.hidden) {
		clearTimeout(_saveTimer);
		flushPlaytime();
		saveAllData();
	}
});

window.addEventListener('beforeunload', () => {
	flushPlaytime();
	saveAllData();
});

// well timer: use a single module-level guard so rapid throws don't stack intervalss yeshvydvfwafvwhjk
let wellTimerInterval = null;
function startWellCooldownTimer() {
	if (wellTimerInterval) return; // already running, don't stack
	wellTimerInterval = setInterval(() => {
		// Generated code starts here on 2026-12-19T02:25:00Z:
		if (document.hidden) return;
		// Generated code ends here on 2026-12-19T02:25:00Z:
		updateWellUI();
		if (!isWellOnCooldown()) {
			clearInterval(wellTimerInterval);
			wellTimerInterval = null;
		}
	}, 1000);
}

const sortSelect = document.getElementById('sortSelect');

let nextRollAllowedAt = 0;

// Generated code starts here on 2026-10-23T16:20:00Z:
window._resetNextRollAllowedAt = function () {
	nextRollAllowedAt = 0;
};
// Generated code ends here on 2026-10-23T16:20:00Z:

// Generated code starts here on 2026-12-19T02:15:46Z:
function idleRollButtonText() {
	try {
		const settings = getUserSettings();
		if (settings && typeof settings.customRollText === 'string') {
			const custom = settings.customRollText.trim();
			if (custom) return custom;
		}
	} catch (_) {}
	return 'roll';
}

function setRollButtonRolling() {
	rollBtn.disabled = true;
	rollBtn.classList.add('rolling');
	rollBtn.setAttribute('aria-busy', 'true');
	rollBtn.textContent = 'rolling...';
}

function setRollButtonIdle() {
	rollBtn.classList.remove('rolling');
	rollBtn.removeAttribute('aria-busy');
	rollBtn.textContent = idleRollButtonText();
	// Generated code starts here on 2026-12-19T23:38:09Z:
	// The button only becomes clickable after the roll ends, so do not drop that click.
	nextRollAllowedAt = 0;
	// Generated code ends here on 2026-12-19T23:38:09Z:
	rollBtn.disabled = false;
}
// Generated code ends here on 2026-12-19T02:15:46Z:

let rollQueued = false;

function queueRoll() {
	if (isCutscenePlaying) return;
	rollQueued = true;
}

function drainRollQueue() {
	if (!rollQueued) return;
	rollQueued = false;
	setTimeout(performRoll, 0);
}

document.addEventListener('pointerdown', (e) => {
	if (!rollBtn.disabled || e.button !== 0) return;
	const r = rollBtn.getBoundingClientRect();
	if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
		queueRoll();
	}
});

function performRoll() {
	if (isCutscenePlaying || rollBtn.disabled) return;
	const now = Date.now();
	if (now < nextRollAllowedAt) return;
	nextRollAllowedAt = now + Math.max(250, rollSpeed * 1000);

	// Generated code starts here on 2026-12-19T02:15:46Z:
	setRollButtonRolling();
	// Generated code ends here on 2026-12-19T02:15:46Z:
	if (window.setCursorRolling) window.setCursorRolling(true);

	try {
		if (!document.hidden) {
			spinner.style.transition = 'none';
			void spinner.offsetWidth;
			spinner.style.transform = 'translateY(0)';
		}

		const result = getRandomRarity();
		const res = result.rarity;

		if (result.wasPity) showAnomalyPopup('pity triggered!');
		if (result.isHotPulse) rollBtn.classList.add('hot-pulse');
		else rollBtn.classList.remove('hot-pulse');

		const isMuted = checkMuteSettings();
		if (!isMuted && backgroundMusic.paused && res.name !== 'Lunar') {
			backgroundMusic.play().catch(() => {});
		}

		const run = () => {
			try {
				if (window._perfMarkRollStart) window._perfMarkRollStart();
				spinAndReveal(res);
				if (window._perfMarkRollEnd) window._perfMarkRollEnd();
			} catch (e) {
				console.error('spinAndReveal failed:', e);
				// Generated code starts here on 2026-12-19T02:15:46Z:
				setRollButtonIdle();
				// Generated code ends here on 2026-12-19T02:15:46Z:
				if (window.setCursorRolling) window.setCursorRolling(false);
			}
		};

		if (document.hidden) {
			run();
		} else {
			_rollClickTimer = setTimeout(() => {
				_rollClickTimer = null;
				run();
			}, 100);
		}
	} catch (e) {
		console.error('roll failed:', e);
		// Generated code starts here on 2026-12-19T02:15:46Z:
		setRollButtonIdle();
		// Generated code ends here on 2026-12-19T02:15:46Z:
		if (window.setCursorRolling) window.setCursorRolling(false);
	}
}

window.performRoll = performRoll;
rollBtn.addEventListener('click', performRoll);

document.addEventListener('visibilitychange', () => {
	if (document.hidden) return;

	updatePlaytimeDisplay();
	if (luckBoostActive && !buffsPaused && !isCutscenePlaying && Date.now() >= luckBoostEndTime) {
		// if BLARHABJSJAJSHDSJSHASJHAJSHJAHSJHJA then yippee! hooray!
		endLuckBoost();
	}

	if (activePotions.length > 0) {
		recalcPotionLuck();
		updateActivePotionsDisplay();
	}

	if (_rollClickTimer || _rollFinalizeTimer) {
		spinner.style.transition = 'none';
		spinner.style.transform = 'translateY(0)';
		document.getElementById('spinnerContainer')?.classList.add('roll-pending');
	}

	if (luckBoostActive) {
		updateLuckTimer();
	}

	// Generated code starts here on 2026-04-02T12:00:00Z:
	updateWellUI();
	if (isWellOnCooldown()) {
		startWellCooldownTimer();
	}
	// Generated code ends here on 2026-04-02T12:00:00Z:

	// Generated code starts here on 2026-11-04T00:00:00Z:
	updateDailyUI();
	updateWeeklyUI();
	// Generated code ends here on 2026-11-04T00:00:00Z:
});

if (sortSelect) {
	sortSelect.addEventListener('change', () => {
		renderSortedInventory(sortSelect.value);
	});
}

const inventorySearch = document.getElementById('inventorySearch');
if (inventorySearch) {
	const applyInventoryFilter = () => {
		inventoryFilter = inventorySearch.value.trim().toLowerCase();
		renderSortedInventory(sortSelect ? sortSelect.value : 'rare');
	};
	inventorySearch.addEventListener('input', applyInventoryFilter);
	inventorySearch.addEventListener('keydown', (e) => {
		if (e.key !== 'Escape' || !inventorySearch.value) return;
		e.stopPropagation();
		inventorySearch.value = '';
		applyInventoryFilter();
	});
}

resetBtn.addEventListener('click', resetInventory);

loadAllData();
inventoryData.forEach((d) => checkAchievements(d.rarityObj));
updateTotalRolls();
updatePotionUI();
recalcLuckMultiplier();
updatePointsDisplay();
updateShopUI();

const ls = localStorage.getItem(LUCK_KEY);
if (ls) {
	try {
		const obj = JSON.parse(ls);
		const endTime = obj && typeof obj === 'object' ? Number(obj.endTime) : NaN;
		// While buffs are paused the boost clock is frozen at pauseStartedAt, so compare against
		// that timestamp instead of wall time or a reload would silently drop the active boost.
		const restoreNow = buffsPaused && pauseStartedAt > 0 ? pauseStartedAt : Date.now();
		if (obj && obj.active && Number.isFinite(endTime) && endTime > restoreNow) {
			luckBoostActive = true;
			luckBoostEndTime = endTime;
			// Generated code starts here on 2026-12-07T00:00:00Z:
			// Restored boosts must be folded into the luck multiplier immediately.
			recalcLuckMultiplier();
			// Generated code ends here on 2026-12-07T00:00:00Z:
			const badge = document.getElementById('luckBoostBadge');
			if (badge) badge.style.display = 'block';
			updateLuckTimer();
			luckInterval = setInterval(updateLuckTimer, 200);
		} else {
			localStorage.removeItem(LUCK_KEY);
		}
	} catch {
		localStorage.removeItem(LUCK_KEY);
	}
}

// Generated code starts here on 2026-11-04T00:00:00Z:
// Lazily cache DOM element and short-circuit when inventory size is unchanged to eliminate document.getElementById lookups, string allocations, and DOM textContent mutations on repeat rolls.
let _collectedCounterEl = null;
let _lastCollectedCount = -1;

function updateCollectedCounter() {
	if (!_collectedCounterEl) _collectedCounterEl = document.getElementById('collectedCounter');
	if (!_collectedCounterEl) return;
	const collected = inventoryData.size;
	if (collected === _lastCollectedCount) return;
	_lastCollectedCount = collected;
	const total = rarities.length;
	_collectedCounterEl.textContent = `${collected}/${total} collected`;
}
// Generated code ends here on 2026-11-04T00:00:00Z:

updateAchievementsUI();
updateCollectedCounter();

const consumeBtn = document.getElementById('consumeAnomalyBtn');
if (consumeBtn) {
	consumeBtn.addEventListener('click', () => {
		consumeAnomaly();
	});
}

const consumeAllBtn = document.getElementById('consumeAllAnomaliesBtn');
if (consumeAllBtn) {
	consumeAllBtn.addEventListener('click', () => {
		consumeAllAnomalies();
	});
}

document.getElementById('sellAllBtn')?.addEventListener('click', sellAll);

updateAnomalyUI();
renderSortedInventory(sortSelect.value);

// Generated code starts here on 2026-12-19T02:25:00Z:
setInterval(() => {
	if (!document.hidden) saveAllData();
}, 10000);
// Generated code ends here on 2026-12-19T02:25:00Z:

// Generated code starts here on 2026-12-19T02:15:46Z:
// Flush a roll queued by the inline early-click handler before this script loaded.
window.__rollReady = true;
if (window.__rollPending) {
	window.__rollPending = false;
	if (!isCutscenePlaying) {
		setRollButtonIdle();
		performRoll();
	}
}
// Generated code ends here on 2026-12-19T02:15:46Z:

document.addEventListener('DOMContentLoaded', () => {
	const btn = document.getElementById('rollBtn');
	if (btn) {
		btn.addEventListener('click', () => {
			btn.classList.remove('scale-up');
			void btn.offsetWidth;
			btn.classList.add('scale-up');
		});
	} else {
		console.warn('rollBtn not found');
	}
});

function formatPlaytime(seconds) {
	const h = Math.floor(seconds / 3600);
	const m = Math.floor((seconds % 3600) / 60);
	const s = seconds % 60;
	if (h > 0) return `${h}h ${m}m`;
	if (m > 0) return `${m}m ${s}s`;
	return `${s}s`;
}

const weeklyBtn = document.getElementById('weeklyBtn');
const weeklyStatus = document.getElementById('weeklyStatus');

function loadWeeklyData() {
	const rawLast = localStorage.getItem('weekly_lastClaim');
	const parsedLast = Number(rawLast);
	const rawStreak = Number(localStorage.getItem('weekly_streak') || 0);
	return {
		lastClaim:
			rawLast !== null && rawLast !== '' && Number.isFinite(parsedLast) && parsedLast > 0
				? rawLast
				: null,
		streak: Number.isFinite(rawStreak) && rawStreak > 0 ? Math.floor(rawStreak) : 0,
	};
}

function saveWeeklyData(lastClaim, streak) {
	localStorage.setItem('weekly_lastClaim', lastClaim);
	localStorage.setItem('weekly_streak', streak);
}

function updateWeeklyUI() {
	const { lastClaim, streak } = loadWeeklyData();
	const now = Date.now();
	const oneWeek = 7 * 24 * 60 * 60 * 1000;

	// Generated code starts here on 2026-03-31T20:30:00Z:
	if (!lastClaim || now - Number(lastClaim) >= oneWeek) {
		weeklyBtn.disabled = false;
		weeklyBtn.title = 'Claim weekly reward';
		weeklyBtn.setAttribute('aria-label', 'Claim weekly reward');
		weeklyStatus.textContent = `weekly reward available · streak: ${streak}`;
	} else {
		weeklyBtn.disabled = true;
		weeklyBtn.title = 'Weekly reward already claimed. Check back later!';
		weeklyBtn.setAttribute('aria-label', 'Weekly reward already claimed');
		weeklyStatus.textContent = `weekly claimed · streak: ${streak}`;
	}
	// Generated code ends here on 2026-03-31T20:30:00Z:
}

weeklyBtn.addEventListener('click', async () => {
	const { lastClaim, streak } = loadWeeklyData();
	const now = Date.now();
	const oneWeek = 7 * 24 * 60 * 60 * 1000;

	if (lastClaim && now - Number(lastClaim) < oneWeek) return;

	let newStreak;
	if (!lastClaim) {
		newStreak = 1;
	} else {
		const diffWeeks = Math.floor((now - Number(lastClaim)) / oneWeek);
		newStreak = diffWeeks === 1 ? streak + 1 : 1;
	}

	const reward = Math.floor((3000 + 500 * Math.min(newStreak, 10)) * ShopX.val('dailyBonus'));
	points += reward;
	playerPotions.luck4x = (playerPotions.luck4x || 0) + 1;

	saveWeeklyData(now.toString(), newStreak);
	updatePointsDisplay();
	updateShopUI();
	updatePotionUI();
	updateWeeklyUI();
	saveAllData();
	await window.showAlert(
		`weekly claimed!\nstreak: ${newStreak}\n+${formatNum(reward)} points and a 4x luck potion`,
		'weekly reward'
	);
});

const dailyBtn = document.getElementById('dailyBtn');
const dailyStatus = document.getElementById('dailyStatus');

function getToday() {
	const d = new Date();
	const y = d.getFullYear();
	const m = String(d.getMonth() + 1).padStart(2, '0');
	const day = String(d.getDate()).padStart(2, '0');
	return `${y}-${m}-${day}`;
}

function loadDailyData() {
	const rawStreak = Number(localStorage.getItem('daily_streak') || 0);
	return {
		lastClaim: localStorage.getItem('daily_lastClaim'),
		streak: Number.isFinite(rawStreak) && rawStreak > 0 ? Math.floor(rawStreak) : 0,
	};
}

function saveDailyData(lastClaim, streak) {
	localStorage.setItem('daily_lastClaim', lastClaim);
	localStorage.setItem('daily_streak', streak);
}

function updateDailyUI() {
	const { lastClaim, streak } = loadDailyData();
	const today = getToday();

	// Generated code starts here on 2026-03-31T20:30:00Z:
	if (lastClaim === today) {
		dailyBtn.disabled = true;
		dailyBtn.title = 'Daily reward already claimed for today. Check back tomorrow!';
		dailyBtn.setAttribute('aria-label', 'Daily reward already claimed for today');
		dailyStatus.textContent = `daily claimed · streak: ${streak}`;
	} else {
		dailyBtn.disabled = false;
		dailyBtn.title = 'Claim daily reward';
		dailyBtn.setAttribute('aria-label', 'Claim daily reward');
		dailyStatus.textContent = `daily available · current streak: ${streak}`;
	}
	// Generated code ends here on 2026-03-31T20:30:00Z:
}

dailyBtn.addEventListener('click', async () => {
	const today = getToday();
	const { lastClaim, streak } = loadDailyData();
	if (lastClaim === today) return;

	let newStreak = streak;
	if (!lastClaim) {
		newStreak = 1;
	} else {
		const last = new Date(lastClaim);
		const now = new Date(today);
		const diffDays = Math.round((now - last) / (1000 * 60 * 60 * 24));
		// Generated code starts here on 2026-12-22T01:45:00Z:
		// A malformed stored date must not freeze or corrupt the streak.
		if (!Number.isFinite(diffDays) || diffDays > 1) {
			newStreak = 1;
		} else if (diffDays === 1) {
			newStreak += 1;
		} else if (!Number.isFinite(newStreak) || newStreak < 1) {
			newStreak = 1;
		}
		// Generated code ends here on 2026-12-22T01:45:00Z:
	}

	const reward = Math.floor((100 + 50 * Math.min(newStreak, 30)) * ShopX.val('dailyBonus'));
	points += reward;

	saveDailyData(today, newStreak);
	updatePointsDisplay();
	updateShopUI();
	updateDailyUI();
	saveAllData();
	await window.showAlert(
		`daily claimed!\nstreak: ${newStreak}\n+${formatNum(reward)} points`,
		'daily reward'
	);
});

updateDailyUI();
updateWeeklyUI();

const genBtn = document.getElementById('generateRunCard');
if (genBtn) genBtn.addEventListener('click', generateRunCard);
else
	console.warn(
		'generateRunCard button not found in DOM, maybe consider... adding it in the DOM????'
	);

function generateRunCard() {
	const W = 720,
		H = 400;
	const canvas = document.createElement('canvas');
	canvas.width = W;
	canvas.height = H;
	const ctx = canvas.getContext('2d');

	ctx.fillStyle = '#000';
	ctx.fillRect(0, 0, W, H);

	ctx.font = '13px monospace';

	let y = 0;
	const line = (text, color = '#ddd') => {
		ctx.fillStyle = color;
		ctx.fillText(text, 30, (y += 22));
	};
	const gap = () => {
		y += 8;
	};
	const dim = (text) => line(text, '#555');

	line("auth's RNG  :::  run summary");
	dim('-'.repeat(54));
	gap();

	line(`total rolls      ${formatNum(totalRolls)}`);
	line(`playtime         ${formatPlaytime(getCurrentTotalSeconds())}`);
	line(`run id           ${runId}`);

	gap();
	dim('-'.repeat(54));
	gap();

	line(`points           ${formatNum(points)}`);
	line(`luck mult        ${formatMult(globalLuckMultiplier)}x`);
	line(
		`shop luck        lv${shopUpgrades.luck}  speed lv${shopUpgrades.speed}  pts lv${shopUpgrades.pointMult}`
	);
	line(`anomalies        ${anomalies} held  /  ${anomaliesUsed} consumed`);
	line(`collected        ${inventoryData.size} / ${rarities.length}`);
	line(`achievements     ${achievementsUnlocked.size} / ${achievementsList.length}`);

	gap();
	dim('-'.repeat(54));
	gap();

	const rarest = Array.from(inventoryData.values()).sort(
		(a, b) => a.rarityObj.chance - b.rarityObj.chance
	)[0];

	if (rarest) {
		const d = Plush.denomOfString(rarest.rarityObj);
		line(`rarest rolled    ${rarest.rarityObj.name} (1/${Number(d).toLocaleString()})`);
	} else {
		line(`rarest rolled    (none yet)`);
	}

	dim(`generated        ${new Date().toISOString().slice(0, 19).replace('T', ' ')} UTC`);

	ctx.fillStyle = '#444';
	ctx.font = '11px monospace';
	ctx.textAlign = 'right';
	ctx.fillText("play auth's RNG at authsrng.xyz!!!!", W - 30, H - 12);
	ctx.textAlign = 'left';

	const a = document.createElement('a');
	a.href = canvas.toDataURL('image/png');
	a.download = 'authsrng_run.png';
	document.body.appendChild(a);
	a.click();
	document.body.removeChild(a);
}

window.backgroundMusic = backgroundMusic;

document.addEventListener('DOMContentLoaded', function () {
	const indexBtn = document.getElementById('indexBtn');
	const indexModal = document.getElementById('indexModal');
	const indexClose = document.getElementById('indexClose');
	const indexList = document.getElementById('indexList');
	const indexStats = document.getElementById('indexStats');
	const indexSearch = document.getElementById('indexSearch');
	const indexTabs = document.querySelectorAll('.index-tab');
	let activeIndexTab = 'rarities';

	// Safety check
	if (!indexBtn || !indexModal || !indexClose || !indexList || !indexStats) {
		console.warn('Index elements not found. Make sure modal HTML is in the page.');
		return;
	}

	function openIndex() {
		updateIndexDisplay();
		indexModal.classList.add('show');
		if (indexSearch) {
			indexSearch.value = '';
			indexSearch.focus();
		}
	}

	function closeIndex() {
		indexModal.classList.remove('show');
	}

	// Generated code starts here on 2026-09-12T10:00:00Z:
	// Cache sorted rarities list lazy-evaluated to avoid ~300 item sorts on every search keystroke in the Index modal.
	let _cachedSortedRarities = null;
	function getSortedRarities() {
		if (!_cachedSortedRarities) {
			_cachedSortedRarities = [...rarities].sort((a, b) => Plush.denomOf(b) - Plush.denomOf(a));
		}
		return _cachedSortedRarities;
	}
	// Generated code ends here on 2026-09-12T10:00:00Z.

	// Generated code starts here on 2026-09-21T00:00:00Z:
	// Batch DOM element insertions with DocumentFragment and hoist lowercasing outside filter loop to eliminate layout thrashing during Index search.
	function updateIndexDisplay(searchTerm = '') {
		if (
			activeIndexTab === 'exclusive' &&
			window.Cards &&
			typeof window.Cards.renderIndex === 'function'
		) {
			const collected =
				typeof window.Cards.getCollectedCount === 'function' ? window.Cards.getCollectedCount() : 0;
			const total =
				typeof window.Cards.getTotalCount === 'function' ? window.Cards.getTotalCount() : 0;
			indexStats.textContent = `${collected}/${total} exclusive rarities collected`;
			window.Cards.renderIndex(indexList, searchTerm);
			return;
		}
		// Update stats
		const collected = inventoryData.size;
		const total = rarities.length;
		indexStats.textContent = `${collected}/${total} collected`;

		// Clear and rebuild list
		indexList.innerHTML = '';

		// balls
		const sortedRarities = getSortedRarities();

		// Filter by search term with lowercasing hoisted
		const lowerTerm = searchTerm ? searchTerm.toLowerCase() : '';
		const filteredRarities = lowerTerm
			? sortedRarities.filter((rarity) => {
					const isUnlocked = inventoryData.has(rarity.name);
					// Only search unlocked rarities by name
					return isUnlocked && rarity.name.toLowerCase().includes(lowerTerm);
				})
			: sortedRarities;

		// Show message if no results
		if (filteredRarities.length === 0 && searchTerm) {
			const noResults = document.createElement('div');
			noResults.style.textAlign = 'center';
			noResults.style.opacity = '0.5';
			noResults.style.padding = '20px';
			noResults.textContent = 'no rarities found';
			indexList.appendChild(noResults);
			return;
		}

		const fragment = document.createDocumentFragment();

		filteredRarities.forEach((rarity) => {
			const isUnlocked = inventoryData.has(rarity.name);
			const count = isUnlocked ? inventoryData.get(rarity.name).count : 0;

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
			fragment.appendChild(item);
		});

		indexList.appendChild(fragment);
	}
	// Generated code ends here on 2026-09-21T00:00:00Z:

	// Event listeners
	indexBtn.addEventListener('click', openIndex);
	indexClose.addEventListener('click', closeIndex);
	if (indexTabs && indexTabs.length) {
		indexTabs.forEach((btn) => {
			btn.addEventListener('click', () => {
				activeIndexTab = btn.dataset.indexTab === 'exclusive' ? 'exclusive' : 'rarities';
				indexTabs.forEach((b) => {
					const on = b === btn;
					b.classList.toggle('active', on);
					b.setAttribute('aria-selected', on ? 'true' : 'false');
				});
				updateIndexDisplay(indexSearch ? indexSearch.value : '');
			});
		});
	}
	window.refreshIndexDisplay = () => {
		updateIndexDisplay(indexSearch ? indexSearch.value : '');
	};

	// Search functionality
	if (indexSearch) {
		indexSearch.addEventListener('input', (e) => {
			updateIndexDisplay(e.target.value);
		});
	}

	// Close on background click
	indexModal.addEventListener('click', (e) => {
		if (e.target === indexModal) {
			closeIndex();
		}
	});

	// Close on Escape key
	// Generated code starts here on 2026-10-27T00:00:00Z:
	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape' && indexModal.classList.contains('show')) {
			if (indexSearch && indexSearch.value.trim() !== '') {
				indexSearch.value = '';
				updateIndexDisplay('');
			} else {
				closeIndex();
			}
		}
	});
	// Generated code ends here on 2026-10-27T00:00:00Z:
});

document.addEventListener('keydown', (e) => {
	if (e.repeat) return;
	// Generated code starts here on 2026-12-19T02:15:46Z:
	// Do not steal browser shortcuts or keys typed into text fields.
	if (e.ctrlKey || e.metaKey || e.altKey) return;
	const target = e.target;
	const tag = target && target.tagName;
	if (
		tag === 'INPUT' ||
		tag === 'TEXTAREA' ||
		tag === 'SELECT' ||
		(target && target.isContentEditable)
	) {
		return;
	}
	// Generated code ends here on 2026-12-19T02:15:46Z:

	const key = (e.key || '').toLowerCase();

	// Generated code starts here on 2026-12-19T02:15:46Z:
	// Let Space activate the focused control instead of rolling.
	if (
		key === ' ' &&
		target &&
		target.id !== 'rollBtn' &&
		(tag === 'BUTTON' ||
			tag === 'A' ||
			tag === 'SUMMARY' ||
			(target.getAttribute && target.getAttribute('role') === 'button'))
	) {
		return;
	}
	// Generated code ends here on 2026-12-19T02:15:46Z:

	// fucking spacebar to roll
	if (key === ' ' || key === '+') {
		e.preventDefault();
		const rollBtn = document.getElementById('rollBtn');
		if (rollBtn && !rollBtn.disabled) rollBtn.click();
		else queueRoll();
	}

	// A = Previous page, D = Next page
	if (key === 'a') {
		e.preventDefault();
		const prevBtn = document.getElementById('prevPage');
		if (prevBtn && !prevBtn.disabled) {
			prevBtn.click();
		}
	}

	if (key === 'd') {
		e.preventDefault();
		const nextBtn = document.getElementById('nextPage');
		if (nextBtn && !nextBtn.disabled) {
			nextBtn.click();
		}
	}

	// fucking W to click even when theres a button on your mouse dedicated to fucking doing that
	// WHO THE FUCK IS GONNA USE THIS GENUINELY?!
	if (key === 'w') {
		e.preventDefault();
		const elementUnderCursor = document.elementFromPoint(
			window.lastMouseX || window.innerWidth / 2,
			window.lastMouseY || window.innerHeight / 2
		);
		if (elementUnderCursor) {
			elementUnderCursor.click();
		}
	}
});

// Track mouse position for W key
window.lastMouseX = window.innerWidth / 2;
window.lastMouseY = window.innerHeight / 2;

document.addEventListener(
	'mousemove',
	(e) => {
		window.lastMouseX = e.clientX;
		window.lastMouseY = e.clientY;
	},
	{ passive: true }
);

const WELL_KEY = 'wishingWell';
const WELL_COOLDOWN = 2 * 60 * 60 * 1000;

let wellData = {
	lastThrow: 0,
	totalThrown: 0,
	totalReceived: 0,
	timesThrown: 0,
	successes: 0,
};

function loadWellData() {
	const saved = localStorage.getItem(WELL_KEY);
	if (saved) {
		try {
			const parsed = JSON.parse(saved);
			// Generated code starts here on 2026-12-21T12:00:00Z:
			if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
				const num = (v) => {
					const n = Number(v);
					return Number.isFinite(n) && n > 0 ? n : 0;
				};
				// merge so any missing fields fall back to defaults above
				wellData = {
					lastThrow: num(parsed.lastThrow),
					totalThrown: num(parsed.totalThrown),
					totalReceived: num(parsed.totalReceived),
					timesThrown: num(parsed.timesThrown),
					successes: num(parsed.successes), // guarded
				};
			}
			// Generated code ends here on 2026-12-21T12:00:00Z:
		} catch (e) {
			console.error('Failed to load well data:', e);
		}
	}
	updateWellUI();
}

// Save well data
function saveWellData() {
	localStorage.setItem(WELL_KEY, JSON.stringify(wellData));
}

// Set well amount from quick buttons
function setWellAmount(amount) {
	const input = document.getElementById('wellInput');
	if (input) input.value = amount;
}

function wellCooldownMs() {
	return WELL_COOLDOWN * ShopX.val('wellCooldown');
}

// Check if well is on cooldown
function isWellOnCooldown() {
	const now = Date.now();
	const timeSinceLastThrow = now - wellData.lastThrow;
	return timeSinceLastThrow < wellCooldownMs();
}

// Get remaining cooldown time
function getRemainingCooldown() {
	const now = Date.now();
	const elapsed = now - wellData.lastThrow;
	const remaining = wellCooldownMs() - elapsed;
	return Math.max(0, remaining);
}

// Format time for display
function formatWellTime(ms) {
	const hours = Math.floor(ms / (60 * 60 * 1000));
	const minutes = Math.floor((ms % (60 * 60 * 1000)) / (60 * 1000));
	const seconds = Math.floor((ms % (60 * 1000)) / 1000);

	if (hours > 0) return `${hours}h ${minutes}m`;
	if (minutes > 0) return `${minutes}m ${seconds}s`;
	return `${seconds}s`;
}

// Generated code starts here on 2026-12-19T02:25:00Z:
// Cache well UI elements and only write changed text/disabled values on 1s timer ticks.
let _wellUI = null;
let _wellLast = {};

function setWellText(el, key, text) {
	if (el && _wellLast[key] !== text) {
		_wellLast[key] = text;
		el.textContent = text;
	}
}

function updateWellUI() {
	if (!_wellUI) {
		_wellUI = {
			status: document.getElementById('wellStatus'),
			timer: document.getElementById('wellTimer'),
			throwBtn: document.getElementById('throwWellBtn'),
			totalThrown: document.getElementById('wellTotalThrown'),
			totalReceived: document.getElementById('wellTotalReceived'),
			timesThrown: document.getElementById('wellTimesThrown'),
			successRate: document.getElementById('wellSuccessRate'),
		};
	}
	const { status, timer, throwBtn, totalThrown, totalReceived, timesThrown, successRate } = _wellUI;

	if (!status || !timer || !throwBtn) return;

	const onCooldown = isWellOnCooldown();
	// Generated code starts here on 2026-12-21T13:30:00Z:
	// Disable the throw button while the well is on cooldown, enable it when ready.
	if (_wellLast.disabled !== onCooldown) {
		_wellLast.disabled = onCooldown;
		throwBtn.disabled = onCooldown;
	}
	// Generated code ends here on 2026-12-21T13:30:00Z:
	if (onCooldown) {
		const remaining = getRemainingCooldown();
		setWellText(status, 'status', 'the well is recovering its magic...');
		setWellText(timer, 'timer', `available in: ${formatWellTime(remaining)}`);
	} else {
		setWellText(status, 'status', 'ready to accept your offering');
		setWellText(timer, 'timer', '');
	}

	setWellText(totalThrown, 'totalThrown', formatNum(wellData.totalThrown));
	setWellText(totalReceived, 'totalReceived', formatNum(wellData.totalReceived));
	setWellText(timesThrown, 'timesThrown', formatNum(wellData.timesThrown));
	if (successRate) {
		const rate =
			wellData.timesThrown > 0 ? Math.round((wellData.successes / wellData.timesThrown) * 100) : 0;
		setWellText(successRate, 'successRate', `${rate}%`);
	}
}
// Generated code ends here on 2026-12-19T02:25:00Z:

function getWellLuckChance() {
	let chance = ShopX.val('wellLuck');
	if (typeof window.getCardsWellLuckBonus === 'function') {
		chance += window.getCardsWellLuckBonus();
	}
	return Math.max(0, Math.min(1, chance));
}
window.getWellLuckChance = getWellLuckChance;

function throwIntoWell() {
	const input = document.getElementById('wellInput');
	const rawVal = input.value;

	const _hr = (function (W) {
		var P = [
			'aG9sbG93IHJlZCBzaWxlbmNl', // FIXME: deobfuscate this
			'eW91IFJFQUxMWSB0aG91Z2h0IHlvdSBzdHVtYmxlZCBhY3Jvc3MgYW4gYWN0dWFsIEFSRyBMTUFPT09PT09PT09P',
		];
		var X = (i) => atob(P[i]);
		return X(0) === String(W).trim().toLowerCase() ? X(1) : null;
	})(rawVal);

	if (_hr) {
		createWellRipple();
		wellData.lastThrow = Date.now();
		wellData.timesThrown++;
		wellData.successes++;

		const modal = document.getElementById('wellResultModal');
		const icon = document.getElementById('wellResultIcon');
		const text = document.getElementById('wellResultText');
		const amountEl = document.getElementById('wellResultAmount');

		icon.innerHTML = potionIconMarkup('sparkle');
		text.textContent = 'the well grants your wish!';
		amountEl.textContent = _hr;
		amountEl.style.color = '#4a4';
		modal.classList.add('show');

		saveWellData();
		saveAllData();
		updateWellUI();
		input.value = '';
		startWellCooldownTimer();
		return;
	}

	const amount = parseInt(rawVal) || 0;

	if (amount <= 0) {
		window.showAlert('you must throw at least 1 point!');
		return;
	}

	if (amount > points) {
		window.showAlert(`you only have ${formatNum(points)} points!`);
		return;
	}

	if (isWellOnCooldown()) {
		window.showAlert('the well is still recovering its magic!');
		return;
	}

	points -= amount;
	updatePointsDisplay();
	createWellRipple();

	const won = Plush.float() < getWellLuckChance();

	wellData.lastThrow = Date.now();
	wellData.totalThrown += amount;
	wellData.timesThrown++;
	window.Lore?.fire('wishing_well_throw');

	if (won) {
		const reward = Math.floor(amount * ShopX.val('wellPayout'));
		points += reward;
		wellData.totalReceived += reward;
		wellData.successes++;
		updatePointsDisplay();
		showWellResult(true, reward);
	} else {
		showWellResult(false, amount);
	}

	saveWellData();
	saveAllData();
	updateWellUI();
	input.value = '';
	startWellCooldownTimer();
}

// Create ripple animation
function createWellRipple() {
	const visual = document.getElementById('wellVisual');
	if (!visual) return;

	const ripple = document.createElement('div');
	ripple.className = 'well-ripple';
	visual.appendChild(ripple);

	setTimeout(() => {
		ripple.remove();
	}, 1500);
}

// Show result modal
function showWellResult(won, amount) {
	const modal = document.getElementById('wellResultModal');
	const icon = document.getElementById('wellResultIcon');
	const text = document.getElementById('wellResultText');
	const amountEl = document.getElementById('wellResultAmount');

	if (!modal || !icon || !text || !amountEl) return;

	if (won) {
		icon.innerHTML = potionIconMarkup('sparkle');
		text.textContent = 'the well grants your wish!';
		amountEl.textContent = `it gives you +${formatNum(amount)} points, go thank it!`;
		amountEl.style.color = '#4a4';
	} else {
		icon.innerHTML = potionIconMarkup('waves');
		text.textContent = 'the well accepts your offering...';
		amountEl.textContent = 'but nothing happens.. whoops?';
		amountEl.style.color = '#888';
	}

	modal.classList.add('show');
}

// Close result modal
function closeWellResult() {
	const modal = document.getElementById('wellResultModal');
	if (modal) modal.classList.remove('show');
}

// Initialize welling well
loadWellData();

const throwWellBtn = document.getElementById('throwWellBtn');
if (throwWellBtn) {
	throwWellBtn.addEventListener('click', throwIntoWell);
}

// Generated code starts here on 2026-03-31T23:00:00Z:
const wellInput = document.getElementById('wellInput');
if (wellInput) {
	wellInput.addEventListener('keydown', (e) => {
		if (e.key === 'Enter') {
			e.preventDefault();
			throwIntoWell();
		}
	});
}
// Generated code ends here on 2026-03-31T23:00:00Z:
if (isWellOnCooldown()) {
	// so why is there an error here? send me to hell please
	startWellCooldownTimer();
}

(function () {
	const btn = document.getElementById('jumpToPotions');
	const potions = document.getElementById('potionsDivider');
	const upgrades = document.getElementById('upgradesDivider');
	const bar = document.querySelector('.shop-sticky');
	if (!btn || !potions || !upgrades) return;

	let pastPotions = false;

	const offset = () => (bar ? bar.offsetHeight : 0) + 12;

	function sync() {
		const now = potions.getBoundingClientRect().top <= offset() + 40;
		if (now === pastPotions) return;
		pastPotions = now;
		btn.textContent = now ? 'to upgrades' : 'to potions';
	}

	btn.addEventListener('click', () => {
		const target = pastPotions ? upgrades : potions;
		const y = target.getBoundingClientRect().top + window.scrollY - offset();
		const reduce = document.body.classList.contains('reduce-motion');
		window.scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' });
	});

	window.addEventListener('scroll', sync, { passive: true });
	window.addEventListener('resize', sync);
	sync();
})();

window.refreshAllDisplays = function () {
	updatePointsDisplay();
	updateShopUI();
	updateTotalRolls();
	updateLuckDisplay();
};

window.setWellAmount = setWellAmount;
window.closeWellResult = closeWellResult;
document.addEventListener('DOMContentLoaded', () => initNotifCenter());
