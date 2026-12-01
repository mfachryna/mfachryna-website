<script lang="ts">
	/*
	  The cut that opens Works. The section is taller than the screen; while
	  it scrolls past, the frame stays pinned and the slash panel is cut open
	  along its own diagonal, then the title lands.

	  Pure CSS scroll-driven animation: no JavaScript, no work when idle.
	  Browsers without it (Firefox today) get the finished panel.
	*/
	import { t } from '$lib/i18n/store';
</script>

<div class="track" aria-hidden="true">
	<div class="pin ink">
		<picture class="art">
			<source srcset="/images/v2/art/slash-sm.avif" type="image/avif" media="(max-width: 760px)" />
			<source srcset="/images/v2/art/slash-sm.webp" media="(max-width: 760px)" />
			<source srcset="/images/v2/art/slash.avif" type="image/avif" />
			<img src="/images/v2/art/slash.webp" alt="" width="1920" height="1072" loading="lazy" />
		</picture>
		<img class="stroke" src="/images/v2/art/stroke-2.avif" alt="" width="900" height="680" loading="lazy" />
		<p class="card display"><span class="mono ch">{$t('story.chapter').replace('{n}', '4')}</span>{$t('work.title')}</p>
	</div>
</div>

<style>
	.track {
		view-timeline-name: --cut;
		height: 100svh;
		background: var(--ink);
		border-top: var(--line) solid var(--paper);
	}

	.pin {
		position: relative;
		height: 100svh;
		overflow: hidden;
	}

	.art img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 40% 50%;
	}

	.stroke {
		position: absolute;
		left: 50%;
		top: 50%;
		width: min(90vw, 1100px);
		transform: translate(-50%, -50%) rotate(-14deg);
		opacity: 0;
	}

	.ch {
		display: block;
		margin-bottom: 8px;
		color: var(--cyan);
		font-size: 12.5px;
	}

	.card {
		position: absolute;
		left: clamp(16px, 4vw, 56px);
		bottom: clamp(20px, 5vh, 56px);
		max-width: min(90vw, 760px);
		padding: 14px 20px 10px;
		background: var(--ink);
		color: var(--paper);
		border: var(--line) solid var(--paper);
		font-size: clamp(36px, 6vw, 84px);
	}

	@supports (animation-timeline: view()) {
		@media (prefers-reduced-motion: no-preference) {
			.track {
				height: 150svh;
			}

			.pin {
				position: sticky;
				top: 0;
			}

			.art {
				display: block;
				height: 100%;
				animation: open linear both;
				animation-timeline: --cut;
				animation-range: contain 0% contain 70%;
			}

			.stroke {
				animation: sweep linear both;
				animation-timeline: --cut;
				animation-range: contain 0% contain 60%;
			}

			.card {
				animation: land linear both;
				animation-timeline: --cut;
				animation-range: contain 65% contain 95%;
			}
		}
	}

	/* a thin diagonal slit that widens until the whole panel is open */
	@keyframes open {
		from {
			clip-path: polygon(0 62%, 100% 30%, 100% 34%, 0 66%);
			transform: scale(1.12);
		}
		to {
			clip-path: polygon(0 -40%, 100% -40%, 100% 140%, 0 140%);
			transform: scale(1);
		}
	}

	@keyframes sweep {
		0% {
			opacity: 0;
			transform: translate(-120%, -50%) rotate(-14deg);
		}
		25% {
			opacity: 1;
		}
		100% {
			opacity: 0;
			transform: translate(30%, -50%) rotate(-14deg);
		}
	}

	@keyframes land {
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
