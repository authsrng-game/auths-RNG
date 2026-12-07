// Generated code starts here on 2026-12-07T12:00:00Z:
/* eslint-disable no-undef */
const { test, expect } = require('@playwright/test');

const BASE_URL = process.env.BASE_URL || 'http://localhost:8080/';

test.describe('audit regressions', () => {
	test('pointsChanged does not grow listeners on every update', async ({ page }) => {
		await page.goto(BASE_URL);
		const added = await page.evaluate(() => {
			let adds = 0;
			const orig = document.addEventListener.bind(document);
			document.addEventListener = function (type, ...rest) {
				if (type === 'pointsChanged') adds++;
				return orig(type, ...rest);
			};
			for (let i = 0; i < 15; i++) updatePointsDisplay();
			return adds;
		});
		expect(added).toBe(0);
	});

	test('dealer ignores a second resolve click for the same hand', async ({ page }) => {
		const errors = [];
		page.on('pageerror', (e) => {
			if (!/Failed to fetch/i.test(e.message)) errors.push(e.message);
		});
		await page.addInitScript(() => {
			localStorage.setItem('seenLegalConsent', '1');
			localStorage.setItem('startAnimConfig', '{"enabled":false}');
			localStorage.setItem('dealerUnlocked', '1');
			localStorage.setItem(
				'dealerData',
				JSON.stringify({
					cooldownUntil: 0,
					session: {
						deck: [2, 3, 4, 5],
						discard: [],
						tier: 0,
						handsPlayed: 0,
						correctReads: 0,
						active: {
							playerHand: [14, 4, 2],
							dealerHand: [5, 3, 2],
							dealerBest: 5,
							tell: "he doesn't blink.",
							chosenIdx: 0,
							stake: 1,
						},
						startedAt: Date.now(),
					},
					metWelcome: true,
					log: [],
				})
			);
		});
		await page.goto(BASE_URL);
		const result = await page.evaluate(() => {
			window.reloadDealerCache?.();
			window.renderDealer?.();
			const buttons = Array.from(document.querySelectorAll('#dealerContainer button'));
			const call = buttons.find((b) => b.textContent === 'call');
			call.click();
			call.click();
			const data = JSON.parse(localStorage.getItem('dealerData') || '{}');
			return { handsPlayed: data.session?.handsPlayed, active: data.session?.active };
		});
		expect(errors).toEqual([]);
		expect(result.handsPlayed).toBe(1);
		expect(result.active).toBe(null);
	});

	test('permanent luck purchase applies immediately', async ({ page }) => {
		await page.addInitScript(() => {
			localStorage.setItem('seenLegalConsent', '1');
			localStorage.setItem('startAnimConfig', '{"enabled":false}');
			localStorage.setItem('starmapUnlocked', '1');
			localStorage.setItem(
				'starmapData',
				JSON.stringify({
					constellations: [],
					voidShards: 1000,
					lastShardCalc: Date.now(),
					shopPurchases: {},
					permanentLuckStacks: 0,
					voidMarketLuck: 0,
				})
			);
		});
		await page.goto(BASE_URL);
		const result = await page.evaluate(() => {
			window.reloadStarmapCache?.();
			window.renderStarmap?.();
			const labels = Array.from(document.querySelectorAll('.market-buy-btn')).map(
				(b) => b.textContent
			);
			const before = window.getStarmapLuckBonus();
			const first = document.querySelector('#starmapContainer .market-buy-btn');
			first.click();
			const after = window.getStarmapLuckBonus();
			return { before, after, luck: globalLuckMultiplier, labels };
		});
		expect(result.labels.filter((l) => l === 'unavailable')).toHaveLength(2);
		expect(result.before).toBe(1);
		expect(result.after).toBe(1.25);
		expect(result.luck).toBeGreaterThanOrEqual(1.25);
	});

	test('permanent luck cannot be bought past its stack limit', async ({ page }) => {
		await page.addInitScript(() => {
			localStorage.setItem('seenLegalConsent', '1');
			localStorage.setItem('startAnimConfig', '{"enabled":false}');
			localStorage.setItem('starmapUnlocked', '1');
			localStorage.setItem(
				'starmapData',
				JSON.stringify({
					constellations: [],
					voidShards: 10000,
					lastShardCalc: Date.now(),
					shopPurchases: {},
					permanentLuckStacks: 0,
					voidMarketLuck: 0,
				})
			);
		});
		await page.goto(BASE_URL);
		const result = await page.evaluate(() => {
			window.reloadStarmapCache?.();
			window.renderStarmap?.();
			const stale = document.querySelector('#starmapContainer .market-buy-btn');
			for (let i = 0; i < 21; i++) stale.click();
			const d = window.reloadStarmapCache?.();
			return {
				purchases: d.shopPurchases.perm_luck_1,
				luck: d.voidMarketLuck,
				shards: Math.floor(d.voidShards),
			};
		});
		expect(result.purchases).toBe(20);
		expect(result.luck).toBe(5);
		expect(result.shards).toBe(10000 - 20 * 150);
	});

	test('dealer cooldown expiry restores the sit button', async ({ page }) => {
		await page.addInitScript(() => {
			localStorage.setItem('seenLegalConsent', '1');
			localStorage.setItem('startAnimConfig', '{"enabled":false}');
			localStorage.setItem('dealerUnlocked', '1');
			localStorage.setItem(
				'dealerData',
				JSON.stringify({
					cooldownUntil: Date.now() + 3600000,
					session: null,
					metWelcome: true,
					log: [],
				})
			);
		});
		await page.goto(BASE_URL);
		await page.evaluate(() => {
			window.reloadDealerCache?.();
			window.renderDealer?.();
			window.dealerStore.load().cooldownUntil = Date.now() - 1;
		});
		await page.waitForTimeout(1300);
		await expect(page.locator('#dealerSitBtn')).toBeVisible();
	});

	test('crystallize reset makes fresh copies sellable again', async ({ page }) => {
		await page.goto(BASE_URL);
		const result = await page.evaluate(() => {
			inventoryData.clear();
			soldOutRarities.clear();
			const picked = rarities.find((r) => r.name === 'Common');
			const li = document.createElement('li');
			inventoryData.set(picked.name, { rarityObj: picked, count: 5, liElement: li });
			soldOutRarities.set(picked.name, { count: 5 });
			window.doCrystallizeReset();
			const cleared = soldOutRarities.size;
			addToInventory(picked, true);
			const earned = sellRarity(picked.name, true);
			return { cleared, earned, unsold: localStorage.getItem('soldOutRarities') };
		});
		expect(result.cleared).toBe(0);
		expect(result.earned).toBeGreaterThan(0);
	});

	test('mutation sell pays for every unsold copy', async ({ page }) => {
		await page.goto(BASE_URL);
		const result = await page.evaluate(() => {
			inventoryData.clear();
			soldOutRarities.clear();
			points = 0;
			shopUpgrades.duplicate = 0;
			duplicateRollsLeft = 0;
			const picked = rarities.find((r) => r.name === 'Common');
			const li = document.createElement('li');
			inventoryData.set(picked.name, { rarityObj: picked, count: 3, liElement: li });
			window.showRollChoice(picked, () => {});
			document.getElementById('rollChoiceSell').click();
			return {
				count: inventoryData.get(picked.name).count,
				points,
				expected: calculateRarityPoints(picked) * 4,
			};
		});
		expect(result.count).toBe(4);
		expect(result.points).toBe(result.expected);
	});
});
// Generated code ends here on 2026-12-07T12:00:00Z:
