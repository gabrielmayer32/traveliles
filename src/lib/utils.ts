// Mailchimp: Audience → Signup forms → Embedded forms → the form's `action` URL. Empty hides the signup.
export const MAILCHIMP_FORM_URL = 'https://traveliles.us15.list-manage.com/subscribe/post?u=3f46b70be8d938c8a2c1867ad&id=7c81def552&f_id=00b6c2e1f0';

export function summarize(excerpt: string | undefined, body: string | undefined, max = 160): string {
	if (excerpt?.trim()) return excerpt.trim();
	const text = (body ?? '')
		.replace(/!\[[^\]]*\]\([^)]*\)/g, '')
		.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/<[^>]+>/g, '')
		.replace(/[#*_>`~|]/g, '')
		.replace(/\s+/g, ' ')
		.trim();
	if (text.length <= max) return text;
	const cut = text.slice(0, max);
	return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.\s]+$/, '')}…`;
}

export const CATEGORIES = [
	'Rencontres',
	'Nos Ambassadeurs',
	'Nos régions',
	'Savoir-faire',
	'Héritage',
	'Maurice demain',
	"Mémoires d'îles",
	'Saveurs',
	'Art & Culture',
	'Activités & Événements',
	'News',
	'Nos adresses',
	'Escapades',
	'Nos archives',
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface RubriqueGroup {
	label: Category;
	children?: Category[];
}

export const RUBRIQUES: RubriqueGroup[] = [
	{ label: 'Rencontres' },
	{ label: 'Nos régions' },
	{ label: 'Savoir-faire' },
	{ label: 'Maurice demain' },
	{ label: 'Saveurs' },
	{ label: 'Art & Culture' },
	{ label: 'Activités & Événements' },
	{ label: 'Nos archives' },
];

export function getCategoryParent(category: Category): Category | undefined {
	return RUBRIQUES.find((group) => group.children?.includes(category))?.label;
}

export function getCategoryScope(category: Category): Category[] {
	const group = RUBRIQUES.find(({ label }) => label === category);
	return group?.children ? [category, ...group.children] : [category];
}

export const CATEGORY_SLUG_MAP: Record<Category, string> = {
	Rencontres: 'rencontres',
	'Nos Ambassadeurs': 'nos-ambassadeurs',
	'Nos régions': 'nos-regions',
	'Savoir-faire': 'savoir-faire',
	'Héritage': 'heritage',
	'Maurice demain': 'maurice-demain',
	"Mémoires d'îles": 'memoires-diles',
	Saveurs: 'saveurs',
	'Art & Culture': 'art-et-culture',
	'Activités & Événements': 'activites-et-evenements',
	News: 'news',
	'Nos adresses': 'nos-adresses',
	Escapades: 'escapades',
	'Nos archives': 'nos-archives',
};

export function slugifyCategory(category: Category | string) {
	return CATEGORY_SLUG_MAP[category as Category] ?? category
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
}

export function categoryFromSlug(slug: string) {
	return CATEGORIES.find((category) => CATEGORY_SLUG_MAP[category] === slug);
}


export function formatDate(date: Date | string) {
	return new Intl.DateTimeFormat('fr-FR', {
		day: 'numeric',
		month: 'long',
		year: 'numeric',
	}).format(new Date(date));
}

// Les dates saisies dans le CMS n'ont pas de fuseau : on les lit comme l'heure de Maurice (UTC+4),
// alors que le build Cloudflare tourne en UTC.
const MAURITIUS_OFFSET_MS = 4 * 60 * 60 * 1000;

// Publié = case « Publié » cochée ET date/heure atteinte (publication programmée).
export function isLive(entry: { data: { published: boolean; date: Date } }) {
	return entry.data.published && entry.data.date.getTime() - MAURITIUS_OFFSET_MS <= Date.now();
}

// Articles repris des archives Côte Nord : photos d'époque en basse résolution.
export const ARCHIVE_TAG = 'Archives Côte Nord';

export function isArchive(entry: { data: { tags?: string[] } }) {
	return (entry.data.tags ?? []).includes(ARCHIVE_TAG);
}

// Ordre pour la une de l'accueil : contenus récents d'abord, archives en dernier recours.
export function freshFirst<T extends { data: { tags?: string[] } }>(entries: T[]) {
	return [...entries.filter((e) => !isArchive(e)), ...entries.filter(isArchive)];
}

// Pub active = visible ET dans la fenêtre de contrat (dateStart..dateEnd).
export function isAdLive(entry: { data: { visible: boolean; dateStart?: Date; dateEnd?: Date } }) {
	if (!entry.data.visible) return false;
	const now = Date.now();
	if (entry.data.dateStart && entry.data.dateStart.getTime() - MAURITIUS_OFFSET_MS > now) return false;
	if (entry.data.dateEnd && entry.data.dateEnd.getTime() - MAURITIUS_OFFSET_MS < now) return false;
	return true;
}
