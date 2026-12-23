(function () {
	'use strict';

	const KEY = 'loreData';
	const BEATS = window.LORE_BEATS || [];
	const QUIET_MS = 6000;
	const NOTE = {
		title: 'before you read',
		body: 'this story touches on grief and suicide. it is optional, short, and never interrupts the game. you can turn it off any time in settings.',
		help: 'if you are struggling, findahelpline.com lists free support in most countries.',
	};

	let state = load();
	let btn = null;
	let overlay = null;
	let quietUntil = 0;
	let musicPaused = false;
	const VIDEO_BASE = '/assets/videos/lore/';

	function blank() {
		return { enabled: true, ack: false, seeded: false, fired: {}, unlocked: [], read: [] };
	}

	function load() {
		let parsed = {};
		try {
			parsed = JSON.parse(localStorage.getItem(KEY) || '{}') || {};
		} catch (e) {
			console.warn('[lore] failed to parse lore state:', e);
		}
		// Generated code starts here on 2026-12-21T13:30:00Z:
		if (typeof parsed !== 'object' || Array.isArray(parsed)) parsed = {};
		const s = Object.assign(blank(), parsed);
		const toBool = (v, def) =>
			typeof v === 'boolean'
				? v
				: v === 'true' || v === 1
					? true
					: v === 'false' || v === 0
						? false
						: def;
		s.enabled = toBool(parsed.enabled, true);
		s.ack = toBool(parsed.ack, false);
		s.seeded = toBool(parsed.seeded, false);
		if (!s.fired || typeof s.fired !== 'object' || Array.isArray(s.fired)) s.fired = {};
		// Generated code ends here on 2026-12-21T13:30:00Z:
		if (!Array.isArray(s.unlocked)) s.unlocked = [];
		if (!Array.isArray(s.read)) s.read = [];
		s.unlocked = s.unlocked.filter((id) => typeof id === 'string');
		s.read = s.read.filter((id) => typeof id === 'string');
		return s;
	}

	function save() {
		try {
			localStorage.setItem(KEY, JSON.stringify(state));
		} catch (e) {
			console.warn('[lore] failed to save lore state:', e);
		}
	}

	function readJSON(key) {
		try {
			return JSON.parse(localStorage.getItem(key) || 'null');
		} catch (e) {
			return null;
		}
	}

	function rolls() {
		return typeof totalRolls !== 'undefined' ? totalRolls : 0;
	}

	function seed() {
		if (state.seeded) return;
		state.seeded = true;
		const mark = (ev, ok) => {
			if (ok && !state.fired[ev]) state.fired[ev] = Date.now();
		};
		const well = readJSON('wishingWell');
		mark('wishing_well_throw', !!well && well.timesThrown > 0);
		const g = readJSON('gauntletData') || {};
		mark(
			'gauntlet_claim',
			Object.keys(g).some((k) => g[k] && typeof g[k] === 'object' && g[k].lastClaimTime)
		);
		mark('anomaly_consumed', Number(localStorage.getItem('anomaliesUsed')) > 0);
		const ex = readJSON('expeditionData');
		mark('expedition_collected', !!ex && ex.cooldownUntil > 0);
		const dl = readJSON('dealerData');
		mark('dealer_sit', !!dl && (dl.wins > 0 || dl.cooldownUntil > 0 || !!dl.session || !!dl.dead));
		const cards = readJSON('exclusiveRarityInventory');
		mark('pack_opened', Array.isArray(cards) && cards.length > 0);
		const mh = readJSON('mutationHistory');
		mark('mutation', Array.isArray(mh) && mh.length > 0);
		mark('rune_gift', !!localStorage.getItem('runeGift'));
		const sm = readJSON('starmapData');
		mark('crystallize', !!sm && Array.isArray(sm.constellations) && sm.constellations.length > 0);
		save();
	}

	function unread() {
		return state.unlocked.filter((id) => !state.read.includes(id));
	}

	function evaluate() {
		if (!state.enabled) return;
		let changed = false;
		for (let i = 0; i < BEATS.length; i++) {
			const b = BEATS[i];
			if (state.unlocked.includes(b.id)) continue;
			if (i > 0 && !state.unlocked.includes(BEATS[i - 1].id)) break;
			const fired = !!state.fired[b.trigger];
			const fallback = !!b.fallbackRolls && rolls() >= b.fallbackRolls;
			if (!fired && !fallback) break;
			state.unlocked.push(b.id);
			changed = true;
		}
		if (changed) {
			save();
			refresh();
		}
	}

	function fire(ev) {
		if (!state.fired[ev]) {
			state.fired[ev] = Date.now();
			save();
		}
		evaluate();
	}

	function quiet() {
		return Date.now() < quietUntil;
	}

	function holdsSummer() {
		return state.enabled && state.ack && !state.read.includes('grave');
	}

	function stopAutoRoll() {
		const b = document.getElementById('autoRollBtn');
		if (b && b.classList.contains('active')) b.click();
	}

	function summerPulled() {
		if (holdsSummer()) {
			quietUntil = Date.now() + QUIET_MS;
			stopAutoRoll();
		}
		fire('ending');
	}

	function markRead(id) {
		if (state.read.includes(id)) return;
		state.read.push(id);
		save();
		if (id === 'tell') fire('ending');
	}

	function ctx() {
		let dead = false;
		try {
			dead = !!(window.dealerStore && window.dealerStore.load().dead);
		} catch (e) {}
		return { dealerDead: dead };
	}

	function linesOf(beat) {
		const c = ctx();
		return beat.lines
			.filter((l) => {
				if (typeof l === 'string') return true;
				if (l.when && !c[l.when]) return false;
				if (l.unless && c[l.unless]) return false;
				return true;
			})
			.map((l) => (typeof l === 'string' ? l : l.text));
	}

	function el(tag, cls, text) {
		const e = document.createElement(tag);
		if (cls) e.className = cls;
		if (text !== undefined) e.textContent = text;
		return e;
	}

	function ensureButton() {
		if (btn && btn.isConnected) return btn;
		btn = el('button', '');
		btn.id = 'loreBtn';
		btn.type = 'button';
		btn.title = 'a note is waiting';
		btn.setAttribute('aria-label', 'a note is waiting');
		btn.textContent = '\u2022';
		btn.addEventListener('click', open);
		document.body.appendChild(btn);
		return btn;
	}

	function refresh() {
		ensureButton();
		btn.classList.toggle('show', state.enabled && unread().length > 0 && !overlay);
	}

	function syncToggle() {
		const cb = document.getElementById('loreEnabled');
		if (cb) cb.checked = state.enabled;
	}

	function onKey(e) {
		// Generated code starts here on 2026-12-21T13:30:00Z:
		if (typeof e.key !== 'string') return;
		const k = e.key.toLowerCase();
		// Generated code ends here on 2026-12-21T13:30:00Z:
		if (k === 'escape') {
			e.preventDefault();
			e.stopImmediatePropagation();
			closeOverlay();
			return;
		}
		const target = e.target;
		const interactive =
			!!target &&
			(target.tagName === 'BUTTON' ||
				target.tagName === 'A' ||
				target.tagName === 'INPUT' ||
				target.tagName === 'TEXTAREA' ||
				target.tagName === 'SELECT' ||
				target.isContentEditable);
		if (
			['arrowleft', 'arrowright', 'a', 'd', 'w', ' ', '+'].includes(k) &&
			!(interactive && k === ' ')
		) {
			e.preventDefault();
			e.stopImmediatePropagation();
		}
	}

	function pauseMusic() {
		const m = window.backgroundMusic;
		if (m && !m.paused) {
			m.pause();
			musicPaused = true;
		}
	}

	function resumeMusic() {
		const m = window.backgroundMusic;
		if (musicPaused && m && !window.muteAll) m.play().catch(() => {});
		musicPaused = false;
	}

	function closeOverlay() {
		document.removeEventListener('keydown', onKey, true);
		if (overlay) {
			overlay.querySelectorAll('video').forEach((v) => {
				v.pause();
				v.removeAttribute('src');
				v.load();
			});
			overlay.remove();
		}
		overlay = null;
		resumeMusic();
		refresh();
	}

	function mount(panel) {
		closeOverlay();
		overlay = el('div', 'lore-overlay');
		overlay.appendChild(panel);
		overlay.addEventListener('click', (e) => {
			if (e.target === overlay) closeOverlay();
		});
		document.addEventListener('keydown', onKey, true);
		document.body.appendChild(overlay);
		refresh();
	}

	function showNote() {
		const panel = el('div', 'lore-panel');
		panel.append(
			el('div', 'lore-label', NOTE.title),
			el('div', 'lore-line', NOTE.body),
			el('div', 'lore-help', NOTE.help)
		);
		const actions = el('div', 'lore-actions');
		const yes = el('button', '', 'read');
		const no = el('button', 'small', 'not now');
		yes.addEventListener('click', () => {
			state.ack = true;
			save();
			const next = unread()[0];
			if (next) showBeat(next);
			else closeOverlay();
		});
		no.addEventListener('click', () => {
			state.enabled = false;
			save();
			syncToggle();
			closeOverlay();
		});
		actions.append(yes, no);
		panel.appendChild(actions);
		mount(panel);
	}

	function videoSources(beat) {
		const names = [];
		if (beat.videoDead && ctx().dealerDead) names.push(beat.videoDead);
		names.push(beat.video || beat.id);
		return names.map((n) => VIDEO_BASE + n + '.mp4');
	}

	function buildVideo(sources, onFail) {
		const v = document.createElement('video');
		v.className = 'lore-video';
		v.playsInline = true;
		v.muted = !!window.muteAll;
		v.preload = 'auto';
		let i = 0;
		const next = () => {
			if (i >= sources.length) return onFail();
			v.src = sources[i++];
			v.load();
			v.play().catch(() => {});
		};
		v.addEventListener('error', next);
		v.addEventListener('play', pauseMusic);
		v.addEventListener('click', () => (v.paused ? v.play() : v.pause()));
		next();
		return v;
	}

	function showBeat(id, replay) {
		const beat = BEATS.find((b) => b.id === id);
		if (!beat) return closeOverlay();
		if (!replay) markRead(id);
		const sources = videoSources(beat);
		const lines = linesOf(beat);
		const panel = el('div', 'lore-panel');
		panel.appendChild(
			el('div', 'lore-label', 'note ' + String(BEATS.indexOf(beat) + 1).padStart(2, '0'))
		);
		const full = el('div', 'lore-text');
		lines.forEach((t) => {
			full.appendChild(el('div', t.charAt(0) === '[' ? 'lore-line lore-stage' : 'lore-line', t));
		});
		let video = null;
		const caption = el('div', 'lore-caption');
		lines
			.filter((t) => t.charAt(0) === '"')
			.forEach((t) => caption.appendChild(el('div', 'lore-line', t)));
		const details = el('details', 'lore-transcript');
		details.append(el('summary', '', 'full text'), full);
		video = buildVideo(sources, () => {
			if (video) video.remove();
			caption.remove();
			details.replaceWith(full);
			panel.classList.remove('lore-wide');
			video = null;
		});
		panel.classList.add('lore-wide');
		panel.append(video, caption, details);
		const actions = el('div', 'lore-actions');
		const done = el('button', 'small', 'close');
		done.addEventListener('click', closeOverlay);
		actions.appendChild(done);
		panel.appendChild(actions);
		mount(panel);
	}

	function open() {
		if (overlay || !state.enabled) return;
		const next = unread()[0];
		if (!next) return;
		if (!state.ack) return showNote();
		showBeat(next);
	}

	function openLog() {
		const panel = el('div', 'lore-panel');
		panel.appendChild(el('div', 'lore-label', 'notes'));
		const seen = BEATS.filter((b) => state.read.includes(b.id));
		if (!seen.length) panel.appendChild(el('div', 'lore-line', 'nothing here yet.'));
		seen.forEach((b) => {
			const row = el(
				'button',
				'small lore-log-item',
				'note ' + String(BEATS.indexOf(b) + 1).padStart(2, '0')
			);
			row.addEventListener('click', () => showBeat(b.id, true));
			panel.appendChild(row);
		});
		const actions = el('div', 'lore-actions');
		const done = el('button', 'small', 'close');
		done.addEventListener('click', closeOverlay);
		actions.appendChild(done);
		panel.appendChild(actions);
		mount(panel);
	}

	function injectStyles() {
		if (document.getElementById('loreStyles')) return;
		const style = document.createElement('style');
		style.id = 'loreStyles';
		style.textContent = `
#loreBtn { position: fixed; bottom: 16px; left: 66px; width: 42px; height: 42px; padding: 0; border-radius: 50%; background: var(--panel-bg); border: 1px solid var(--border-color); color: var(--text-color); opacity: 0.55; z-index: 9998; display: none; align-items: center; justify-content: center; font-size: 1.1em; transition: opacity 0.2s, border-color 0.2s; }
#loreBtn.show { display: flex; }
#loreBtn:hover { opacity: 1; }
#loreBtn.show { border-color: var(--accent-color); }
.lore-overlay { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.92); z-index: 10006; display: flex; align-items: center; justify-content: center; }
.lore-panel { background: var(--panel-bg); border: 1px solid var(--border-color); border-radius: 4px; padding: 28px 26px 22px; max-width: 460px; width: 90%; max-height: 80vh; overflow-y: auto; font-family: monospace; color: var(--text-color); }
.lore-label { font-size: 0.72em; opacity: 0.38; margin-bottom: 18px; }
.lore-line { font-size: 0.9em; line-height: 1.75; margin-bottom: 10px; }
.lore-stage { opacity: 0.4; font-style: italic; font-size: 0.82em; }
.lore-help { font-size: 0.75em; opacity: 0.5; margin-top: 14px; line-height: 1.6; }
.lore-actions { display: flex; gap: 8px; justify-content: center; margin-top: 22px; }
.lore-log-item { display: block; width: 100%; margin-bottom: 6px; text-align: left; }
.lore-wide { max-width: 760px; }
.lore-video { width: 100%; display: block; background: #000; border-radius: 2px; margin-bottom: 14px; cursor: pointer; }
.lore-caption { text-align: center; margin-bottom: 10px; }
.lore-transcript summary { font-size: 0.75em; opacity: 0.45; cursor: pointer; margin-bottom: 10px; }
`;
		document.head.appendChild(style);
	}

	function bindSettings() {
		const cb = document.getElementById('loreEnabled');
		if (cb) {
			cb.checked = state.enabled;
			cb.addEventListener('change', () => {
				state.enabled = cb.checked;
				save();
				evaluate();
				refresh();
			});
		}
		const log = document.getElementById('loreLogBtn');
		if (log) log.addEventListener('click', openLog);
	}

	function init() {
		injectStyles();
		seed();
		bindSettings();
		evaluate();
		refresh();
		setInterval(() => {
			if (!document.hidden) evaluate();
		}, 10000);
	}

	window.Lore = {
		fire,
		summerPulled,
		quiet,
		open,
		openLog,
		debug: () => JSON.parse(JSON.stringify(state)),
	};

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', init);
	} else {
		setTimeout(init, 0);
	}
})();
