<script lang="ts">
	/*
	  Always within reach: a seal in the corner that opens a small card with
	  email, social links and a jump to the letter. On every page, on every
	  screen size; Escape or a click outside closes it.
	*/
	import { onMount } from 'svelte';
	import { t } from '$lib/i18n/store';
	import GitHub from '$lib/assets/icons/contacts/github.svelte';
	import LinkedIn from '$lib/assets/icons/contacts/linkedin.svelte';
	import Instagram from '$lib/assets/icons/contacts/instagram.svelte';
	import { EMAIL } from './contact-info';

	let open = $state(false);
	let copied = $state(false);
	let root: HTMLElement;

	const links = [
		{ name: 'LinkedIn', href: 'https://www.linkedin.com/in/mfachryna', icon: LinkedIn },
		{ name: 'GitHub', href: 'https://github.com/mfachryna', icon: GitHub },
		{ name: 'Instagram', href: 'https://instagram.com/mfachryna', icon: Instagram }
	];

	async function copy() {
		try {
			await navigator.clipboard.writeText(EMAIL);
			copied = true;
			setTimeout(() => (copied = false), 1800);
		} catch {
			/* clipboard blocked: the mailto link still works */
		}
	}

	onMount(() => {
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') open = false;
		};
		const onDown = (e: PointerEvent) => {
			if (open && !root.contains(e.target as Node)) open = false;
		};
		window.addEventListener('keydown', onKey);
		window.addEventListener('pointerdown', onDown);
		return () => {
			window.removeEventListener('keydown', onKey);
			window.removeEventListener('pointerdown', onDown);
		};
	});
</script>

<div class="reach" bind:this={root}>
	{#if open}
		<div class="card" id="reach-card" role="dialog" aria-label={$t('contact.badge')}>
			<p class="h">{$t('contact.badge')}</p>

			<a class="mail" href="mailto:{EMAIL}">{EMAIL}</a>
			<button class="copy" type="button" onclick={copy}>{copied ? '✓ Copied' : 'Copy email'}</button>

			<ul class="soc">
				{#each links as link (link.name)}
					{@const Icon = link.icon}
					<li>
						<a href={link.href} target="_blank" rel="noopener noreferrer" aria-label={link.name} title={link.name}>
							<span class="ic"><Icon /></span>
						</a>
					</li>
				{/each}
			</ul>

			<a class="btn letter" href="/#contacts" onclick={() => (open = false)}>{$t('hero.letsConnect')} →</a>
		</div>
	{/if}

	<button
		class="seal"
		type="button"
		aria-expanded={open}
		aria-controls="reach-card"
		onclick={() => (open = !open)}
	>
		<span aria-hidden="true">{open ? '✕' : '✉'}</span>
		<span class="sr-only">{$t('contact.badge')}</span>
	</button>
</div>

<style>
	.reach {
		position: fixed;
		right: clamp(14px, 2.4vw, 28px);
		bottom: clamp(14px, 2.4vw, 28px);
		z-index: 150;
		display: grid;
		justify-items: end;
		gap: 12px;
	}

	.seal {
		display: grid;
		place-items: center;
		width: 58px;
		height: 58px;
		border: var(--line) solid var(--ink);
		outline: 2px solid var(--cyan);
		outline-offset: 3px;
		background: var(--cyan);
		color: var(--ink);
		font-size: 24px;
		line-height: 1;
		cursor: var(--hot, pointer);
		rotate: -6deg;
		box-shadow: 4px 4px 0 var(--ink);
		transition:
			rotate 0.2s var(--ease),
			scale 0.2s var(--ease);
	}

	.seal:hover {
		rotate: 0deg;
		scale: 1.06;
	}

	.card {
		display: grid;
		gap: 10px;
		width: min(300px, calc(100vw - 28px));
		padding: 18px;
		background: var(--paper);
		color: var(--ink);
		border: var(--line) solid var(--ink);
		box-shadow: 8px 8px 0 #000;
		animation: unroll 0.3s var(--ease) both;
	}

	@keyframes unroll {
		from {
			clip-path: inset(100% 0 0 0);
		}
		to {
			clip-path: inset(0 0 0 0);
		}
	}

	.h {
		font-family: var(--font-display);
		font-size: 15px;
		color: var(--cyan-ink);
	}

	.mail {
		font-family: var(--font-tale);
		font-weight: 700;
		font-size: 17px;
		word-break: break-all;
		color: var(--ink);
	}

	.copy {
		justify-self: start;
		min-height: 34px;
		padding: 4px 12px;
		border: 2px solid var(--ink);
		background: none;
		font-family: var(--font-display);
		font-size: 14px;
		cursor: var(--hot, pointer);
	}

	.copy:hover {
		background: var(--ink);
		color: var(--paper);
	}

	.soc {
		display: flex;
		gap: 10px;
		padding-top: 10px;
		border-top: 1.5px solid var(--ink);
	}

	.soc a {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border: 2px solid var(--ink);
		color: var(--ink);
	}

	.soc a:hover {
		background: var(--ink);
		color: var(--paper);
	}

	.ic {
		display: block;
		width: 20px;
		height: 20px;
	}

	.letter {
		justify-content: center;
		margin-top: 4px;
	}

	@media (prefers-reduced-motion: reduce) {
		.card {
			animation: none;
		}
	}
</style>
