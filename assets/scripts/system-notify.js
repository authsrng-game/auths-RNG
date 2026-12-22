'use strict';

(function () {
	const API = 'https://accounts.authsrng.xyz/api/accounts';
	let messages = [];

	function escHtml(s) {
		return String(s)
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;')
			.replace(/'/g, '&#39;');
	}

	function linkify(escaped) {
		return escaped.replace(
			/\bhttps?:\/\/[^\s<]+/g,
			(u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`
		);
	}

	async function apiCall(path, options) {
		const opts = options || {};
		const token = window.AuthAccount && window.AuthAccount.getToken();
		const headers = { 'Content-Type': 'application/json' };
		if (token) headers['Authorization'] = 'Bearer ' + token;
		const res = await fetch(API + path, { method: opts.method || 'GET', headers });
		let data = {};
		try {
			data = await res.json();
		} catch (_) {}
		if (!res.ok) throw new Error(data.error || 'request failed');
		return data;
	}

	/**
	 * Calculates the number of unread system notifications in memory.
	 *
	 * @returns {number} Count of system notification objects where `read === false`.
	 */
	window.getSystemUnread = () => messages.filter((m) => !m.read).length;

	/**
	 * Renders system notification elements into `#notifList`.
	 *
	 * Trims pre-existing notification items, hides `#notifEmpty` when messages exist,
	 * sorts messages descending by timestamp (`ts`), and escapes HTML fields (`from`, `subject`,
	 * `body`, `id`) with `escHtml` to protect against XSS vulnerabilities.
	 *
	 * Attaches single-use click handlers to unread elements to notify the backend API
	 * (`POST /system-messages/:id/read`), mark local message state as read, remove the `unread`
	 * CSS class, and trigger notification badge UI updates.
	 */
	window.renderSystemMessages = function () {
		const list = document.getElementById('notifList');
		const empty = document.getElementById('notifEmpty');
		if (!list) return;
		list.querySelectorAll('.sysmsg-item').forEach((n) => n.remove());
		// Generated code starts here on 2026-12-22T01:45:00Z:
		if (empty)
			empty.style.display = messages.length || list.querySelector('.notif-item') ? 'none' : 'block';
		// Generated code ends here on 2026-12-22T01:45:00Z:
		const html = messages
			.slice()
			.sort((a, b) => b.ts - a.ts)
			.map(
				(m) => `<div class="sysmsg-item${m.read ? '' : ' unread'}" data-id="${escHtml(m.id)}">
				<div class="sysmsg-from">${escHtml(m.from)}</div>
				<div class="sysmsg-subject">${escHtml(m.subject)}</div>
				<div class="sysmsg-body">${linkify(escHtml(m.body))}</div>
				<div class="sysmsg-ts">${new Date(m.ts).toLocaleString()}</div>
			</div>`
			)
			.join('');
		list.insertAdjacentHTML('afterbegin', html);
		list.querySelectorAll('.sysmsg-item.unread').forEach((n) => {
			n.addEventListener(
				'click',
				async () => {
					const id = n.dataset.id;
					try {
						// Generated code starts here on 2026-12-21T23:40:00Z:
						await apiCall('/system-messages/' + encodeURIComponent(id) + '/read', {
							method: 'POST',
						});
						// Generated code ends here on 2026-12-21T23:40:00Z:
						const m = messages.find((x) => x.id === id);
						if (m) m.read = true;
						n.classList.remove('unread');
						if (typeof updateNotifBadge === 'function') updateNotifBadge();
					} catch (err) {
						// Generated code starts here on 2026-12-21T23:40:00Z:
						console.warn('[system-notify] failed to mark message read:', err);
						// Generated code ends here on 2026-12-21T23:40:00Z:
					}
				},
				{ once: true }
			);
		});
	};

	async function load() {
		if (!window.AuthAccount || !window.AuthAccount.isLoggedIn()) {
			messages = [];
			window.renderSystemMessages();
			return;
		}
		try {
			// Generated code starts here on 2026-12-21T12:00:00Z:
			const data = await apiCall('/system-messages');
			// Generated code starts here on 2026-12-21T23:40:00Z:
			messages = Array.isArray(data.messages)
				? data.messages.filter((m) => m && typeof m === 'object')
				: [];
			// Generated code ends here on 2026-12-21T23:40:00Z:
			// Generated code ends here on 2026-12-21T12:00:00Z:
			window.renderSystemMessages();
			if (typeof updateNotifBadge === 'function') updateNotifBadge();
		} catch (err) {
			console.warn('[system-notify] failed to load system messages:', err);
		}
	}

	document.addEventListener('authchange', load);
	document.addEventListener('DOMContentLoaded', load);
})();
