/**
 * Anonymous magazine counter (Cloudflare Pages Functions + D1).
 *
 * Nothing personal is stored: no IP, no cookie, no identifier. Only one number
 * per day, edition, language and kind of event. That is why it needs no consent
 * and counts every visitor, unlike Google Analytics.
 *
 * Setup, once: create a D1 database and bind it to the Pages project under the
 * name MAGAZINE_DB (Pages → Settings → Bindings). The table creates itself.
 * Without the binding the counter does nothing and the site works as before.
 */

export interface D1Statement {
	bind(...values: unknown[]): D1Statement;
	run(): Promise<unknown>;
	all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
}

export interface D1Database {
	prepare(query: string): D1Statement;
	exec(query: string): Promise<unknown>;
}

export interface Env {
	MAGAZINE_DB?: D1Database;
}

/** Editions and languages the counter accepts; anything else is ignored. */
export const EDITIONS: Record<string, { fr: string; en: string }> = {
	'2026': { fr: 'Travel-Iles_Bilan-2026.pdf', en: 'Travel-Iles_2026-in-review.pdf' },
};

export const EVENTS = ['view', 'read', 'complete', 'download'] as const;
export type MagazineEvent = (typeof EVENTS)[number];

let tableReady = false;

async function ensureTable(db: D1Database) {
	if (tableReady) return;
	await db.exec(
		'CREATE TABLE IF NOT EXISTS magazine_counts (day TEXT NOT NULL, edition TEXT NOT NULL, lang TEXT NOT NULL, event TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, edition, lang, event))',
	);
	tableReady = true;
}

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|discord|curl|wget|python|headless|lighthouse/i;

export function isBot(request: Request) {
	return BOT.test(request.headers.get('user-agent') ?? '');
}

/** Today's date in Mauritius (UTC+4), as YYYY-MM-DD. */
function today() {
	return new Date(Date.now() + 4 * 3600e3).toISOString().slice(0, 10);
}

export async function count(env: Env, edition: string, lang: string, event: MagazineEvent) {
	const db = env.MAGAZINE_DB;
	if (!db || !EDITIONS[edition] || (lang !== 'fr' && lang !== 'en') || !EVENTS.includes(event)) return;
	await ensureTable(db);
	await db
		.prepare(
			'INSERT INTO magazine_counts (day, edition, lang, event, n) VALUES (?1, ?2, ?3, ?4, 1) ON CONFLICT (day, edition, lang, event) DO UPDATE SET n = n + 1',
		)
		.bind(today(), edition, lang, event)
		.run();
}

export type CountRow = { day: string; edition: string; lang: string; event: string; n: number };

export async function readCounts(env: Env): Promise<CountRow[] | null> {
	const db = env.MAGAZINE_DB;
	if (!db) return null;
	await ensureTable(db);
	const { results } = await db
		.prepare('SELECT day, edition, lang, event, n FROM magazine_counts ORDER BY day DESC')
		.all<CountRow>();
	return results;
}
