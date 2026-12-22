// Generated code starts here on 2026-10-27T00:00:00Z:
/**
 * Cloudflare Pages Function endpoint handler for validating client save synchronization state (`POST /api/sync`).
 *
 * Enforces physical game economy upper bounds derived from playtime and roll mechanics to reject manipulated
 * or implausible progress payloads upstream before sync ingestion:
 * - `totalRolls`: Capped at max 4 rolls/sec (250ms minimum roll cooldown) plus a 4,000-roll expedition burst buffer.
 * - `shopPoints`: Capped by maximum possible rarity sales (Summer dupe x2 @ 2e15), max printer rate (1e9 pts/s), and a 1e15 starter buffer.
 * - `mutationTrust`: Capped by max trust gain rate (2 trust/s headroom over ~1.07/s max gain) and a 1,000 starter buffer.
 * - `anomalies` / `anomaliesUsed`: Capped by max passive gain (~100/s) plus double clover (50M) and starter (100M) buffers.
 *
 * @param {import('@cloudflare/workers-types').EventContext<unknown, string, unknown>} context - Cloudflare Pages event context.
 * @returns {Promise<Response>} JSON response indicating `{ ok: true }` or a 400/405 error object.
 */
export async function onRequest(context) {
	const { request } = context;
	const headers = { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' };

	if (request.method === 'OPTIONS') {
		return new Response(null, {
			status: 204,
			headers: {
				...headers,
				'Access-Control-Allow-Methods': 'POST, OPTIONS',
				'Access-Control-Allow-Headers': 'Content-Type',
			},
		});
	}

	if (request.method !== 'POST') {
		return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers });
	}

	let body;
	try {
		body = await request.json();
	} catch {
		console.warn('[sync] rejected sync payload: invalid JSON body');
		return new Response(JSON.stringify({ error: 'invalid json' }), { status: 400, headers });
	}

	// Generated code starts here on 2026-12-21T23:40:00Z:
	if (!body || typeof body !== 'object' || Array.isArray(body)) {
		return new Response(JSON.stringify({ error: 'invalid payload' }), { status: 400, headers });
	}

	// Hard cap on playtime so the derived bounds cannot be inflated without limit.
	const MAX_PLAYTIME_SECONDS = 10 * 365 * 24 * 60 * 60;

	// Parses a progress value as a finite, non-negative number. Rejects arrays, objects,
	// booleans, empty strings, and strings with trailing junk (for example "123abc").
	function parseProgressNumber(value) {
		if (typeof value === 'number') return Number.isFinite(value) ? value : NaN;
		if (typeof value === 'string') {
			const s = value.trim();
			if (!/^\d+(?:\.\d+)?$/.test(s)) return NaN;
			const n = Number(s);
			return Number.isFinite(n) ? n : NaN;
		}
		return NaN;
	}
	// Generated code ends here on 2026-12-21T23:40:00Z:

	const {
		totalRolls,
		totalPlaytime,
		shopPoints,
		points,
		mutationTrust,
		trust,
		anomalies,
		anomaliesUsed,
	} = body;
	// Generated code starts here on 2026-12-21T23:40:00Z:
	const rollsValue = parseProgressNumber(totalRolls);
	const playtimeValue = parseProgressNumber(
		totalPlaytime === undefined || totalPlaytime === null ? 0 : totalPlaytime
	);
	const metricsValid =
		Number.isFinite(rollsValue) &&
		rollsValue >= 0 &&
		Number.isFinite(playtimeValue) &&
		playtimeValue >= 0 &&
		playtimeValue <= MAX_PLAYTIME_SECONDS;
	// Generated code ends here on 2026-12-21T23:40:00Z:

	if (!metricsValid) {
		console.warn(
			'[sync] rejected sync payload: negative, non-numeric, or excessive progress metrics'
		);
		return new Response(JSON.stringify({ error: 'implausible progress' }), {
			status: 400,
			headers,
		});
	}

	// Generated code starts here on 2026-12-21T23:40:00Z:
	const rolls = Math.floor(rollsValue);
	const playtime = Math.floor(playtimeValue);
	// Generated code ends here on 2026-12-21T23:40:00Z:

	// Max manual speed = 4 rolls/s (250ms cooldown cap); Max expedition burst = 4000 (MAX_SIM_ROLLS)
	const maxPossibleRolls = playtime * 4 + 4000;
	if (rolls > maxPossibleRolls) {
		console.warn('[sync] rejected sync payload: totalRolls exceeds max physically possible gain', {
			rolls,
			playtime,
		});
		return new Response(JSON.stringify({ error: 'implausible progress' }), {
			status: 400,
			headers,
		});
	}

	const pointsVal = shopPoints !== undefined ? shopPoints : points;
	if (pointsVal !== undefined) {
		// Generated code starts here on 2026-12-21T23:40:00Z:
		const pts = parseProgressNumber(pointsVal);
		// Generated code ends here on 2026-12-21T23:40:00Z:
		// Max rarity sell = 2e15 (SUMMER x2 dupe); Max printer rate = 1e9 pts/s; Starter buffer = 1e15
		const maxPossiblePoints = rolls * 2e15 + playtime * 1000000000 + 1e15;
		if (!Number.isFinite(pts) || pts < 0 || pts > maxPossiblePoints) {
			console.warn(
				'[sync] rejected sync payload: shopPoints exceeds max physically possible gain',
				{
					pts,
					rolls,
					playtime,
				}
			);
			return new Response(JSON.stringify({ error: 'implausible progress' }), {
				status: 400,
				headers,
			});
		}
	}

	// Generated code starts here on 2026-10-29T00:00:00Z:
	const trustVal = mutationTrust !== undefined ? mutationTrust : trust;
	if (trustVal !== undefined) {
		// Generated code starts here on 2026-12-21T23:40:00Z:
		const trst = parseProgressNumber(trustVal);
		// Generated code ends here on 2026-12-21T23:40:00Z:
		// Max trust gain rate = 16 trust / 15s cooldown (~1.07 trust/s); Starter buffer = 1000
		const maxPossibleTrust = playtime * 2 + 1000;
		if (!Number.isFinite(trst) || trst < 0 || trst > maxPossibleTrust) {
			console.warn(
				'[sync] rejected sync payload: mutationTrust exceeds max physically possible gain',
				{
					trst,
					rolls,
					playtime,
				}
			);
			return new Response(JSON.stringify({ error: 'implausible progress' }), {
				status: 400,
				headers,
			});
		}
	}
	// Generated code ends here on 2026-10-29T00:00:00Z:

	// Generated code starts here on 2026-03-31T00:00:00Z:
	const checkAnomalyVal = (val, fieldName) => {
		if (val !== undefined) {
			// Generated code starts here on 2026-12-21T23:40:00Z:
			const num = parseProgressNumber(val);
			// Generated code ends here on 2026-12-21T23:40:00Z:
			// Max passive gain = ~100 anomalies/s; Double clover buffer = 50M; Starter buffer = 100M
			const maxPossibleAnomalies = playtime * 100 + 100000000;
			if (!Number.isFinite(num) || num < 0 || num > maxPossibleAnomalies) {
				console.warn(
					`[sync] rejected sync payload: ${fieldName} exceeds max physically possible gain`,
					{
						val: num,
						rolls,
						playtime,
					}
				);
				return false;
			}
		}
		return true;
	};

	if (
		!checkAnomalyVal(anomalies, 'anomalies') ||
		!checkAnomalyVal(anomaliesUsed, 'anomaliesUsed')
	) {
		return new Response(JSON.stringify({ error: 'implausible progress' }), {
			status: 400,
			headers,
		});
	}
	// Generated code ends here on 2026-03-31T00:00:00Z:

	return new Response(JSON.stringify({ ok: true }), { headers });
}
// Generated code ends here on 2026-10-27T00:00:00Z:
