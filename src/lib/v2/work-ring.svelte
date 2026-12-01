<script lang="ts">
	/*
	  The hall of works: project covers standing in a ring around the
	  reader, turning as you scroll (the cylinder carousel from reel #14).

	  One CSS scroll-driven animation rotates the whole ring while its stage
	  is pinned. Cards facing away are hidden by backface-visibility, so the
	  browser only paints the near half. The ring is a showcase: the list
	  below it holds the titles, details and links, so it is hidden from
	  assistive tech and not focusable.

	  Without scroll-driven animation, or under reduced motion, the covers
	  lie flat in a grid instead.
	*/
	import type { ProjectWithTags } from '$lib/types/project';
	import { coverFor, useCover, checkCover } from '$lib/v2/covers';

	let { items, more = '' }: { items: ProjectWithTags[]; more?: string } = $props();

	const n = $derived(items.length);
	const step = $derived(360 / n);
	/* ring radius that seats n cards of --card width edge to edge, plus air */
	const radius = $derived(`calc(var(--card) / 2 / ${Math.tan(Math.PI / n).toFixed(4)} + 24px)`);
	/* turn far enough to bring the last card to the front */
	const turn = $derived(`${(-(n - 1) * step).toFixed(2)}deg`);

	/* Card i faces the reader at i/(n-1) of the way through the ring. Its
	   unroll animation runs in a window centred there: rolled shut, open
	   as it reaches the front, rolled again as it turns away. */
	function windowFor(i: number) {
		const at = n > 1 ? (i / (n - 1)) * 100 : 50;
		const half = n > 1 ? (100 / (n - 1)) * 0.9 : 50;
		return `--rs: contain ${(at - half).toFixed(2)}%; --re: contain ${(at + half).toFixed(2)}%`;
	}

</script>

<div class="track" style="--n: {n}; --r: {radius}; --turn: {turn}">
	<div class="pin">
		<div class="ring" aria-hidden="true">
			{#each items as p, i (p.id)}
				<a
					class="card"
					href="/projects/{p.id}"
					tabindex="-1"
					style="--a: {(i * step).toFixed(2)}deg; {windowFor(i)}"
				>
					<img class="rod-top" src="/images/v2/art/scroll-top.webp" alt="" loading="lazy" />
					<!-- the body unrolls downward; the screenshot is mounted on its
					     paper, printed in ink -->
					<div class="body">
					<img class="mid" src="/images/v2/art/scroll-mid.webp" alt="" loading="lazy" />
					<div class="paper">
						<!-- under the screenshot: the title's first letter in ink, which
						     is all that shows if the screenshot is missing or broken -->
						<span class="blank display" aria-hidden="true">{p.title.charAt(0)}</span>
						{#if true}
							<img class="shot" src={p.thumbnailUrl || p.imageUrl || coverFor(p)} alt="" loading="lazy" onerror={(e) => useCover(e, coverFor(p))} onload={(e) => checkCover(e, coverFor(p))} />
						{/if}
						<span class="tone"></span>
						<div class="cap">
							<span class="no display">{String(i + 1).padStart(2, '0')}</span>
							<span class="title display">{p.title}</span>
						</div>
					</div>
					</div>
					<img class="rod-bot" src="/images/v2/art/scroll-bot.webp" alt="" loading="lazy" />
				</a>
			{/each}
		</div>
		{#if more}
			<a class="more btn" href="/projects">{more} →</a>
		{/if}
	</div>
</div>

<style>
	.track {
		--card: clamp(170px, min(22vw, 38svh), 330px);
		view-timeline-name: --ring;
		margin: 0 calc(50% - 50vw);
	}

	/* ---- flat fallback: a plain grid of covers ---- */
	.pin {
		padding: 0 clamp(16px, 4vw, 56px);
	}

	.ring {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
		gap: 14px;
	}

	/* The scroll art is 800 × 1511, cut into three pieces: the top rod
	   (17.07 % of the height), the body (74.52 %) and the bottom rod
	   (8.41 %). The paper sits inside the body at these side insets. */
	.card {
		position: relative;
		display: block;
		margin: 0;
		color: inherit;
		text-decoration: none;
		aspect-ratio: 800 / 1511;
		container-type: size;
	}

	.rod-top,
	.rod-bot,
	.body {
		position: absolute;
		left: 0;
		width: 100%;
	}

	.rod-top {
		top: 0;
		height: 17.07%;
		z-index: 2;
	}

	.body {
		top: 17.07%;
		height: 74.52%;
	}

	.mid {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}

	.rod-bot {
		top: 91.59%;
		height: 8.41%;
		z-index: 2;
	}

	.paper {
		position: absolute;
		left: 15.5%;
		right: 15.75%;
		top: 0;
		bottom: 0;
		overflow: hidden;
		background: var(--paper);
	}

	/* printed in ink: black, paper and dots... */
	.blank {
		position: absolute;
		inset: 0 0 42% 0;
		display: grid;
		place-items: center;
		font-size: clamp(64px, 9vw, 140px);
		color: var(--ink);
		opacity: 0.85;
	}

	.shot {
		width: 100%;
		height: 100%;
		object-fit: cover;
		filter: grayscale(1) contrast(1.35) brightness(1.05);
		transition: filter 0.5s var(--ease);
	}

	.tone {
		position: absolute;
		inset: 0;
		background: radial-gradient(circle, rgba(10, 10, 12, 0.35) 0 0.9px, transparent 1.2px) 0 0 / 5px 5px;
		mix-blend-mode: multiply;
		transition: opacity 0.5s var(--ease);
	}

	/* ...until you look at it: full colour on hover */
	.card:hover .shot {
		filter: none;
	}

	.card:hover .tone {
		opacity: 0;
	}

	.cap {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		display: grid;
		gap: 2px;
		padding: 10px 10px 8px;
		background: var(--ink);
		color: var(--paper);
	}

	.no {
		font-size: 15px;
		color: var(--cyan);
	}

	.title {
		font-size: clamp(15px, 1.3vw, 20px);
		line-height: 1;
	}

	/* ---- the ring ---- */
	@supports (animation-timeline: view()) {
		@media (prefers-reduced-motion: no-preference) {
			.track {
				height: calc(100svh + var(--n) * 38svh);
			}

			.pin {
				position: sticky;
				top: var(--nav-h);
				height: calc(100svh - var(--nav-h));
				display: grid;
				place-items: center;
				padding: 0;
				overflow: hidden;
				perspective: 1000px;
				perspective-origin: 50% 40%;
				/* the scrolls hang inside the library hall */
				background:
					linear-gradient(rgba(10, 10, 12, 0.55), rgba(10, 10, 12, 0.75)),
					image-set(url('/images/v2/art/hall.avif') type('image/avif'), url('/images/v2/art/hall.webp') type('image/webp'))
						center / cover no-repeat,
					var(--ink);
				border-block: var(--line) solid var(--paper);
			}

			/* phones get the small hall */
			@media (max-width: 760px) {
				.pin {
					background:
						linear-gradient(rgba(10, 10, 12, 0.55), rgba(10, 10, 12, 0.75)),
						image-set(url('/images/v2/art/hall-sm.avif') type('image/avif'), url('/images/v2/art/hall-sm.webp') type('image/webp'))
							center / cover no-repeat,
						var(--ink);
				}
			}

			.ring {
				display: block;
				position: relative;
				width: var(--card);
				aspect-ratio: 800 / 1511;
				transform-style: preserve-3d;
				/* push the ring back so the front card sits at the screen plane */
				transform: translateZ(calc(-1 * var(--r))) rotateY(0deg);
				animation: turn linear both;
				animation-timeline: --ring;
				animation-range: contain 0% contain 100%;
			}

			.card {
				position: absolute;
				inset: 0;
				transform: rotateY(var(--a)) translateZ(var(--r));
				backface-visibility: hidden;
			}

			/* rolled shut → unrolled at the front, and it stays open */
			.body,
			.rod-bot {
				animation-timing-function: linear;
				animation-fill-mode: both;
				animation-timeline: --ring;
				animation-range-start: var(--rs);
				animation-range-end: var(--re);
			}

			.body {
				animation-name: unroll-body;
			}

			.rod-bot {
				animation-name: unroll-rod;
			}
		}
	}

	/* rolled shut until it reaches the front, then it stays open;
	   scrolling back up rolls it shut again */
	@keyframes unroll-body {
		0% {
			clip-path: inset(0 0 100% 0);
		}
		35%,
		100% {
			clip-path: inset(0 0 0 0);
		}
	}

	/* the bottom rod rides the edge of the paper as it unrolls */
	@keyframes unroll-rod {
		0% {
			transform: translateY(-74.52cqh);
		}
		35%,
		100% {
			transform: translateY(0);
		}
	}

	/* the way into the full archive, under the scrolls */
	.more {
		display: flex;
		width: fit-content;
		margin: 24px auto 0;
	}

	@supports (animation-timeline: view()) {
		@media (prefers-reduced-motion: no-preference) {
			.more {
				position: absolute;
				left: 50%;
				bottom: clamp(16px, 4vh, 40px);
				translate: -50% 0;
				margin: 0;
				z-index: 2;
			}
		}
	}

	@keyframes turn {
		to {
			transform: translateZ(calc(-1 * var(--r))) rotateY(var(--turn));
		}
	}
</style>
