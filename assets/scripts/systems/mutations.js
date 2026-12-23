(function () {
	'use strict';

	console.log(performance.now());

	const MUTATIONS_KEY = 'mutationsUnlocked';

	// Generated code starts here on 2026-12-09T12:00:00Z:
	function iconMarkup(name) {
		return typeof window.iconSVG === 'function' ? window.iconSVG(name) : '';
	}
	// Generated code ends here on 2026-12-09T12:00:00Z:
	const MUTATION_HISTORY_KEY = 'mutationHistory';
	const MUTATION_HISTORY_MAX = 50;
	// Generated code starts here on 2026-12-07T13:05:00Z:
	const MUTATION_LAST_KEY = 'mutationLastTime';
	// Generated code ends here on 2026-12-07T13:05:00Z:

	const TRUST_KEY = 'mutationTrust';

	const mutationsDot = document.querySelector('.page-dot[data-page="5"]');
	if (mutationsDot) {
		new MutationObserver(() => {
			if (mutationsDot.classList.contains('active')) renderMutations();
		}).observe(mutationsDot, { attributes: true, attributeFilter: ['class'] });
		if (mutationsDot.classList.contains('active')) renderMutations();
	}

	function getTrust() {
		const raw = localStorage.getItem(TRUST_KEY);
		if (raw !== null && (raw.trim().startsWith('[') || raw.trim().startsWith('{'))) {
			// Generated code starts here on 2026-11-06T10:14:48Z:
			try {
				const parsed = JSON.parse(raw);
				if (Array.isArray(parsed)) {
					loadHistory();
					localStorage.removeItem(TRUST_KEY);
					return 0;
				}
			} catch (e) {
				console.warn('[mutations] failed to parse legacy mutation trust:', e);
			}
			// Generated code ends here on 2026-11-06T10:14:48Z:
		}
		const val = parseInt(raw || '0', 10);
		return Number.isNaN(val) ? 0 : Math.max(0, val);
	}
	function setTrust(v) {
		const n = Number(v);
		localStorage.setItem(TRUST_KEY, String(Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0));
	}
	function addTrust(delta) {
		setTrust(getTrust() + delta);
	}
	function getTrustDelta(wasGood, resultIdx, idxA, idxB) {
		const better = Math.min(idxA, idxB);
		const worse = Math.max(idxA, idxB);
		if (wasGood) {
			const gap = better - resultIdx;
			if (gap >= 50) return 16;
			if (gap >= 15) return 8;
			return 4;
		} else {
			const gap = resultIdx - worse;
			if (gap >= 30) return -7;
			if (gap >= 10) return -5;
			return -2;
		}
	}
	function renderTrustBalance() {
		const el = document.getElementById('mutationTrustAmt');
		if (el) el.textContent = getTrust();
	}

	function loadHistory() {
		try {
			const legacy = localStorage.getItem('mutationTrust');
			if (legacy !== null && (legacy.trim().startsWith('[') || legacy.trim().startsWith('{'))) {
				try {
					const parsed = JSON.parse(legacy);
					if (Array.isArray(parsed)) {
						if (!localStorage.getItem(MUTATION_HISTORY_KEY)) {
							saveHistory(parsed);
						}
						localStorage.removeItem('mutationTrust');
						return parsed;
					}
				} catch (e) {
					console.warn('[mutations] failed to parse legacy mutation trust:', e);
				}
			}
			const current = localStorage.getItem(MUTATION_HISTORY_KEY);
			if (current !== null) {
				// Generated code starts here on 2026-12-21T13:30:00Z:
				const parsed = JSON.parse(current);
				if (Array.isArray(parsed)) return parsed.filter((e) => e && typeof e === 'object');
				console.warn('[mutations] ignoring invalid mutation history');
				return [];
				// Generated code ends here on 2026-12-21T13:30:00Z:
			}
			return [];
			// Generated code starts here on 2026-11-06T10:14:48Z:
		} catch (e) {
			console.warn('[mutations] failed to parse mutation history:', e);
			return [];
		}
		// Generated code ends here on 2026-11-06T10:14:48Z:
	}
	function saveHistory(h) {
		try {
			localStorage.setItem(MUTATION_HISTORY_KEY, JSON.stringify(h));
		} catch {}
	}
	function addToHistory(nameA, nameB, result, wasGood) {
		const h = loadHistory();
		h.unshift({
			a: nameA,
			b: nameB,
			result: result.name,
			good: wasGood,
			ts: Date.now(),
		});
		if (h.length > MUTATION_HISTORY_MAX) h.pop();
		saveHistory(h);
	}
	// Generated code starts here on 2026-12-21T23:10:00Z:
	// Batch history inserts and trust updates so auto-mutate writes localStorage once per batch.
	function addHistoryEntries(entries) {
		if (!Array.isArray(entries) || entries.length === 0) return;
		const h = loadHistory();
		for (let i = 0; i < entries.length; i++) {
			h.unshift(entries[i]);
			if (h.length > MUTATION_HISTORY_MAX) h.pop();
		}
		saveHistory(h);
	}

	function applyTrustDeltas(deltas) {
		if (!Array.isArray(deltas) || deltas.length === 0) return getTrust();
		let v = getTrust();
		for (let i = 0; i < deltas.length; i++) v = Math.max(0, v + deltas[i]);
		setTrust(v);
		return v;
	}
	// Generated code ends here on 2026-12-21T23:10:00Z:
	function renderHistory() {
		const el = document.getElementById('mutationHistory');
		if (!el) return;
		const h = loadHistory();
		if (h.length === 0) {
			el.innerHTML =
				'<div style="opacity:0.35;text-align:center;padding:16px;font-size:0.8em;">no mutations yet</div>';
			return;
		}
		el.innerHTML = h
			.map((e) => {
				const d = new Date(e.ts);
				// Generated code starts here on 2026-12-22T01:53:57Z:
				const time = Number.isFinite(d.getTime())
					? `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
					: '--:--';
				// Generated code ends here on 2026-12-22T01:53:57Z:
				return `<div class="mutation-history-entry ${e.good ? 'mh-good' : 'mh-bad'}">
      <div class="mh-formula">${escHtml(e.a)} + ${escHtml(e.b)}</div>
      <div class="mh-result">${e.good ? iconMarkup('sparkle') : iconMarkup('skull')} ${escHtml(e.result)}</div>
      <div class="mh-time">${time}</div>
    </div>`;
			})
			.join('');
	}
	const MUTATION_COOLDOWN = 15000;

	const EXCLUDED_NAMES = new Set([
		'SUMMER',
		'finished.',
		'pseudopseudohypoparathyroidism',
		'...',
		'the world',
		'Antimatter',
	]);
	const EXCLUDED_COUNT = 6;

	// Generated code starts here on 2026-12-07T13:05:00Z:
	function readLastMutationTime() {
		const saved = Number(localStorage.getItem(MUTATION_LAST_KEY));
		return Number.isFinite(saved) && saved > 0 ? saved : 0;
	}

	// Keep the cooldown across reloads so closing the tab cannot skip it.
	let lastMutationTime = readLastMutationTime();
	// Generated code ends here on 2026-12-07T13:05:00Z:
	let cooldownTimer = null;

	function isUnlocked() {
		return localStorage.getItem(MUTATIONS_KEY) === '1';
	}

	function getInventoryRarities() {
		if (typeof inventoryData === 'undefined') return [];
		return Array.from(inventoryData.values())
			.map((d) => d.rarityObj)
			.filter((r) => !EXCLUDED_NAMES.has(r.name));
	}

	// Generated code starts here on 2026-11-03T00:00:00Z:
	let _rarityIndexMap = null;

	function getRarityIndex(name) {
		if (typeof rarities === 'undefined') return -1;
		if (!_rarityIndexMap || _rarityIndexMap.size !== rarities.length) {
			_rarityIndexMap = new Map();
			for (let i = 0; i < rarities.length; i++) {
				_rarityIndexMap.set(rarities[i].name, i);
			}
		}
		const idx = _rarityIndexMap.get(name);
		return idx !== undefined ? idx : -1;
	}
	// Generated code ends here on 2026-11-03T00:00:00Z:

	// deterministic pair bias - same two rarities always skew the same way
	function hashPair(nameA, nameB) {
		const s = [nameA, nameB].sort().join('|');
		let h = 0;
		for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
		return ((h >>> 0) % 100) / 100; // 0-1 unique per pair
	}

	function rng() {
		return typeof Plush !== 'undefined' ? Plush.float() : Math.random();
	}

	function mutate(nameA, nameB) {
		if (typeof rarities === 'undefined') return null;
		const idxA = getRarityIndex(nameA);
		const idxB = getRarityIndex(nameB);
		if (idxA === -1 || idxB === -1) return null;

		const betterIdx = Math.min(idxA, idxB);
		const worseIdx = Math.max(idxA, idxB);

		// base 65% bad / 35% good; rarer inputs improve odds; pair bias ±8%
		const rarityBonus = Math.max(0, (400 - worseIdx) / 400) * 0.25;
		const pairBias = (hashPair(nameA, nameB) - 0.5) * 0.16; // ±8%
		const goodChance = Math.min(0.75, 0.35 + rarityBonus + pairBias);

		let targetIdx;

		if (rng() >= goodChance) {
			// bad: more common than worse input
			const minBad = worseIdx + 1;
			const maxBad = Math.min(rarities.length - 1, worseIdx + 45);
			targetIdx =
				minBad > rarities.length - 1
					? rarities.length - 1
					: minBad + Math.floor(rng() * (maxBad - minBad + 1));
		} else {
			// good: rarer than better input, capped above excluded tier
			const maxGood = Math.max(EXCLUDED_COUNT, betterIdx - 1);
			if (maxGood <= EXCLUDED_COUNT) {
				// inputs are already near the ceiling - still give something near top
				targetIdx = EXCLUDED_COUNT + Math.floor(rng() * 15);
			} else {
				// power curve: biased toward less extreme (not always jackpot)
				const t = Math.pow(rng(), 2.0);
				targetIdx = Math.floor(EXCLUDED_COUNT + t * (maxGood - EXCLUDED_COUNT));
			}
		}

		targetIdx = Math.max(EXCLUDED_COUNT, Math.min(rarities.length - 1, targetIdx));
		return rarities[targetIdx];
	}

	function escHtml(s) {
		return String(s)
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;')
			.replace(/'/g, '&#39;');
	}

	function renderMutations() {
		const container = document.getElementById('mutationsContainer');
		if (!container) return;

		if (!isUnlocked()) {
			container.innerHTML = `
      <div style="text-align:center;opacity:0.4;margin-top:48px;">
        <div style="font-size:2.2em;margin-bottom:14px;">${iconMarkup('dna')}</div>
        <div style="font-size:0.9em;">complete the eon gauntlet to unlock mutations</div>
      </div>`;
			return;
		}

		const invRarities = getInventoryRarities();
		if (invRarities.length < 2) {
			container.innerHTML = `<div style="text-align:center;opacity:0.5;margin-top:40px;">you need at least 2 non-excluded rarities to mutate!</div>`;
			return;
		}

		const options = invRarities
			.map((r) => {
				const d = Plush.denomOf(r);
				return `<option value="${escHtml(r.name)}">${escHtml(r.name)} (1/${d.toLocaleString()})</option>`;
			})
			.join('');

		container.innerHTML = `
    <div class="mutation-trust-header">
      <span class="mutation-trust-label">${iconMarkup('dna')} trust</span>
      <span class="mutation-trust-value"><span id="mutationTrustAmt">${getTrust()}</span></span>
    </div>

    <div class="mutation-panel">
      <div class="mutation-subtitle">combine two rarities for an unpredictable result</div>
      <div class="mutation-odds">≈65% worse · ≈35% better &nbsp;|&nbsp; rarer inputs improve odds</div>

      <div class="mutation-selectors">
        <div class="mutation-slot">
          <div class="mutation-slot-label">rarity A</div>
          <select id="mutateSelectA" class="mutation-select">${options}</select>
        </div>
        <div class="mutation-plus">${iconMarkup('dna')}</div>
        <div class="mutation-slot">
          <div class="mutation-slot-label">rarity B</div>
          <select id="mutateSelectB" class="mutation-select">${options}</select>
        </div>
      </div>

      <button id="mutateBtn" class="mutation-btn">mutate</button>
      <div id="mutationCooldown" class="mutation-cooldown"></div>
      <div id="mutationResult"></div>
    </div>`;

		const selB = document.getElementById('mutateSelectB');
		if (selB && selB.options.length > 1) selB.selectedIndex = 1;

		document.getElementById('mutateBtn').addEventListener('click', doMutation);

		const histSection = document.createElement('div');
		histSection.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:24px;margin-bottom:8px;">
      <div style="font-size:0.8em;opacity:0.5;">mutation log</div>
      <button class="small" id="clearMutationHistory" style="opacity:0.4;font-size:0.72em;">clear</button>
    </div>
    <div id="mutationHistory" class="mutation-history"></div>`;
		container.appendChild(histSection);

		document.getElementById('clearMutationHistory').onclick = () => {
			saveHistory([]);
			renderHistory();
		};
		renderHistory();
		updateCooldownDisplay();

		const shopMount = document.createElement('div');
		shopMount.id = 'trustShopMount';
		container.appendChild(shopMount);
		if (window.trustCosmetics) window.trustCosmetics.renderShop(shopMount);
	}

	// Generated code starts here on 2026-04-03T00:00:00Z:
	function updateCooldownDisplay() {
		const cdEl = document.getElementById('mutationCooldown');
		const btn = document.getElementById('mutateBtn');
		if (!cdEl || !btn) return;
		if (cooldownTimer) {
			clearTimeout(cooldownTimer);
			cooldownTimer = null;
		}
		// Generated code starts here on 2026-12-07T13:05:00Z:
		let elapsed = Date.now() - lastMutationTime;
		// A future timestamp means the system clock moved backwards; do not lock the button forever.
		if (elapsed < 0) elapsed = MUTATION_COOLDOWN;
		const rem = MUTATION_COOLDOWN - elapsed;
		// Generated code ends here on 2026-12-07T13:05:00Z:
		if (rem > 0) {
			btn.disabled = true;
			cdEl.textContent = `cooldown: ${Math.ceil(rem / 1000)}s`;
			cooldownTimer = setTimeout(updateCooldownDisplay, 1000);
		} else {
			btn.disabled = false;
			cdEl.textContent = '';
		}
	}

	document.addEventListener('visibilitychange', () => {
		if (document.visibilityState === 'visible') {
			updateCooldownDisplay();
		}
	});
	// Generated code ends here on 2026-04-03T00:00:00Z:

	function doMutation() {
		// Generated code starts here on 2026-12-07T13:05:00Z:
		// Guard the action itself, not just the button, so a stale/re-entered click cannot skip the cooldown.
		const elapsed = Date.now() - lastMutationTime;
		if (elapsed >= 0 && elapsed < MUTATION_COOLDOWN) return;
		// Generated code ends here on 2026-12-07T13:05:00Z:
		const selA = document.getElementById('mutateSelectA');
		const selB = document.getElementById('mutateSelectB');
		if (!selA || !selB) return;

		const nameA = selA.value;
		const nameB = selB.value;

		if (nameA === nameB) {
			if (typeof showAnomalyPopup === 'function') showAnomalyPopup('pick two different rarities!');
			return;
		}

		const result = mutate(nameA, nameB);
		if (!result) return;

		// Generated code starts here on 2026-12-07T13:05:00Z:
		lastMutationTime = Date.now();
		try {
			localStorage.setItem(MUTATION_LAST_KEY, String(lastMutationTime));
		} catch (e) {
			console.warn('[mutations] failed to persist cooldown:', e);
		}
		// Generated code ends here on 2026-12-07T13:05:00Z:

		const idxA = getRarityIndex(nameA);
		const idxB = getRarityIndex(nameB);
		const resultIdx = getRarityIndex(result.name);
		const wasGood = resultIdx < Math.min(idxA, idxB);

		const trustDelta = getTrustDelta(wasGood, resultIdx, idxA, idxB);
		addTrust(trustDelta);
		window.Lore?.fire('mutation');

		const onDone = () => {
			addToHistory(nameA, nameB, result, wasGood);
			renderHistory();
			updateCooldownDisplay();
			renderTrustBalance();
			const shopMount = document.getElementById('trustShopMount');
			if (shopMount && window.trustCosmetics) window.trustCosmetics.renderShop(shopMount);
			if (typeof saveAllData === 'function') saveAllData();
		};

		if (typeof showRollChoice === 'function') {
			showRollChoice(result, onDone);
		} else {
			if (typeof addToInventory === 'function') addToInventory(result);
			onDone();
		}

		const denom = Plush.denomOf(result);
		const sign = trustDelta >= 0 ? '+' : '';
		const resultEl = document.getElementById('mutationResult');
		if (resultEl) {
			resultEl.innerHTML = `
      <div class="mutation-result ${wasGood ? 'result-good' : 'result-bad'}">
        <div class="mutation-result-quality">${wasGood ? iconMarkup('sparkle') + ' better!' : iconMarkup('skull') + ' worse...'}</div>
        <div class="mutation-result-name">${escHtml(result.name)}</div>
        <div class="mutation-result-chance">1/${denom.toLocaleString()}</div>
        <div class="mutation-trust-delta ${trustDelta >= 0 ? 'trust-gain' : 'trust-loss'}">${sign}${trustDelta} trust</div>
      </div>`;
		}
	}

	window.renderMutations = renderMutations;

	// Generated code starts here on 2026-09-25T12:46:00Z:
	window.MutationSystem = {
		getInventoryRarities,
		mutate,
		getRarityIndex,
		getTrustDelta,
		// Generated code starts here on 2026-12-19T03:30:00Z:
		setTrust,
		// Generated code ends here on 2026-12-19T03:30:00Z:
		addTrust,
		addToHistory,
		// Generated code starts here on 2026-12-21T23:10:00Z:
		addHistoryEntries,
		applyTrustDeltas,
		// Generated code ends here on 2026-12-21T23:10:00Z:
		renderHistory,
		renderTrustBalance,
	};
	// Generated code ends here on 2026-09-25T12:46:00Z:

	// Generated code starts here on 2026-10-24T00:00:00Z:
	loadHistory();
	// Generated code ends here on 2026-10-24T00:00:00Z:
})();
