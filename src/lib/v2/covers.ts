/*
  Manhwa cover art for a project whose screenshot is missing or broken.
  Picked by what the project is about, so each one gets a scene that fits
  it (a caravan for ride-sharing, a gate for admissions…), not a random one.
*/
const RULES: [RegExp, string][] = [
	[/ride|shar|transport|delivery|logistic|warehouse/i, 'bg-pass'],
	[/admission|registr|school|universit|enrol/i, 'bg-gate'],
	[/crowdfund|donat|fund|charity|build|construct/i, 'bg-build'],
	[/company|profile|landing|corporate|multilingual/i, 'bg-courtyard'],
	[/notion|calendar|sync|note|doc|blog|write/i, 'scriptorium'],
	[/learn|course|upskill|teach|training|kpi|go\b/i, 'bg-lecture'],
	[/archive|traceab|inventory|record/i, 'archives'],
	[/ai|graph|system|architect|gateway|platform/i, 'bg-array']
];
const POOL = ['bg-pass', 'bg-gate', 'bg-build', 'bg-courtyard', 'scriptorium', 'bg-lecture', 'archives', 'bg-array'];

export function coverFor(p: { id: number; title?: string | null; subtitle?: string | null }, small = true) {
	const text = `${p.title ?? ''} ${p.subtitle ?? ''}`;
	const name = RULES.find(([re]) => re.test(text))?.[1] ?? POOL[p.id % POOL.length];
	return `/images/v2/art/${name}${small ? '-sm' : ''}.webp`;
}

/* onerror helper: swap to the cover once (never loop) */
export function useCover(e: Event, src: string) {
	const img = e.currentTarget as HTMLImageElement;
	if (img.dataset.cover) return img.remove();
	img.dataset.cover = '1';
	img.src = src;
}

/* onload helper: a tiny placeholder file (under 300 px wide) counts as missing */
export function checkCover(e: Event, src: string) {
	const img = e.currentTarget as HTMLImageElement;
	if (!img.dataset.cover && img.naturalWidth > 0 && img.naturalWidth < 300) useCover(e, src);
}
