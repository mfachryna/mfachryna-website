<script lang="ts">
	/*
	  The beat before the cut. The screen goes black, then his eyes open
	  across the whole width (a slit widening like eyelids) and the stare
	  holds for a moment before the slash. Decorative, CSS scroll-driven.
	*/
</script>

<div class="beat" aria-hidden="true">
	<div class="pin">
		<picture class="eyes">
			<source srcset="/images/v2/art/eyes-sm.avif" type="image/avif" media="(max-width: 760px)" />
			<source srcset="/images/v2/art/eyes-sm.webp" media="(max-width: 760px)" />
			<source srcset="/images/v2/art/eyes.avif" type="image/avif" />
			<img src="/images/v2/art/eyes.webp" alt="" loading="lazy" />
		</picture>
	</div>
</div>

<style>
	.beat {
		view-timeline-name: --eyes;
		background: var(--ink);
		border-top: var(--line) solid var(--paper);
	}

	.pin {
		height: 56svh;
		overflow: hidden;
		display: grid;
		place-items: center;
	}

	.eyes {
		width: 100%;
		height: 100%;
	}

	.eyes img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 45%;
	}

	@supports (animation-timeline: view()) {
		@media (prefers-reduced-motion: no-preference) {
			.beat {
				height: 150svh;
			}

			.pin {
				position: sticky;
				top: 0;
				height: 100svh;
			}

			.eyes {
				animation: open linear both;
				animation-timeline: --eyes;
				animation-range: contain 0% contain 45%;
			}

			.eyes img {
				animation: push linear both;
				animation-timeline: --eyes;
				animation-range: contain 0% contain 100%;
			}
		}
	}

	/* closed: a hairline across the middle; open: a wide letterbox stare */
	@keyframes open {
		from {
			clip-path: inset(50% 0 50% 0);
		}
		to {
			clip-path: inset(18% 0 18% 0);
		}
	}

	@keyframes push {
		from {
			scale: 1.25;
		}
		to {
			scale: 1;
		}
	}
</style>
