<script lang="ts">
	/*
	  The Cut. One continuous action sequence, read by scrolling, the way a
	  manhwa builds to a strike across several panels:

	    1  black page, narration: "Every system has a weak point."
	    2  his eyes open across the screen (a slit widening)
	    3  the eyes flare, speed lines rush in, narration: "He found it."
	    4  white impact flash; the blade line tears across the frame; the
	       page shakes
	    5  the eyes panel splits along the cut and the halves fly apart,
	       revealing the strike itself; sound effect slams in
	    6  the chapter title lands on the action panel

	  Everything is a CSS scroll-driven animation on one pinned frame: no
	  JavaScript, no work while idle. Without support, or under reduced
	  motion, it reads as two still panels with their captions.
	*/
	import { t } from '$lib/i18n/store';

	const chapter = $derived($t('story.chapter').replace('{n}', '4'));
</script>

<div class="track" aria-hidden="true">
	<div class="frame">
		<div class="shake">
			<!-- the strike, underneath everything -->
			<picture class="strike">
				<source srcset="/images/v2/art/slash-sm.avif" type="image/avif" media="(max-width: 760px)" />
				<source srcset="/images/v2/art/slash-sm.webp" media="(max-width: 760px)" />
				<source srcset="/images/v2/art/slash.avif" type="image/avif" />
				<img src="/images/v2/art/slash.webp" alt="" loading="lazy" />
			</picture>

			<!-- the eyes, as two halves that will be cut apart -->
			<div class="eyes">
				{#each ['top', 'bot'] as half (half)}
					<picture class="half {half}">
						<source srcset="/images/v2/art/eyes-sm.avif" type="image/avif" media="(max-width: 760px)" />
						<source srcset="/images/v2/art/eyes-sm.webp" media="(max-width: 760px)" />
						<source srcset="/images/v2/art/eyes.avif" type="image/avif" />
						<img src="/images/v2/art/eyes.webp" alt="" loading="lazy" />
					</picture>
				{/each}
			</div>

			<span class="lines"></span>
			<img class="blade" src="/images/v2/art/stroke-2.avif" alt="" loading="lazy" />
			<span class="flash"></span>
			<span class="sfx">ZAN!</span>
		</div>

		<p class="caption narr a">{$t('story.cutA')}</p>
		<p class="caption narr b">{$t('story.cutB')}</p>
		<p class="card display"><span class="ch">{chapter}</span>{$t('work.title')}<span class="lede">{$t('work.subtitle')}</span></p>
	</div>
</div>

<style>
	.track {
		background: var(--ink);
		border-top: var(--line) solid var(--paper);
	}

	/* ---------- still version (no support / reduced motion) ---------- */
	.frame {
		position: relative;
		display: grid;
		gap: 12px;
		padding: 12px 0;
		overflow: hidden;
	}

	.shake {
		display: grid;
		gap: 12px;
	}

	.strike,
	.eyes {
		position: relative;
		display: block;
		aspect-ratio: 16 / 9;
		overflow: hidden;
	}

	.eyes {
		order: -1;
		aspect-ratio: 3 / 1;
	}

	.strike img,
	.half img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.half.bot,
	.lines,
	.blade,
	.flash,
	.sfx {
		display: none;
	}

	.narr {
		width: fit-content;
		margin-inline: clamp(16px, 4vw, 56px);
		font-size: clamp(16px, 1.6vw, 20px);
	}

	.card {
		margin-inline: clamp(16px, 4vw, 56px);
		color: var(--paper);
		font-size: clamp(36px, 6vw, 84px);
	}

	.lede {
		display: block;
		margin-top: 8px;
		font-family: var(--font-tale);
		font-size: clamp(14px, 1.15vw, 17px);
		line-height: 1.5;
		color: var(--muted-on-ink);
	}

	.ch {
		display: block;
		margin-bottom: 6px;
		color: var(--cyan);
		font-size: 15px;
	}

	/* ---------- the sequence ---------- */
	@supports (animation-timeline: view()) {
		@media (prefers-reduced-motion: no-preference) {
			.track {
				height: 520svh;
				view-timeline-name: --cut;
			}

			.frame {
				position: sticky;
				top: 0;
				height: 100svh;
				display: block;
				padding: 0;
			}

			.shake,
			.strike,
			.eyes,
			.half,
			.lines,
			.blade,
			.flash,
			.sfx,
			.narr,
			.card {
				position: absolute;
				animation-timeline: --cut;
				animation-fill-mode: both;
				animation-timing-function: linear;
			}

			.shake {
				inset: 0;
				display: block;
				animation-name: shake;
				animation-range: contain 44% contain 56%;
			}

			/* the strike waits underneath, pushed in, until the cut */
			.strike {
				inset: -4%;
				aspect-ratio: auto;
				animation-name: strike;
				animation-range: contain 46% contain 100%;
			}

			/* 2 · the eyes open as a widening slit */
			.eyes {
				inset: 0;
				aspect-ratio: auto;
				order: 0;
				animation-name: eyes-open;
				animation-range: contain 10% contain 26%;
			}

			.half,
			.half.bot {
				inset: 0;
				display: block;
			}

			.half img {
				animation: eyes-flare linear both;
				animation-timeline: --cut;
				animation-range: contain 26% contain 44%;
			}

			/* the two halves share one diagonal cut */
			.half.top {
				clip-path: polygon(-5% -5%, 105% -5%, 105% 34%, -5% 70%);
				animation-name: fly-top;
				animation-range: contain 50% contain 66%;
			}

			.half.bot {
				clip-path: polygon(-5% 70%, 105% 34%, 105% 105%, -5% 105%);
				animation-name: fly-bot;
				animation-range: contain 50% contain 66%;
			}

			/* 3 · speed lines rush toward the stare */
			.lines {
				display: block;
				inset: -20%;
				background: repeating-conic-gradient(
					from 0deg at 50% 50%,
					rgba(241, 236, 226, 0.9) 0deg 0.5deg,
					transparent 0.5deg 4deg
				);
				-webkit-mask-image: radial-gradient(circle at 50% 50%, transparent 0 26%, #000 60%);
				mask-image: radial-gradient(circle at 50% 50%, transparent 0 26%, #000 60%);
				animation-name: lines;
				animation-range: contain 28% contain 52%;
			}

			/* 4 · the blade tears across the frame */
			.blade {
				display: block;
				left: 50%;
				top: 50%;
				width: 140vw;
				max-width: none;
				translate: -50% -50%;
				animation-name: blade;
				animation-range: contain 42% contain 54%;
			}

			.flash {
				display: block;
				inset: 0;
				background: #fff;
				animation-name: flash;
				animation-range: contain 43% contain 52%;
			}

			/* 5 · the sound lands */
			.sfx {
				display: block;
				right: 7%;
				top: 12%;
				font-family: var(--font-bubble);
				font-size: clamp(80px, 13vw, 200px);
				line-height: 1;
				letter-spacing: 0.02em;
				color: var(--cyan);
				-webkit-text-stroke: 5px var(--ink);
				paint-order: stroke fill;
				rotate: -9deg;
				animation-name: sfx;
				animation-range: contain 54% contain 76%;
			}

			/* narration */
			.narr {
				margin: 0;
				left: clamp(16px, 6vw, 96px);
				z-index: 2;
				padding: 12px 18px;
				font-size: clamp(20px, 2.4vw, 32px);
			}

			.narr.a {
				top: 30%;
				animation-name: narr-a;
				animation-range: contain 0% contain 22%;
			}

			.narr.b {
				bottom: 14%;
				right: clamp(16px, 6vw, 96px);
				left: auto;
				animation-name: narr-b;
				animation-range: contain 30% contain 44%;
			}

			/* 6 · chapter title lands on the action */
			.card {
				margin: 0;
				left: clamp(16px, 4vw, 56px);
				bottom: clamp(20px, 6vh, 64px);
				max-width: min(90vw, 760px);
				padding: 14px 20px 10px;
				background: var(--ink);
				border: var(--line) solid var(--paper);
				z-index: 2;
				animation-name: card;
				animation-range: contain 76% contain 92%;
			}
		}
	}

	@keyframes narr-a {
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

	/* Tall or narrow screens (phones, tablets, a narrow window): it would crop the wide eyes down to the bridge of
	   the nose. Show both eyes as a wide cinematic band across the middle,
	   ink above and below, the way a manhwa frames a close-up. The strike
	   panel gets the same band so the cut lands on the eyes. */
	@supports (animation-timeline: view()) {
		@media (prefers-reduced-motion: no-preference) and (max-aspect-ratio: 4 / 3) {
			.eyes {
				inset: auto 0;
				top: 50%;
				height: auto;
				aspect-ratio: 16 / 9;
				margin-top: calc(-50vw * 9 / 16);
			}

			/* the strike is a wide panel slammed across the middle, the whole
			   swing visible (him, the sword, the arc); speed lines burst from
			   it and fill the screen around it */
			.shake {
				background: repeating-conic-gradient(
					from 0deg at 50% 50%,
					rgba(241, 236, 226, 0.22) 0deg 0.6deg,
					transparent 0.6deg 5deg
				);
			}

			.card {
				right: clamp(16px, 4vw, 56px);
				/* clear of the fixed ✉ button */
				bottom: 96px;
				font-size: 34px;
			}

			.strike {
				inset: auto -6%;
				top: 50%;
				aspect-ratio: 16 / 9;
				margin-top: calc(-56vw * 9 / 16);
				border-block: var(--line) solid var(--paper);
				rotate: -4deg;
			}

			/* narration sits in the ink above and below the band */
			.narr.a,
			.narr.b {
				top: auto;
				bottom: auto;
			}

			.narr.a {
				top: calc(50% - 50vw * 9 / 16 - 96px);
			}

			.narr.b {
				top: calc(50% + 50vw * 9 / 16 + 24px);
			}
		}
	}

	@keyframes eyes-open {
		from {
			clip-path: inset(50% 0 50% 0);
		}
		to {
			clip-path: inset(18% 0 18% 0);
		}
	}

	@keyframes eyes-flare {
		0% {
			scale: 1;
			filter: none;
		}
		70% {
			scale: 1.12;
			filter: brightness(1.15) contrast(1.2);
		}
		100% {
			scale: 1.2;
			filter: brightness(1.6) contrast(1.4) saturate(1.5);
		}
	}

	@keyframes narr-b {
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

	@keyframes lines {
		0% {
			opacity: 0;
			scale: 1.4;
		}
		40% {
			opacity: 0.7;
		}
		80% {
			opacity: 0.9;
			scale: 1;
		}
		100% {
			opacity: 0;
		}
	}

	@keyframes flash {
		0%,
		100% {
			opacity: 0;
		}
		20% {
			opacity: 1;
		}
		45% {
			opacity: 0.2;
		}
		55% {
			opacity: 0.8;
		}
	}

	@keyframes blade {
		0% {
			opacity: 0;
			clip-path: inset(0 100% 0 0);
			rotate: -20deg;
		}
		30% {
			opacity: 1;
			clip-path: inset(0 0 0 0);
		}
		80% {
			opacity: 1;
		}
		100% {
			opacity: 0;
			clip-path: inset(0 0 0 0);
			rotate: -20deg;
		}
	}

	@keyframes shake {
		0%,
		100% {
			translate: 0 0;
		}
		10% {
			translate: -14px 8px;
		}
		22% {
			translate: 12px -10px;
		}
		34% {
			translate: -9px -6px;
		}
		46% {
			translate: 8px 9px;
		}
		58% {
			translate: -5px 4px;
		}
		70% {
			translate: 3px -3px;
		}
	}

	@keyframes fly-top {
		from {
			translate: 0 0;
			rotate: 0deg;
		}
		to {
			translate: -12% -70%;
			rotate: -6deg;
		}
	}

	@keyframes fly-bot {
		from {
			translate: 0 0;
			rotate: 0deg;
		}
		to {
			translate: 12% 70%;
			rotate: 5deg;
		}
	}

	@keyframes strike {
		from {
			opacity: 0;
			scale: 1.25;
			filter: brightness(1.6);
		}
		6% {
			opacity: 1;
		}
		30% {
			filter: none;
		}
		to {
			scale: 1;
			filter: none;
		}
	}

	@keyframes sfx {
		0% {
			opacity: 0;
			scale: 2.4;
		}
		18% {
			opacity: 1;
			scale: 0.92;
		}
		26% {
			scale: 1;
		}
		80% {
			opacity: 1;
		}
		100% {
			opacity: 0;
			scale: 1.1;
		}
	}

	@keyframes card {
		from {
			opacity: 0;
			clip-path: inset(0 100% 0 0);
		}
		to {
			opacity: 1;
			clip-path: inset(0 0 0 0);
		}
	}
</style>
