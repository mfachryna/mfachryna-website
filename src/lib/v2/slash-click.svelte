<script lang="ts">
	/*
	  Every click cuts, drawn like the strike art: a long sweeping blade
	  trail, not a crescent. The shapes are sampled along one curve with a
	  brush-like width profile (a long thin tail, thickest near the head,
	  a sharp tip):
	    - a cyan body with a white-hot core along it,
	    - a thin ink edge on the inner side,
	    - loose cyan brush strands running along it,
	    - a few ink drops flung off the outer edge.
	  It is drawn along the curve head-first and wiped tail-first (~0.45 s).
	  Random angle, length, bend and swing each time. Visual only: never
	  blocks a click; off under reduced motion.
	*/
	import { onMount } from 'svelte';

	type Drop = { x: number; y: number; r: number; dx: number; dy: number };
	type Cut = {
		id: number;
		x: number;
		y: number;
		angle: number;
		flip: number;
		spine: string;
		body: string;
		core: string;
		edge: string;
		strands: string[];
		drops: Drop[];
		maskW: number;
		seed: number;
	};
	type P = { x: number; y: number };

	let cuts = $state<Cut[]>([]);
	let next = 0;

	const rand = (a: number, b: number) => a + Math.random() * (b - a);
	const f1 = (n: number) => n.toFixed(1);

	function makeCut(cx: number, cy: number): Cut {
		const L = rand(105, 150); // length of the sweep
		const B = rand(32, 52); // how much it bends
		const W = rand(4.5, 6.5); // half-width at its thickest
		// the sweep: a cubic curve rising from the tail, turning at the head
		const P0 = { x: -L / 2, y: B * 0.35 };
		const P1 = { x: -L / 6, y: -B * 0.2 };
		const P2 = { x: L / 4, y: -B * 0.75 };
		const P3 = { x: L / 2, y: -B * 0.35 };
		const pt = (t: number): P => {
			const u = 1 - t;
			return {
				x: u * u * u * P0.x + 3 * u * u * t * P1.x + 3 * u * t * t * P2.x + t * t * t * P3.x,
				y: u * u * u * P0.y + 3 * u * u * t * P1.y + 3 * u * t * t * P2.y + t * t * t * P3.y
			};
		};
		const normal = (t: number): P => {
			const a = pt(Math.max(0, t - 0.01));
			const b = pt(Math.min(1, t + 0.01));
			const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
			return { x: -(b.y - a.y) / l, y: (b.x - a.x) / l };
		};
		// brush profile: long thin tail, thickest near 70%, quick sharp tip
		const profile = (t: number) => Math.pow(Math.sin(Math.PI * Math.pow(t, 1.6)), 0.75);

		/* a ribbon along the curve between t0..t1: half-width `w` times the
		   profile, shifted `o` along the normal (negative = inner side) */
		const ribbon = (w: number, o = 0, t0 = 0, t1 = 1, n = 40) => {
			const left: P[] = [];
			const right: P[] = [];
			for (let i = 0; i <= n; i++) {
				const t = t0 + ((t1 - t0) * i) / n;
				const p = pt(t);
				const nm = normal(t);
				const pr = profile(t);
				const a = o * pr + w * pr;
				const b = o * pr - w * pr;
				left.push({ x: p.x + nm.x * a, y: p.y + nm.y * a });
				right.push({ x: p.x + nm.x * b, y: p.y + nm.y * b });
			}
			const pts = [...left, ...right.reverse()];
			return 'M ' + pts.map((q) => `${f1(q.x)} ${f1(q.y)}`).join(' L ') + ' Z';
		};

		const spine =
			'M ' +
			Array.from({ length: 41 }, (_, i) => pt(i / 40))
				.map((q) => `${f1(q.x)} ${f1(q.y)}`)
				.join(' L ');

		const strands = Array.from({ length: 4 }, () => ribbon(rand(0.5, 0.9), rand(-1.5, 1.8) * W, rand(0, 0.25), rand(0.75, 1), 30));

		const drops: Drop[] = Array.from({ length: 6 }, () => {
			const t = rand(0.45, 0.9);
			const p = pt(t);
			const nm = normal(t);
			const out = W * profile(t) + rand(4, 14);
			return { x: p.x + nm.x * out, y: p.y + nm.y * out, r: rand(0.8, 1.7), dx: nm.x * rand(6, 14), dy: nm.y * rand(6, 14) };
		});

		return {
			id: next++,
			x: cx,
			y: cy,
			angle: rand(-180, 180),
			flip: Math.random() < 0.5 ? 1 : -1,
			spine,
			body: ribbon(W),
			core: ribbon(W * 0.45, -W * 0.15),
			edge: ribbon(W * 0.22, -W * 1.05),
			strands,
			drops,
			maskW: W * 7,
			seed: Math.floor(rand(1, 99))
		};
	}

	onMount(() => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const onDown = (e: PointerEvent) => {
			if (e.button !== 0) return;
			const cut = makeCut(e.clientX, e.clientY);
			cuts = [...cuts.slice(-4), cut];
			setTimeout(() => (cuts = cuts.filter((k) => k.id !== cut.id)), 600);
		};
		window.addEventListener('pointerdown', onDown, { passive: true });
		return () => window.removeEventListener('pointerdown', onDown);
	});
</script>

<div class="layer" aria-hidden="true">
	{#each cuts as k (k.id)}
		<svg
			class="cut"
			style="left: {k.x}px; top: {k.y}px; --a: {k.angle}deg; --f: {k.flip}"
			viewBox="-160 -160 320 320"
			width="320"
			height="320"
		>
			<defs>
				<!-- a slight dry-brush edge -->
				<filter id="b{k.id}" x="-10%" y="-10%" width="120%" height="120%">
					<feTurbulence type="fractalNoise" baseFrequency="0.04 0.3" numOctaves="1" seed={k.seed} result="n" />
					<feDisplacementMap in="SourceGraphic" in2="n" scale="2.5" />
				</filter>
				<mask id="m{k.id}" maskUnits="userSpaceOnUse" x="-160" y="-160" width="320" height="320">
					<path class="reveal" d={k.spine} pathLength="1" stroke="#fff" stroke-width={k.maskW} stroke-linecap="round" fill="none" />
				</mask>
			</defs>

			<g mask="url(#m{k.id})" filter="url(#b{k.id})">
				{#each k.strands as d, i (i)}
					<path class="strand" {d} />
				{/each}
				<path class="edge" d={k.edge} />
				<path class="body" d={k.body} />
				<path class="core" d={k.core} />
			</g>
			{#each k.drops as d, i (i)}
				<circle class="drop" cx={d.x} cy={d.y} r={d.r} style="--dx: {d.dx}px; --dy: {d.dy}px; animation-delay: {110 + i * 18}ms" />
			{/each}
		</svg>
	{/each}
</div>

<style>
	.layer {
		position: fixed;
		inset: 0;
		z-index: 300;
		pointer-events: none;
		overflow: hidden;
	}

	.cut {
		position: absolute;
		margin: -160px 0 0 -160px;
		overflow: visible;
		rotate: var(--a);
		scale: var(--f) 1;
	}

	.body,
	.strand {
		fill: #19e3ff;
	}

	.core {
		fill: #fbfaf4;
	}

	/* the ink edge, with a paper rim so it reads on dark pages */
	.edge {
		fill: #0a0a0c;
		stroke: #f1ece2;
		stroke-width: 0.6;
	}

	.drop {
		fill: #0a0a0c;
		stroke: #f1ece2;
		stroke-width: 0.7;
		animation: fling 0.42s ease-out both;
	}

	/* dash 1 gap 1: drawn head-first along the curve, wiped from the tail */
	.reveal {
		stroke-dasharray: 1 1;
		animation: swing 0.46s cubic-bezier(0.3, 0.9, 0.35, 1) both;
	}

	@keyframes swing {
		0% {
			stroke-dashoffset: 1;
		}
		38% {
			stroke-dashoffset: 0;
		}
		100% {
			stroke-dashoffset: -1;
		}
	}

	@keyframes fling {
		0% {
			opacity: 0;
		}
		20% {
			opacity: 1;
			translate: 0 0;
		}
		100% {
			opacity: 0;
			translate: var(--dx) var(--dy);
		}
	}
</style>
