(function () {
	'use strict';
	// i got lazy
	const KEY = 'lategameData';

	const COSTS = {
		counterweight: { base: 2e9, growth: 1.6 },
		luck2: { base: 2e10, growth: 1.4 },
		printer2: { base: 2e11, growth: 1.5 },
		sell2: { base: 2e12, growth: 1.7 },
	};

	const WEIGHT_STEP = 1.2;
	const COUNTERWEIGHT_STEP = 1.15;
	const MAX_BULK = 1000;
	const UNLOCK_POINTS = 1e9;

	const UPGRADES = [
		{
			id: 'luck2',
			name: 'luck II',
			desc: '+2% to your final luck multiplier per level',
			effect: (n) => 1 + 0.02 * n,
		},
		{
			id: 'printer2',
			name: 'printer II',
			desc: '+25% point printer income per level',
			effect: (n) => 1 + 0.25 * n,
		},
		{
			id: 'sell2',
			name: 'sell value',
			desc: '+10% points from selling rarities per level',
			effect: (n) => 1 + 0.1 * n,
		},
	];

	// Generated code starts here on 2026-12-21T23:10:00Z:
	let _data = null;
	let _shopRowCache = null;
	const UPGRADE_BY_ID = Object.fromEntries(UPGRADES.map((u) => [u.id, u]));
	// Generated code ends here on 2026-12-21T23:10:00Z:

	function load() {
		// Generated code starts here on 2026-12-21T23:10:00Z:
		// Keep state in memory; storage events and reloadLategameCache invalidate it.
		if (_data) return _data;
		let raw = null;
		try {
			raw = localStorage.getItem(KEY);
		} catch (_) {}
		// Generated code ends here on 2026-12-21T23:10:00Z:
		let parsed = {};
		try {
			parsed = JSON.parse(raw || '{}') || {};
		} catch (_) {}
		// Generated code starts here on 2026-12-21T12:00:00Z:
		if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) parsed = {};
		const data = Object.assign(
			{ unlocked: false, counterweight: 0, luck2: 0, printer2: 0, sell2: 0 },
			parsed
		);
		data.unlocked = data.unlocked === true || data.unlocked === 1 || data.unlocked === 'true';
		['counterweight', 'luck2', 'printer2', 'sell2'].forEach((key) => {
			const n = Math.floor(Number(data[key]));
			data[key] = Number.isFinite(n) && n >= 0 ? n : 0;
		});
		_data = data;
		// Generated code ends here on 2026-12-21T12:00:00Z:
		return _data;
	}

	function save(d) {
		_data = d;
		localStorage.setItem(KEY, JSON.stringify(d));
		window.saveAllData?.();
	}

	function costOf(id, level) {
		const c = COSTS[id];
		if (!c) return Infinity;
		const lv = Number(level);
		const safe = Number.isFinite(lv) && lv > 0 ? Math.floor(lv) : 0;
		const cost = Math.ceil(c.base * Math.pow(c.growth, safe));
		return Number.isFinite(cost) ? cost : Infinity;
	}

	function milestones() {
		let m = 0;
		const consts = window.getStarmapConstellationsCount?.() || 0;
		m += consts;
		const rolls = typeof totalRolls !== 'undefined' ? totalRolls : 0;
		if (rolls >= 1e5) m += Math.floor(Math.log10(rolls)) - 4;
		try {
			if (window.dealerStore?.load().dead) m += 1;
		} catch (_) {}
		return m;
	}

	function rawWeight() {
		return Math.pow(WEIGHT_STEP, milestones());
	}

	function checkUnlock() {
		// Generated code starts here on 2026-12-21T15:00:00Z:
		// Once unlocked (or before the unlock threshold), skip re-reading localStorage.
		if (_data && (_data.unlocked || (window.getPoints?.() || 0) < UNLOCK_POINTS)) return;
		// Generated code ends here on 2026-12-21T15:00:00Z:
		const d = load();
		if (d.unlocked) return;
		if ((window.getPoints?.() || 0) < UNLOCK_POINTS) return;
		d.unlocked = true;
		save(d);
		window.showAnomalyPopup?.('something heavy settles over the shop...');
		recalc();
		render();
	}

	// Generated code starts here on 2026-12-21T23:10:00Z:
	function weightFromData(d) {
		if (!d.unlocked) return 1;
		return Math.max(1, rawWeight() / Math.pow(COUNTERWEIGHT_STEP, d.counterweight));
	}

	function getWeight() {
		return weightFromData(load());
	}
	// Generated code ends here on 2026-12-21T23:10:00Z:

	function fmt(n) {
		return typeof window.formatNum === 'function' ? window.formatNum(n) : String(Math.round(n));
	}

	function fmtMult(n) {
		return typeof window.formatMult === 'function' ? window.formatMult(n) : n.toFixed(2);
	}

	function upgradeMult(id) {
		// Generated code starts here on 2026-12-21T23:10:00Z:
		const u = UPGRADE_BY_ID[id];
		return u ? u.effect(load()[id]) : 1;
		// Generated code ends here on 2026-12-21T23:10:00Z:
	}

	function applyLuck(m) {
		// Generated code starts here on 2026-12-21T23:10:00Z:
		const d = load();
		const u = UPGRADE_BY_ID.luck2;
		return Math.max(1, (m * u.effect(d.luck2)) / weightFromData(d));
		// Generated code ends here on 2026-12-21T23:10:00Z:
	}

	function breakdown() {
		const out = [];
		const w = getWeight();
		if (w > 1.0001) out.push(`weight: /${fmtMult(w)}x`);
		const l2 = load().luck2;
		if (l2 > 0) out.push(`luck II: ${fmtMult(upgradeMult('luck2'))}x`);
		return out;
	}

	function recalc() {
		if (typeof recalcLuckMultiplier === 'function') recalcLuckMultiplier();
	}

	let busy = false;

	function buy(id, bulk) {
		if (!Object.prototype.hasOwnProperty.call(COSTS, id)) return;
		busy = true;
		try {
			const d = load();
			if (typeof d[id] !== 'number' || !Number.isFinite(d[id]) || d[id] < 0) d[id] = 0;
			const want = bulk ? MAX_BULK : 1;
			const available = window.getPoints?.() || 0;
			let n = 0;
			let totalCost = 0;
			while (n < want) {
				const cost = costOf(id, d[id] + n);
				const nextTotal = totalCost + cost;
				if (!Number.isFinite(cost) || !Number.isFinite(nextTotal) || available < nextTotal) break;
				totalCost = nextTotal;
				n++;
			}
			if (!n) {
				window.showAlert?.('not enough points!');
				return;
			}
			if (typeof window.spendPoints !== 'function' || !window.spendPoints(totalCost)) return;
			d[id] += n;
			save(d);
			recalc();
			render();
		} finally {
			busy = false;
		}
	}

	function row(name, desc, level, cost, onBuy, onMax, canAfford) {
		const el = document.createElement('div');
		el.className = 'shop-item';
		el.dataset.cost = String(cost);
		el.innerHTML = `
			<div class="shop-item-header">
				<div class="shop-item-name">${name}</div>
				<div class="shop-item-level">lv ${fmt(level)}</div>
			</div>
			<div class="shop-item-desc">${desc}</div>
			<div class="shop-item-footer">
				<div class="shop-item-cost">${fmt(cost)} pts</div>
				<div style="display:flex;gap:6px;">
					<button class="small lg-buy" ${canAfford ? '' : 'disabled'}>buy</button>
					<button class="small lg-max" ${canAfford ? '' : 'disabled'}>max</button>
				</div>
			</div>`;
		el.querySelector('.lg-buy').addEventListener('click', onBuy);
		el.querySelector('.lg-max').addEventListener('click', onMax);
		return el;
	}

	function ensureRoot() {
		let root = document.getElementById('lategameShop');
		if (root) return root;
		const anchor = document.getElementById('potionsContainer');
		if (!anchor || !anchor.parentElement) return null;
		root = document.createElement('div');
		root.id = 'lategameShop';
		anchor.parentElement.appendChild(root);
		return root;
	}

	function render() {
		const root = ensureRoot();
		if (!root) return;
		const d = load();
		const pts = window.getPoints?.() || 0;
		root.innerHTML = '';
		// Generated code starts here on 2026-12-21T15:00:00Z:
		_shopRowCache = null;
		// Generated code ends here on 2026-12-21T15:00:00Z:
		if (!d.unlocked) return;

		const div1 = document.createElement('div');
		div1.className = 'shop-divider';
		div1.innerHTML = '<span class="shop-divider-label">the weight</span>';
		root.appendChild(div1);

		const w = getWeight();
		const info = document.createElement('div');
		info.className = 'shop-item';
		info.innerHTML = `
			<div class="shop-item-name">current weight: /${fmtMult(w)}x luck</div>
			<div class="shop-item-desc">
				it grows as you advance: constellations, every power of ten of rolls past 100K, and what you did at the table.
				counterweights divide it, but it never drops below 1x...
			</div>`;
		root.appendChild(info);

		const cw = costOf('counterweight', d.counterweight);
		root.appendChild(
			row(
				'counterweight',
				`divides the weight by ${COUNTERWEIGHT_STEP} per level`,
				d.counterweight,
				cw,
				() => buy('counterweight', false),
				() => buy('counterweight', true),
				pts >= cw
			)
		);

		const div2 = document.createElement('div');
		div2.className = 'shop-divider';
		div2.innerHTML = '<span class="shop-divider-label">ascended upgrades</span>';
		root.appendChild(div2);

		UPGRADES.forEach((u) => {
			const c = costOf(u.id, d[u.id]);
			root.appendChild(
				row(
					u.name,
					`${u.desc} (now ${fmtMult(u.effect(d[u.id]))}x)`,
					d[u.id],
					c,
					() => buy(u.id, false),
					() => buy(u.id, true),
					pts >= c
				)
			);
		});
	}

	let lastWeight = null;
	setInterval(() => {
		// Generated code starts here on 2026-12-21T23:10:00Z:
		if (document.hidden) return;
		// Generated code ends here on 2026-12-21T23:10:00Z:
		checkUnlock();
		const w = getWeight();
		if (lastWeight === null || Math.abs(w - lastWeight) > 1e-9) {
			lastWeight = w;
			recalc();
		}
	}, 5000);

	// Generated code starts here on 2026-12-21T15:00:00Z:
	// Cache shop rows and buttons and only update buttons when affordability flips.
	function getShopRowCache() {
		const root = document.getElementById('lategameShop');
		if (!root || !root.firstChild) return [];
		if (
			!_shopRowCache ||
			_shopRowCache.root !== root ||
			!_shopRowCache.rows.length ||
			!_shopRowCache.rows[0].el.isConnected
		) {
			_shopRowCache = {
				root,
				rows: Array.from(root.querySelectorAll('.shop-item[data-cost]')).map((row) => ({
					el: row,
					cost: Number(row.dataset.cost),
					buttons: Array.from(row.querySelectorAll('button')),
					affordable: null,
				})),
			};
		}
		return _shopRowCache.rows;
	}

	document.addEventListener('pointsChanged', () => {
		checkUnlock();
		if (busy || document.hidden) return;
		const pts = window.getPoints?.() || 0;
		const rows = getShopRowCache();
		for (let i = 0; i < rows.length; i++) {
			const row = rows[i];
			const ok = pts >= row.cost;
			if (row.affordable === ok) continue;
			row.affordable = ok;
			for (let j = 0; j < row.buttons.length; j++) {
				row.buttons[j].disabled = !ok;
			}
		}
	});
	// Generated code ends here on 2026-12-21T15:00:00Z:

	window.Lategame = {
		applyLuck,
		breakdown,
		getWeight,
		sellMult: () => upgradeMult('sell2'),
		printerMult: () => upgradeMult('printer2'),
		render,
	};
	window.reloadLategameCache = () => {
		_data = null;
		recalc();
		render();
	};
	// Generated code starts here on 2026-12-21T23:10:00Z:
	window.addEventListener('storage', (e) => {
		if (e.key === KEY || e.key === null) {
			_data = null;
			recalc();
			render();
		}
	});
	// Generated code ends here on 2026-12-21T23:10:00Z:

	function tryInit(n) {
		if (document.getElementById('potionsContainer')) {
			render();
			recalc();
		} else if (n > 0) {
			setTimeout(() => tryInit(n - 1), 200);
		}
	}
	tryInit(25);
})();
