(function () {
	'use strict';

	const MAX_CATS = 50;
	const UNLOCK_ROLLS = 500;
	const EQUIP_KEY = 'catShrineEquipped';
	const UNLOCK_KEY = 'catShrineUnlocked';

	function openCatDB() {
		return new Promise((resolve, reject) => {
			const req = indexedDB.open('authsrng_catshrine', 1);
			req.onupgradeneeded = (e) => {
				e.target.result.createObjectStore('cats', { keyPath: 'id', autoIncrement: true });
			};
			req.onsuccess = (e) => resolve(e.target.result);
			req.onerror = (e) => reject(e.target.error);
		});
	}

	async function addCat(url) {
		const db = await openCatDB();
		await new Promise((resolve, reject) => {
			const req = db
				.transaction('cats', 'readwrite')
				.objectStore('cats')
				.add({ url, ts: Date.now() });
			req.onsuccess = resolve;
			req.onerror = () => reject(req.error);
		});
		await trimCats();
	}

	async function trimCats() {
		const db = await openCatDB();
		const all = await new Promise((resolve, reject) => {
			const req = db.transaction('cats', 'readonly').objectStore('cats').getAll();
			req.onsuccess = () => resolve(req.result.sort((a, b) => a.ts - b.ts));
			req.onerror = () => reject(req.error);
		});
		const excess = all.length - MAX_CATS;
		if (excess <= 0) return;
		const tx = db.transaction('cats', 'readwrite');
		const store = tx.objectStore('cats');
		for (let i = 0; i < excess; i++) store.delete(all[i].id);
		await new Promise((resolve) => (tx.oncomplete = resolve));
	}

	async function getAllCats() {
		const db = await openCatDB();
		return new Promise((resolve, reject) => {
			const req = db.transaction('cats', 'readonly').objectStore('cats').getAll();
			req.onsuccess = () => resolve(req.result.sort((a, b) => b.ts - a.ts));
			req.onerror = () => reject(req.error);
		});
	}

	async function deleteCat(id) {
		const db = await openCatDB();
		return new Promise((resolve, reject) => {
			const req = db.transaction('cats', 'readwrite').objectStore('cats').delete(id);
			req.onsuccess = resolve;
			req.onerror = () => reject(req.error);
		});
	}

	async function fetchNewCat() {
		const res = await fetch('https://cataas.com/cat?json=true');
		if (!res.ok) throw new Error('cat fetch failed');
		const data = await res.json();
		if (!data.id) throw new Error('no cat id returned');
		return `https://cataas.com/cat/${data.id}`;
	}

	/**
	 * Re-renders the saved cats grid and updates the counter display.
	 * Invokes `goToPage` when active on the cat shrine page to force recalculating `.page-container`
	 * scroll height after DOM nodes are added or removed dynamically.
	 */
	async function refreshGrid() {
		const cats = await getAllCats();
		renderGrid(cats);
		const countEl = document.getElementById('catShrineCount');
		if (countEl) countEl.textContent = `${cats.length}/${MAX_CATS} cats saved`;
		// Generated code starts here on 2026-12-07T13:20:00Z:
		// The cat shrine is page-12 (index 11), not index 9.
		if (window._currentPage === 11 && window.goToPage) window.goToPage(11);
		// Generated code ends here on 2026-12-07T13:20:00Z:
	}

	// Generated code starts here on 2026-09-30T12:00:00Z:
	let unlockInterval = null;

	function checkUnlock() {
		if (localStorage.getItem(UNLOCK_KEY) === '1') {
			if (unlockInterval) {
				clearInterval(unlockInterval);
				unlockInterval = null;
			}
			return true;
		}
		if (typeof totalRolls !== 'undefined' && totalRolls >= UNLOCK_ROLLS) {
			localStorage.setItem(UNLOCK_KEY, '1');
			if (window.unlockPageDot) window.unlockPageDot(11);
			syncSettingRow();
			if (unlockInterval) {
				clearInterval(unlockInterval);
				unlockInterval = null;
			}
			return true;
		}
		return false;
	}
	window.checkUnlock = checkUnlock;
	// Generated code ends here on 2026-09-30T12:00:00Z:

	function syncSettingRow() {
		const toggle = document.getElementById('catShrineEnabled');
		const row = document.getElementById('catShrineSettingRow');
		const desc = document.getElementById('catShrineSettingDesc');
		if (!toggle || !row) return;
		const unlocked = localStorage.getItem(UNLOCK_KEY) === '1';
		toggle.disabled = !unlocked;
		row.style.opacity = unlocked ? '1' : '0.4';
		if (desc)
			desc.textContent = unlocked
				? 'wow! emotional support cats for your gambling time..'
				: `wow! emotional support cats for your gambling time.. (unlock at ${UNLOCK_ROLLS} rolls)`;
	}

	function renderGrid(cats) {
		const grid = document.getElementById('catShrineGrid');
		if (!grid) return;
		grid.innerHTML = '';
		const equipped = localStorage.getItem(EQUIP_KEY);
		cats.forEach((cat) => {
			const cell = document.createElement('div');
			cell.className = 'cat-cell' + (equipped === cat.url ? ' equipped' : '');
			const img = document.createElement('img');
			img.src = cat.url;
			img.loading = 'lazy';
			cell.appendChild(img);
			const actions = document.createElement('div');
			actions.className = 'cat-cell-actions';
			const equipBtn = document.createElement('button');
			equipBtn.className = 'small';
			equipBtn.textContent = equipped === cat.url ? 'unequip' : 'equip';
			equipBtn.onclick = () => toggleEquip(cat.url);
			const delBtn = document.createElement('button');
			delBtn.className = 'small';
			delBtn.textContent = 'delete';
			delBtn.onclick = async () => {
				await deleteCat(cat.id);
				if (localStorage.getItem(EQUIP_KEY) === cat.url) unequipCat();
				refreshGrid();
			};
			actions.appendChild(equipBtn);
			actions.appendChild(delBtn);
			cell.appendChild(actions);
			grid.appendChild(cell);
			img.onerror = () => {
				cell.style.opacity = '0.3';
				img.alt = 'this cat wandered off.. nooo';
			};
		});
	}

	function toggleEquip(url) {
		if (localStorage.getItem(EQUIP_KEY) === url) unequipCat();
		else equipCat(url);
		refreshGrid();
	}

	function equipCat(url) {
		localStorage.setItem(EQUIP_KEY, url);
		let pin = document.getElementById('catShrinePin');
		if (!pin) {
			pin = document.createElement('div');
			pin.id = 'catShrinePin';
			pin.title = 'click to unequip your emotional support cat';
			pin.setAttribute('role', 'button');
			pin.setAttribute('tabindex', '0');
			pin.setAttribute('aria-label', 'Unequip emotional support cat');
			pin.addEventListener('click', unequipCat);
			pin.addEventListener('keydown', (e) => {
				if (e.key === 'Enter' || e.key === ' ') {
					e.preventDefault();
					unequipCat();
				}
			});
			document.body.appendChild(pin);
		}
		pin.innerHTML = '';
		const img = document.createElement('img');
		img.src = url;
		img.alt = 'Equipped emotional support cat';
		pin.appendChild(img);
		pin.style.display = 'block';
	}

	function unequipCat() {
		localStorage.removeItem(EQUIP_KEY);
		const pin = document.getElementById('catShrinePin');
		if (pin) pin.style.display = 'none';
		refreshGrid();
	}

	async function summonCat() {
		const btn = document.getElementById('catShrineSummonBtn');
		const origText = btn ? btn.textContent : '';
		if (btn) {
			btn.disabled = true;
			btn.textContent = 'summoning…';
		}
		try {
			const url = await fetchNewCat();
			await addCat(url);
			await refreshGrid();
		} catch (e) {
			// Generated code starts here on 2026-03-31T23:00:00Z:
			console.warn('[cat-shrine] failed to summon cat:', e ? e.message || e : 'unknown error');
			// Generated code ends here on 2026-03-31T23:00:00Z:
			window.showAlert('the shrine failed to summon a cat.. try again?');
		} finally {
			if (btn) {
				btn.disabled = false;
				btn.textContent = origText || 'summon a cat';
			}
		}
	}

	// Generated code starts here on 2026-10-28T00:00:00Z:
	/**
	 * Evaluates whether the Cat Shrine overlay/pin features are enabled.
	 * Compares against '0' so uninitialized or null localStorage entries default to enabled.
	 *
	 * @returns {boolean} True if shrine is enabled.
	 */
	function isShrineEnabled() {
		return localStorage.getItem('catShrineToggle') !== '0';
	}

	function setShrineEnabled(on) {
		const toggle = document.getElementById('catShrineEnabled');
		if (toggle) toggle.checked = on;
		localStorage.setItem('catShrineToggle', on ? '1' : '0');
		document.body.classList.toggle('cat-shrine-off', !on);
		if (on) {
			const equipped = localStorage.getItem(EQUIP_KEY);
			if (equipped) equipCat(equipped);
		} else {
			const pin = document.getElementById('catShrinePin');
			if (pin) pin.style.display = 'none';
		}
	}

	window.catShrineSetEnabled = setShrineEnabled;

	function bindShrineToggle() {
		const toggle = document.getElementById('catShrineEnabled');
		if (!toggle) return;
		const on = isShrineEnabled();
		toggle.checked = on;
		document.body.classList.toggle('cat-shrine-off', !on);
		toggle.addEventListener('change', () => {
			setShrineEnabled(toggle.checked);
			if (toggle.checked && window.dogShrineSetEnabled) window.dogShrineSetEnabled(false);
		});
	}

	function init() {
		const isUnlocked = checkUnlock();
		syncSettingRow();
		bindShrineToggle();

		const summonBtn = document.getElementById('catShrineSummonBtn');
		if (summonBtn) summonBtn.addEventListener('click', summonCat);

		refreshGrid();

		const equipped = localStorage.getItem(EQUIP_KEY);
		if (equipped && isShrineEnabled()) equipCat(equipped);

		// Generated code starts here on 2026-03-31T20:30:00Z:
		if (!isUnlocked) {
			const unlockInterval = setInterval(() => {
				// Generated code starts here on 2026-12-19T02:25:00Z:
				if (document.hidden) return;
				// Generated code ends here on 2026-12-19T02:25:00Z:
				if (checkUnlock()) {
					clearInterval(unlockInterval);
				}
			}, 5000);
		}
		// Generated code ends here on 2026-03-31T20:30:00Z:
	}
	// Generated code ends here on 2026-10-28T00:00:00Z:

	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
	else init();
})();
