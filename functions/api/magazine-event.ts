/**
 * POST /api/magazine-event  {"edition":"2026","lang":"fr","event":"view"|"read"|"complete"}
 * Sent by the flipbook (navigator.sendBeacon). Downloads are counted on the PDF itself.
 */
import { count, isBot, type Env, type MagazineEvent } from '../_lib/magazine-stats';

export const onRequestPost = async ({ request, env, waitUntil }: { request: Request; env: Env; waitUntil: (p: Promise<unknown>) => void }) => {
	if (!isBot(request)) {
		try {
			const body = (await request.json()) as { edition?: unknown; lang?: unknown; event?: unknown };
			const event = String(body.event) as MagazineEvent;
			if (event !== 'download') waitUntil(count(env, String(body.edition), String(body.lang), event).catch(() => {}));
		} catch {
			// Malformed body: ignore.
		}
	}
	return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
};
