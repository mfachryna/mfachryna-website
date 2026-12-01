<script lang="ts">
	/*
	  The end of the episode, kept slim:
	  1  "To be continued…", then his name painted on in one brush stroke
	     with the 完 ("the end") seal,
	  2  webtoon-style episode buttons: back to the prologue, or on to the
	     next episode (the letter),
	  3  one line of credits: chapters, where to find him, ©.
	*/
	import { t } from '$lib/i18n/store';
	import { env } from '$env/dynamic/public';
	import { EMAIL } from './contact-info';
	import GitHub from '$lib/assets/icons/contacts/github.svelte';
	import LinkedIn from '$lib/assets/icons/contacts/linkedin.svelte';
	import Instagram from '$lib/assets/icons/contacts/instagram.svelte';

	let { resumeUrl = null, showBlogs = false }: { resumeUrl?: string | null; showBlogs?: boolean } =
		$props();

	const year = new Date().getFullYear();

	/* paint the signature once, when it first comes into view */
	let painted = $state(false);
	function paintOnView(node: HTMLElement) {
		const io = new IntersectionObserver(
			([e]) => {
				if (e.isIntersecting) {
					painted = true;
					io.disconnect();
				}
			},
			{ threshold: 0.6 }
		);
		io.observe(node);
		return { destroy: () => io.disconnect() };
	}

	/* the v1 easter egg, carried over: keep clicking the heart */
	const nameLink = env.PUBLIC_NAME_LINK || '';
	const secretLink = env.PUBLIC_SECRET_LINK || '';
	const teases = [
		{ at: 10, text: "You're really clicking that heart... 🤔" },
		{ at: 25, text: "Okay, you're definitely obsessed now! 😅" },
		{ at: 40, text: 'This is getting out of hand! 🤯' },
		{ at: 55, text: 'Almost at the secret... 😈' },
		{ at: 60, text: '🎉 SECRET UNLOCKED! 🎉' }
	];
	let clicks = $state(0);
	let tease = $state('');
	let teaseTimer: ReturnType<typeof setTimeout>;

	function love() {
		clicks++;
		const hit = teases.find((x) => x.at === clicks);
		if (hit) {
			tease = hit.text;
			clearTimeout(teaseTimer);
			teaseTimer = setTimeout(() => (tease = ''), 3000);
		}
		if (clicks === 60) {
			setTimeout(() => {
				if (secretLink) window.open(secretLink, '_blank', 'noopener,noreferrer');
				clicks = 0;
			}, 2000);
		}
	}

	const socials = [
		{ name: 'LinkedIn', href: 'https://www.linkedin.com/in/mfachryna', icon: LinkedIn },
		{ name: 'GitHub', href: 'https://github.com/mfachryna', icon: GitHub },
		{ name: 'Instagram', href: 'https://instagram.com/mfachryna', icon: Instagram }
	];

	const chapters = $derived(
		[
			{ href: '/#about', label: $t('nav.about') },
			{ href: '/#experiences', label: $t('nav.experiences') },
			{ href: '/#work', label: $t('nav.works') },
			showBlogs ? { href: '/#blogs', label: $t('nav.blogs') } : null,
			{ href: '/#contacts', label: $t('nav.contacts') }
		].filter((c) => c !== null)
	);
</script>

<footer class="foot ink">
	<div class="wrap main">
		<!-- 1 · the signature -->
		<div class="sign" class:painted use:paintOnView>
			<p class="caption">{$t('story.toBeContinued')}</p>
			<div class="name-row">
				<a class="name display" href="/#index" aria-label="{$t('hero.name')}, {$t('story.prevEp')}">
					<span class="ink-name">{$t('hero.name')}</span>
					<svg class="stroke" viewBox="0 0 600 40" preserveAspectRatio="none" aria-hidden="true">
						<path d="M6 26 C 90 12, 190 34, 300 22 S 470 10, 594 18" pathLength="1" />
					</svg>
				</a>
				<span class="seal display" aria-hidden="true">完</span>
			</div>
			<p class="credit">{$t('story.credits')} · Muhammad Fachry Noorchoolish Arif</p>
		</div>

		<!-- 2 · episode buttons -->
		<nav class="eps" aria-label="Episodes">
			<a class="ep prev" href="/#index">
				<span class="arr" aria-hidden="true">◀</span>
				<span>{$t('story.prevEp')}</span>
			</a>
			<a class="ep next" href="/#contacts">
				<span class="lab">
					<small>{$t('story.nextEp')}</small>
					<strong class="display">{$t('story.nextEpSub')}</strong>
				</span>
				<span class="arr" aria-hidden="true">▶</span>
			</a>
		</nav>
	</div>

	<!-- 3 · credits line -->
	<div class="wrap line">
		<nav class="chapters" aria-label={$t('story.tocChapters')}>
			{#each chapters as c, i (c.href)}
				<a href={c.href}><span class="n">{String(i + 1).padStart(2, '0')}</span>{c.label}</a>
			{/each}
		</nav>
		<ul class="soc">
			<li>
				<a href="mailto:{EMAIL}" aria-label="Email" title="Email"><span class="mail" aria-hidden="true">✉</span></a>
			</li>
			{#each socials as s (s.name)}
				{@const Icon = s.icon}
				<li>
					<a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.name} title={s.name}>
						<span class="ic"><Icon /></span>
					</a>
				</li>
			{/each}
		</ul>
	</div>

	<div class="wrap legal">
		<span class="made">
			Made with
			<button
				class="heart"
				type="button"
				onclick={love}
				aria-label="Made with love"
				title={clicks > 0 ? `${clicks} clicks` : 'Click me!'}
				style="--grow: {Math.min(clicks, 60) / 60}"
			>
				<span class="h" aria-hidden="true">♥</span>
				{#if clicks > 0}<span class="count" aria-hidden="true">{clicks}</span>{/if}
				{#if clicks >= 10 && clicks < 60}
					<span class="meter" aria-hidden="true"><span style="width: {(clicks / 60) * 100}%"></span></span>
				{/if}
			</button>
			by {#if nameLink}<a href={nameLink}>mfachryna</a>{:else}mfachryna{/if} © {year}
			{#if tease}<span class="tease" role="status">{tease}</span>{/if}
		</span>
		{#if resumeUrl}
			<a href={resumeUrl} target="_blank" rel="noopener noreferrer">{$t('hero.resume')} ↗</a>
		{/if}
		<!-- full page load on purpose: /v1 ships its own stylesheet -->
		<a href="/v1" data-sveltekit-reload>Vol.01 — 2025</a>
	</div>
</footer>

<style>
	.foot {
		position: relative;
		z-index: 1;
		padding-top: clamp(40px, 5vw, 64px);
		border-top: var(--line) solid var(--paper);
	}

	.main {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: 32px 48px;
	}

	/* ---------- 1 · signature ---------- */
	.name-row {
		display: flex;
		align-items: center;
		gap: 18px;
		margin-top: 12px;
	}

	.name {
		position: relative;
		display: inline-block;
		padding-bottom: 10px;
		color: var(--paper);
		text-decoration: none;
	}

	.ink-name {
		display: block;
		font-size: clamp(52px, 6.4vw, 92px);
		line-height: 0.95;
	}

	.stroke {
		position: absolute;
		left: -2%;
		bottom: -2px;
		width: 104%;
		height: 0.42em;
		overflow: visible;
		font-size: clamp(52px, 6.4vw, 92px);
	}

	.stroke path {
		fill: none;
		stroke: var(--cyan);
		stroke-width: 7;
		stroke-linecap: round;
		vector-effect: non-scaling-stroke;
		stroke-dasharray: 1;
	}

	.seal {
		display: grid;
		place-items: center;
		width: clamp(46px, 4.6vw, 62px);
		aspect-ratio: 1;
		background: var(--cyan);
		color: var(--ink);
		font-size: clamp(28px, 2.8vw, 38px);
		line-height: 1;
		rotate: 8deg;
		box-shadow:
			0 0 0 3px var(--ink),
			0 0 0 5px var(--cyan);
	}

	.credit {
		margin-top: 14px;
		font-family: var(--font-tale);
		font-size: 15px;
		color: var(--muted-on-ink);
	}

	/* painted on as the footer comes into view */
	@media (prefers-reduced-motion: no-preference) {
		@media (scripting: enabled) {
			.sign:not(.painted) .ink-name {
				clip-path: inset(-20% 100% -30% -5%);
			}

			.sign:not(.painted) .stroke path {
				stroke-dashoffset: 1;
			}

			.sign:not(.painted) .seal {
				opacity: 0;
			}

			.painted .ink-name {
				animation: paint 0.9s cubic-bezier(0.6, 0, 0.3, 1) both;
			}

			.painted .stroke path {
				animation: draw 0.6s 0.55s cubic-bezier(0.6, 0, 0.3, 1) both;
			}

			.painted .seal {
				animation: press 0.4s 1s cubic-bezier(0.3, 1.4, 0.5, 1) both;
			}
		}
	}

	@keyframes paint {
		from {
			clip-path: inset(-20% 100% -30% -5%);
		}
		to {
			clip-path: inset(-20% -10% -30% -5%);
		}
	}

	@keyframes draw {
		from {
			stroke-dashoffset: 1;
		}
		to {
			stroke-dashoffset: 0;
		}
	}

	@keyframes press {
		0% {
			scale: 2;
			opacity: 0;
			rotate: -16deg;
		}
		60% {
			opacity: 1;
		}
		100% {
			scale: 1;
			rotate: 8deg;
		}
	}

	/* ---------- 2 · episode buttons ---------- */
	.eps {
		display: flex;
		flex-wrap: wrap;
		align-items: stretch;
		gap: 12px;
	}

	.ep {
		display: flex;
		align-items: center;
		gap: 14px;
		min-height: 64px;
		padding: 10px 20px;
		border: var(--line) solid var(--paper);
		color: var(--paper);
		text-decoration: none;
		transition:
			background 0.25s var(--ease),
			color 0.25s var(--ease),
			translate 0.25s var(--ease);
	}

	.prev {
		font-size: 15px;
		color: var(--muted-on-ink);
		border-color: #3a3a42;
	}

	.prev:hover,
	.prev:focus-visible {
		color: var(--paper);
		border-color: var(--paper);
	}

	.next {
		background: var(--cyan);
		border-color: var(--cyan);
		color: var(--ink);
		box-shadow: 5px 5px 0 var(--paper);
	}

	.next:hover,
	.next:focus-visible {
		translate: -2px -2px;
		box-shadow: 7px 7px 0 var(--paper);
	}

	.lab {
		display: grid;
	}

	.lab small {
		font-size: 12.5px;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

	.lab strong {
		font-size: 22px;
		font-weight: 400;
		line-height: 1.1;
	}

	.arr {
		font-size: 14px;
	}

	/* ---------- 3 · credits line ---------- */
	.line {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 14px 32px;
		margin-top: clamp(32px, 4vw, 48px);
		padding-top: 20px;
		border-top: 1.5px solid #2c2c32;
	}

	.chapters {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 24px;
	}

	.chapters a {
		display: inline-flex;
		gap: 8px;
		align-items: baseline;
		padding: 8px 0;
		color: var(--paper);
		text-decoration: none;
		background: linear-gradient(var(--cyan), var(--cyan)) 0 100% / 0 2px no-repeat;
		transition: background-size 0.3s var(--ease);
	}

	.chapters a:hover,
	.chapters a:focus-visible {
		background-size: 100% 2px;
	}

	.n {
		font-family: var(--font-display);
		font-size: 12px;
		color: var(--muted-on-ink);
	}

	.soc {
		display: flex;
		gap: 8px;
	}

	.soc a {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border: 2px solid #3a3a42;
		color: var(--paper);
		transition:
			border-color 0.25s var(--ease),
			color 0.25s var(--ease);
	}

	.soc a:hover,
	.soc a:focus-visible {
		border-color: var(--cyan);
		color: var(--cyan);
	}

	.ic {
		display: block;
		width: 19px;
		height: 19px;
	}

	.mail {
		font-size: 19px;
		line-height: 1;
	}

	.legal {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 24px;
		padding-block: 16px 24px;
		font-size: 13.5px;
		color: var(--muted-on-ink);
	}

	.legal a {
		color: var(--muted-on-ink);
	}

	.legal a:hover {
		color: var(--cyan);
	}

	/* ---------- the easter egg ---------- */
	.made {
		position: relative;
		display: inline-flex;
		align-items: center;
		gap: 6px;
	}

	.heart {
		position: relative;
		display: inline-grid;
		place-items: center;
		min-width: 28px;
		min-height: 28px;
		padding: 0;
		border: 0;
		background: none;
		color: var(--cyan);
		cursor: var(--hot, pointer);
	}

	.h {
		display: block;
		font-size: calc(16px + var(--grow) * 18px);
		line-height: 1;
		transition: scale 0.15s var(--ease), font-size 0.2s var(--ease);
	}

	.heart:hover .h {
		scale: 1.2;
	}

	.heart:active .h {
		scale: 0.85;
	}

	.count {
		position: absolute;
		top: -8px;
		right: -10px;
		min-width: 18px;
		padding: 1px 4px;
		background: var(--cyan);
		color: var(--ink);
		font-family: var(--font-display);
		font-size: 11px;
		line-height: 1.3;
		rotate: 8deg;
	}

	.meter {
		position: absolute;
		left: 50%;
		bottom: -6px;
		width: 30px;
		height: 2px;
		translate: -50% 0;
		background: #2c2c32;
	}

	.meter span {
		display: block;
		height: 100%;
		background: var(--cyan);
	}

	/* the tease, as a speech bubble above the heart */
	.tease {
		position: absolute;
		bottom: calc(100% + 14px);
		left: 0;
		padding: 8px 14px;
		background: #fff;
		color: var(--ink);
		border: var(--line) solid var(--ink);
		border-radius: 20px;
		font-family: var(--font-bubble);
		font-size: 18px;
		letter-spacing: 0.03em;
		white-space: nowrap;
		animation: pop 0.25s var(--ease) both;
	}

	@keyframes pop {
		from {
			scale: 0.6;
			opacity: 0;
		}
	}

	@media (max-width: 760px) {
		.eps {
			width: 100%;
		}

		.ep {
			flex: 1 1 auto;
		}

		.next {
			justify-content: space-between;
		}

		/* keep clear of the fixed ✉ button */
		.legal {
			padding-inline-end: 84px;
		}
	}
</style>
