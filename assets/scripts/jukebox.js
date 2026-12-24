(function () {
	'use strict';

	console.log(performance.now());

	// Generated code starts here on 2026-12-09T12:00:00Z:
	function iconMarkup(name) {
		return typeof window.iconSVG === 'function' ? window.iconSVG(name) : '';
	}
	// Generated code ends here on 2026-12-09T12:00:00Z:

	// -- Inject styles >:DDDDDDDDDDDDDD ------------------------------------------------------
	const style = document.createElement('style');
	style.textContent = `
	  #jukebox {
			position: fixed;
			top: 14px;
			left: 14px;
			z-index: 10001;
			display: flex;
			align-items: flex-start;
			pointer-events: none;
		}

	  #jb-disc {
	    width: 38px;
	    height: 38px;
	    border-radius: 50%;
	    background: conic-gradient(
	      #1c1c1c 0deg, #2e2e2e 45deg, #0f0f0f 100deg,
	      #252525 160deg, #0a0a0a 210deg, #2a2a2a 270deg,
	      #141414 320deg, #1c1c1c 360deg
	    );
	    border: 1.5px solid var(--border-color, #3a3a3a);
	    position: relative;
	    cursor: pointer;
	    pointer-events: auto;
	    flex-shrink: 0;
	    box-shadow: 0 2px 8px rgba(0,0,0,0.5);
	    opacity: 0.22;
	    transition: opacity 0.4s ease, box-shadow 0.2s;
	  }
	
	  #jb-disc::before {
	    content: '';
	    position: absolute;
	    inset: 3px;
	    border-radius: 50%;
	    background: conic-gradient(
	      rgba(255,255,255,0.07) 0deg,
	      rgba(255,255,255,0.01) 90deg,
	      rgba(255,255,255,0.09) 180deg,
	      rgba(255,255,255,0.02) 270deg,
	      rgba(255,255,255,0.07) 360deg
	    );
	    pointer-events: none;
	  }
	
	  #jb-disc::after {
	    content: '';
	    position: absolute;
	    top: 50%; left: 50%;
	    width: 8px; height: 8px;
	    background: var(--bg-color, #0e0e0e);
	    border-radius: 50%;
	    transform: translate(-50%, -50%);
	    border: 1.5px solid var(--border-color, #484848);
	  }
	
	  #jb-disc.jb-active {
	    opacity: 1;
	    box-shadow: 0 2px 14px rgba(0,0,0,0.6);
	  }
	
	  #jb-disc.jb-spinning {
	    animation: jb-spin 2.8s linear infinite;
	  }
	
	  @keyframes jb-spin { to { transform: rotate(360deg); } }
	
	  #jb-disc:hover {
	    box-shadow: 0 2px 18px rgba(220,220,220,0.1);
	  }
	
	  #jb-eq {
	    position: absolute;
	    left: 0; top: 0;
	    width: 38px; height: 38px;
	    border-radius: 50%;
	    display: flex;
	    align-items: flex-end;
	    justify-content: center;
	    gap: 2px;
	    padding-bottom: 7px;
	    pointer-events: none;
	    opacity: 0;
	    transition: opacity 0.3s;
	    z-index: 1;
	  }
	
	  #jb-disc.jb-spinning + #jb-eq {
	    opacity: 0.6;
	  }
	
	  .jb-bar {
	    width: 2px;
	    background: var(--text-color, #dcdcdc);
	    border-radius: 1px;
	  }
	
	  .jb-bar:nth-child(1) { animation: jb-eq1 0.55s ease infinite alternate; }
	  .jb-bar:nth-child(2) { animation: jb-eq1 0.38s ease 0.08s infinite alternate; }
	  .jb-bar:nth-child(3) { animation: jb-eq1 0.65s ease 0.03s infinite alternate; }
	
	  @keyframes jb-eq1 {
	    from { height: 2px; opacity: 0.5; }
	    to   { height: 8px; opacity: 1; }
	  }
	
	  #jb-panel {
	    background: var(--panel-bg, #111);
	    border: 1px solid var(--border-color, #2a2a2a);
	    border-radius: var(--border-radius, 5px);
	    padding: 5px 8px 6px;
	    display: flex;
	    flex-direction: column;
	    gap: 5px;
	    margin-left: 7px;
	    min-width: 190px;
	    opacity: 0;
	    transform: translateX(-6px) scale(0.97);
	    pointer-events: none;
	    transition: opacity 0.18s ease, transform 0.18s cubic-bezier(0.4,0,0.2,1);
	    box-shadow: 0 4px 16px rgba(0,0,0,0.4);
	  }
	
	  #jb-panel.jb-open {
	    opacity: 1;
	    transform: translateX(0) scale(1);
	    pointer-events: auto;
	  }
	
	  #jb-row-controls {
	    display: flex;
	    align-items: center;
	    gap: 5px;
	    white-space: nowrap;
	  }
	
	  #jb-name {
	    font-family: monospace;
	    font-size: 0.7em;
	    color: var(--text-color, #dcdcdc);
	    opacity: 0.6;
	    flex: 1;
	    overflow: hidden;
	    text-overflow: ellipsis;
	  }
	
	  #jb-time {
	    font-family: monospace;
	    font-size: 0.6em;
	    color: var(--text-color, #dcdcdc);
	    opacity: 0.3;
	    flex-shrink: 0;
	    white-space: nowrap;
	  }
	
	  #jb-progress-wrap {
	    width: 100%;
	    height: 3px;
	    background: var(--border-color, #333);
	    border-radius: 2px;
	    cursor: pointer;
	    position: relative;
	    transition: height 0.12s;
	    flex-shrink: 0;
	  }
	
	  #jb-progress-wrap:hover {
	    height: 5px;
	  }
	
	  #jb-progress-fill {
	    height: 100%;
	    background: var(--accent-color, #dcdcdc);
	    border-radius: 2px;
	    width: 0%;
	    pointer-events: none;
	  }
	
	  #jb-progress-fill.jb-smooth {
	    transition: width 0.65s linear;
	  }
	
	  #jb-row-vol {
	    display: flex;
	    align-items: center;
	    gap: 6px;
	  }
	
	  #jb-vol-label {
	    font-family: monospace;
	    font-size: 0.6em;
	    color: var(--text-color, #dcdcdc);
	    opacity: 0.3;
	    flex-shrink: 0;
	  }
	
	  #jb-vol {
	    flex: 1;
	    height: 3px;
	    cursor: pointer;
	    accent-color: var(--accent-color, #dcdcdc);
	    -webkit-appearance: none;
	    appearance: none;
	    background: var(--border-color, #333);
	    border-radius: 2px;
	    outline: none;
	    border: none;
	    padding: 0;
	  }
	
	  #jb-vol::-webkit-slider-thumb {
	    -webkit-appearance: none;
	    width: 10px;
	    height: 10px;
	    border-radius: 50%;
	    background: var(--accent-color, #dcdcdc);
	    cursor: pointer;
	  }
	
	  #jb-vol::-moz-range-thumb {
	    width: 10px;
	    height: 10px;
	    border-radius: 50%;
	    background: var(--accent-color, #dcdcdc);
	    cursor: pointer;
	    border: none;
	  }
	
	  .jb-btn {
	    background: none;
	    border: 1px solid var(--border-color, #333);
	    color: var(--text-color, #dcdcdc);
	    width: 22px;
	    height: 22px;
	    padding: 0;
	    border-radius: var(--border-radius, 3px);
	    font-size: 8px;
	    line-height: 1;
	    cursor: pointer !important;
	    opacity: 0.5;
	    transition: opacity 0.12s, background 0.12s;
	    flex-shrink: 0;
	    display: flex;
	    align-items: center;
	    justify-content: center;
	  }
	
	  .jb-btn:hover {
	    opacity: 1 !important;
	    background: var(--button-hover, var(--button-bg, #222));
	  }

	  .jb-btn .icon {
	    width: 11px;
	    height: 11px;
	  }
	
	  body.legacy-mode #jukebox {
	    top: 52px;
	  }
	`;
	document.head.appendChild(style);

	// -- DOM ----------------------------------------------------------------
	// Using a sibling div for eq bars so they don't rotate with the disc
	document.body.insertAdjacentHTML(
		'beforeend',
		`<div id="jukebox">
	    <div id="jb-disc" role="button" tabindex="0" aria-label="Toggle jukebox controls" aria-expanded="false"></div>
	    <div id="jb-eq">
	      <div class="jb-bar"></div>
	      <div class="jb-bar"></div>
	      <div class="jb-bar"></div>
	    </div>
	    <div id="jb-panel">
	      <div id="jb-row-controls">
	        <button class="jb-btn" id="jb-prev" title="previous" aria-label="Previous track">${iconMarkup('prev')}</button>
	        <button class="jb-btn" id="jb-play" title="pause/play" aria-label="Pause background music">${iconMarkup('pause')}</button>
	        <button class="jb-btn" id="jb-next" title="next" aria-label="Next track">${iconMarkup('next')}</button>
	        <span id="jb-name">-</span>
	        <span id="jb-time"></span>
	      </div>
	      <div id="jb-progress-wrap" role="slider" tabindex="0" aria-label="Music progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
	        <div id="jb-progress-fill"></div>
	      </div>
	      <div id="jb-row-vol">
	        <label for="jb-vol" id="jb-vol-label">vol</label>
	        <input type="range" id="jb-vol" min="0" max="1" step="0.01" value="0.3" aria-label="Music volume">
	      </div>
	    </div>
	  </div>`
	);

	// Re-parent #jb-eq so it's absolutely positioned over the disc
	// (inserted as a sibling of disc inside #jukebox, sits on top via z-index)
	const eq = document.getElementById('jb-eq');
	const jukebox = document.getElementById('jukebox');
	jukebox.style.position = 'fixed'; // already handled by CSS, just ensure
	eq.style.position = 'absolute';
	eq.style.left = '14px';
	eq.style.top = '14px';
	// Actually cleaner to just wrap disc+eq together:
	const discWrap = document.createElement('div');
	discWrap.style.cssText = 'position:relative;width:38px;height:38px;flex-shrink:0;';
	const disc = document.getElementById('jb-disc');
	disc.parentNode.insertBefore(discWrap, disc);
	discWrap.appendChild(disc);
	discWrap.appendChild(eq);
	eq.style.position = 'absolute';
	eq.style.left = '0';
	eq.style.top = '0';
	eq.style.width = '38px';
	eq.style.height = '38px';

	const panel = document.getElementById('jb-panel');
	const nameEl = document.getElementById('jb-name');
	const btnPlay = document.getElementById('jb-play');
	const btnPrev = document.getElementById('jb-prev');
	const btnNext = document.getElementById('jb-next');

	// -- State helpers ------------------------------------------------------
	// Generated code starts here on 2026-10-26T12:00:00Z:
	// Lazy element reference caching to avoid redundant DOM queries in periodic render loop
	let _cachedMuteEl = null;
	// Generated code starts here on 2026-12-21T23:10:00Z:
	let _cachedMuteAllEl = null;
	// Generated code ends here on 2026-12-21T23:10:00Z:
	let _cachedSelectEl = null;
	let _cachedFillEl = null;
	let _cachedTimeEl = null;
	let _cachedVolEl = null;
	let _cachedProgressWrapEl = null;

	function getMuteMusicEl() {
		if (!_cachedMuteEl || !_cachedMuteEl.isConnected) {
			_cachedMuteEl = document.getElementById('muteMusic');
		}
		return _cachedMuteEl;
	}
	// Generated code starts here on 2026-12-21T23:10:00Z:
	function getMuteAllEl() {
		if (!_cachedMuteAllEl || !_cachedMuteAllEl.isConnected) {
			_cachedMuteAllEl = document.getElementById('muteAll');
		}
		return _cachedMuteAllEl;
	}
	// Generated code ends here on 2026-12-21T23:10:00Z:

	function getMusicSelectEl() {
		if (!_cachedSelectEl || !_cachedSelectEl.isConnected) {
			_cachedSelectEl = document.getElementById('musicSelect');
		}
		return _cachedSelectEl;
	}

	function getFillEl() {
		if (!_cachedFillEl || !_cachedFillEl.isConnected) {
			_cachedFillEl = document.getElementById('jb-progress-fill');
		}
		return _cachedFillEl;
	}

	function getTimeEl() {
		if (!_cachedTimeEl || !_cachedTimeEl.isConnected) {
			_cachedTimeEl = document.getElementById('jb-time');
		}
		return _cachedTimeEl;
	}

	function getVolEl() {
		if (!_cachedVolEl || !_cachedVolEl.isConnected) {
			_cachedVolEl = document.getElementById('jb-vol');
		}
		return _cachedVolEl;
	}

	function getProgressWrapEl() {
		if (!_cachedProgressWrapEl || !_cachedProgressWrapEl.isConnected) {
			_cachedProgressWrapEl = document.getElementById('jb-progress-wrap');
		}
		return _cachedProgressWrapEl;
	}
	// Generated code ends here on 2026-10-26T12:00:00Z:

	function isPlaying() {
		const a = window.backgroundMusic;
		if (a && !a.paused && a.readyState > 0) return true;
		if (window.customAudioSource) return true;
		return false;
	}

	function isMuted() {
		const n = getMuteMusicEl();
		if (n && n.checked) return true;
		// Generated code starts here on 2026-12-19T03:30:00Z:
		// 'mute everything' also pauses music, so show the muted state in the player.
		// Generated code starts here on 2026-12-21T23:10:00Z:
		const all = getMuteAllEl();
		// Generated code ends here on 2026-12-21T23:10:00Z:
		return !!(all && all.checked);
		// Generated code ends here on 2026-12-19T03:30:00Z:
	}

	function trackName() {
		const sel = getMusicSelectEl();
		if (!sel || sel.selectedIndex < 0) return '-';
		let t = sel.options[sel.selectedIndex].textContent;
		// strip noise from built-in labels
		t = t.replace(/\s*\(custom\)/gi, '').replace(/\s*\(default\)/gi, '');
		// "Artist - Title" → just Title when long.
		const d = t.indexOf(' - ');
		if (d > -1 && t.length > 28) t = t.slice(d + 3);
		return t.trim() || '-';
	}

	// -- da controls -----------------------------------------------------------

	let _skipBusy = false;

	async function skip(delta) {
		if (_skipBusy) return;
		_skipBusy = true;
		const sel = document.getElementById('musicSelect');
		if (!sel || !sel.options.length) {
			_skipBusy = false;
			return;
		}
		sel.selectedIndex = (sel.selectedIndex + delta + sel.options.length) % sel.options.length;
		try {
			await saveSettings();
		} finally {
			_skipBusy = false;
		}
	}

	async function saveSettings() {
		if (window.applySettings && window.getCurrentSettings)
			await window.applySettings(window.getCurrentSettings());
	}

	async function togglePlay() {
		const m = document.getElementById('muteMusic');
		if (!m) return;
		// a shrimp could theoretically pilot a fucking mech if given enough funding
		m.checked = !m.checked;
		await saveSettings();
	}

	btnPlay.addEventListener('click', async (e) => {
		e.stopPropagation();
		await togglePlay();
		render();
	});
	btnPrev.addEventListener('click', async (e) => {
		e.stopPropagation();
		await skip(-1);
		render();
	});
	btnNext.addEventListener('click', async (e) => {
		e.stopPropagation();
		await skip(1);
		render();
	});

	function formatTime(s) {
		if (!isFinite(s) || s < 0) return '0:00';
		return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
	}

	function getDuration() {
		// Generated code starts here on 2026-12-19T23:38:09Z:
		// Only use the custom track duration while that source is the active one.
		if (window.customAudioSource && window.customAudioBuffer)
			return window.customAudioBuffer.duration;
		// Generated code ends here on 2026-12-19T23:38:09Z:
		const a = window.backgroundMusic;
		return a && isFinite(a.duration) && a.duration > 0 ? a.duration : 0;
	}

	function getCurrentTime() {
		if (
			window.customAudioSource &&
			window.audioContext != null &&
			window.customAudioStartTime != null
		) {
			const elapsed =
				window.audioContext.currentTime -
				window.customAudioStartTime +
				(window.customAudioOffset || 0);
			const dur = getDuration();
			return dur ? elapsed % dur : elapsed;
		}
		const a = window.backgroundMusic;
		return a && !a.paused ? a.currentTime : 0;
	}

	function seekTo(ratio) {
		const dur = getDuration();
		if (!dur) return;
		const target = Math.max(0, Math.min(dur, ratio * dur));
		if (window.customAudioSource && window.audioContext && window.customAudioBuffer) {
			try {
				window.customAudioSource.stop();
			} catch (_) {}
			const src = window.audioContext.createBufferSource();
			src.buffer = window.customAudioBuffer;
			src.loop = true;
			src.connect(window.customAudioGain || window.audioContext.destination);
			src.start(0, target);
			window.customAudioSource = src;
			window.customAudioStartTime = window.audioContext.currentTime;
			window.customAudioOffset = target;
			return;
		}
		const a = window.backgroundMusic;
		if (a && isFinite(a.duration)) a.currentTime = target;
	}

	function getVolume() {
		// Generated code starts here on 2026-12-19T23:38:09Z:
		// Read the gain of whichever source is active; a stopped custom source leaves a stale gain node behind.
		if (window.customAudioSource && window.customAudioGain)
			return window.customAudioGain.gain.value;
		// Generated code ends here on 2026-12-19T23:38:09Z:
		if (window.backgroundMusic) return window.backgroundMusic.volume;
		return 0.3;
	}

	function setVolume(v) {
		if (window.customAudioGain) window.customAudioGain.gain.value = v;
		if (window.backgroundMusic) window.backgroundMusic.volume = v;
	}

	// -- Render -------------------------------------------------------------
	// Generated code starts here on 2026-10-26T12:00:00Z:
	// Maintain state cache to avoid unnecessary DOM mutations, class toggles, innerHTML parsing, and style updates when values are unchanged.
	let seekDragging = false;
	let volUserActive = false;

	let _lastMuted = null;
	let _lastPlaying = null;
	let _lastTrackName = null;
	let _lastTimeStr = null;
	let _lastFillWidth = null;
	let _lastVol = null;
	let _lastValuenow = null;
	let _fillHasSmooth = false;

	function render() {
		// Generated code starts here on 2026-12-19T02:25:00Z:
		if (document.hidden) return;
		// Generated code ends here on 2026-12-19T02:25:00Z:
		const muted = isMuted();
		const active = !muted;
		const playing = isPlaying() && active;

		if (muted !== _lastMuted || playing !== _lastPlaying) {
			_lastMuted = muted;
			_lastPlaying = playing;
			disc.classList.toggle('jb-active', active);
			disc.classList.toggle('jb-spinning', playing);
			btnPlay.innerHTML = muted ? iconMarkup('play') : iconMarkup('pause');
			btnPlay.title = muted ? 'play' : 'pause';
			btnPlay.setAttribute(
				'aria-label',
				muted ? 'Play background music' : 'Pause background music'
			);
		}

		// Generated code starts here on 2026-12-23T00:00:00Z:
		// The track name, progress, and volume controls are only visible while the
		// panel is open. openPanel refreshes them when it opens.
		if (!panel.classList.contains('jb-open')) return;
		// Generated code ends here on 2026-12-23T00:00:00Z:
		const name = trackName();
		if (name !== _lastTrackName) {
			_lastTrackName = name;
			nameEl.textContent = name;
		}

		const dur = getDuration();
		const cur = getCurrentTime();
		const fillWidth = dur ? ((cur / dur) * 100).toFixed(1) : '0';
		const timeStr = dur ? formatTime(cur) + ' / ' + formatTime(dur) : '';

		const fill = getFillEl();
		if (fill && !seekDragging && fillWidth !== _lastFillWidth) {
			_lastFillWidth = fillWidth;
			if (!_fillHasSmooth) {
				fill.classList.add('jb-smooth');
				_fillHasSmooth = true;
			}
			fill.style.width = fillWidth + '%';
		}

		const timeEl = getTimeEl();
		if (timeEl && timeStr !== _lastTimeStr) {
			_lastTimeStr = timeStr;
			timeEl.textContent = timeStr;
		}

		const volEl = getVolEl();
		if (volEl && !volUserActive) {
			const vol = getVolume();
			if (vol !== _lastVol) {
				_lastVol = vol;
				volEl.value = vol;
			}
		}

		const pctStr = dur ? Math.round((cur / dur) * 100).toString() : '0';
		const progWrap = getProgressWrapEl();
		if (progWrap && pctStr !== _lastValuenow) {
			_lastValuenow = pctStr;
			progWrap.setAttribute('aria-valuenow', pctStr);
		}
	}

	window._renderJukebox = render;
	// Generated code ends here on 2026-10-26T12:00:00Z:

	// -- Panel open / close -------------------------------------------------
	let closeTimer;
	const openPanel = () => {
		clearTimeout(closeTimer);
		panel.classList.add('jb-open');
		disc.setAttribute('aria-expanded', 'true');
		// Generated code starts here on 2026-12-23T00:00:00Z:
		render();
		// Generated code ends here on 2026-12-23T00:00:00Z:
	};
	const closePanel = () => {
		closeTimer = setTimeout(() => {
			panel.classList.remove('jb-open');
			disc.setAttribute('aria-expanded', 'false');
		}, 900);
	};

	discWrap.addEventListener('mouseenter', openPanel);
	discWrap.addEventListener('mouseleave', closePanel);
	panel.addEventListener('mouseenter', () => clearTimeout(closeTimer));
	panel.addEventListener('mouseleave', closePanel);

	// tap to toggle on touch
	disc.addEventListener('click', () =>
		panel.classList.contains('jb-open') ? closePanel() : openPanel()
	);

	disc.addEventListener('keydown', (e) => {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			panel.classList.contains('jb-open') ? closePanel() : openPanel();
		}
	});

	const progressWrap = document.getElementById('jb-progress-wrap');
	const progressFill = document.getElementById('jb-progress-fill');

	if (progressWrap && progressFill) {
		function doSeek(clientX) {
			const rect = progressWrap.getBoundingClientRect();
			const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
			progressFill.classList.remove('jb-smooth');
			progressFill.style.width = ratio * 100 + '%';
			seekTo(ratio);
		}

		progressWrap.addEventListener('mousedown', (e) => {
			e.stopPropagation();
			seekDragging = true;
			doSeek(e.clientX);
		});
		document.addEventListener('mousemove', (e) => {
			if (!seekDragging) return;
			doSeek(e.clientX);
		});
		document.addEventListener('mouseup', () => {
			if (!seekDragging) return;
			seekDragging = false;
			progressFill.classList.add('jb-smooth');
		});

		progressWrap.addEventListener(
			'touchstart',
			(e) => {
				seekDragging = true;
				doSeek(e.touches[0].clientX);
			},
			{ passive: true }
		);
		document.addEventListener(
			'touchmove',
			(e) => {
				if (!seekDragging) return;
				doSeek(e.touches[0].clientX);
			},
			{ passive: true }
		);
		document.addEventListener('touchend', () => {
			seekDragging = false;
			progressFill.classList.add('jb-smooth');
		});

		progressWrap.addEventListener('keydown', (e) => {
			const dur = getDuration();
			if (!dur) return;
			if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
				e.preventDefault();
				const delta = e.key === 'ArrowLeft' ? -5 : 5;
				const cur = getCurrentTime();
				// Generated code starts here on 2026-12-19T02:15:46Z:
				// seekTo expects a ratio from 0 to 1, not an absolute time in seconds.
				seekTo(Math.max(0, Math.min(dur, cur + delta)) / dur);
				// Generated code ends here on 2026-12-19T02:15:46Z:
			}
		});
	}

	const volSlider = document.getElementById('jb-vol');
	if (volSlider) {
		volSlider.addEventListener('mousedown', () => {
			volUserActive = true;
		});
		volSlider.addEventListener(
			'touchstart',
			() => {
				volUserActive = true;
			},
			{ passive: true }
		);
		volSlider.addEventListener('input', () => setVolume(parseFloat(volSlider.value)));
		volSlider.addEventListener('mouseup', () =>
			setTimeout(() => {
				volUserActive = false;
			}, 1200)
		);
		volSlider.addEventListener('touchend', () =>
			setTimeout(() => {
				volUserActive = false;
			}, 1200)
		);
	}

	// -- Poll for external state changes ------------------------------------
	// (e.g. user mutes from settings panel, or a track finishes. i mean this is pretty self explainatory)
	// Generated code starts here on 2026-12-19T02:25:00Z:
	setInterval(() => {
		if (!document.hidden) render();
	}, 700);
	document.addEventListener('visibilitychange', () => {
		if (!document.hidden) render();
	});
	// Generated code ends here on 2026-12-19T02:25:00Z:
	window.addEventListener('load', () => setTimeout(render, 800));
})();
