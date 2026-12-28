/**
 * GET /stats/magazine: magazine readership, totals and day by day.
 * Only anonymous counts; not indexed by search engines.
 */
import { readCounts, type CountRow, type Env } from '../_lib/magazine-stats';

const LABELS: Record<string, string> = {
	view: 'Ouvertures',
	read: 'Lectures',
	complete: "Lu jusqu'au bout",
	download: 'Téléchargements',
};
const COLUMNS = ['view', 'read', 'complete', 'download'];

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

function sum(rows: CountRow[], key: (r: CountRow) => string) {
	const out = new Map<string, Record<string, number>>();
	for (const r of rows) {
		const k = key(r);
		const entry = out.get(k) ?? {};
		entry[r.event] = (entry[r.event] ?? 0) + r.n;
		out.set(k, entry);
	}
	return out;
}

function table(title: string, data: Map<string, Record<string, number>>) {
	const head = COLUMNS.map((c) => `<th>${LABELS[c]}</th>`).join('');
	const body = [...data]
		.map(([k, v]) => `<tr><td>${esc(k)}</td>${COLUMNS.map((c) => `<td>${(v[c] ?? 0).toLocaleString('fr-FR')}</td>`).join('')}</tr>`)
		.join('');
	return `<h2>${title}</h2><table><thead><tr><th></th>${head}</tr></thead><tbody>${body || `<tr><td colspan="5">Aucune donnée pour l'instant.</td></tr>`}</tbody></table>`;
}

export const onRequestGet = async ({ env }: { env: Env }) => {
	const rows = await readCounts(env).catch(() => null);
	const content =
		rows === null
			? "<p>Le compteur n'est pas encore branché : la base D1 <code>MAGAZINE_DB</code> n'est pas liée au projet Cloudflare Pages.</p>"
			: [
					table('Total', sum(rows, (r) => `Magazine ${r.edition}`)),
					table('Par langue', sum(rows, (r) => `${r.edition} · ${r.lang === 'en' ? 'Anglais' : 'Français'}`)),
					table('Par jour', sum(rows, (r) => r.day)),
				].join('');

	const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Statistiques du magazine — Travel-Îles</title>
<style>
body{font-family:system-ui,-apple-system,'Segoe UI',sans-serif;color:#1a1a1a;max-width:52rem;margin:0 auto;padding:2.5rem 1.25rem;}
h1{color:#2b3a8f;font-weight:600;letter-spacing:.04em;text-transform:uppercase;font-size:1.1rem}
h2{font-size:.95rem;margin-top:2.25rem;color:#2b3a8f}
table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;font-size:.95rem}
th,td{padding:.55rem .6rem;border-bottom:1px solid #e5e5e5;text-align:right}
th:first-child,td:first-child{text-align:left}
th{font-size:.75rem;text-transform:uppercase;letter-spacing:.06em;color:#444}
p.note{color:#6b6b6b;font-size:.85rem;line-height:1.6;margin-top:2.5rem}
</style></head><body>
<h1>Travel-Îles · Statistiques du magazine</h1>
${content}
<p class="note"><strong>Ouvertures</strong> : la page du magazine a été affichée. <strong>Lectures</strong> : le lecteur a tourné au moins une page. <strong>Lu jusqu'au bout</strong> : il est arrivé à la dernière page. <strong>Téléchargements</strong> : le PDF a été téléchargé, depuis le site ou par un lien direct. Chaque compte est fait une fois par visite (onglet), sans cookie ni donnée personnelle. Journées à l'heure de Maurice.</p>
</body></html>`;

	return new Response(html, {
		headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
	});
};
