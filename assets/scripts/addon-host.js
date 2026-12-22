'use strict';

const ADDON_ORIGIN = 'https://addons.authsrng.xyz';
const INDEX_URL = `${ADDON_ORIGIN}/index.json`;
const INSTALLED_KEY = 'installedAddonIds';
const MAX_INSTALLED = 20;
const ACTION_COOLDOWN_MS = 400;

// Generated code starts here on 2026-12-21T12:00:00Z:
function getInstalledIds() {
	try {
		const parsed = JSON.parse(localStorage.getItem(INSTALLED_KEY) || '[]');
		return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
	} catch (_) {
		return [];
	}
}
// Generated code ends here on 2026-12-21T12:00:00Z:

// Generated code starts here on 2026-12-21T23:40:00Z:
// Validates and normalizes addon index entries so malformed or hostile entries cannot
// control script paths or break the addon UI.
function isValidAddonId(id) {
	return typeof id === 'string' && /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/.test(id);
}

function isValidAddonEntry(entry) {
	if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return false;
	if (!isValidAddonId(entry.id)) return false;
	if (
		typeof entry.version !== 'string' ||
		!/^[0-9A-Za-z][0-9A-Za-z._+-]{0,31}$/.test(entry.version) ||
		entry.version.includes('..')
	)
		return false;
	if (typeof entry.entry !== 'string' || !entry.entry || entry.entry.length > 200)
		return false;
	const segments = entry.entry.split('/');
	if (
		segments.some(
			(seg) => !seg || seg === '.' || seg === '..' || !/^[A-Za-z0-9._-]+$/.test(seg)
		)
	)
		return false;
	if (!/\.js$/i.test(entry.entry)) return false;
	return true;
}

function sanitizeAddonEntry(entry) {
	if (!isValidAddonEntry(entry)) return null;
	return {
		id: entry.id,
		name: typeof entry.name === 'string' ? entry.name : entry.id,
		author: typeof entry.author === 'string' ? entry.author : 'unknown',
		version: entry.version,
		entry: entry.entry,
		permissions: Array.isArray(entry.permissions)
			? entry.permissions.filter((p) => typeof p === 'string').slice(0, 16)
			: [],
	};
}
// Generated code ends here on 2026-12-21T23:40:00Z:

function setInstalledIds(ids) {
	try {
		localStorage.setItem(INSTALLED_KEY, JSON.stringify(ids));
	} catch (_) {}
}

function notify(text) {
	if (typeof window.addNotification === 'function') {
		window.addNotification(text);
	} else {
		console.log('[addon]', text);
	}
}

const lastActionAt = new Map();
function actionAllowed(id) {
	const now = Date.now();
	const last = lastActionAt.get(id) || 0;
	if (now - last < ACTION_COOLDOWN_MS) return false;
	lastActionAt.set(id, now);
	return true;
}

const AddonManager = {
	active: new Map(),
	index: [],

	load(entry) {
		// Generated code starts here on 2026-12-21T23:40:00Z:
		entry = sanitizeAddonEntry(entry);
		if (!entry) return;
		// Generated code ends here on 2026-12-21T23:40:00Z:
		if (this.active.has(entry.id)) {
			const existing = this.active.get(entry.id);
			if (existing.version === entry.version) return;
			this.unload(entry.id);
		}

		const script = document.createElement('script');
		script.src = `${ADDON_ORIGIN}/bundles/${entry.id}/${entry.version}/${entry.entry}`;
		script.dataset.addonId = entry.id;
		script.dataset.addonVersion = entry.version;
		script.async = false;
		script.onerror = () => {
			console.error('failed to load addon script:', entry.id);
		};
		document.body.appendChild(script);

		this.active.set(entry.id, { version: entry.version, scriptEl: script });
	},

	unload(id) {
		const inst = this.active.get(id);
		if (!inst) return;
		inst.scriptEl.remove();
		this.active.delete(id);
	},

	unloadAll() {
		for (const id of Array.from(this.active.keys())) this.unload(id);
	},

	install(entry) {
		// Generated code starts here on 2026-12-21T23:40:00Z:
		if (!entry || typeof entry !== 'object' || !isValidAddonId(entry.id)) return false;
		// Generated code ends here on 2026-12-21T23:40:00Z:
		if (!actionAllowed(entry.id)) return false;
		const ids = getInstalledIds();
		if (ids.includes(entry.id)) return true;
		if (ids.length >= MAX_INSTALLED) {
			notify(`you can have at most ${MAX_INSTALLED} addons installed at once`);
			return false;
		}
		ids.push(entry.id);
		setInstalledIds(ids);
		document.dispatchEvent(new CustomEvent('addonPendingChange'));
		return true;
	},

	uninstall(id) {
		if (!actionAllowed(id)) return false;
		const ids = getInstalledIds();
		if (!ids.includes(id)) return true; // nothing to do, nothing to dispatch
		setInstalledIds(ids.filter((x) => x !== id));
		document.dispatchEvent(new CustomEvent('addonPendingChange'));
		return true;
	},

	isInstalled(id) {
		return getInstalledIds().includes(id);
	},

	hasPendingChanges() {
		const installed = new Set(getInstalledIds());
		const active = new Set(this.active.keys());
		if (installed.size !== active.size) return true;
		for (const id of installed) {
			if (!active.has(id)) return true;
		}
		return false;
	},

	applyChanges() {
		location.reload();
	},

	async fetchIndex() {
		const res = await fetch(INDEX_URL, { cache: 'no-store' });
		if (!res.ok) throw new Error('failed to fetch addon index');
		const data = await res.json();
		// Generated code starts here on 2026-12-21T23:40:00Z:
		if (!Array.isArray(data)) throw new Error('invalid addon index');
		const entries = data.map(sanitizeAddonEntry).filter(Boolean);
		this.index = entries;
		return entries;
		// Generated code ends here on 2026-12-21T23:40:00Z:
	},

	async syncFromIndex() {
		let index;
		try {
			index = await this.fetchIndex();
		} catch (err) {
			console.error('addon index fetch failed:', err);
			return this.index;
		}

		// Generated code starts here on 2026-12-21T23:40:00Z:
		const byId = new Map();
		for (const entry of index) {
			const safe = sanitizeAddonEntry(entry);
			if (safe) byId.set(safe.id, safe);
		}
		// Generated code ends here on 2026-12-21T23:40:00Z:
		const installedIds = getInstalledIds();
		const stillValid = [];

		for (const id of installedIds) {
			const entry = byId.get(id);
			if (entry) {
				stillValid.push(id);
				this.load(entry);
			} else {
				notify(`the "${id}" addon has been removed and is no longer available`);
			}
		}

		setInstalledIds(stillValid);
		return index;
	},
};

window.AddonManager = AddonManager;
window.ADDON_API_VERSION = 1; // we need something like this so addons dont break on updates

// Generated code starts here on 2026-03-31T12:00:00Z:
function initAddons() {
	AddonManager.syncFromIndex()
		.then(() => {
			document.dispatchEvent(new CustomEvent('addonsReady'));
		})
		.catch((err) => {
			console.warn('[addon] failed to initialize addons:', err);
			document.dispatchEvent(new CustomEvent('addonsReady'));
		});
}
// Generated code ends here on 2026-03-31T12:00:00Z:

if (document.readyState === 'loading') {
	document.addEventListener('DOMContentLoaded', initAddons);
} else {
	initAddons();
}
