/* global window, document */
// Generated code starts here on 2026-12-09T12:00:00Z:
const { test, expect } = require('@playwright/test');
const BASE_URL = process.env.BASE_URL || 'http://localhost:8080';

test('applyIconSettings resolves SVG packs, custom overrides, and updates DOM and events', async ({
	page,
}) => {
	await page.goto(BASE_URL);

	expect(await page.evaluate(() => window.getIconName('notifBell'))).toBe('bell');
	expect(await page.evaluate(() => window.getIcon('notifBell').includes('<svg'))).toBe(true);
	expect(
		await page.evaluate(() =>
			document.querySelector('#wellVisual svg')?.getAttribute('data-icon-name')
		)
	).toBe('waves');

	const updated = await page.evaluate(() => {
		let receivedDetail = null;
		document.addEventListener(
			'authsrng:iconsUpdated',
			(e) => {
				receivedDetail = e.detail;
			},
			{ once: true }
		);

		window.applyIconSettings({ iconPack: 'retro', iconOverrides: { wellVisual: 'orb' } });

		const retroBell = window.getIconName('notifBell');
		const overriddenWell = window.getIconName('wellVisual');
		const domWell = document
			.querySelector('#wellVisual svg')
			?.getAttribute('data-icon-name');
		const domBell = document.querySelector('#notifBell svg')?.getAttribute('data-icon-name');

		window.applyIconSettings({ iconPack: 'nonexistent' });
		const fallbackSpring = window.getIconName('seasonSpring');

		return {
			retroBell,
			overriddenWell,
			fallbackSpring,
			detailSeason: receivedDetail?.seasonWinter,
			domWell,
			domBell,
		};
	});

	expect(updated.retroBell).toBe('megaphone');
	expect(updated.overriddenWell).toBe('orb');
	expect(updated.fallbackSpring).toBe('blossom');
	expect(updated.detailSeason).toBe('cloudSnow');
	expect(updated.domWell).toBe('orb');
	expect(updated.domBell).toBe('megaphone');
});
// Generated code ends here on 2026-12-09T12:00:00Z:
