<script lang="ts">
	/*
	  Prologue. Four planes, back to front: sky, your name, mountains, the
	  swordsman. The name sits *between* the planes, so the peaks bite into
	  its bottom edge and he stands in front of it.

	  Depth comes from two cheap inputs:
	  - scroll: a CSS scroll-driven animation per plane (no JavaScript);
	    nearer planes travel further as the prologue leaves the screen,
	  - pointer: a small shift per plane, eased in one rAF loop that only
	    runs while the pointer is moving.
	  On load the camera settles: planes start pushed in and slide home.
	  Reduced motion gets the still composition.
	*/
	import { onMount } from 'svelte';
	import { t, currentLocale } from '$lib/i18n/store';
	import { translations } from '$lib/i18n/translations';
	import { reducedMotion } from './motion';

	let { resumeUrl = null }: { resumeUrl?: string | null } = $props();

	const texts = $derived(
		translations[$currentLocale]?.hero?.typewriter ?? translations.en.hero.typewriter
	);

	let typed = $state('');
	let stage: HTMLElement;

	onMount(() => {
		const off: (() => void)[] = [];

		if (!reducedMotion() && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
			let tx = 0;
			let ty = 0;
			let x = 0;
			let y = 0;
			let raf = 0;
			const frame = () => {
				x += (tx - x) * 0.08;
				y += (ty - y) * 0.08;
				stage.style.setProperty('--mx', x.toFixed(4));
				stage.style.setProperty('--my', y.toFixed(4));
				raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.0005 ? requestAnimationFrame(frame) : 0;
			};
			const move = (e: PointerEvent) => {
				tx = (e.clientX / window.innerWidth) * 2 - 1;
				ty = (e.clientY / window.innerHeight) * 2 - 1;
				if (!raf) raf = requestAnimationFrame(frame);
			};
			window.addEventListener('pointermove', move, { passive: true });
			off.push(() => {
				window.removeEventListener('pointermove', move);
				cancelAnimationFrame(raf);
			});
		}

		if (reducedMotion()) {
			typed = texts[0];
		} else {
			let sentence = 0;
			let char = 0;
			let deleting = false;
			let timer: ReturnType<typeof setTimeout>;
			const tick = () => {
				const full = texts[sentence % texts.length] ?? '';
				if (!deleting) {
					typed = full.slice(0, ++char);
					if (char >= full.length) {
						deleting = true;
						timer = setTimeout(tick, 1600);
						return;
					}
					timer = setTimeout(tick, 55);
				} else {
					typed = full.slice(0, --char);
					if (char <= 0) {
						deleting = false;
						sentence++;
					}
					timer = setTimeout(tick, 30);
				}
			};
			timer = setTimeout(tick, 1800);
			off.push(() => clearTimeout(timer));
		}

		return () => off.forEach((f) => f());
	});
</script>

<section class="hero" id="index" aria-labelledby="hero-name">
	<div class="pin">
	<div class="stage" bind:this={stage}>
		<picture class="plane sky" aria-hidden="true">
			<source srcset="/images/v2/art/l-sky-sm.avif" type="image/avif" media="(max-width: 760px)" />
			<source srcset="/images/v2/art/l-sky-sm.webp" media="(max-width: 760px)" />
			<source srcset="/images/v2/art/l-sky.avif" type="image/avif" />
			<img src="/images/v2/art/l-sky.webp" alt="" width="2400" height="1340" fetchpriority="high" />
		</picture>

		<h1 id="hero-name" class="plane name display">
			<span class="sr-only">{$t('hero.greeting')}</span>
			<span class="nm">{$t('hero.name')}</span>
		</h1>

		<picture class="plane mountains" aria-hidden="true">
			<source srcset="/images/v2/art/l-mountains-sm.avif" type="image/avif" media="(max-width: 760px)" />
			<source srcset="/images/v2/art/l-mountains-sm.webp" media="(max-width: 760px)" />
			<source srcset="/images/v2/art/l-mountains.avif" type="image/avif" />
			<img src="/images/v2/art/l-mountains.webp" alt="" width="2400" height="1340" fetchpriority="high" />
		</picture>

		<picture class="plane mist" aria-hidden="true">
			<source srcset="/images/v2/art/l-mist-sm.avif" type="image/avif" media="(max-width: 760px)" />
			<source srcset="/images/v2/art/l-mist-sm.webp" media="(max-width: 760px)" />
			<source srcset="/images/v2/art/l-mist.avif" type="image/avif" />
			<img src="/images/v2/art/l-mist.webp" alt="" fetchpriority="low" />
		</picture>

		<picture class="plane man">
			<source srcset="/images/v2/art/l-man-sm.avif" type="image/avif" media="(max-width: 760px)" />
			<source srcset="/images/v2/art/l-man-sm.webp" media="(max-width: 760px)" />
			<source srcset="/images/v2/art/l-man.avif" type="image/avif" />
			<img
				src="/images/v2/art/l-man.webp"
				alt="Fachry drawn as a murim swordsman, standing on a ridge and looking back at you."
				width="1100"
				height="1873"
				fetchpriority="high"
			/>
		</picture>

		<p class="chapter mono" aria-hidden="true">{$t('story.prologue')}</p>
		<p class="caption pnarr a" aria-hidden="true">{$t('story.proA')}</p>
		<p class="caption pnarr b" aria-hidden="true">{$t('story.proB')}</p>
		<span class="flood" aria-hidden="true"></span>
	</div>

	<div class="copy wrap">
		<p class="hello caption">{$t('hero.welcome')}</p>
		<p class="typer mono" dir="ltr">
			<span class="sr-only">{texts[0]}</span>
			<span aria-hidden="true">{typed}<span class="caret"></span></span>
		</p>
		<p class="tagline">{$t('hero.tagline')}</p>
		<div class="cta">
			<a class="btn" href="#work">{$t('hero.exploreWorks')}</a>
			<a class="btn btn--line" href="#contacts">{$t('hero.letsConnect')}</a>
			{#if resumeUrl}
				<a class="resume mono" href={resumeUrl} target="_blank" rel="noopener noreferrer"
					>{$t('hero.resume')} ↗</a
				>
			{/if}
		</div>
	</div>
	</div>
</section>

<style>
	.hero {
		position: relative;
		background: var(--ink);
		view-timeline-name: --hero;
	}

	.stage {
		--mx: 0;
		--my: 0;
		position: relative;
		height: 100svh;
		min-height: 560px;
		overflow: hidden;
		isolation: isolate;
	}

	/* Every plane is a full-frame layer. --d is its depth: 0 far, 1 near. */
	.plane {
		--d: 0;
		position: absolute;
		inset: 0;
		translate: calc(var(--mx) * var(--d) * -28px) calc(var(--my) * var(--d) * -14px);
		will-change: transform;
	}

	.plane img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.sky {
		--d: 0.15;
		inset: -12% -4% 0 -4%;
	}

	/* the moon rises between the peaks */
	.sky img {
		object-position: 62% 72%;
	}

	.name {
		--d: 0.35;
		inset: auto 0 auto 0;
		top: 9%;
		margin: 0;
		text-align: center;
		font-size: min(27vw, 44svh); /* the word is ~3.4em wide: stays inside the screen */
		line-height: 0.8;
		color: var(--paper);
	}

	.mountains {
		--d: 0.6;
		inset: 16% -4% -6% -4%;
	}

	.mountains img {
		object-position: 50% 0%;
	}

	/* a band of mist drifting between the peaks and him */
	.mist {
		--d: 0.8;
		inset: auto -30% 4% -30%;
		height: 42%;
		opacity: 0.85;
	}

	.mist img {
		object-fit: fill;
		animation: mist-drift 38s linear infinite alternate;
	}

	@keyframes mist-drift {
		from {
			transform: translateX(-8%);
		}
		to {
			transform: translateX(8%);
		}
	}

	.man {
		--d: 1;
		inset: auto 9% -3% auto;
		width: auto;
		height: 88%;
	}

	.man img {
		width: auto;
		height: 100%;
		object-fit: contain;
	}

	.chapter {
		position: absolute;
		top: calc(var(--nav-h) + 18px);
		left: clamp(16px, 4vw, 56px);
		color: var(--cyan);
	}

	/* ---- copy: a caption strip under the scene on phones ---- */

	.copy {
		position: relative;
		display: grid;
		gap: 14px;
		justify-items: start;
		padding: 28px 0 64px;
		border-top: var(--line) solid var(--paper);
	}

	.typer {
		min-height: 1.6em;
		font-size: clamp(14px, 1.5vw, 18px);
		color: var(--cyan);
	}

	.caret {
		display: inline-block;
		width: 0.55em;
		height: 1.1em;
		margin-left: 2px;
		vertical-align: -0.2em;
		background: var(--cyan);
		animation: blink 1s steps(1) infinite;
	}

	@keyframes blink {
		50% {
			opacity: 0;
		}
	}

	.tagline {
		max-width: 54ch;
		color: #cfcac0;
	}

	.cta {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px 16px;
		margin-top: 6px;
	}

	.resume {
		padding: 6px 0;
		text-decoration: none;
		border-bottom: 2px solid var(--paper);
	}

	.resume:hover {
		color: var(--cyan);
		border-bottom-color: var(--cyan);
	}

	/* ---- wide screens: the caption strip runs in three columns ---- */
	@media (min-width: 900px) {
		.copy {
			grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr) auto;
			align-items: center;
			gap: 16px clamp(24px, 4vw, 56px);
			padding: 28px 0 32px;
		}

		.copy .hello {
			grid-column: 1;
			grid-row: 1;
		}

		.copy .typer {
			grid-column: 1;
			grid-row: 2;
		}

		.copy .tagline {
			grid-column: 2;
			grid-row: 1 / 3;
			font-size: 16px;
		}

		.copy .cta {
			grid-column: 3;
			grid-row: 1 / 3;
			margin: 0;
		}
	}

	@media (max-width: 899px) {
		.stage {
			height: 78svh;
		}

		.man {
			right: -4%;
			height: 70%;
		}

		.mountains {
			inset: 30% -30% -4% -30%;
		}

		.name {
			top: 19%;
			/* the word is ~3.4em wide: 26vw leaves room for the y */
			font-size: 26vw;
		}
	}

	/* ---- motion ---- */
	@media (prefers-reduced-motion: no-preference) {
		.sky {
			animation: settle-sky 1.8s var(--ease) both;
		}
		.mountains {
			animation: settle-mountains 1.6s var(--ease) 0.1s both;
		}
		.man {
			animation: settle-man 1.3s var(--ease) 0.45s both;
		}
		.name {
			animation: settle-name 1.4s var(--ease) 0.25s both;
		}
		.copy > * {
			animation: rise 0.8s var(--ease) both;
		}
		.copy > :nth-child(1) {
			animation-delay: 1.1s;
		}
		.copy > :nth-child(2) {
			animation-delay: 1.2s;
		}
		.copy > :nth-child(3) {
			animation-delay: 1.3s;
		}
		.copy > :nth-child(4) {
			animation-delay: 1.4s;
		}

		/* While the prologue scrolls away, nearer planes travel further.
		   These run on the inner elements so they never fight the load
		   animation on the planes themselves. */
		@supports (animation-timeline: view()) {
			.sky img,
			.mountains img,
			.man img {
				animation-timing-function: linear;
				animation-fill-mode: both;
				animation-timeline: --hero;
				animation-range: exit 0% exit 100%;
			}

			.sky img {
				animation-name: drift-sky;
			}
			.mountains img {
				animation-name: drift-mountains;
			}
			.man img {
				animation-name: drift-man;
			}
		}
	}

	@keyframes settle-sky {
		from {
			scale: 1.18;
		}
	}

	@keyframes settle-mountains {
		from {
			scale: 1.12;
			opacity: 0;
		}
	}

	@keyframes settle-name {
		from {
			opacity: 0;
			transform: translateY(18%);
			letter-spacing: 0.12em;
		}
	}

	@keyframes settle-man {
		from {
			opacity: 0;
			transform: translateX(12%);
		}
	}

	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(16px);
		}
	}

	@keyframes drift-sky {
		to {
			transform: translateY(16%);
		}
	}

	@keyframes drift-mountains {
		to {
			transform: translateY(6%) scale(1.05);
		}
	}

	@keyframes drift-man {
		to {
			transform: translateY(-4%) scale(1.1);
		}
	}
	/* ---------- the opening sequence (wide screens) ----------
	   The prologue pins while you scroll: the caption steps aside, the
	   camera flies through your name into the mountains, mist rushes past,
	   two narration boxes tell what this is, and ink floods out from him
	   into Chapter 1. */
	.pnarr,
	.flood {
		display: none;
	}

	@media (min-width: 900px) {
		.copy {
			position: absolute;
			left: clamp(16px, 4vw, 56px);
			right: auto;
			bottom: clamp(24px, 5vh, 56px);
			z-index: 3;
			width: min(480px, 40vw);
			display: grid;
			grid-template-columns: 1fr;
			gap: 12px;
			padding: 22px 24px;
			background: rgba(10, 10, 12, 0.88);
			border: var(--line) solid var(--paper);
		}

		.copy .hello,
		.copy .typer,
		.copy .tagline,
		.copy .cta {
			grid-column: 1;
			grid-row: auto;
		}

		.copy .tagline {
			font-size: 15.5px;
		}

		.pin {
			position: relative;
		}

		@supports (animation-timeline: view()) {
			@media (prefers-reduced-motion: no-preference) {
				.hero {
					height: 330svh;
					view-timeline-name: --pro;
				}

				.pin {
					position: sticky;
					top: 0;
					height: 100svh;
					overflow: hidden;
				}

				.stage {
					height: 100svh;
				}

				.sky img,
				.mountains img,
				.man img,
				.nm,
				.mist,
				.copy,
				.pnarr,
				.flood {
					animation-timeline: --pro;
					animation-fill-mode: both;
					animation-timing-function: linear;
				}

				.sky img {
					animation-name: fly-sky;
					animation-range: contain 0% contain 70%;
				}

				.mountains img {
					transform-origin: 60% 40%;
					animation-name: fly-mountains;
					animation-range: contain 0% contain 70%;
				}

				.nm {
					display: inline-block;
					animation-name: fly-name;
					animation-range: contain 4% contain 40%;
				}

				.mist {
					animation-name: fly-mist;
					animation-range: contain 10% contain 60%;
				}

				.man img {
					transform-origin: 50% 100%;
					animation-name: fly-man;
					animation-range: contain 15% contain 75%;
				}

				.copy {
					animation-name: step-aside;
					animation-range: contain 0% contain 14%;
				}

				.pnarr {
					display: block;
					position: absolute;
					z-index: 3;
					margin: 0;
					padding: 12px 18px;
					font-size: clamp(20px, 2.2vw, 30px);
				}

				.pnarr.a {
					top: 22%;
					left: clamp(16px, 6vw, 96px);
					animation-name: pnarr;
					animation-range: contain 16% contain 42%;
				}

				.pnarr.b {
					top: 22%;
					left: clamp(16px, 6vw, 96px);
					animation-name: pnarr;
					animation-range: contain 42% contain 70%;
				}

				/* ink spreads from him until the page is black */
				.flood {
					display: block;
					position: absolute;
					inset: 0;
					z-index: 4;
					background: var(--ink);
					clip-path: circle(0% at 68% 62%);
					animation-name: flood;
					animation-range: contain 72% contain 100%;
				}
			}
		}
	}

	@keyframes fly-sky {
		to {
			transform: translateY(-6%) scale(1.12);
		}
	}

	@keyframes fly-mountains {
		to {
			transform: translateY(4%) scale(1.45);
		}
	}

	@keyframes fly-name {
		0% {
			transform: scale(1);
			opacity: 1;
		}
		100% {
			transform: scale(2.6) translateY(-10%);
			opacity: 0;
		}
	}

	@keyframes fly-mist {
		0% {
			transform: translateX(0) scale(1);
			opacity: 0.85;
		}
		60% {
			opacity: 1;
		}
		100% {
			transform: translateX(-18%) translateY(-30%) scale(2);
			opacity: 0;
		}
	}

	@keyframes fly-man {
		to {
			transform: translateX(-28%) scale(1.45);
		}
	}

	@keyframes step-aside {
		to {
			opacity: 0;
			transform: translateX(-40px);
		}
	}

	@keyframes pnarr {
		0% {
			clip-path: inset(0 100% 0 0);
		}
		18%,
		82% {
			clip-path: inset(0 0 0 0);
		}
		100% {
			clip-path: inset(0 0 0 100%);
		}
	}

	@keyframes flood {
		to {
			clip-path: circle(150% at 68% 62%);
		}
	}
</style>
