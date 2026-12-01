<script lang="ts">
	/*
	  Chapter 2: The Technique. Technologies, from /api/tech-tags (the
	  original conveyor). The hand gathers qi in the middle of the page and
	  every technology is a seal around it; while the scene is pinned the
	  seals are stamped on, one after another, as you scroll.

	  If the API is down, the stack named in the About text stands in, so the
	  ring is never empty. Phones, reduced motion and browsers without
	  scroll-driven animation get the seals already stamped, in a grid.
	*/
	import { onMount } from 'svelte';
	import { t } from '$lib/i18n/store';
	import { playInView } from './motion';

	type Tech = { name: string; icon: string | null };

	/* the old site's logo files, used until the database answers */
	const icon = (f: string) => `/images/tags/icon/${f}.svg`;
	const FALLBACK: Tech[] = [
		['Go', 'go'],
		['Java', 'java'],
		['Laravel', 'laravel'],
		['PHP', 'php'],
		['TypeScript', 'typescript'],
		['Svelte', 'svelte'],
		['Nuxt.js', 'nuxtjs'],
		['Docker', 'docker'],
		['AWS', 'aws'],
		['PostgreSQL', 'postgresql'],
		['MySQL', 'mysql'],
		['Prisma', 'prisma']
	].map(([name, f]) => ({ name, icon: icon(f) }));

	let techs = $state<Tech[]>(FALLBACK);

	onMount(async () => {
		try {
			const ctrl = new AbortController();
			const timer = setTimeout(() => ctrl.abort(), 4000);
			const res = await fetch('/api/tech-tags', { signal: ctrl.signal });
			clearTimeout(timer);
			if (!res.ok) return;
			const tags = (await res.json()) as { name: string; iconUrl?: string | null }[];
			if (Array.isArray(tags) && tags.length)
				techs = tags.slice(0, 14).map((tag) => ({
					name: tag.name,
					icon: tag.iconUrl ? tag.iconUrl.replace(/^\/static/, '') : null
				}));
		} catch {
			/* keep the fallback list */
		}
	});

	const chapter = $derived($t('story.chapter').replace('{n}', '2'));
	const n = $derived(techs.length);

	/* seal i is struck during its own slice of the pinned scroll */
	const strike = (i: number) => {
		const from = (i / n) * 72;
		return `animation-range: contain ${from.toFixed(1)}% contain ${(from + 9).toFixed(1)}%`;
	};
</script>

<section class="tech" aria-labelledby="arsenal-title">
	<div class="track">
		<div class="pin">
			<header class="head wrap title">
				<p class="kicker">{chapter} · {$t('about.skillsTitle')}</p>
				<h2 id="arsenal-title" class="display">{$t('common.technologies')}</h2>
			</header>

			<div class="stage">
				<div class="hand">
					<video
						use:playInView
						muted
						loop
						playsinline
						preload="none"
						data-poster="/images/v2/art/hand-sm.webp"
						aria-hidden="true"
					>
						<source src="/images/v2/art/hand.mp4" type="video/mp4" />
					</video>
				</div>

				<ul class="seals" style="--n: {n}">
					{#each techs as tech, i (tech.name)}
						<li class="seal" class:bare={!tech.icon} style="--i: {i}; {strike(i)}" title={tech.name}>
							{#if tech.icon}
								<img src={tech.icon} alt={tech.name} width="44" height="44" loading="lazy" />
							{:else}
								<span>{tech.name}</span>
							{/if}
						</li>
					{/each}
				</ul>
			</div>
		</div>
	</div>
</section>

<style>
	.tech {
		background: var(--paper);
		color: var(--ink);
		border-top: var(--line) solid var(--ink);
	}

	.title {
		padding-top: clamp(48px, 7vw, 88px);
		margin-bottom: 0;
	}

	.title .kicker {
		color: var(--cyan-ink);
	}

	.stage {
		position: relative;
		width: var(--page);
		margin: 24px auto 0;
		padding-bottom: clamp(48px, 7vw, 88px);
	}

	.hand {
		width: min(100%, 760px);
		margin-inline: auto;
		aspect-ratio: 16 / 9;
		/* the video's paper melts into the page */
		-webkit-mask-image: radial-gradient(closest-side, #000 72%, transparent);
		mask-image: radial-gradient(closest-side, #000 72%, transparent);
	}

	.hand video {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	/* ---- the seals: a stamped grid on phones ---- */
	.seals {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 10px;
		margin-top: 18px;
	}

	/* just the logo, printed in ink; its real colour shows on hover */
	.seal img {
		width: 44px;
		height: 44px;
		object-fit: contain;
		filter: grayscale(1) contrast(1.25) brightness(0.55);
		transition: filter 0.3s var(--ease);
	}

	.seal:hover img {
		filter: none;
	}

	/* logos float free: no frame, no tilt */
	.seal:not(.bare) {
		min-width: 0;
		width: 64px;
		height: 64px;
		padding: 0;
		border: 0;
		outline: 0;
		background: none;
		rotate: 0deg;
	}

	.seal:not(.bare) img {
		width: 52px;
		height: 52px;
	}

	.seal {
		display: grid;
		place-items: center;
		gap: 6px;
		min-width: 96px;
		padding: 12px 18px;
		border: var(--line) solid var(--ink);
		outline: 1px solid var(--ink);
		outline-offset: 3px;
		background: var(--paper);
		font-family: var(--font-display);
		font-size: clamp(17px, 1.5vw, 22px);
		line-height: 1.1;
		text-align: center;
		rotate: calc((var(--i) - 3) * 1.3deg);
	}

	/* every third seal is struck in cyan ink, like a second stamp colour */
	.seal:nth-child(3n + 2) {
		border-color: var(--cyan-ink);
		outline-color: var(--cyan-ink);
	}

	/* ---- wide screens: seals ring the hand and are stamped on scroll ---- */
	@media (min-width: 900px) {
		.stage {
			/* the ring fills what the title leaves of the screen */
			height: calc(100svh - var(--nav-h) - 230px);
			min-height: 420px;
			margin-top: 8px;
			padding-bottom: 0;
		}

		.hand {
			position: absolute;
			left: 50%;
			top: 50%;
			width: min(54%, 680px);
			translate: -50% -50%;
		}

		.seals {
			position: absolute;
			inset: 0;
			display: block;
			margin: 0;
		}

		/* placed on an ellipse around the hand, which slowly turns */
		.seals {
			animation: orbit 80s linear infinite;
		}

		.seal {
			--a: calc(var(--i) / var(--n) * 360deg - 90deg + var(--spin));
			position: absolute;
			left: calc(50% + cos(var(--a)) * 42%);
			top: calc(50% + sin(var(--a)) * 40%);
			translate: -50% -50%;
		}

		@supports (animation-timeline: view()) {
			@media (prefers-reduced-motion: no-preference) {
				.track {
					height: 200svh;
					view-timeline-name: --tech;
				}

				.pin {
					position: sticky;
					top: var(--nav-h);
					min-height: calc(100svh - var(--nav-h));
				}

				/* each seal is struck in turn: slammed down, ink lands */
				.seal {
					animation: stamp linear both;
					animation-timeline: --tech;
				}
			}
		}
	}

	@property --spin {
		syntax: '<angle>';
		inherits: true;
		initial-value: 0deg;
	}

	@keyframes orbit {
		to {
			--spin: 360deg;
		}
	}

	@keyframes stamp {
		0% {
			opacity: 0;
			scale: 1.8;
		}
		60% {
			opacity: 1;
			scale: 0.94;
		}
		100% {
			opacity: 1;
			scale: 1;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.seals {
			animation: none;
		}
	}
</style>
