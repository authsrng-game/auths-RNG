(function (root) {
	if (
		!root.PlushRNG ||
		!root.PityTracker ||
		!root.StreakTracker ||
		!root.MomentumTracker ||
		!root.FortuneBank ||
		!root.ResistanceTracker ||
		!root.Epic
	) {
		throw new Error('Plush dependencies not loaded correctly?');
	}

	const VERSION = '3.1.0';
	const STORAGE_KEY = '_plush_v3';
	const LEGACY_KEY = '_beacon_v2';
	const AUTOSAVE_MS = 30000;
	const TRACKERS = ['pity', 'streak', 'momentum', 'fortune', 'resistance'];

	const FULL = 1n << 256n;
	const SCALE = 1000000000n;
	const MULT_PRECISION = 1000000n;
	const SCALE_REDUCED = SCALE / MULT_PRECISION;
	const NOTICEABLE_DENOM = 100n;

	const CAP_START_DENOM = 1000;
	const CAP_EXPONENT = 0.6;
	const GATE_START_DENOM = 50000;
	const GATE_BASE_ROLLS = 100;
	const GATE_EXPONENT = 0.25;
	const GATE_MAX_ROLLS = 1000000;

	const metaCache = new WeakMap();

	function getMeta(r) {
		let m = metaCache.get(r);
		if (m) return m;
		const denom =
			r.denomEpic && root.Epic
				? root.Epic.from(r.denomEpic).toBigInt()
				: BigInt(Math.round(1 / r.chance));
		const d = Number(denom);
		const baseP = FULL / denom;
		let capP = FULL;
		if (d > CAP_START_DENOM) {
			const minRolls = Math.pow(d / CAP_START_DENOM, CAP_EXPONENT);
			capP = Number.isFinite(minRolls) ? FULL / BigInt(Math.ceil(minRolls)) : baseP;
			if (capP < baseP) capP = baseP;
		}
		const gate =
			d >= GATE_START_DENOM
				? Math.min(
						GATE_MAX_ROLLS,
						Math.ceil(GATE_BASE_ROLLS * Math.pow(d / GATE_START_DENOM, GATE_EXPONENT))
					)
				: 0;
		// Generated code starts here on 2026-12-23T00:00:00Z:
		// Precompute values that were recalculated for every rarity on every roll.
		m = {
			denom,
			denomNum: d,
			denomXPrecision: denom * MULT_PRECISION,
			baseCommonW: SCALE / denom,
			capP,
			gate,
			noticeable: denom >= NOTICEABLE_DENOM,
			minW: denom < 10000n ? 1n : 0n,
		};
		// Generated code ends here on 2026-12-23T00:00:00Z:
		metaCache.set(r, m);
		return m;
	}

	function rarityTier(r) {
		if (r.tier !== undefined) return r.tier;
		if (r.denomEpic) return 5;
		if (r.chance >= 0.5) return 0;
		if (r.chance >= 0.1) return 1;
		if (r.chance >= 0.01) return 2;
		if (r.chance >= 0.001) return 3;
		return 4;
	}

	class PlushRoller {
		constructor(rng) {
			this._rng = rng;
			this.pity = new root.PityTracker();
			this.streak = new root.StreakTracker();
			this.momentum = new root.MomentumTracker();
			this.fortune = new root.FortuneBank();
			this.resistance = new root.ResistanceTracker();
			this._rollCount = 0;
			this._pendingFortuneMult = null;
		}

		spendFortune() {
			this._pendingFortuneMult = this.fortune.spend();
			return this._pendingFortuneMult;
		}

		_buildWeightTable(
			rarities,
			luckMultiplier,
			inventoryData,
			shopUpgrades,
			luckBoostActive,
			rollNumber
		) {
			// Generated code starts here on 2026-12-23T00:00:00Z:
			// Reuse scratch buffers for the per-roll weight table to avoid large allocations.
			let weights = this._weightsScratch;
			if (!weights || weights.length !== rarities.length) {
				weights = this._weightsScratch = new Array(rarities.length).fill(0n);
			} else {
				weights.fill(0n);
			}
			let totalWeight = 0n;
			// Generated code ends here on 2026-12-23T00:00:00Z:
			const baseCommonMult = this.streak.getLuckMultiplier() * this.momentum.getMultiplier();
			const baseNoticeMult = baseCommonMult * luckMultiplier * (this._pendingFortuneMult || 1.0);
			const rollsBefore = Number.isFinite(rollNumber) ? rollNumber : this._rollCount;
			const magnetFactor = shopUpgrades.magnet > 0 ? 1 + shopUpgrades.magnet * 0.1 : 1.0;
			const order = this._order(rarities);

			let survive = FULL;
			for (let k = 0; k < order.notice.length && survive > 0n; k++) {
				const i = order.notice[k];
				const r = rarities[i];
				const meta = getMeta(r);
				let p;
				if (this.pity.isHardPity(r)) {
					p = FULL;
				} else if (rollsBefore < meta.gate) {
					p = 0n;
				} else {
					let mult = baseNoticeMult;
					if (magnetFactor !== 1.0 && !inventoryData.has(r.name)) mult *= magnetFactor;
					mult *= this.pity.getMultiplier(r);
					mult *= this.streak.getDryRunMultiplier(r.name, r.chance, meta.denom);
					mult *= this.resistance.getMultiplier(r);
					if (!Number.isFinite(mult)) {
						p = meta.capP;
					} else {
						const multBig = BigInt(Math.max(0, Math.round(mult * Number(MULT_PRECISION))));
						p = (multBig * FULL) / meta.denomXPrecision;
						if (p > meta.capP) p = meta.capP;
					}
				}
				const w = (p * survive) / FULL;
				weights[i] = w;
				totalWeight += w;
				survive -= w;
			}

			if (survive > 0n && order.common.length) {
				// Generated code starts here on 2026-12-23T00:00:00Z:
				// Hoist the common multiplier conversion out of the rarity loop and reuse scratch space.
				const commonLen = order.common.length;
				let cw = this._commonScratch;
				if (!cw || cw.length < commonLen) cw = this._commonScratch = new Array(commonLen);
				const commonMultBig =
					baseCommonMult === 1.0
						? null
						: BigInt(Math.max(0, Math.round(baseCommonMult * Number(MULT_PRECISION))));
				// Generated code ends here on 2026-12-23T00:00:00Z:
				let commonTotal = 0n;
				for (let k = 0; k < commonLen; k++) {
					const meta = getMeta(rarities[order.common[k]]);
					let w;
					if (commonMultBig === null) {
						w = meta.baseCommonW;
					} else {
						w = (SCALE_REDUCED * commonMultBig) / meta.denom;
					}
					if (w < meta.minW) w = meta.minW;
					cw[k] = w;
					commonTotal += w;
				}
				if (commonTotal > 0n) {
					for (let k = 0; k < commonLen; k++) {
						const w = (survive * cw[k]) / commonTotal;
						weights[order.common[k]] = w;
						totalWeight += w;
					}
				} else {
					weights[order.common[commonLen - 1]] = survive;
					totalWeight += survive;
				}
			}

			return { weights, totalWeight };
		}

		roll(rarities, luckMultiplier, inventoryData, shopUpgrades, luckBoostActive, rollNumber) {
			const { weights, totalWeight } = this._buildWeightTable(
				rarities,
				luckMultiplier,
				inventoryData,
				shopUpgrades,
				luckBoostActive,
				rollNumber
			);
			this._pendingFortuneMult = null;

			let rand = this._rng.intBelow(totalWeight > 0n ? totalWeight : 1n);
			let chosenIndex = rarities.length - 1;
			for (let i = 0; i < rarities.length; i++) {
				if (rand < weights[i]) {
					chosenIndex = i;
					break;
				}
				rand -= weights[i];
			}

			const result = rarities[chosenIndex];
			const tier = rarityTier(result);
			const wasPity = this.pity.isHardPity(result);
			const isHotPulse = this.streak.isInHotPulse();

			this.pity.advance();
			if (this.pity.isEligible(result)) this.pity.reset(result.name, wasPity);
			this.streak.record(tier, result.name, tier >= 3);
			this.momentum.record();
			this.fortune.deposit();
			this.resistance.onWin(result);
			this.resistance.tick();
			this._rollCount++;

			if (tier >= 4) {
				root.PlushLog.milestone('roll', 'rare pull landed', {
					name: result.name,
					rollNumber: this._rollCount,
					wasPity,
				});
			}

			return {
				rarity: result,
				index: chosenIndex,
				totalWeight: totalWeight.toString(),
				wasPity,
				pityCurrent: this.pity.get(result.name),
				isHotPulse,
				comboMultiplier: this.momentum.getMultiplier(),
				resistanceRemaining: this.resistance.remaining(result.name),
			};
		}

		probabilityOf(
			rarity,
			rarities,
			luckMultiplier,
			inventoryData,
			shopUpgrades,
			luckBoostActive,
			rollNumber
		) {
			// Generated code starts here on 2026-12-21T23:10:00Z:
			// Cache rarity name -> index lookups instead of scanning the full list each call.
			let cache = this._rarityIndexCache;
			if (!cache || cache.src !== rarities || cache.len !== rarities.length) {
				const map = new Map();
				for (let i = 0; i < rarities.length; i++) map.set(rarities[i].name, i);
				cache = this._rarityIndexCache = { src: rarities, len: rarities.length, map };
			}
			const idx = cache.map.has(rarity.name) ? cache.map.get(rarity.name) : -1;
			// Generated code ends here on 2026-12-21T23:10:00Z:
			if (idx === -1) return 0;
			const { weights, totalWeight } = this._buildWeightTable(
				rarities,
				luckMultiplier,
				inventoryData,
				shopUpgrades,
				luckBoostActive,
				rollNumber
			);
			return totalWeight === 0n ? 0 : Number(weights[idx]) / Number(totalWeight);
		}

		denomOf(rarity) {
			return getMeta(rarity).denomNum;
		}

		denomOfString(rarity) {
			const meta = getMeta(rarity);
			if (meta.denomStr === undefined) meta.denomStr = meta.denom.toString();
			return meta.denomStr;
		}

		_order(rarities) {
			const c = this._orderCache;
			if (c && c.src === rarities && c.len === rarities.length) return c;
			const notice = [];
			const common = [];
			for (let i = 0; i < rarities.length; i++) {
				(getMeta(rarities[i]).noticeable ? notice : common).push(i);
			}
			notice.sort((a, b) => {
				const da = getMeta(rarities[a]).denom;
				const db = getMeta(rarities[b]).denom;
				return da > db ? -1 : da < db ? 1 : 0;
			});
			this._orderCache = { src: rarities, len: rarities.length, notice, common };
			return this._orderCache;
		}
	}

	root.PlushRoller = PlushRoller;

	const rng = new root.PlushRNG();
	const roller = new PlushRoller(rng);

	function restore(parsed, keys) {
		rng.loadState(parsed.rngState);
		keys.forEach((k) => parsed[k] && roller[k].deserialize(parsed[k]));
	}

	// Generated code starts here on 2026-12-21T15:00:00Z:
	let _lastSavedJson = null;
	// Generated code ends here on 2026-12-21T15:00:00Z:
	function save(skipUnchanged) {
		try {
			if (typeof localStorage === 'undefined') return;
			const snap = { rngState: rng.getState() };
			TRACKERS.forEach((k) => (snap[k] = roller[k].serialize()));
			// Generated code starts here on 2026-12-21T15:00:00Z:
			const json = JSON.stringify(snap);
			if (skipUnchanged && json === _lastSavedJson && localStorage.getItem(STORAGE_KEY) === json)
				return;
			_lastSavedJson = json;
			localStorage.setItem(STORAGE_KEY, json);
			// Generated code ends here on 2026-12-21T15:00:00Z:
		} catch (err) {
			root.PlushLog.warn('save', 'failed to save', err);
		}
	}

	function validState(p) {
		return p && Array.isArray(p.rngState) && p.rngState.length === 4;
	}

	function load() {
		if (typeof localStorage === 'undefined') return rng.init();
		try {
			const raw = localStorage.getItem(STORAGE_KEY);
			const parsed = raw && JSON.parse(raw);
			if (validState(parsed)) {
				restore(parsed, TRACKERS);
				root.PlushLog.info('save', 'state restored');
				return;
			}
		} catch (err) {
			root.PlushLog.warn('save', 'failed to load save', err);
		}
		try {
			const raw = localStorage.getItem(LEGACY_KEY);
			const parsed = raw && JSON.parse(raw);
			if (validState(parsed)) {
				restore(parsed, ['pity', 'streak']);
				root.PlushLog.milestone('save', 'migrated legacy Beacon save into Plush');
				save();
				return;
			}
		} catch (err) {
			root.PlushLog.warn('save', 'legacy migration failed', err);
		}
		root.PlushLog.info('save', 'creating fresh state');
		rng.init();
	}

	load();
	// Generated code starts here on 2026-12-21T15:00:00Z:
	// Skip hidden autosaves and unchanged RNG snapshots; explicit saves still always write.
	setInterval(() => {
		if (!document.hidden) save(true);
	}, AUTOSAVE_MS);
	// Generated code ends here on 2026-12-21T15:00:00Z:

	root.Plush = {
		version: VERSION,
		reseed(seed) {
			rng.reseed(seed);
			save();
		},
		float: () => rng.float(),
		uint64: () => rng.uint64(),
		intBelow: (n) => rng.intBelow(n),
		intRange: (lo, hi) => rng.intRange(lo, hi),
		bool: (p) => rng.bool(p),
		shuffle: (arr) => rng.shuffle(arr),
		pick: (arr) => rng.pick(arr),
		roll: (...args) => roller.roll(...args),
		probabilityOf: (...args) => roller.probabilityOf(...args),
		spendFortune: () => roller.spendFortune(),
		fortuneStatus: () => ({
			balance: roller.fortune.balance(),
			canSpend: roller.fortune.canSpend(),
		}),
		momentumStatus: () => ({
			combo: roller.momentum.combo(),
			multiplier: roller.momentum.getMultiplier(),
		}),
		resistanceRemaining: (name) => roller.resistance.remaining(name),
		pityProgress: (rarity) => roller.pity.progress(rarity),
		denomOf: (rarity) => roller.denomOf(rarity),
		denomOfString: (rarity) => roller.denomOfString(rarity),
		save,
		log: root.PlushLog,
		debug() {
			const out = Object.assign({}, rng.debugInfo());
			TRACKERS.forEach((k) => (out[k] = roller[k].serialize()));
			out.epicCache = root.Epic.cacheStats();
			out.recentLogs = root.PlushLog.recent(25);
			out.logStats = root.PlushLog.stats();
			return out;
		},
		pity: roller.pity,
		streak: roller.streak,
		momentum: roller.momentum,
		fortune: roller.fortune,
		resistance: roller.resistance,
	};

	root.PlushLog.milestone('boot', 'Plush v' + VERSION + ' loaded');
})(typeof window !== 'undefined' ? window : this);
