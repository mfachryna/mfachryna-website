<script lang="ts">
	/*
	  The approach into the final chapter. Three beats, read by scrolling:

	    1  wide: he walks away down the long road toward new peaks, narration
	    2  the camera pushes in on him, second narration
	    3  cut: he is right in front of you, pointing; "Your move."

	  Then the letter (the contact form) follows as normal content.
	  Without scroll-driven animation, or under reduced motion, the close-up
	  shows on its own with the bubble.
	*/
	import { t } from '$lib/i18n/store';
	import Scene from './scene.svelte';
</script>

<div class="track" aria-hidden="true">
	<div class="frame">
		<div class="wide">
			<Scene scene="farewell" class="road" />
		</div>
		<!-- outside the zooming layer, so the lines keep their size -->
		<p class="caption narr a">{$t('story.endA')}</p>
		<p class="caption narr b">{$t('story.endB')}</p>

		<div class="close">
			<span class="lines"></span>
			<picture class="point">
				<source srcset="/images/v2/art/point-sm.avif" type="image/avif" media="(max-width: 760px)" />
				<source srcset="/images/v2/art/point-sm.webp" media="(max-width: 760px)" />
				<source srcset="/images/v2/art/point.avif" type="image/avif" />
				<img src="/images/v2/art/point.webp" alt="" loading="lazy" />
			</picture>
			<p class="bubble">{$t('story.yourMove')}</p>
		</div>
	</div>
</div>

<style>
	.track {
		background: var(--ink);
		border-top: var(--line) solid var(--paper);
	}

	/* ---------- still version ---------- */
	.frame {
		position: relative;
	}

	.wide,
	.narr {
		display: none;
	}

	.close {
		position: relative;
		height: min(80svh, 720px);
		overflow: hidden;
		display: grid;
		place-items: end center;
	}

	.lines {
		position: absolute;
		inset: -20%;
		background: repeating-conic-gradient(
			from 0deg at 50% 45%,
			rgba(241, 236, 226, 0.75) 0deg 0.5deg,
			transparent 0.5deg 4.5deg
		);
		-webkit-mask-image: radial-gradient(circle at 50% 45%, transparent 0 22%, #000 62%);
		mask-image: radial-gradient(circle at 50% 45%, transparent 0 22%, #000 62%);
		opacity: 0.5;
	}

	.point {
		position: relative;
		height: 96%;
	}

	.point img {
		height: 100%;
		width: auto;
	}

	.bubble {
		position: absolute;
		top: 10%;
		left: 58%;
		padding: 14px 24px;
		background: #fff;
		color: var(--ink);
		border: var(--line) solid var(--ink);
		border-radius: 32px;
		font-family: var(--font-bubble);
		font-size: clamp(30px, 4vw, 56px);
		letter-spacing: 0.03em;
		line-height: 1;
		rotate: -4deg;
	}

	.bubble::after {
		content: '';
		position: absolute;
		left: 16%;
		bottom: -20px;
		width: 26px;
		height: 22px;
		background: #fff;
		border-left: var(--line) solid var(--ink);
		border-bottom: var(--line) solid var(--ink);
		transform: skewX(-30deg);
	}

	/* ---------- the sequence ---------- */
	@supports (animation-timeline: view()) {
		@media (prefers-reduced-motion: no-preference) {
			.track {
				height: 360svh;
				view-timeline-name: --approach;
			}

			.frame {
				position: sticky;
				top: 0;
				height: 100svh;
				overflow: hidden;
			}

			.wide,
			.close,
			.narr,
			.bubble,
			.lines,
			.point {
				animation-timeline: --approach;
				animation-fill-mode: both;
				animation-timing-function: linear;
			}

			.wide {
				display: block;
				position: absolute;
				inset: 0;
				/* push in toward him: he stands at 42% across, low in the frame */
				transform-origin: 47% 72%;
				animation-name: push;
				animation-range: contain 0% contain 62%;
			}

			.wide :global(.road) {
				position: absolute;
				inset: 0;
			}

			/* one line at a time, large, in the middle of the lower third:
			   where the eye already is while the camera pushes in */
			.narr {
				display: block;
				position: absolute;
				z-index: 2;
				left: 50%;
				bottom: 16%;
				width: max-content;
				max-width: min(90vw, 900px);
				margin: 0;
				padding: 16px 28px;
				translate: -50% 0;
				font-size: clamp(24px, 3.4vw, 48px);
				line-height: 1.2;
				text-align: center;
				box-shadow: 8px 8px 0 var(--ink);
			}

			.narr.a {
				animation-name: narr;
				animation-range: contain 2% contain 31%;
			}

			.narr.b {
				animation-name: narr;
				animation-range: contain 32% contain 60%;
			}

			/* ink rises behind the lines so they read on the bright sky */
			.wide::after {
				content: '';
				position: absolute;
				inset: 0;
				background: linear-gradient(180deg, transparent 50%, rgba(10, 10, 12, 0.55) 100%);
				pointer-events: none;
			}

			/* the cut to the close-up */
			.close {
				position: absolute;
				inset: 0;
				height: auto;
				background: var(--ink);
				animation-name: cut-in;
				animation-range: contain 60% contain 70%;
			}

			.close::after {
				content: '';
				position: absolute;
				inset: 0;
				z-index: 3;
				background: #fff;
				pointer-events: none;
				animation: flash-off linear both;
				animation-timeline: --approach;
				animation-range: contain 60% contain 68%;
			}

			.lines {
				animation-name: lines-in;
				animation-range: contain 60% contain 80%;
			}

			.point {
				animation-name: lunge;
				animation-range: contain 60% contain 78%;
			}

			.bubble {
				animation-name: pop;
				animation-range: contain 74% contain 84%;
			}
		}
	}

	@media (max-aspect-ratio: 4 / 3) {
		/* the whole figure fits the width, feet at the bottom */
		.point {
			width: 100%;
			height: auto;
			align-self: end;
		}

		.point img {
			width: 100%;
			height: auto;
		}

		.bubble {
			left: auto;
			right: 4%;
			top: 6%;
			font-size: 30px;
		}
	}

	@supports (animation-timeline: view()) {
		@media (prefers-reduced-motion: no-preference) and (max-aspect-ratio: 4 / 3) {
			.wide {
				animation-name: push-sm;
			}
		}
	}

	@keyframes push-sm {
		from {
			scale: 1;
		}
		to {
			scale: 1.35;
		}
	}

	@keyframes push {
		from {
			scale: 1;
		}
		to {
			scale: 2.4;
		}
	}

	@keyframes narr {
		0% {
			clip-path: inset(0 100% 0 0);
		}
		12%,
		88% {
			clip-path: inset(0 0 0 0);
		}
		100% {
			clip-path: inset(0 0 0 100%);
		}
	}

	/* a hard panel cut: no wipe, the close-up replaces the road at once
	   and a white impact frame fades off it */
	@keyframes cut-in {
		0% {
			opacity: 0;
		}
		12%,
		100% {
			opacity: 1;
		}
	}

	@keyframes flash-off {
		0% {
			opacity: 0;
		}
		10% {
			opacity: 1;
		}
		100% {
			opacity: 0;
		}
	}

	@keyframes lines-in {
		from {
			opacity: 0;
			scale: 1.5;
		}
		to {
			opacity: 0.55;
			scale: 1;
		}
	}

	@keyframes lunge {
		from {
			scale: 0.7;
			translate: 0 12%;
		}
		to {
			scale: 1;
			translate: 0 0;
		}
	}

	@keyframes pop {
		0% {
			opacity: 0;
			scale: 0.3;
		}
		70% {
			opacity: 1;
			scale: 1.1;
		}
		100% {
			opacity: 1;
			scale: 1;
		}
	}
</style>
