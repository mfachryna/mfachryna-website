<script lang="ts" module>
	/*
	  The scene library: every background with the figure that stands in it.
	  Backgrounds never contain him; he is a separate cut-out layer, so his
	  face is identical everywhere and he moves at his own depth on scroll.

	  x / bottom / height are fractions of the panel: horizontal centre of
	  the figure, where his feet land, and how tall he stands.
	*/
	export type SceneKey =
		| 'bow'
		| 'desk'
		| 'array'
		| 'run'
		| 'teach'
		| 'trial'
		| 'caravan'
		| 'gate'
		| 'build'
		| 'road'
		| 'veranda'
		| 'farewell';

	type Scene = {
		bg: string;
		fig: string;
		/** width / height of the background image */
		ar: number;
		x: number;
		bottom: number;
		height: number;
		/** mirror the figure so he faces into the scene */
		flip?: boolean;
		alt: string;
	};

	/* Positions are fractions of the background IMAGE (not of the panel),
	   so they hold whatever shape the panel is cropped to. */
	export const SCENES: Record<SceneKey, Scene> = {
		bow: { bg: 'bg-hall', fig: 'f-bow', ar: 16 / 9, x: 0.5, bottom: 0.97, height: 0.62, alt: 'He bows in an empty training hall at dawn, fist pressed into palm.' },
		desk: { bg: 'bg-room', fig: 'f-laptop', ar: 9 / 16, x: 0.5, bottom: 0.86, height: 0.31, alt: 'Late at night he sits on the floor of his room, working on his laptop.' },
		array: { bg: 'bg-array', fig: 'f-kneel', ar: 16 / 9, x: 0.5, bottom: 0.63, height: 0.3, alt: 'He kneels with his palm on a glowing formation of connected circles.' },
		run: { bg: 'bg-ridge', fig: 'f-run', ar: 9 / 16, x: 0.52, bottom: 0.86, height: 0.3, alt: 'He runs along a narrow mountain ridge at dawn.' },
		teach: { bg: 'bg-lecture', fig: 'f-point', ar: 16 / 9, x: 0.24, bottom: 1.03, height: 0.92, alt: 'He teaches in the study pavilion, pointing at a glowing diagram of connected circles.' },
		trial: { bg: 'bg-courtyard', fig: 'f-carry', ar: 16 / 9, x: 0.3, bottom: 0.97, height: 0.5, alt: 'As a junior he carries crates and scrolls across the courtyard.' },
		caravan: { bg: 'bg-pass', fig: 'f-escort', ar: 16 / 9, x: 0.52, bottom: 0.93, height: 0.34, alt: 'He escorts a merchant caravan through a mountain pass, hand on his sword.' },
		gate: { bg: 'bg-gate', fig: 'f-guard', ar: 16 / 9, x: 0.5, bottom: 0.62, height: 0.26, alt: 'He stands guard on the landing before the treasury gate.' },
		build: { bg: 'bg-build', fig: 'f-direct', ar: 16 / 9, x: 0.24, bottom: 0.97, height: 0.46, flip: true, alt: 'He points at the scaffolding, directing the raising of a new stronghold, plan in hand.' },
		road: { bg: 'bg-road', fig: 'f-stand', ar: 16 / 9, x: 0.42, bottom: 0.97, height: 0.46, alt: 'He sets out along a winding mountain road.' },
		veranda: { bg: 'bg-veranda', fig: 'f-write', ar: 9 / 16, x: 0.38, bottom: 0.89, height: 0.26, alt: 'At night on the veranda he kneels by the lantern, writing a reply to a letter.' },
		farewell: { bg: 'bg-farewell', fig: 'f-walk', ar: 1376 / 768, x: 0.47, bottom: 0.97, height: 0.62, alt: 'He walks away down a long mountain road toward new peaks at dusk.' }
	};
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		scene,
		children,
		class: cls = '',
		focus = false
	}: { scene: SceneKey; children?: Snippet; class?: string; focus?: boolean } = $props();

	const s = $derived(SCENES[scene]);
</script>

<!-- One panel: background plane, figure plane, then whatever text the
     caller places on top (narration, speech, job details). -->
<figure class="scene {cls}" style="--ar: {s.ar}">
	<div class="stage" class:focus style="--fx: {s.x}">
	<picture class="bg" aria-hidden="true">
		<source srcset="/images/v2/art/{s.bg}-sm.avif" type="image/avif" media="(max-width: 760px)" />
		<source srcset="/images/v2/art/{s.bg}-sm.webp" media="(max-width: 760px)" />
		<source srcset="/images/v2/art/{s.bg}.avif" type="image/avif" />
		<img src="/images/v2/art/{s.bg}.webp" alt="" loading="lazy" />
	</picture>
	<picture
		class="fig"
		class:flip={s.flip}
		style="--x: {s.x}; --b: {s.bottom}; --h: {s.height}"
	>
		<source srcset="/images/v2/art/{s.fig}-sm.avif" type="image/avif" media="(max-width: 760px)" />
		<source srcset="/images/v2/art/{s.fig}-sm.webp" media="(max-width: 760px)" />
		<source srcset="/images/v2/art/{s.fig}.avif" type="image/avif" />
		<img src="/images/v2/art/{s.fig}.webp" alt={s.alt} loading="lazy" />
	</picture>
	</div>
	{@render children?.()}
</figure>

<style>
	.scene {
		position: relative;
		margin: 0;
		overflow: hidden;
		background: var(--ink);
		container-type: size;
		view-timeline-name: --scene;
	}

	/* The stage has the background image's own aspect ratio and is sized to
	   cover the panel (the same maths as object-fit: cover), so the image
	   and the figure are cropped together and never drift apart. */
	.stage {
		position: absolute;
		left: 50%;
		top: 50%;
		width: max(100cqw, 100cqh * var(--ar));
		height: max(100cqh, 100cqw / var(--ar));
		translate: -50% -50%;
	}

	/* focus: when the panel is narrower than the art, keep HIM in frame
	   (centred on him, never past the image edge) instead of the middle */
	.stage.focus {
		--w: max(100cqw, 100cqh * var(--ar));
		left: clamp(calc(100cqw - var(--w)), calc(50cqw - var(--fx) * var(--w)), 0px);
		translate: 0 -50%;
	}

	.bg,
	.bg img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}

	.bg img {
		object-fit: fill;
	}

	/* The figure is placed by his feet: centred on --x, feet at --b, --h of
	   the panel tall. A soft ink shadow grounds him on the floor. */
	.fig {
		position: absolute;
		left: calc(var(--x) * 100%);
		top: calc(var(--b) * 100%);
		height: calc(var(--h) * 100%);
		width: max-content;
		translate: -50% -100%;
	}

	/* soft ink shadow where his feet meet the ground */
	.fig::after {
		content: '';
		position: absolute;
		left: 14%;
		right: 14%;
		bottom: -2%;
		height: 6%;
		border-radius: 50%;
		background: radial-gradient(closest-side, rgba(0, 0, 0, 0.5), transparent);
		z-index: -1;
	}

	.fig.flip img {
		scale: -1 1;
	}

	/* always his own proportions: the global img max-width would squeeze
	   him once he is wider than the space right of his anchor */
	.fig img {
		display: block;
		height: 100%;
		width: auto;
		max-width: none;
	}

	/* Depth on scroll: the background drifts slower than the panel, the
	   figure a little faster, so he separates from the scene. */
	@supports (animation-timeline: view()) {
		@media (prefers-reduced-motion: no-preference) {
			.bg img {
				scale: 1.12;
				animation: bg-drift linear both;
				animation-timeline: --scene;
			}

			.fig img {
				animation: fig-drift linear both;
				animation-timeline: --scene;
			}
		}
	}

	@keyframes bg-drift {
		from {
			transform: translateY(-5%);
		}
		to {
			transform: translateY(5%);
		}
	}

	@keyframes fig-drift {
		from {
			transform: translateY(6%);
		}
		to {
			transform: translateY(-4%);
		}
	}
</style>
