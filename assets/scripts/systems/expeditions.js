// hm
(function () {
	'use strict';
	console.log(performance.now());

	const EXPED_KEY = 'expeditionData';
	const MAX_SIM_ROLLS = 4000;

	// Generated code starts here on 2026-12-09T12:00:00Z:
	function iconMarkup(name) {
		return typeof window.iconSVG === 'function' ? window.iconSVG(name) : '';
	}
	// Generated code ends here on 2026-12-09T12:00:00Z:

	// Generated code starts here on 2026-12-21T13:30:00Z:
	function escHtml(s) {
		return String(s)
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;')
			.replace(/'/g, '&#39;');
	}
	// Generated code ends here on 2026-12-21T13:30:00Z:

	const LENGTHS = [
		{ id: 'short', name: 'short', icon: 'bolt', durationMs: 5 * 60000, unlockRolls: 0 },
		{ id: 'long', name: 'long', icon: 'hourglass', durationMs: 30 * 60000, unlockRolls: 2000 },
		{
			id: 'extended',
			name: 'extended',
			icon: 'hourglass',
			durationMs: 120 * 60000,
			unlockRolls: 8000,
		},
	];

	function isUnlocked() {
		return localStorage.getItem('expeditionsUnlocked') === '1';
	}

	// Generated code starts here on 2026-09-22T00:00:00Z:
	// In-memory cache for expedition state to eliminate redundant synchronous localStorage reads and JSON parses during UI render loops.
	let _cachedExpedData = null;

	function loadData(force = false) {
		if (_cachedExpedData && !force) return _cachedExpedData;
		try {
			// Generated code starts here on 2026-12-21T12:00:00Z:
			const parsed = JSON.parse(localStorage.getItem(EXPED_KEY) || '{}');
			const data = Object.assign(
				{ active: null, cooldownUntil: 0 },
				parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
			);
			const cooldown = Number(data.cooldownUntil);
			data.cooldownUntil = Number.isFinite(cooldown) && cooldown > 0 ? cooldown : 0;
			if (data.active && (typeof data.active !== 'object' || Array.isArray(data.active))) {
				data.active = null;
			}
			if (data.active) {
				const active = data.active;
				const len = LENGTHS.find((l) => l.id === active.lengthId);
				const startTime = Number(active.startTime);
				const duration = Number(active.duration);
				active.startTime = Number.isFinite(startTime) && startTime > 0 ? startTime : Date.now();
				active.duration =
					Number.isFinite(duration) && duration > 0 ? duration : len ? len.durationMs : 0;
				const lockedLuck = Number(active.lockedLuck);
				active.lockedLuck = Number.isFinite(lockedLuck) && lockedLuck > 0 ? lockedLuck : 1;
				if (!len && !(active.duration > 0)) data.active = null;
			}
			_cachedExpedData = data;
			// Generated code ends here on 2026-12-21T12:00:00Z:
		} catch (e) {
			console.warn('[expeditions] failed to parse expedition state:', e);
			_cachedExpedData = { active: null, cooldownUntil: 0 };
		}
		return _cachedExpedData;
	}

	function saveData(d) {
		_cachedExpedData = d;
		localStorage.setItem(EXPED_KEY, JSON.stringify(d));
	}

	window.reloadExpeditionsCache = function () {
		_cachedExpedData = null;
		return loadData(true);
	};
	// Generated code ends here on 2026-09-22T00:00:00Z:

	function fmtTime(ms) {
		return typeof window.formatWellTime === 'function'
			? window.formatWellTime(ms)
			: Math.ceil(ms / 1000) + 's';
	}

	function startExpedition(lengthId, riskMode) {
		const len = LENGTHS.find((l) => l.id === lengthId);
		if (!len) return;
		// Generated code starts here on 2026-12-19T16:30:00Z:
		// Reject direct calls for locked expeditions or locked lengths.
		if (!isUnlocked()) return;
		if (typeof totalRolls !== 'undefined' && totalRolls < len.unlockRolls) return;
		// Generated code ends here on 2026-12-19T16:30:00Z:
		const d = loadData();
		if (d.active) return;
		if (Date.now() < d.cooldownUntil) return;

		const risk = riskMode === true || riskMode === 1 || riskMode === '1' || riskMode === 'true';
		const luck =
			typeof globalLuckMultiplier !== 'undefined' && Number.isFinite(globalLuckMultiplier)
				? globalLuckMultiplier
				: 1;
		d.active = {
			lengthId,
			startTime: Date.now(),
			duration: len.durationMs,
			riskMode: risk,
			lockedLuck: luck > 0 ? luck : 1,
		};
		saveData(d);
		showAnomalyPopup?.(`${len.name} expedition launched!`);
		renderExpeditions();
	}
	window.startExpedition = startExpedition;

	// Generated code starts here on 2026-03-31T23:00:00Z:
	/**
	 * Resolves an active expedition upon completion by simulating offline rolls.
	 *
	 * Calculates roll count based on duration and roll speed, capped at MAX_SIM_ROLLS (4,000).
	 * Risk mode halves roll count (0.5x) in exchange for doubling effective luck (2x).
	 * Updates `window.rarityTimestamps` for acquired rarities to satisfy gauntlet re-claim
	 * requirements, awards 1 anomaly for each rarity rarer than 1/10,000, and triggers
	 * a recovery cooldown equal to 50% of the expedition duration.
	 *
	 * @param {Object} d - Persisted expedition state container from localStorage.
	 */
	// Generated code ends here on 2026-03-31T23:00:00Z:
	function resolveExpedition(d) {
		const exp = d.active;
		// Generated code starts here on 2026-12-19T03:50:00Z:
		// Fall back to safe values when saved expedition data is corrupt.
		const len = LENGTHS.find((l) => l.id === exp.lengthId) || {
			name: 'expedition',
			icon: 'hourglass',
			durationMs: Number(exp.duration) > 0 ? Number(exp.duration) : 0,
		};
		// Generated code ends here on 2026-12-19T03:50:00Z:
		const rSpeed = typeof rollSpeed !== 'undefined' ? rollSpeed : 1;
		// Generated code starts here on 2026-12-19T03:50:00Z:
		const durationMs = Number(exp.duration);
		const safeDuration =
			Number.isFinite(durationMs) && durationMs > 0 ? durationMs : len.durationMs;
		let numRolls = Math.floor(safeDuration / 1000 / Math.max(0.25, rSpeed));
		// Generated code ends here on 2026-12-19T03:50:00Z:
		if (exp.riskMode) numRolls = Math.floor(numRolls * 0.5);
		numRolls = Math.max(1, Math.min(numRolls, MAX_SIM_ROLLS));

		// Generated code starts here on 2026-12-19T03:50:00Z:
		const rawLockedLuck = Number(exp.lockedLuck);
		const baseLuck = Number.isFinite(rawLockedLuck) && rawLockedLuck > 0 ? rawLockedLuck : 1;
		const effLuck = baseLuck * (exp.riskMode ? 2 : 1);
		// Generated code ends here on 2026-12-19T03:50:00Z:
		let best = null;
		let anomalyGain = 0;
		let duplicateUsed = false;
		const seen = new Set();
		// Generated code starts here on 2026-12-19T23:38:09Z:
		const touchedEntries = new Set();
		// Generated code ends here on 2026-12-19T23:38:09Z:

		for (let i = 0; i < numRolls; i++) {
			// Generated code starts here on 2026-12-07T00:00:00Z:
			const result = Plush.roll(
				rarities,
				effLuck,
				inventoryData,
				shopUpgrades,
				false,
				totalRolls + i
			);
			// Generated code ends here on 2026-12-07T00:00:00Z:
			const rarity = result.rarity;
			let entry = inventoryData.get(rarity.name);
			if (entry) {
				entry.count++;
			} else {
				const li = document.createElement('li');
				entry = { rarityObj: rarity, count: 1, liElement: li };
				inventoryData.set(rarity.name, entry);
			}
			// Generated code starts here on 2026-12-19T23:38:09Z:
			touchedEntries.add(entry);
			// Generated code ends here on 2026-12-19T23:38:09Z:
			window.rarityTimestamps.set(rarity.name, Date.now());
			if (typeof window.tryDropRune === 'function') window.tryDropRune(rarity);
			if (typeof shopUpgrades !== 'undefined' && shopUpgrades.duplicate > 0) {
				if (Plush.float() < shopUpgrades.duplicate / 100) entry.count++;
			}
			if (typeof ShopX !== 'undefined') {
				const echo = ShopX.val('dupeEcho');
				if (echo > 0 && Plush.float() < echo) entry.count++;
				const jackpot = ShopX.val('dupeJackpot');
				if (jackpot > 0 && Plush.float() < jackpot) entry.count += 9;
			}
			if (
				typeof duplicateRollsLeft !== 'undefined' &&
				duplicateRollsLeft > 0 &&
				typeof buffsPaused !== 'undefined' &&
				!buffsPaused
			) {
				entry.count++;
				duplicateRollsLeft--;
				duplicateUsed = true;
			}
			if (rarity.name === 'SUMMER' && window.Lore) window.Lore.summerPulled();
			seen.add(rarity);
			if (Plush.denomOf(rarity) > 10000) {
				anomalyGain++;
				// Generated code starts here on 2026-12-19T03:30:00Z:
				// Apply the anomaly magnet upgrade to simulated rolls like normal rolls.
				const magnetChance = typeof ShopX !== 'undefined' ? ShopX.val('anomalyMagnet') : 0;
				if (magnetChance > 0 && Plush.float() < magnetChance) anomalyGain++;
				// Generated code ends here on 2026-12-19T03:30:00Z:
			}
			if (!best || rarity.chance < best.chance) best = rarity;
		}

		const autoSellThresh = Number(window.autoSellThreshold) || 0;
		if (
			autoSellThresh > 0 &&
			typeof soldOutRarities !== 'undefined' &&
			typeof calculateRarityPoints === 'function'
		) {
			let autoSellEarned = 0;
			touchedEntries.forEach((entry) => {
				const rarity = entry.rarityObj;
				if (Plush.denomOf(rarity) >= autoSellThresh) return;
				const soldInfo = soldOutRarities.get(rarity.name);
				const alreadySold = soldInfo ? soldInfo.count : 0;
				const sellable = entry.count - alreadySold;
				if (sellable <= 0) return;
				autoSellEarned += calculateRarityPoints(rarity) * sellable;
				soldOutRarities.set(rarity.name, { count: entry.count });
			});
			if (autoSellEarned > 0) {
				points += autoSellEarned;
				updatePointsDisplay();
				updateShopUI();
			}
		}

		totalRolls += numRolls;
		anomalies += anomalyGain;
		updateTotalRolls();
		updateAnomalyUI();
		if (duplicateUsed) {
			if (typeof updateActivePotionsDisplay === 'function') updateActivePotionsDisplay();
			if (typeof updateLuckDisplay === 'function') updateLuckDisplay();
		}

		// Generated code starts here on 2026-12-19T23:38:09Z:
		// Fill in item text/styles before the list is rebuilt, so new and updated rarities are not blank.
		touchedEntries.forEach((entry) => updateItem(entry));
		// Generated code ends here on 2026-12-19T23:38:09Z:
		// Generated code starts here on 2026-12-19T16:30:00Z:
		// Rebuild using the active sort/filter; fall back to the plain list if unavailable.
		if (typeof renderSortedInventory === 'function') {
			renderSortedInventory(
				typeof sortSelect !== 'undefined' && sortSelect ? sortSelect.value : 'rare'
			);
		} else {
			inventoryList.innerHTML = '';
			inventoryData.forEach((entry) => {
				updateItem(entry);
				inventoryList.appendChild(entry.liElement);
			});
		}
		// Generated code ends here on 2026-12-19T16:30:00Z:
		updateCollectedCounter();
		seen.forEach((r) => checkAchievements(r));
		saveAllData();

		// Generated code starts here on 2026-03-31T23:30:00Z:
		d.active = null;
		const completionTime =
			exp.startTime && exp.duration ? exp.startTime + exp.duration : Date.now();
		d.cooldownUntil = completionTime + len.durationMs * 0.5;
		saveData(d);
		// Generated code ends here on 2026-03-31T23:30:00Z:

		showExpeditionSummary(numRolls, best, anomalyGain, len);
	}

	function showExpeditionSummary(numRolls, best, anomalyGain, len) {
		const modal = document.createElement('div');
		modal.style.cssText =
			'position:fixed;inset:0;background:rgba(0,0,0,0.88);z-index:99999;display:flex;align-items:center;justify-content:center;';
		const denom = best ? Math.round(1 / best.chance).toLocaleString() : '-';
		modal.innerHTML = `
      <div class="modal-content" style="max-width:380px;">
        <h3 style="margin-top:0;">${iconMarkup(len.icon)} ${len.name} expedition complete</h3>
        <p style="margin-bottom:0.4em;">rolls gained: <strong>${numRolls.toLocaleString()}</strong></p>
        <p style="margin-bottom:0.4em;">rarest found: <strong>${best ? escHtml(best.name) : 'none'}</strong> ${best ? `(1/${denom})` : ''}</p>
        <p style="margin-bottom:1.2em;">anomalies gained: <strong>${anomalyGain}</strong></p>
        <button class="small" id="expedSummaryClose">nice</button>
      </div>`;
		document.body.appendChild(modal);
		modal.querySelector('#expedSummaryClose').addEventListener('click', () => {
			modal.remove();
			window.Lore?.fire('expedition_collected');
			renderExpeditions();
		});
	}

	// Generated code starts here on 2026-12-19T02:25:00Z:
	// Skip background renders and fast-path unchanged states so the 3s loop does not rebuild the whole panel.
	let _lastExpedRenderKey = null;

	function renderExpeditions() {
		if (document.hidden) return;
		const container = document.getElementById('expeditionsContainer');
		if (!container) return;

		if (!isUnlocked()) {
			const lockedKey = 'locked';
			if (_lastExpedRenderKey === lockedKey && container.children.length > 0) return;
			container.innerHTML = `
        <div class="starmap-locked">
          <div class="starmap-locked-icon">${iconMarkup('hourglass')}</div>
          <div class="starmap-locked-text">expeditions are locked</div>
          <div class="starmap-locked-sub">complete the hard gauntlet to unlock</div>
        </div>`;
			_lastExpedRenderKey = lockedKey;
			return;
		}

		const d = loadData();
		const rolls = typeof totalRolls !== 'undefined' ? totalRolls : 0;
		const now = Date.now();

		if (d.active && now >= d.active.startTime + d.active.duration) {
			_lastExpedRenderKey = null;
			resolveExpedition(d);
			return;
		}

		const onCooldown = !d.active && now < (d.cooldownUntil || 0);
		const luckKey = (
			typeof globalLuckMultiplier !== 'undefined' ? globalLuckMultiplier : 1
		).toFixed(1);
		const lockKey = LENGTHS.map((l) => (rolls >= l.unlockRolls ? '1' : '0')).join('');
		const stateKey = d.active
			? `a:${d.active.lengthId}:${d.active.startTime}:${d.active.duration}:${d.active.riskMode ? 1 : 0}:${luckKey}`
			: `i:${onCooldown ? 1 : 0}:${lockKey}:${luckKey}`;

		if (stateKey === _lastExpedRenderKey && container.children.length > 0) {
			if (d.active) {
				const remaining = d.active.startTime + d.active.duration - now;
				const pct = Math.min(100, 100 - (remaining / d.active.duration) * 100);
				const timerEl = container.querySelector('.expedition-active-timer');
				if (timerEl) timerEl.textContent = `returns in ${fmtTime(Math.max(0, remaining))}`;
				const barEl = container.querySelector('.gauntlet-bar');
				if (barEl) barEl.style.width = pct + '%';
				if (timerEl) return;
				_lastExpedRenderKey = null;
			} else if (onCooldown) {
				const cdEl = container.querySelector('.expedition-cooldown-box');
				if (cdEl) {
					const text = `expeditions recovering... available in ${fmtTime(d.cooldownUntil - now)}`;
					if (cdEl.textContent !== text) cdEl.textContent = text;
					return;
				}
				_lastExpedRenderKey = null;
			} else {
				return;
			}
		}
		_lastExpedRenderKey = stateKey;
		// Generated code ends here on 2026-12-19T02:25:00Z:

		container.innerHTML = '';

		if (d.active) {
			const remaining = d.active.startTime + d.active.duration - Date.now();
			// Generated code starts here on 2026-12-19T03:50:00Z:
			const len = LENGTHS.find((l) => l.id === d.active.lengthId) || {
				name: 'expedition',
				icon: 'hourglass',
			};
			const duration = Number(d.active.duration) > 0 ? Number(d.active.duration) : 1;
			// Generated code ends here on 2026-12-19T03:50:00Z:
			const pct = Math.min(100, 100 - (remaining / duration) * 100);
			const box = document.createElement('div');
			box.className = 'expedition-active-box';
			box.innerHTML = `
        <div class="expedition-active-title">${iconMarkup(len.icon)} ${len.name} expedition in progress${d.active.riskMode ? ' <span class="expedition-risk-tag">risky</span>' : ''}</div>
        <div class="gauntlet-bar-wrap" style="margin:10px 0;"><div class="gauntlet-bar" style="width:${pct}%;background:#8af;"></div></div>
        <div class="expedition-active-timer">returns in ${fmtTime(Math.max(0, remaining))}</div>
      `;
			container.appendChild(box);
			return;
		}

		if (Date.now() < d.cooldownUntil) {
			const cd = document.createElement('div');
			cd.className = 'expedition-cooldown-box';
			cd.textContent = `expeditions recovering... available in ${fmtTime(d.cooldownUntil - Date.now())}`;
			container.appendChild(cd);
		}

		LENGTHS.forEach((len) => {
			const locked = rolls < len.unlockRolls;
			const card = document.createElement('div');
			card.className = 'expedition-card' + (locked ? ' expedition-locked' : '');
			card.innerHTML = `
        <div class="expedition-card-header">
          <span class="expedition-card-name">${iconMarkup(len.icon)} ${len.name}</span>
          <span class="expedition-card-dur">${fmtTime(len.durationMs)}</span>
        </div>
        ${
					locked
						? `<div class="expedition-card-locked">${iconMarkup('lock')} unlocks at ${len.unlockRolls.toLocaleString()} rolls</div>`
						: `<div class="expedition-card-desc">sends your current luck (${(typeof globalLuckMultiplier !== 'undefined' ? globalLuckMultiplier : 1).toFixed(1)}x) out rolling. manual rolls stay available while active.</div>
           <div class="expedition-card-actions">
             <button class="small" data-len="${len.id}" data-risk="0" ${onCooldown ? 'disabled' : ''}>launch</button>
             <button class="small expedition-risk-btn" data-len="${len.id}" data-risk="1" ${onCooldown ? 'disabled' : ''}>risky launch (2x luck, 0.5x rolls)</button>
           </div>`
				}
      `;
			if (!locked) {
				card.querySelectorAll('button[data-len]').forEach((btn) => {
					btn.addEventListener('click', () => {
						const risk = btn.dataset.risk === '1';
						showConfirmModal(
							`launch ${len.name} expedition?`,
							risk
								? 'risky mode: 2x luck but half the roll count. cannot cancel once started.'
								: 'cannot cancel once started.',
							() => startExpedition(len.id, risk)
						);
					});
				});
			}
			container.appendChild(card);
		});
	}

	window.renderExpeditions = renderExpeditions;
	// Generated code starts here on 2026-12-19T02:25:00Z:
	setInterval(() => {
		if (!document.hidden) renderExpeditions();
	}, 3000);
	// Generated code ends here on 2026-12-19T02:25:00Z:

	// Generated code starts here on 2026-04-02T12:00:00Z:
	document.addEventListener('visibilitychange', () => {
		if (document.visibilityState === 'visible') {
			renderExpeditions();
		}
	});
	// Generated code ends here on 2026-04-02T12:00:00Z:

	function tryInit(n) {
		if (document.getElementById('expeditionsContainer')) renderExpeditions();
		else if (n > 0) setTimeout(() => tryInit(n - 1), 200);
	}
	tryInit(25);
})();
