/**
 * Counts each download of a 2026 magazine PDF, then serves the file unchanged.
 * Counted on the server, so direct links to the PDF (newsletter, WhatsApp…) count too.
 * PDF readers fetch a file in several byte ranges: only the first request counts.
 */
import { EDITIONS, count, isBot, type Env } from '../../_lib/magazine-stats';

type Context = {
	request: Request;
	env: Env;
	params: { file: string };
	next: () => Promise<Response>;
	waitUntil: (p: Promise<unknown>) => void;
};

export const onRequestGet = async ({ request, env, params, next, waitUntil }: Context) => {
	const files = EDITIONS['2026'];
	const lang = params.file === files.fr ? 'fr' : params.file === files.en ? 'en' : null;
	const range = request.headers.get('range');
	const firstRequest = !range || /^bytes=0-/.test(range);
	if (lang && firstRequest && !isBot(request)) {
		waitUntil(count(env, '2026', lang, 'download').catch(() => {}));
	}
	return next();
};
