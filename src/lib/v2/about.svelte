<script lang="ts">
	/*
	  Chapter 1: The Disciple. About, told as a chapter.

	  1. Splash page: he bows in the empty hall. Title over the calm half.
	  2. A webtoon strip read top to bottom: three panels (the desk at
	     night, the formation array, the ridge run), each with its paragraph
	     as narration that slides in as the panel arrives. Nothing pins and
	     nothing is hidden while you scroll; the panels carry their own
	     parallax (background slower, him faster).
	  3. The three techniques (the original cards), the creed, the traits.

	  CSS scroll-driven animation only. Phones, reduced motion and browsers
	  without support read it top to bottom.
	*/
	import { t, currentLocale } from '$lib/i18n/store';
	import { translations } from '$lib/i18n/translations';
	import Scene from './scene.svelte';
	import { reveal } from './motion';

	const about = $derived(translations[$currentLocale]?.about ?? translations.en.about);
	const chapter = $derived($t('story.chapter').replace('{n}', '1'));

	/* a beat fires once, the moment a third of it is on screen */
	function slam(node: HTMLElement) {
		const io = new IntersectionObserver(
			([e]) => {
				if (e.isIntersecting) {
					node.classList.add('in');
					io.disconnect();
				}
			},
			{ threshold: 0.3 }
		);
		io.observe(node);
		return { destroy: () => io.disconnect() };
	}
</script>

<section id="about" class="chapter ink" aria-labelledby="about-title">
	<!-- 1 · splash -->
	<div class="splash">
		<Scene scene="bow" class="splash-art" />
		<header class="splash-title wrap">
			<p class="mono kick">{chapter}</p>
			<h2 id="about-title" class="display">{$t('about.title')}</h2>
			<p class="lead">{$t('about.badge')}</p>
		</header>
	</div>

	<!-- 2 · the strip, over the night ridges -->
	<div class="night-bg">
	<div class="sky" aria-hidden="true">
	<picture class="backdrop">
		<source srcset="/images/v2/art/about-backdrop-sm.avif" type="image/avif" media="(max-width: 760px)" />
		<source srcset="/images/v2/art/about-backdrop.avif" type="image/avif" />
		<img src="/images/v2/art/about-backdrop.webp" alt="" loading="lazy" />
	</picture>
	<!-- a nearer layer: cyan sparks drifting up faster than the page -->
	<span class="sparks"></span>
	</div>
	<div class="strip wrap">
		<div class="beat b1" use:slam>
			<div class="hit">
				<span class="burst" aria-hidden="true"></span>
				<Scene scene="desk" class="panel">
					<p class="bubble">{$t('about.lead')}</p>
				</Scene>
				<span class="sfx display s1" aria-hidden="true">TAK TAK TAK</span>
			</div>
			<p class="caption narr">{$t('about.p1')}</p>
		</div>

		<div class="beat b2 wide" use:slam>
			<div class="hit">
				<span class="burst" aria-hidden="true"></span>
				<Scene scene="array" class="panel">
					<span class="scan" aria-hidden="true"></span>
				</Scene>
				<span class="sfx display s2" aria-hidden="true">VWOOM</span>
			</div>
			<p class="caption narr">{$t('about.p2')}</p>
		</div>

		<div class="beat b3" use:slam>
			<div class="hit">
				<span class="burst" aria-hidden="true"></span>
				<Scene scene="run" class="panel" />
				<span class="sfx display s3" aria-hidden="true">DASH!</span>
			</div>
			<p class="caption narr">{$t('about.p3')}</p>
		</div>
	</div>

	</div>

	<!-- 3 · the manual: three techniques, the creed, the traits -->
	<div class="paper after-wrap">
		<div class="wrap after">
			<header class="man-head head">
				<p class="kicker">{chapter}</p>
				<h3 class="display">{$t('story.techniques')}</h3>
			</header>

			<ol class="moves beat" use:slam>
				{#each about.cards as card, i (card.title)}
					<li style="--i: {i}">
						<span class="kanji display" aria-hidden="true">{['壱', '弐', '参'][i]}</span>
						<span class="no display" aria-hidden="true">0{i + 1}</span>
						<h4 class="display">{card.title}</h4>
						<p>{card.description}</p>
					</li>
				{/each}
			</ol>

			<figure class="creed-wrap beat" use:slam>
				<span class="mark display" aria-hidden="true">“</span>
				<blockquote class="creed">{about.philosophy}</blockquote>
				<ul class="traits">
					{#each about.traits as trait (trait.label)}
						<li class="chip">{trait.label}</li>
					{/each}
				</ul>
			</figure>
		</div>
	</div>
</section>

<style>
	.chapter {
		border-top: var(--line) solid var(--paper);
	}

	/* ---------- 1 · splash ---------- */

	.splash {
		position: relative;
		display: grid;
	}

	.splash::after {
		content: '';
		position: absolute;
		inset: auto 0 0;
		height: 38%;
		z-index: 1;
		background: linear-gradient(180deg, transparent, rgba(10, 10, 12, 0.7) 55%, var(--ink));
		pointer-events: none;
	}

	.splash :global(.splash-art) {
		height: 86svh;
		min-height: 480px;
	}

	.splash-title {
		position: absolute;
		z-index: 2;
		left: 0;
		right: 0;
		top: clamp(24px, 6vh, 64px);
		display: grid;
		gap: 10px;
		justify-items: start;
		pointer-events: none;
	}

	.kick {
		color: var(--cyan);
	}

	.splash-title h2 {
		font-size: clamp(56px, 8vw, 120px);
		color: var(--paper);
		text-shadow:
			0 0 2px var(--ink),
			0 4px 0 var(--ink);
	}

	.lead {
		padding: 6px 10px;
		background: var(--ink);
		color: var(--paper);
		font-family: var(--font-mono);
		font-size: 12.5px;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	/* ---------- 2 · the strip ---------- */
	/* the night ridges behind the whole strip; they drift slower than the
	   page, and fade into plain ink at the top and bottom edges */
	.night-bg {
		position: relative;
		isolation: isolate;
		/* clip, not hidden: hidden would make this a scroll box and stop
		   the sky from staying put */
		overflow: clip;
		view-timeline: --night block;
	}

	/* The sky: one screen tall, it stays put behind the strip while you read
	   (so the wide art shows at its own size, sharp) and the layers inside
	   it drift: the ridges slowly, the sparks faster the other way. */
	/* the splash's dark floor flows into the night: no hard edge */
	.night-bg::before {
		content: '';
		position: absolute;
		inset: 0 0 auto;
		height: 220px;
		background: linear-gradient(180deg, var(--ink), transparent);
		pointer-events: none;
	}

	.sky {
		position: sticky;
		top: 0;
		z-index: -1;
		height: 100svh;
		margin-bottom: -100svh;
		overflow: hidden;
	}

	.backdrop {
		position: absolute;
		inset: -10% 0;
	}

	.backdrop img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 30%;
		filter: brightness(1.35);
	}

	/* near layer: scattered cyan sparks, moving the other way */
	.sparks {
		position: absolute;
		inset: -40% 0;
		pointer-events: none;
		background:
			radial-gradient(circle at 8% 12%, var(--cyan) 0 2px, transparent 3px),
			radial-gradient(circle at 86% 18%, var(--cyan) 0 1.5px, transparent 2.5px),
			radial-gradient(circle at 64% 34%, var(--cyan) 0 2.5px, transparent 4px),
			radial-gradient(circle at 22% 47%, var(--cyan) 0 1.5px, transparent 2.5px),
			radial-gradient(circle at 93% 58%, var(--cyan) 0 2px, transparent 3px),
			radial-gradient(circle at 41% 66%, var(--cyan) 0 1.5px, transparent 2.5px),
			radial-gradient(circle at 5% 79%, var(--cyan) 0 2.5px, transparent 4px),
			radial-gradient(circle at 72% 88%, var(--cyan) 0 2px, transparent 3px);
		filter: drop-shadow(0 0 6px var(--cyan));
		opacity: 0.8;
	}

	@supports (animation-timeline: view()) {
		@media (prefers-reduced-motion: no-preference) {
			.backdrop {
				animation: far linear both;
				animation-timeline: --night;
			}

			.sparks {
				animation: near linear both;
				animation-timeline: --night;
			}
		}
	}

	@keyframes far {
		from {
			translate: 0 7%;
		}
		to {
			translate: 0 -7%;
		}
	}

	@keyframes near {
		from {
			translate: 0 25%;
		}
		to {
			translate: 0 -25%;
		}
	}

	.strip {
		display: grid;
		gap: clamp(36px, 5vw, 72px);
		padding-block: clamp(40px, 6vw, 80px);
	}

	.beat {
		position: relative;
		view-timeline: --beat block;
	}

	/* a panel: paper frame, one slanted edge like a cut manhwa gutter */
	.beat :global(.panel) {
		width: 100%;
		aspect-ratio: 3 / 4;
		border: var(--line) solid var(--paper);
	}

	.b2 :global(.panel) {
		aspect-ratio: 16 / 10;
	}

	/* narration: on phones it overlaps the bottom of its panel */
	.narr {
		position: relative;
		z-index: 2;
		margin: -40px 12px 0;
		padding: 18px 22px;
		font-size: clamp(17px, 1.5vw, 21px);
		line-height: 1.6;
		box-shadow: 8px 8px 0 #000;
	}

	.bubble {
		position: absolute;
		z-index: 2;
		left: 5%;
		top: 5%;
		max-width: 72%;
		padding: 12px 18px;
		background: #fff;
		color: var(--ink);
		border: var(--line) solid var(--ink);
		border-radius: 26px;
		font-family: var(--font-bubble);
		font-size: clamp(17px, 1.7vw, 24px);
		letter-spacing: 0.03em;
		line-height: 1.15;
	}

	.bubble::after {
		content: '';
		position: absolute;
		right: 36%;
		bottom: -18px;
		width: 22px;
		height: 20px;
		background: #fff;
		border-right: var(--line) solid var(--ink);
		border-bottom: var(--line) solid var(--ink);
		transform: skewX(30deg);
	}

	/* wide screens: picture and words side by side, alternating */
	@media (min-width: 900px) {
		.b1,
		.b3 {
			display: grid;
			grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
			align-items: center;
			gap: clamp(32px, 5vw, 80px);
		}

		.b3 {
			grid-template-columns: minmax(0, 6fr) minmax(0, 5fr);
		}

		.b3 .hit {
			order: 2;
		}

		.b1 :global(.panel) {
			aspect-ratio: 3 / 4;
			clip-path: polygon(0 0, 100% 0, 100% 100%, 0 97%);
		}

		.b3 :global(.panel) {
			aspect-ratio: 3 / 4;
			clip-path: polygon(0 3%, 100% 0, 100% 100%, 0 100%);
		}

		.b1 .narr,
		.b3 .narr {
			margin: 0;
			font-size: clamp(20px, 1.9vw, 28px);
			line-height: 1.55;
		}

		/* the wide panel: a cinematic frame, words over its lower corner */
		.b2 :global(.panel) {
			aspect-ratio: 21 / 9;
			clip-path: polygon(0 2%, 100% 0, 100% 98%, 0 100%);
		}

		.b2 .narr {
			position: absolute;
			z-index: 3;
			left: clamp(20px, 3vw, 40px);
			bottom: clamp(20px, 3vw, 40px);
			max-width: min(46%, 560px);
			margin: 0;
		}
	}

	/* ---------- the impact: each beat fires once as it arrives ----------
	   flash + slam + shake, speed lines burst behind, he pops, the sound
	   effect lands, then the narration is inked in. Without JavaScript or
	   under reduced motion the beats simply show. */
	.hit {
		position: relative;
	}

	.burst {
		position: absolute;
		inset: -18%;
		z-index: -1;
		background: repeating-conic-gradient(
			from 0deg at 50% 50%,
			rgba(241, 236, 226, 0.9) 0deg 0.6deg,
			transparent 0.6deg 5deg
		);
		-webkit-mask-image: radial-gradient(circle, transparent 0 34%, #000 46%, transparent 70%);
		mask-image: radial-gradient(circle, transparent 0 34%, #000 46%, transparent 70%);
		opacity: 0;
		pointer-events: none;
	}

	/* the white impact frame */
	.hit :global(.panel)::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 4;
		background: #fff;
		opacity: 0;
		pointer-events: none;
	}

	.sfx {
		position: absolute;
		z-index: 5;
		font-family: var(--font-bubble);
		font-size: clamp(34px, 4.6vw, 72px);
		line-height: 0.9;
		letter-spacing: 0.02em;
		color: var(--cyan);
		-webkit-text-stroke: 3px var(--ink);
		paint-order: stroke fill;
		text-shadow: 5px 5px 0 var(--ink);
		white-space: nowrap;
		pointer-events: none;
		opacity: 0;
	}

	.s1 {
		top: 30%;
		right: 4%;
		rotate: 8deg;
	}

	.s2 {
		top: 6%;
		right: 5%;
		rotate: -6deg;
		font-size: clamp(44px, 6vw, 96px);
	}

	.s3 {
		top: 30%;
		left: -6%;
		rotate: -10deg;
	}

	/* the formation wakes: a cyan light sweeps across it, again and again */
	.scan {
		position: absolute;
		inset: 0;
		z-index: 1;
		background: linear-gradient(100deg, transparent 35%, rgba(25, 227, 255, 0.35) 48%, rgba(255, 255, 255, 0.5) 50%, rgba(25, 227, 255, 0.35) 52%, transparent 65%) -100% 0 / 60% 100% no-repeat;
		mix-blend-mode: screen;
		opacity: 0;
		pointer-events: none;
	}


	@media (prefers-reduced-motion: no-preference) {
		@media (scripting: enabled) {
			/* before it fires: the beat waits just off its mark */
			.beat:not(:global(.in)) .hit {
				opacity: 0;
			}

			.beat:not(:global(.in)) .narr {
				clip-path: inset(0 100% 0 0);
			}

			.beat:global(.in) .hit {
				animation:
					slam 0.5s cubic-bezier(0.2, 0.9, 0.25, 1.15) both,
					shake 0.32s 0.48s linear both;
			}

			.beat:global(.in) .hit :global(.panel)::after {
				animation: flash 0.45s 0.08s ease-out both;
			}

			.beat:global(.in) .burst {
				animation: burst 0.7s 0.12s cubic-bezier(0.2, 0.8, 0.3, 1) both;
			}

			.beat:global(.in) .hit :global(.fig) {
				transform-origin: 50% 100%;
				animation: pop-fig 0.5s 0.3s cubic-bezier(0.3, 1.5, 0.5, 1) both;
			}

			.beat:global(.in) .sfx {
				animation: sfx 0.45s 0.45s cubic-bezier(0.3, 1.6, 0.5, 1) both;
			}

			.beat:global(.in) .narr {
				animation: ink 0.55s 0.7s cubic-bezier(0.6, 0, 0.3, 1) both;
			}

			.beat:global(.in) .bubble {
				animation: pop 0.4s 1.1s cubic-bezier(0.3, 1.5, 0.5, 1) both;
			}

			.beat:global(.in) .scan {
				animation: scan 2.6s 0.9s ease-in-out infinite;
			}

		}
	}

	@keyframes slam {
		from {
			opacity: 0;
			scale: 1.16;
			rotate: -2.5deg;
		}
		40% {
			opacity: 1;
		}
		to {
			opacity: 1;
			scale: 1;
			rotate: 0deg;
		}
	}

	@keyframes shake {
		0%,
		100% {
			translate: 0 0;
		}
		20% {
			translate: -7px 4px;
		}
		40% {
			translate: 6px -5px;
		}
		60% {
			translate: -4px 3px;
		}
		80% {
			translate: 3px -2px;
		}
	}

	@keyframes flash {
		0% {
			opacity: 0.95;
		}
		100% {
			opacity: 0;
		}
	}

	@keyframes burst {
		0% {
			opacity: 0;
			scale: 0.7;
		}
		30% {
			opacity: 1;
		}
		100% {
			opacity: 0;
			scale: 1.25;
		}
	}

	@keyframes pop-fig {
		from {
			scale: 0.86;
		}
		to {
			scale: 1;
		}
	}

	@keyframes sfx {
		from {
			opacity: 0;
			scale: 2.4;
		}
		to {
			opacity: 1;
			scale: 1;
		}
	}

	@keyframes ink {
		from {
			clip-path: inset(0 100% 0 0);
			translate: -24px 0;
		}
		to {
			clip-path: inset(-20px -20px -20px -20px);
			translate: 0 0;
		}
	}

	@keyframes scan {
		0% {
			opacity: 1;
			background-position: -100% 0;
		}
		70%,
		100% {
			opacity: 1;
			background-position: 250% 0;
		}
	}


	/* ---------- 3 · the manual ---------- */
	.after-wrap {
		padding: clamp(64px, 9vw, 128px) 0;
	}

	.man-head h3 {
		margin-top: 8px;
		font-size: clamp(44px, 6vw, 88px);
		line-height: 1;
	}

	/* three pages of a technique manual, side by side */
	.moves {
		display: grid;
		gap: clamp(18px, 2vw, 28px);
		margin-top: clamp(28px, 4vw, 48px);
	}

	.moves li {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 14px;
		min-height: clamp(300px, 30vw, 420px);
		padding: clamp(26px, 2.6vw, 36px);
		overflow: hidden;
		background: #f8f3e8;
		border: var(--line) solid var(--ink);
		border-top-width: 12px;
		box-shadow: 8px 8px 0 var(--ink);
		transition:
			translate 0.3s var(--ease),
			box-shadow 0.3s var(--ease);
	}

	.moves li:hover {
		translate: -4px -6px;
		box-shadow: 14px 14px 0 var(--ink);
	}

	/* the brush numeral behind the page */
	.kanji {
		position: absolute;
		top: 0.02em;
		right: 0.04em;
		font-size: clamp(120px, 11vw, 170px);
		line-height: 1;
		color: rgba(10, 10, 12, 0.08);
		pointer-events: none;
		transition: color 0.4s var(--ease);
	}

	.moves li:hover .kanji {
		color: rgba(0, 170, 190, 0.22);
	}

	.no {
		display: grid;
		place-items: center;
		width: 52px;
		height: 52px;
		background: var(--cyan);
		color: var(--ink);
		font-size: 24px;
		line-height: 1;
		rotate: -6deg;
		box-shadow:
			0 0 0 3px var(--ink),
			0 0 0 5px var(--cyan);
	}

	.moves h4 {
		position: relative;
		margin: 10px 0 0;
		font-size: clamp(28px, 2.6vw, 38px);
		line-height: 1.05;
	}

	.moves p {
		position: relative;
		font-family: var(--font-tale);
		font-size: 17px;
		line-height: 1.65;
		color: #2c2a26;
	}

	/* the creed: the line the chapter closes on */
	.creed-wrap {
		position: relative;
		margin: clamp(56px, 8vw, 112px) auto 0;
		max-width: 980px;
		text-align: center;
	}

	.mark {
		display: block;
		height: 0.5em;
		font-size: clamp(96px, 10vw, 160px);
		line-height: 1;
		color: var(--cyan-ink);
	}

	.creed {
		font-family: var(--font-tale);
		font-weight: 700;
		font-size: clamp(24px, 2.8vw, 40px);
		line-height: 1.45;
	}

	.traits {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 10px;
		margin-top: clamp(24px, 3vw, 36px);
	}

	@media (min-width: 900px) {
		.moves {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}

		/* the middle page sits a little lower, like pages laid on a desk */
		.moves li:nth-child(2) {
			margin-top: 36px;
		}
	}

	/* the pages drop onto the desk one after another; the creed is inked */
	@media (prefers-reduced-motion: no-preference) {
		@media (scripting: enabled) {
			.moves:not(:global(.in)) li {
				opacity: 0;
			}

			.moves:global(.in) li {
				animation: drop 0.55s calc(var(--i) * 0.14s) cubic-bezier(0.2, 0.9, 0.25, 1.2) both;
			}

			.creed-wrap:not(:global(.in)) .creed {
				clip-path: inset(0 100% 0 0);
			}

			.creed-wrap:global(.in) .creed {
				animation: ink 0.9s 0.15s cubic-bezier(0.6, 0, 0.3, 1) both;
			}

			.creed-wrap:global(.in) .mark {
				animation: sfx 0.4s cubic-bezier(0.3, 1.6, 0.5, 1) both;
			}
		}
	}

	@keyframes drop {
		from {
			opacity: 0;
			translate: 0 -48px;
			rotate: calc(-3deg + var(--i) * 3deg);
		}
		to {
			opacity: 1;
			translate: 0 0;
			rotate: 0deg;
		}
	}

	/* ---------- wide screens: a real comic page ---------- */
	@media (min-width: 900px) {
		.splash :global(.splash-art) {
			height: 100svh;
		}

		.splash-title {
			top: auto;
			bottom: clamp(32px, 8vh, 80px);
		}
	}

	@keyframes pop {
		0% {
			opacity: 0;
			transform: scale(0.3);
		}
		70% {
			opacity: 1;
			transform: scale(1.08);
		}
		100% {
			transform: scale(1);
		}
	}
</style>
