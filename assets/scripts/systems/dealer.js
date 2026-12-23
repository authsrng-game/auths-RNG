(function () {
	'use strict';
	console.log(performance.now());

	const DEALER_KEY = 'dealerData';

	// Generated code starts here on 2026-12-09T12:00:00Z:
	function iconMarkup(name) {
		return typeof window.iconSVG === 'function' ? window.iconSVG(name) : '';
	}
	// Generated code ends here on 2026-12-09T12:00:00Z:
	const RANKS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]; // 11=J 12=Q 13=K 14=A
	const RANK_LABEL = { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
	const ENCOUNTER_COOLDOWN = 3 * 60 * 60 * 1000;

	const SESSION_DURATION = 5 * 60 * 1000;

	const TIMEOUT_LINES = [
		'"time\'s up." he starts folding into the noise before you can protest. he vanishes in your sight..',
		'he checks a watch that wasn\'t there before. "we\'re done here, buckaroo."',
		'*he dips.*',
	];

	const TELLS_STRONG = [
		"he doesn't blink.",
		'"go on. call it."',
		'taps the table twice, slow.',
		'id win anyway.',
	];
	const TELLS_WEAK = [
		'his coat shifts. just fabric. probably.',
		'"...your funeral." something almost like nerves... ooh',
		"he's too still. that's new.",
		'hm.',
	];
	const TELLS_NEUTRAL = ['"heh."', 'whats that smell?'];

	const ARRIVAL_LINES = [
		'a shape steadies in the static. "...you again."',
		'you feel eyes before you see him. "sit."',
		"the air gets heavier. he's already dealing.",
		'"lost your friends up there yet?" he nods toward the rolls.',
		'he stares at you coldly.',
		'what are you gonna do, shoot me?',
	];
	const WIN_LINES = [
		'he exhales through his teeth. "...fine."',
		'"keep it. i\'ve got plenty.."',
		'for a second his coat isn\'t a coat. then it is again. "well played."',
		'sigh.',
		'you earned it. now its my time.',
	];
	const LOSE_LINES = [
		"he doesn't gloat. that's worse!",
		'"i did say." he takes it without ceremony.',
		'the deck folds itself back into shape. "again?"',
		'sigh. this is boring, get better',
	];
	const FOLD_LINES = [
		'"smart. boring. smart. i hate you."',
		'he shrugs, already re-dealing.',
		'"you\'ll call eventually. everyone does."',
		'too scared to call? pfft..',
	];
	const TIER_UP_LINES = [
		'"you\'re paying attention. i\'ll pay attention too."',
		'he stops blinking entirely for the rest of the hand.',
		'"no more games between us, then. really play."',
		'you are more better than i thought.',
		'*he thinks... slowly...*',
	];
	const DEPART_LINES = [
		'he folds back into the noise between rolls.',
		'"same time, whenever that is." he\'s already gone...?',
		'goodbye.',
		'he gets up and disappears under a blink...',
	];

	function pick(arr) {
		return arr[
			Math.floor((typeof Plush !== 'undefined' ? Plush.float() : Math.random()) * arr.length)
		];
	}
	function rnd() {
		return typeof Plush !== 'undefined' ? Plush.float() : Math.random();
	}
	function escHtml(s) {
		return String(s)
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;')
			.replace(/'/g, '&#39;');
	}
	function isValidRank(v) {
		return Number.isInteger(v) && v >= 2 && v <= 14;
	}
	function sanitizeRanks(list) {
		return Array.isArray(list)
			? list.map((v) => (typeof v === 'number' ? v : Number(v))).filter(isValidRank)
			: [];
	}

	function isUnlocked() {
		return localStorage.getItem('dealerUnlocked') === '1';
	}

	function freshSession() {
		return {
			deck: [...RANKS],
			discard: [],
			tier: 0,
			handsPlayed: 0,
			correctReads: 0,
			active: null,
			startedAt: Date.now(),
		};
	}

	function sessionTimeLeft(s) {
		return SESSION_DURATION - (Date.now() - (s.startedAt || Date.now()));
	}

	// Generated code starts here on 2026-10-26T00:00:00Z:
	// In-memory caching for dealer state to avoid synchronous localStorage reads and JSON parses on periodic updates and hot paths.
	let _cachedDealerData = null;

	function loadData(force = false) {
		if (_cachedDealerData && !force) return _cachedDealerData;
		try {
			const d = JSON.parse(localStorage.getItem(DEALER_KEY) || '{}');
			// Generated code starts here on 2026-12-21T12:00:00Z:
			const data = Object.assign(
				{ cooldownUntil: 0, session: null, metWelcome: false, log: [], wins: 0, dead: false },
				d && typeof d === 'object' && !Array.isArray(d) ? d : {}
			);
			const cooldown = Number(data.cooldownUntil);
			data.cooldownUntil = Number.isFinite(cooldown) && cooldown > 0 ? cooldown : 0;
			const wins = Number(data.wins);
			data.wins = Number.isFinite(wins) && wins > 0 ? Math.floor(wins) : 0;
			data.log = Array.isArray(data.log) ? data.log : [];
			data.dead = data.dead === true || data.dead === 1 || data.dead === 'true';
			data.metWelcome =
				data.metWelcome === true || data.metWelcome === 1 || data.metWelcome === 'true';
			const killedAt = Number(data.killedAt);
			data.killedAt = Number.isFinite(killedAt) && killedAt > 0 ? killedAt : 0;
			const nextDripAt = Number(data.nextDripAt);
			data.nextDripAt = Number.isFinite(nextDripAt) && nextDripAt > 0 ? nextDripAt : 0;
			if (data.session && (typeof data.session !== 'object' || Array.isArray(data.session))) {
				data.session = null;
			}
			if (data.session) {
				const s = data.session;
				const num = (v, def) => {
					const n = Number(v);
					return Number.isFinite(n) ? n : def;
				};
				s.startedAt = num(s.startedAt, Date.now());
				s.tier = Math.min(3, Math.max(0, Math.floor(num(s.tier, 0))));
				s.handsPlayed = Math.max(0, Math.floor(num(s.handsPlayed, 0)));
				s.correctReads = Math.max(0, Math.floor(num(s.correctReads, 0)));
				s.deck = sanitizeRanks(s.deck);
				s.discard = sanitizeRanks(s.discard);
				if (!s.deck.length) {
					s.deck = [...RANKS];
					s.discard = [];
				}
				if (s.active) {
					const a = s.active;
					const playerHand =
						a && typeof a === 'object' && !Array.isArray(a) ? sanitizeRanks(a.playerHand) : [];
					const dealerHand =
						a && typeof a === 'object' && !Array.isArray(a) ? sanitizeRanks(a.dealerHand) : [];
					const validHands = playerHand.length > 0 && dealerHand.length > 0;
					if (!validHands) {
						s.active = null;
					} else {
						a.playerHand = playerHand;
						a.dealerHand = dealerHand;
						// Generated code starts here on 2026-12-21T23:25:00Z:
						// Do not treat null/empty chosenIdx as 0; that selected the first card on reload.
						const rawIdx = a.chosenIdx;
						const idx =
							typeof rawIdx === 'number'
								? rawIdx
								: typeof rawIdx === 'string' && rawIdx.trim() !== ''
									? Number(rawIdx)
									: NaN;
						a.chosenIdx =
							Number.isInteger(idx) && idx >= 0 && idx < playerHand.length ? idx : null;
						a.stake = [0.5, 1, 2].includes(Number(a.stake)) ? Number(a.stake) : 1;
						const rawBest = a.dealerBest;
						const best =
							typeof rawBest === 'number'
								? rawBest
								: typeof rawBest === 'string' && rawBest.trim() !== ''
									? Number(rawBest)
									: NaN;
						a.dealerBest = dealerHand.includes(best) ? best : Math.max(...dealerHand);
						if (typeof a.tell !== 'string') a.tell = '';
						// Generated code ends here on 2026-12-21T23:25:00Z:
					}
				}
			}
			_cachedDealerData = data;
			// Generated code ends here on 2026-12-21T12:00:00Z:
		} catch (e) {
			console.warn('[dealer] failed to parse dealer state:', e);
			_cachedDealerData = {
				cooldownUntil: 0,
				session: null,
				metWelcome: false,
				log: [],
				wins: 0,
				dead: false,
			};
		}
		return _cachedDealerData;
	}

	function saveData(d) {
		_cachedDealerData = d;
		localStorage.setItem(DEALER_KEY, JSON.stringify(d));
	}

	window.reloadDealerCache = function () {
		_cachedDealerData = null;
		return loadData(true);
	};
	// Generated code ends here on 2026-10-26T00:00:00Z:

	function fmtTime(ms) {
		return typeof window.formatWellTime === 'function'
			? window.formatWellTime(ms)
			: Math.ceil(ms / 1000) + 's';
	}

	function drawCards(session, n) {
		// Generated code starts here on 2026-12-07T13:25:00Z:
		// A malformed saved session could otherwise return undefined cards and poison every hand.
		session.deck = sanitizeRanks(session.deck);
		session.discard = sanitizeRanks(session.discard);
		if (!session.deck.length && session.discard.length) {
			session.deck = session.discard;
			session.discard = [];
		}
		if (session.deck.length < n) {
			session.deck = session.deck.concat(session.discard);
			session.discard = [];
		}
		if (session.deck.length < n) {
			session.deck = [...RANKS];
			session.discard = [];
		}
		// Generated code ends here on 2026-12-07T13:25:00Z:
		const out = [];
		for (let i = 0; i < n; i++) {
			// Generated code starts here on 2026-12-07T13:25:00Z:
			if (!session.deck.length) break;
			// Generated code ends here on 2026-12-07T13:25:00Z:
			const idx = Math.floor(rnd() * session.deck.length);
			out.push(session.deck.splice(idx, 1)[0]);
		}
		return out;
	}

	function reliabilityForTier(tier) {
		return [0.8, 0.65, 0.5, 0.35][Math.min(tier, 3)];
	}

	function cardBox(rank, hidden) {
		const label = hidden ? '?' : String(RANK_LABEL[rank] || rank);
		const pad = label.length === 1 ? ' ' + label + ' ' : label;
		return `┌-----┐\n│  ${pad} │\n└-----┘`;
	}

	function startHand(data) {
		const s = data.session;
		// Generated code starts here on 2026-12-07T12:00:00Z:
		// Ignore a second deal while a hand is already on the table. Without this, a double-click
		// could deal twice and quietly discard the first hand's cards.
		if (!s || s.active) return;
		// Generated code ends here on 2026-12-07T12:00:00Z:
		const playerHand = drawCards(s, 3);
		const dealerHand = drawCards(s, 3);
		const dealerBest = Math.max(...dealerHand);
		const reliability = reliabilityForTier(s.tier);
		const honest = rnd() < reliability;

		let tellPool;
		if (!honest) tellPool = TELLS_NEUTRAL;
		else tellPool = dealerBest >= 10 ? TELLS_STRONG : TELLS_WEAK;
		const tell = pick(tellPool);

		s.active = {
			playerHand,
			dealerHand,
			dealerBest,
			tell,
			chosenIdx: null,
			stake: 1,
		};
		saveData(data);
		renderDealer();
	}

	function chooseActive(data, idx) {
		// Generated code starts here on 2026-12-07T12:00:00Z:
		if (!data.session || !data.session.active) return;
		// Generated code ends here on 2026-12-07T12:00:00Z:
		const hand = data.session.active;
		const i = Number(idx);
		if (
			!Number.isInteger(i) ||
			!Array.isArray(hand.playerHand) ||
			i < 0 ||
			i >= hand.playerHand.length
		)
			return;
		hand.chosenIdx = i;
		saveData(data);
		renderDealer();
	}

	function setStake(data, stake) {
		// Generated code starts here on 2026-12-07T12:00:00Z:
		if (!data.session || !data.session.active) return;
		// Generated code ends here on 2026-12-07T12:00:00Z:
		const st = Number(stake);
		if (![0.5, 1, 2].includes(st)) return;
		data.session.active.stake = st;
		saveData(data);
		renderDealer();
	}

	// Generated code starts here on 2026-11-02T00:00:00Z:
	/**
	 * Resolves an active Dealer card hand against the chosen player action ('call' or 'fold').
	 *
	 * - Dealer AI sub-optimal play: Higher dealer tiers increase probability (0%, 15%, 30%, 45%)
	 *   that the dealer intentionally plays a random card instead of their best card.
	 * - Read accuracy heuristic: Tracks whether player actions match the 'should call' threshold (card rank >= 9).
	 * - Tier ramping: Every 3 hands, accuracy > 66% promotes the dealer to a higher attention tier (up to tier 3),
	 *   while accuracy < 33% demotes the tier (down to tier 0).
	 *
	 * @param {Object} data - Dealer state container containing cooldown and session details.
	 * @param {'call' | 'fold'} action - The action chosen by the player.
	 */
	function resolveHand(data, action) {
		const s = data.session;
		// Generated code starts here on 2026-12-07T12:00:00Z:
		// Re-entry guard: a rapid second click can arrive after the first click cleared the hand.
		if (!s || !s.active || s.active.chosenIdx == null) return;
		if (action !== 'call' && action !== 'fold') return;
		// Generated code ends here on 2026-12-07T12:00:00Z:
		const hand = s.active;
		// Generated code starts here on 2026-12-21T23:25:00Z:
		if (!Array.isArray(s.discard)) s.discard = [];
		if (
			!Array.isArray(hand.playerHand) ||
			!Array.isArray(hand.dealerHand) ||
			hand.dealerHand.length === 0 ||
			!Number.isInteger(hand.chosenIdx) ||
			hand.chosenIdx < 0 ||
			hand.chosenIdx >= hand.playerHand.length
		) {
			s.active = null;
			saveData(data);
			renderDealer();
			return;
		}
		const playerCard = hand.playerHand[hand.chosenIdx];
		// Generated code ends here on 2026-12-21T23:25:00Z:

		// dealer AI: at higher tiers, sometimes doesn't play his best card
		const deviateChance = [0, 0.15, 0.3, 0.45][Math.min(s.tier, 3)];
		let dealerCard;
		if (rnd() < deviateChance) {
			const sorted = [...hand.dealerHand].sort((a, b) => a - b);
			dealerCard = sorted[Math.floor(rnd() * sorted.length)];
		} else {
			dealerCard = hand.dealerBest;
		}

		// return cards to discard
		s.discard.push(...hand.playerHand, ...hand.dealerHand);

		// simple correctness heuristic for tier ramping
		const shouldCall = playerCard >= 9;
		let outcome; // 'win' | 'lose' | 'fold'
		let correct;

		if (action === 'fold') {
			outcome = 'fold';
			correct = !shouldCall;
		} else {
			outcome = playerCard > dealerCard ? 'win' : 'lose';
			correct = shouldCall; // called and it matched the "should call" heuristic
		}

		s.handsPlayed++;
		if (correct) s.correctReads++;

		let resultText;
		let reward = null;

		if (outcome === 'fold') {
			resultText = pick(FOLD_LINES);
		} else if (outcome === 'win') {
			resultText = pick(WIN_LINES);
			reward = applyWin(hand.stake);
			data.wins = (data.wins || 0) + 1;
		} else {
			resultText = pick(LOSE_LINES);
			reward = applyLoss(hand.stake);
		}

		// tier ramp check every 3 hands
		let tierChanged = false;
		if (s.handsPlayed % 3 === 0) {
			const acc = s.correctReads / s.handsPlayed;
			if (acc > 0.66 && s.tier < 3) {
				s.tier++;
				tierChanged = true;
			} else if (acc < 0.33 && s.tier > 0) {
				s.tier--;
			}
		}

		s.active = null;
		data.cooldownUntil = 0; // hands don't cooldown, only leaving the table does
		saveData(data);

		showHandResult(outcome, dealerCard, playerCard, resultText, reward, tierChanged);
	}

	function applyWin(stake) {
		const roll = rnd();
		if (roll < 0.08) {
			anomalies = (anomalies || 0) + Math.round(20 * stake);
			updateAnomalyUI?.();
			saveAllData?.();
			return `+${Math.round(20 * stake)} anomalies`;
		}
		const pts = Math.round(2000 * stake);
		points += pts;
		updatePointsDisplay?.();
		updateShopUI?.();
		saveAllData?.();
		return `+${formatNum ? formatNum(pts) : pts} points`;
	}

	function applyLoss(stake) {
		if (anomalies > 0) {
			const lost = Math.min(anomalies, Math.round(5 * stake));
			anomalies -= lost;
			updateAnomalyUI?.();
			saveAllData?.();
			return `-${lost} anomalies`;
		}
		const keys = Object.keys(shopUpgrades || {}).filter((k) => shopUpgrades[k] > 0);
		if (keys.length) {
			const key = keys[Math.floor(rnd() * keys.length)];
			shopUpgrades[key]--;
			// Generated code starts here on 2026-12-07T12:00:00Z:
			// Losing a core level must also refresh the cached derived values used for roll speed,
			// sell value, and luck. Previously only the visible shop UI was refreshed.
			if (typeof recalcShopDerivedStats === 'function') recalcShopDerivedStats();
			// Generated code ends here on 2026-12-07T12:00:00Z:
			updateShopUI?.();
			if (typeof recalcLuckMultiplier === 'function') recalcLuckMultiplier();
			saveAllData?.();
			return `-1 ${key} upgrade level`;
		}
		return 'nothing left to take';
	}

	function showHandResult(outcome, dealerCard, playerCard, text, reward, tierChanged) {
		const modal = document.createElement('div');
		modal.style.cssText =
			'position:fixed;inset:0;background:rgba(0,0,0,0.9);z-index:99999;display:flex;align-items:center;justify-content:center;';
		const outcomeLabel =
			outcome === 'win' ? 'you win.' : outcome === 'lose' ? 'you lose.' : 'you folded.';
		modal.innerHTML = `
      <div class="modal-content dealer-modal" style="max-width:340px;">
        <pre class="dealer-ascii-small">${escHtml(cardBox(playerCard))}   ${escHtml(cardBox(dealerCard))}</pre>
        <div style="font-size:0.75em;opacity:0.5;margin:-6px 0 10px;">you &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; him</div>
        <h3 style="margin:0 0 6px;">${escHtml(outcomeLabel)}</h3>
        <p style="font-style:italic;opacity:0.75;">${escHtml(text)}</p>
        ${reward ? `<p style="opacity:0.7;">${escHtml(reward)}</p>` : ''}
        ${tierChanged ? `<p style="color:#f88;font-size:0.85em;">${escHtml(pick(TIER_UP_LINES))}</p>` : ''}
        <button class="small" id="dealerResultClose">continue</button>
      </div>`;
		document.body.appendChild(modal);
		modal.querySelector('#dealerResultClose').addEventListener('click', () => {
			modal.remove();
			renderDealer();
		});
	}

	/**
	 * Terminates the active Dealer session and starts the encounter cooldown timer (3 hours).
	 *
	 * @param {Object} data - Dealer state container.
	 * @param {boolean} [forced=false] - True if session ended due to time expiration rather than user exit.
	 */
	function leaveTable(data, forced = false) {
		data.session = null;
		data.cooldownUntil = Date.now() + ENCOUNTER_COOLDOWN;
		saveData(data);
		showAnomalyPopup?.(pick(forced ? TIMEOUT_LINES : DEPART_LINES));
		renderDealer();
	}
	window.dealerLeaveTable = leaveTable;
	// Generated code ends here on 2026-11-02T00:00:00Z:

	const DEALER_FIGURE = `
                 .-""""-.
               .'  .--.  '.
              /   /    \\   \\
             ;   |  o o |   ;
             |   |   ^  |   |
             ;   | '-'  |   ;
              \\   \\____/  /
               '.        .'
                 '-.__.-'
                    ||
              .-----||-----.
             /      ||      \\
            /       ||       \\
           /     .--||--.     \\
          ;     /   ||   \\     ;
          |    /  __||__   \\    |
          |   ;  /  ||  \\   ;   |
          |   | /___||___\\  |   |
          ;   |     ||       |   ;
          \\  |    /||\\     |  /
           \\ |   /_||_\\    | /
            \\|      ||      |/
              |      ||      |
              |      ||      |
             /|      ||      |\\
            / |      ||      | \\
           /  |______||______|  \\
          /______________________\\
             /              \\
            /   _        _   \\
           /___/ \\______/ \\___\\
`;

	window.dealerStore = { load: loadData, save: saveData };
	window.dealerFigureText = DEALER_FIGURE;

	let _dealerParallaxBound = false;

	function initDealerParallax() {
		if (_dealerParallaxBound) return;
		const scene = document.getElementById('dealerScene');
		const inner = scene?.querySelector('.dealer-scene-inner');
		if (!scene || !inner) return;
		if (!window.matchMedia('(pointer: fine)').matches) return;

		_dealerParallaxBound = true;

		// Generated code starts here on 2026-12-21T15:00:00Z:
		// Coalesce parallax updates into one layout read and style write per frame.
		let parallaxRaf = 0;
		let parallaxX = 0;
		let parallaxY = 0;
		scene.addEventListener('mousemove', (e) => {
			if (document.body.classList.contains('reduce-motion')) return;
			parallaxX = e.clientX;
			parallaxY = e.clientY;
			if (parallaxRaf) return;
			parallaxRaf = requestAnimationFrame(() => {
				parallaxRaf = 0;
				const rect = scene.getBoundingClientRect();
				if (!rect.width || !rect.height) return;
				const x = (parallaxX - rect.left) / rect.width - 0.5;
				const y = (parallaxY - rect.top) / rect.height - 0.5;
				inner.style.transform = `rotateY(${x * 6}deg) rotateX(${y * -4}deg)`;
			});
		});
		scene.addEventListener('mouseleave', () => {
			if (parallaxRaf) {
				cancelAnimationFrame(parallaxRaf);
				parallaxRaf = 0;
			}
			inner.style.transform = 'rotateY(0deg) rotateX(0deg)';
		});
		// Generated code ends here on 2026-12-21T15:00:00Z:
	}

	function updateDealerScene(tier, present) {
		const scene = document.getElementById('dealerScene');
		const figure = document.getElementById('dealerFigure');
		if (!scene || !figure) return;
		scene.style.display = '';
		figure.textContent = DEALER_FIGURE;
		scene.dataset.tier = present ? String(tier) : 'none';
		scene.classList.toggle('dealer-scene-empty', !present);
	}

	function renderDealer() {
		const container = document.getElementById('dealerContainer');
		if (!container) return;

		if (!isUnlocked()) {
			const scene = document.getElementById('dealerScene');
			if (scene) scene.style.display = 'none';
			container.innerHTML = `
      <div class="starmap-locked">
        <div class="starmap-locked-icon">${iconMarkup('mask')}</div>
        <div class="starmap-locked-text">the table is empty</div>
        <div class="starmap-locked-sub">complete the insane gauntlet to unlock</div>
      </div>`;
			return;
		}

		const data = loadData();
		container.innerHTML = '';

		if (data.dead) {
			const scene = document.getElementById('dealerScene');
			if (scene) scene.style.display = 'none';
			window.DealerGun?.renderDead(container);
			window.DealerGun?.decorate();
			return;
		}
		queueMicrotask(() => window.DealerGun?.decorate());

		if (!data.session) {
			if (Date.now() < data.cooldownUntil) {
				updateDealerScene(0, false);
				const cd = document.createElement('div');
				cd.className = 'dealer-cooldown-box';
				cd.innerHTML = `<div>the table is empty. he'll be back in ${fmtTime(data.cooldownUntil - Date.now())}.</div>`;
				container.appendChild(cd);
				return;
			}
			updateDealerScene(0, true);
			const sitBox = document.createElement('div');
			sitBox.className = 'dealer-cooldown-box';
			sitBox.innerHTML = `
      <p style="font-style:italic;opacity:0.7;">${window.DealerGun?.hint(data.wins || 0) || pick(ARRIVAL_LINES)}</p>
      <button class="small" id="dealerSitBtn">sit down</button>
    `;
			container.appendChild(sitBox);
			sitBox.querySelector('#dealerSitBtn').addEventListener('click', () => {
				data.session = freshSession();
				window.Lore?.fire('dealer_sit');
				saveData(data);
				renderDealer();
			});
			return;
		}

		const s = data.session;

		if (sessionTimeLeft(s) <= 0) {
			leaveTable(data, true);
			return;
		}

		updateDealerScene(s.tier, true);
		const timerText = `leaves in ${fmtTime(sessionTimeLeft(s))}`;

		if (!s.active) {
			const startBox = document.createElement('div');
			startBox.className = 'dealer-table-box';
			startBox.innerHTML = `
      <div class="dealer-session-stats">hands: ${s.handsPlayed} · read accuracy: ${s.handsPlayed ? Math.round((s.correctReads / s.handsPlayed) * 100) : 0}% · his attention: tier ${s.tier}</div>
      <div class="dealer-session-timer">${timerText}</div>
      <button id="dealerNextHandBtn">deal next hand</button>
      <button class="small" id="dealerLeaveBtn" style="opacity:0.6;">leave the table</button>
    `;
			container.appendChild(startBox);
			startBox.querySelector('#dealerNextHandBtn').addEventListener('click', () => startHand(data));
			startBox.querySelector('#dealerLeaveBtn').addEventListener('click', () => leaveTable(data));
			return;
		}

		const hand = s.active;
		const box = document.createElement('div');
		box.className = 'dealer-table-box';

		const timerEl = document.createElement('div');
		timerEl.className = 'dealer-session-timer';
		timerEl.textContent = timerText;
		box.appendChild(timerEl);

		const cardsRow = document.createElement('div');
		cardsRow.className = 'dealer-hand-row';
		hand.playerHand.forEach((rank, i) => {
			const c = document.createElement('pre');
			c.className = 'dealer-ascii-card' + (hand.chosenIdx === i ? ' dealer-card-chosen' : '');
			c.textContent = cardBox(rank);
			c.addEventListener('click', () => chooseActive(data, i));
			cardsRow.appendChild(c);
		});
		box.appendChild(cardsRow);

		const tellEl = document.createElement('p');
		tellEl.className = 'dealer-tell-text';
		tellEl.textContent = hand.tell;
		box.appendChild(tellEl);

		if (hand.chosenIdx === null) {
			const hint = document.createElement('p');
			hint.style.cssText = 'font-size:0.8em;opacity:0.5;';
			hint.textContent = 'pick your card.';
			box.appendChild(hint);
		} else {
			const stakeRow = document.createElement('div');
			stakeRow.className = 'dealer-stake-row';
			[0.5, 1, 2].forEach((st) => {
				const b = document.createElement('button');
				b.className = 'small' + (hand.stake === st ? ' dealer-stake-active' : '');
				b.textContent = st + 'x stake';
				b.addEventListener('click', () => setStake(data, st));
				stakeRow.appendChild(b);
			});
			box.appendChild(stakeRow);

			const actionRow = document.createElement('div');
			actionRow.className = 'dealer-action-row';
			const callBtn = document.createElement('button');
			callBtn.textContent = 'call';
			callBtn.addEventListener('click', () => resolveHand(data, 'call'));
			const foldBtn = document.createElement('button');
			foldBtn.className = 'small';
			foldBtn.style.opacity = '0.7';
			foldBtn.textContent = 'fold';
			foldBtn.addEventListener('click', () => resolveHand(data, 'fold'));
			actionRow.appendChild(callBtn);
			actionRow.appendChild(foldBtn);
			box.appendChild(actionRow);
		}

		container.appendChild(box);
	}

	window.renderDealer = renderDealer;

	function tryInit(n) {
		if (document.getElementById('dealerContainer')) {
			renderDealer();
			initDealerParallax();
		} else if (n > 0) {
			setTimeout(() => tryInit(n - 1), 200);
		}
	}
	tryInit(25);
	// Generated code starts here on 2026-12-21T15:00:00Z:
	let _dealerTimerEl = null;
	let _dealerCooldownEl = null;
	let _lastDealerTimerText = null;
	let _lastDealerCooldownText = null;
	// Generated code ends here on 2026-12-21T15:00:00Z:
	// Generated code starts here on 2026-10-26T00:00:00Z:
	// Fast-path periodic timer updates: target only the timer text element when layout is intact to avoid full DOM tear-down/re-creation every 1s.
	setInterval(() => {
		if (document.hidden) return;
		const data = loadData();
		if (data.dead) return;
		if (!data.session) {
			if (data.cooldownUntil && Date.now() < data.cooldownUntil) {
				// Generated code starts here on 2026-12-21T15:00:00Z:
				if (!_dealerCooldownEl || !_dealerCooldownEl.isConnected) {
					_dealerCooldownEl = document.querySelector('#dealerContainer .dealer-cooldown-box div');
					_lastDealerCooldownText = null;
				}
				const cdEl = _dealerCooldownEl;
				if (cdEl) {
					const cooldownText = `the table is empty. he'll be back in ${fmtTime(data.cooldownUntil - Date.now())}.`;
					if (_lastDealerCooldownText !== cooldownText) {
						_lastDealerCooldownText = cooldownText;
						cdEl.textContent = cooldownText;
					}
					return;
				}
				// Generated code ends here on 2026-12-21T15:00:00Z:
			}
			// Generated code starts here on 2026-12-07T12:00:00Z:
			// Once the cooldown runs out, redraw so the "sit down" button appears again.
			if (isUnlocked() && !document.getElementById('dealerSitBtn')) renderDealer();
			// Generated code ends here on 2026-12-07T12:00:00Z:
			return;
		}

		const s = data.session;
		if (sessionTimeLeft(s) <= 0) {
			leaveTable(data, true);
			return;
		}

		// Generated code starts here on 2026-12-21T15:00:00Z:
		// Cache the timer element and skip identical text writes.
		if (!_dealerTimerEl || !_dealerTimerEl.isConnected) {
			_dealerTimerEl = document.querySelector('#dealerContainer .dealer-session-timer');
			_lastDealerTimerText = null;
		}
		const timerEl = _dealerTimerEl;
		if (timerEl) {
			const timerText = `leaves in ${fmtTime(sessionTimeLeft(s))}`;
			if (_lastDealerTimerText !== timerText) {
				_lastDealerTimerText = timerText;
				timerEl.textContent = timerText;
			}
		} else {
			_dealerTimerEl = null;
			renderDealer();
		}
		// Generated code ends here on 2026-12-21T15:00:00Z:
	}, 1000);
	// Generated code ends here on 2026-10-26T00:00:00Z:

	// Generated code starts here on 2026-04-02T12:00:00Z:
	document.addEventListener('visibilitychange', () => {
		if (document.visibilityState === 'visible') {
			renderDealer();
		}
	});
	// Generated code ends here on 2026-04-02T12:00:00Z:
})();
