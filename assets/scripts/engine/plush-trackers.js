(function (root) {
	const log = () => root.PlushLog;

	const EARLY_RATIO = 0.25;
	const SOFT_RATIO = 0.65;
	const SOFT_MAX_MULT = 10;
	const EARLY_MULT = 1.35;
	const PITY_CHANCE_THRESHOLD = 0.05;
	const MASTERY_CAP = 0.08;
	const MASTERY_GAIN = 0.0015;
	const REDUCTION_FLOOR = 0.05;

	function chanceOf(r) {
		if (!r.denomEpic) return r.chance;
		const e = root.Epic.from(r.denomEpic);
		return 1 / Number(e.log10ish ? e.log10ish() : e.log10() + 1);
	}

	function buildConfig(hard) {
		const early = Math.ceil(hard * EARLY_RATIO);
		return {
			hardPity: hard,
			softPityStart: Math.ceil(hard * SOFT_RATIO),
			earlyPityStart: early,
			minEarlyPity: Math.max(1, Math.floor(early * (1 - MASTERY_CAP))),
		};
	}

	const derivedCache = new WeakMap();
	const limitCache = new WeakMap();

	function resolveConfig(r) {
		if (!r) return null;
		if (r.pityLimit != null) {
			const reduction = Math.max(
				REDUCTION_FLOOR,
				typeof root.getPityCompressionReduction === 'function'
					? root.getPityCompressionReduction(r.name)
					: 1
			);
			const cached = limitCache.get(r);
			if (cached && cached.reduction === reduction) return cached.config;
			const config = buildConfig(Math.max(1000, Math.round(r.pityLimit * reduction)));
			limitCache.set(r, { reduction, config });
			return config;
		}
		let cached = derivedCache.get(r);
		if (cached === undefined) {
			const chance = chanceOf(r);
			cached = chance >= PITY_CHANCE_THRESHOLD ? null : buildConfig(Math.ceil((1 / chance) * 1.5));
			derivedCache.set(r, cached);
		}
		return cached;
	}

	class PityTracker {
		constructor() {
			this._step = 0;
			this._lastReset = new Map();
			this._mastery = new Map();
		}
		advance() {
			this._step++;
		}
		reset(name, wasHardPity) {
			this._lastReset.set(name, this._step);
			if (!wasHardPity) {
				this._mastery.set(
					name,
					Math.min((this._mastery.get(name) || 0) + MASTERY_GAIN, MASTERY_CAP)
				);
			}
		}
		get(name) {
			const last = this._lastReset.get(name);
			return last === undefined ? 0 : this._step - last;
		}
		getMastery(name) {
			return this._mastery.get(name) || 0;
		}
		getMultiplier(r) {
			const config = resolveConfig(r);
			if (!config) return 1.0;
			const count = this.get(r.name);
			if (count < config.minEarlyPity) return 1.0;
			const mastery = this.getMastery(r.name);
			const soft = Math.max(1, Math.round(config.softPityStart * (1 - mastery)));
			const early = Math.max(1, Math.round(config.earlyPityStart * (1 - mastery)));
			if (count >= config.hardPity) return 9999.0;
			if (count >= soft) {
				const progress = (count - soft) / Math.max(1, config.hardPity - soft);
				return 1.0 + progress * (SOFT_MAX_MULT - 1.0);
			}
			if (count >= early) {
				const progress = (count - early) / Math.max(1, soft - early);
				return 1.0 + progress * (EARLY_MULT - 1.0);
			}
			return 1.0;
		}
		isHardPity(r) {
			const config = resolveConfig(r);
			return !!config && this.get(r.name) >= config.hardPity;
		}
		isEligible(r) {
			return resolveConfig(r) !== null;
		}
		progress(r) {
			const config = resolveConfig(r);
			if (!config) return null;
			return {
				count: this.get(r.name),
				earlyPityStart: config.earlyPityStart,
				softPityStart: config.softPityStart,
				hardPity: config.hardPity,
				mastery: this.getMastery(r.name),
				multiplier: this.getMultiplier(r),
			};
		}
		serialize() {
			const counters = {};
			this._lastReset.forEach((last, k) => (counters[k] = this._step - last));
			const mastery = {};
			this._mastery.forEach((v, k) => (mastery[k] = v));
			return { counters, mastery };
		}
		deserialize(data) {
			this._step = 0;
			this._lastReset = new Map();
			Object.entries(data.counters || data || {}).forEach(([k, v]) => this._lastReset.set(k, -v));
			this._mastery = new Map(Object.entries(data.mastery || {}));
		}
	}

	const HISTORY_WINDOW = 14;
	const HOT_PULSE_DURATION = 4;
	const DRY_THRESHOLD = 5;
	const DRY_STEP = 0.04;
	const DRY_CAP = 0.55;
	const COLD_WINDOW = 5;
	const COLD_RATIO = 0.55;
	const HOT_RATIO = 1.5;
	const DAILY_VARIANCE = 0.06;

	const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;

	function dailyLuckOffset() {
		const day = Math.floor(Date.now() / 86400000);
		const h = Math.imul(day, 2654435761) >>> 0;
		return 1.0 + ((h & 0xff) / 255 - 0.5) * DAILY_VARIANCE;
	}

	class StreakTracker {
		constructor() {
			this._recentTiers = [];
			this._hotPulseRolls = 0;
			this._dryRuns = new Map();
		}
		record(tier, name, isSignificantWin) {
			this._recentTiers.push(tier);
			if (this._recentTiers.length > HISTORY_WINDOW) this._recentTiers.shift();
			if (isSignificantWin) {
				if (this._hotPulseRolls === 0) log().milestone('streak', 'hot pulse ignited', { name });
				this._hotPulseRolls = HOT_PULSE_DURATION;
				this._dryRuns.set(name, 0);
			} else {
				if (this._hotPulseRolls > 0) this._hotPulseRolls--;
				this._dryRuns.set(name, (this._dryRuns.get(name) || 0) + 1);
			}
		}
		getLuckMultiplier() {
			const daily = dailyLuckOffset();
			if (this._hotPulseRolls > 0) return daily * 1.18;
			if (this._recentTiers.length >= COLD_WINDOW) {
				const avg = mean(this._recentTiers);
				const recent = mean(this._recentTiers.slice(-COLD_WINDOW));
				if (avg > 0 && recent < avg * COLD_RATIO) return daily * 1.1;
				if (avg > 0 && recent > avg * HOT_RATIO) return daily * 0.94;
			}
			return daily;
		}
		getDryRunMultiplier(name, chance, denom) {
			if (this._dryRuns.size === 0) return 1.0;
			const count = this._dryRuns.get(name) || 0;
			if (count <= DRY_THRESHOLD) return 1.0;
			if (!chance && denom) chance = 1 / Number(denom);
			const denomFactor = chance ? Math.log10(Math.max(1 / chance, 10)) / 4 : 1;
			const cap = Math.min(DRY_CAP * denomFactor, 4.0);
			return 1.0 + Math.min((count - DRY_THRESHOLD) * DRY_STEP, cap);
		}
		isInHotPulse() {
			return this._hotPulseRolls > 0;
		}
		serialize() {
			const dryRuns = {};
			this._dryRuns.forEach((v, k) => (dryRuns[k] = v));
			return {
				recentTiers: this._recentTiers.slice(),
				hotPulseRolls: this._hotPulseRolls,
				dryRuns,
			};
		}
		deserialize(snap) {
			this._recentTiers = snap.recentTiers || [];
			this._hotPulseRolls = snap.hotPulseRolls || 0;
			this._dryRuns = new Map(
				Object.entries(snap.dryRuns || {}).map(([k, v]) => [k, Number(v) || 0])
			);
		}
	}

	const MAX_COMBO = 40;
	const MAX_BONUS = 0.12;
	const ACTIVE_WINDOW_MS = 8000;
	const COMBO_DECAY_PER_MS = 1 / 15000;

	class MomentumTracker {
		constructor() {
			this._combo = 0;
			this._lastRollAt = 0;
			this._peakCombo = 0;
		}
		record(now) {
			now = now || Date.now();
			const gap = now - this._lastRollAt;
			if (this._lastRollAt !== 0) {
				if (gap <= ACTIVE_WINDOW_MS) this._combo = Math.min(this._combo + 1, MAX_COMBO);
				else this._combo = Math.max(0, this._combo - Math.floor(gap * COMBO_DECAY_PER_MS));
			}
			this._lastRollAt = now;
			if (this._combo > this._peakCombo) this._peakCombo = this._combo;
		}
		getMultiplier() {
			return 1.0 + (this._combo / MAX_COMBO) * MAX_BONUS;
		}
		combo() {
			return this._combo;
		}
		serialize() {
			return { combo: this._combo, lastRollAt: this._lastRollAt, peakCombo: this._peakCombo };
		}
		deserialize(snap) {
			snap = snap || {};
			this._combo = Number(snap.combo) || 0;
			this._lastRollAt = Number(snap.lastRollAt) || 0;
			this._peakCombo = Number(snap.peakCombo) || 0;
		}
	}

	const DEPOSIT_PER_ROLL = 0.001;
	const MAX_BANK = 0.5;
	const IDLE_DECAY_PER_MS = 1 / (1000 * 60 * 60 * 12);
	const SPEND_EFFECT_SCALE = 0.6;

	class FortuneBank {
		constructor() {
			this._balance = 0;
			this._lastTouchedAt = Date.now();
			this._totalDeposited = 0;
			this._totalSpent = 0;
		}
		_decay(now) {
			const gap = now - this._lastTouchedAt;
			if (gap <= 0) return;
			this._balance = Math.max(0, this._balance - gap * IDLE_DECAY_PER_MS);
			this._lastTouchedAt = now;
		}
		deposit(now) {
			now = now || Date.now();
			this._decay(now);
			this._balance = Math.min(MAX_BANK, this._balance + DEPOSIT_PER_ROLL);
			this._totalDeposited += DEPOSIT_PER_ROLL;
			this._lastTouchedAt = now;
		}
		balance() {
			this._decay(Date.now());
			return this._balance;
		}
		canSpend() {
			return this.balance() > 0.01;
		}
		spend() {
			const amount = this.balance();
			if (amount <= 0.01) return 0;
			this._balance = 0;
			this._totalSpent += amount;
			this._lastTouchedAt = Date.now();
			const mult = 1.0 + amount * SPEND_EFFECT_SCALE;
			log().milestone('fortune', 'bank spent', {
				amount: Number(amount.toFixed(4)),
				mult: Number(mult.toFixed(4)),
			});
			return mult;
		}
		serialize() {
			return {
				balance: this._balance,
				lastTouchedAt: this._lastTouchedAt,
				totalDeposited: this._totalDeposited,
				totalSpent: this._totalSpent,
			};
		}
		deserialize(snap) {
			this._balance = snap.balance || 0;
			this._lastTouchedAt = snap.lastTouchedAt || Date.now();
			this._totalDeposited = snap.totalDeposited || 0;
			this._totalSpent = snap.totalSpent || 0;
		}
	}

	const RESISTANCE_CHANCE = 0.001;
	const COOLDOWN_ROLLS = 60;
	const FLOOR_SUPPRESSION = 0.05;

	class ResistanceTracker {
		constructor() {
			this._active = new Map();
		}
		onWin(r) {
			const subject = r.chance != null ? r.chance <= RESISTANCE_CHANCE : !!r.denomEpic;
			if (!subject) return;
			this._active.set(r.name, COOLDOWN_ROLLS);
			log().milestone('resistance', 'suppression window opened', {
				name: r.name,
				rolls: COOLDOWN_ROLLS,
			});
		}
		tick() {
			this._active.forEach((remaining, name) => {
				if (remaining <= 1) this._active.delete(name);
				else this._active.set(name, remaining - 1);
			});
		}
		getMultiplier(r) {
			if (this._active.size === 0) return 1.0;
			const remaining = this._active.get(r.name);
			if (!remaining) return 1.0;
			return FLOOR_SUPPRESSION + (1 - FLOOR_SUPPRESSION) * (1 - remaining / COOLDOWN_ROLLS);
		}
		remaining(name) {
			return this._active.get(name) || 0;
		}
		serialize() {
			const obj = {};
			this._active.forEach((v, k) => (obj[k] = v));
			return obj;
		}
		deserialize(data) {
			this._active = new Map(Object.entries(data || {}).map(([k, v]) => [k, Number(v) || 0]));
		}
	}

	root.PityTracker = PityTracker;
	root.StreakTracker = StreakTracker;
	root.MomentumTracker = MomentumTracker;
	root.FortuneBank = FortuneBank;
	root.ResistanceTracker = ResistanceTracker;
})(typeof window !== 'undefined' ? window : this);
