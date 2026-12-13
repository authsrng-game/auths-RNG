(function (root) {
	const M64 = 0xffffffffffffffffn;
	const LEVELS = { trace: 0, debug: 1, info: 2, warn: 3, error: 4, silent: 5 };
	const RING = 300;
	const DRIFT_INTERVAL = 50000;
	const FLOAT_DIV = 9007199254740992;

	class PlushLogger {
		constructor(opts) {
			this._level = LEVELS[(opts && opts.level) || 'info'];
			this._ring = [];
		}
		setLevel(level) {
			if (LEVELS[level] !== undefined) this._level = LEVELS[level];
		}
		_push(level, tag, msg, data) {
			const entry = { t: Date.now(), level, tag, msg, data };
			this._ring.push(entry);
			if (this._ring.length > RING) this._ring.shift();
			return entry;
		}
		log(level, tag, msg, data) {
			const entry = this._push(level, tag, msg, data);
			if (LEVELS[level] < this._level) return entry;
			const fn = level === 'error' ? console.error : level === 'warn' ? console.warn : console.log;
			if (data !== undefined) fn('[Plush:' + tag + ']', msg, data);
			else fn('[Plush:' + tag + ']', msg);
			return entry;
		}
		trace(tag, msg, data) {
			return this.log('trace', tag, msg, data);
		}
		debug(tag, msg, data) {
			return this.log('debug', tag, msg, data);
		}
		info(tag, msg, data) {
			return this.log('info', tag, msg, data);
		}
		warn(tag, msg, data) {
			return this.log('warn', tag, msg, data);
		}
		error(tag, msg, data) {
			return this.log('error', tag, msg, data);
		}
		milestone(tag, msg, data) {
			const entry = this._push('milestone', tag, msg, data);
			console.log('%c[Plush:' + tag + '] ' + msg, 'color:#c792ea;font-weight:bold', data || '');
			return entry;
		}
		recent(n) {
			return this._ring.slice(-(n || RING)).reverse();
		}
		stats() {
			const byLevel = {};
			this._ring.forEach((e) => (byLevel[e.level] = (byLevel[e.level] || 0) + 1));
			return { bufferSize: this._ring.length, byLevel };
		}
	}

	root.PlushLogger = PlushLogger;
	root.PlushLog = new PlushLogger({ level: 'info' });

	function rotl64(x, k) {
		return ((x << k) | (x >> (64n - k))) & M64;
	}

	function splitmix64(s) {
		s = (s + 0x9e3779b97f4a7c15n) & M64;
		s = ((s ^ (s >> 30n)) * 0xbf58476d1ce4e5b9n) & M64;
		s = ((s ^ (s >> 27n)) * 0x94d049bb133111ebn) & M64;
		return (s ^ (s >> 31n)) & M64;
	}

	function mix64(a, b) {
		let x = (a ^ b) & M64;
		x = (x * 0xff51afd7ed558ccdn) & M64;
		x ^= x >> 33n;
		x = (x * 0xc4ceb9fe1a85ec53n) & M64;
		x ^= x >> 33n;
		return x & M64;
	}

	class Xoshiro256SS {
		constructor(seed) {
			this._s = [0n, 0n, 0n, 0n];
			this.reseed(
				seed !== undefined
					? seed
					: BigInt(Date.now()) ^
							BigInt(Math.floor((typeof performance !== 'undefined' ? performance.now() : 0) * 1e6))
			);
		}
		reseed(raw) {
			let s = BigInt(raw) & M64;
			for (let i = 0; i < 4; i++) {
				s = splitmix64(s);
				this._s[i] = s;
			}
			if (this._s.every((v) => v === 0n)) this._s[0] = 1n;
		}
		next() {
			const s = this._s;
			const result = (rotl64((s[1] * 5n) & M64, 7n) * 9n) & M64;
			const t = (s[1] << 17n) & M64;
			s[2] ^= s[0];
			s[3] ^= s[1];
			s[1] ^= s[2];
			s[0] ^= s[3];
			s[2] ^= t;
			s[3] = rotl64(s[3], 45n);
			return result;
		}
		getState() {
			return this._s.map((v) => v.toString(16).padStart(16, '0'));
		}
		setState(arr) {
			if (arr.length !== 4) throw new RangeError('state must have exactly 4 elements');
			this._s = arr.map((v) => BigInt('0x' + v) & M64);
			if (this._s.every((v) => v === 0n)) this._s[0] = 1n;
		}
	}

	let touches = 0;
	let drift = 0n;

	function touch() {
		touches++;
		const perf = BigInt(
			Math.floor((typeof performance !== 'undefined' ? performance.now() : touches) * 1e6)
		);
		const sample = mix64(mix64(BigInt(Date.now()), perf), BigInt(touches) * 0x9e3779b97f4a7c15n);
		drift = mix64(drift, sample);
		return sample;
	}

	function entropySeed() {
		touch();
		let acc = drift;
		if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
			const buf = new Uint32Array(2);
			crypto.getRandomValues(buf);
			acc = mix64(acc, (BigInt(buf[0]) << 32n) | BigInt(buf[1]));
		}
		return acc & M64;
	}

	class PlushRNG {
		constructor() {
			this._gen = new Xoshiro256SS();
			this._calls = 0;
			this._sinceDrift = 0;
			this._sessionSeed = null;
		}
		init() {
			const seed = entropySeed();
			this._gen.reseed(seed);
			this._sessionSeed = seed.toString(16);
			root.PlushLog.info('rng', 'fresh entropy-pooled seed established');
		}
		loadState(state) {
			this._gen.setState(state);
		}
		getState() {
			return this._gen.getState();
		}
		reseed(value) {
			const s = BigInt(value);
			this._gen.reseed(s);
			this._sessionSeed = s.toString(16);
			this._calls = 0;
			this._sinceDrift = 0;
			root.PlushLog.milestone('rng', 'manual reseed', { seed: this._sessionSeed });
		}
		_maybeDrift() {
			if (++this._sinceDrift < DRIFT_INTERVAL) return;
			this._sinceDrift = 0;
			const state = this._gen.getState();
			const current = BigInt('0x' + state[0]);
			state[0] = (current ^ mix64(current, touch())).toString(16).padStart(16, '0');
			this._gen.setState(state);
		}
		float() {
			this._calls++;
			this._maybeDrift();
			return Number(this._gen.next() >> 11n) / FLOAT_DIV;
		}
		uint64() {
			this._calls++;
			this._maybeDrift();
			return this._gen.next();
		}
		intBelow(n) {
			const bn = BigInt(n);
			if (bn <= 1n) return 0n;
			const words = BigInt(Math.ceil((bn.toString(2).length + 64) / 64));
			const limit = ((1n << (words * 64n)) / bn) * bn;
			let r;
			do {
				r = 0n;
				for (let k = 0n; k < words; k++) {
					r = (r << 64n) | this._gen.next();
					this._calls++;
				}
			} while (r >= limit);
			this._maybeDrift();
			return r % bn;
		}
		intRange(lo, hi) {
			return BigInt(lo) + this.intBelow(BigInt(hi) - BigInt(lo));
		}
		bool(p) {
			return this.float() < p;
		}
		shuffle(arr) {
			for (let i = arr.length - 1; i > 0; i--) {
				const j = Number(this.intBelow(BigInt(i + 1)));
				const tmp = arr[i];
				arr[i] = arr[j];
				arr[j] = tmp;
			}
			return arr;
		}
		pick(arr) {
			return arr[Number(this.intBelow(BigInt(arr.length)))];
		}
		debugInfo() {
			return {
				state: this._gen.getState(),
				calls: this._calls,
				sessionSeed: this._sessionSeed,
				sinceDrift: this._sinceDrift,
			};
		}
	}

	root.PlushRNG = PlushRNG;
})(typeof window !== 'undefined' ? window : this);
