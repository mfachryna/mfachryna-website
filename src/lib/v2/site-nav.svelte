<script lang="ts">
	/* Same destinations as the original navbar: About, Experiences, Works,
	   Blogs, Contacts, the resume link and the language switcher.
	   Transparent over the hero, a solid ink bar after it. */
	import { onMount } from 'svelte';
	import { t, currentLocale, setLocale, AVAILABLE_LOCALES } from '$lib/i18n/store';

	let { resumeUrl = null, showBlogs = false }: { resumeUrl?: string | null; showBlogs?: boolean } =
		$props();

	const links = $derived(
		[
			{ id: 'about', label: $t('nav.about') },
			{ id: 'experiences', label: $t('nav.experiences') },
			{ id: 'work', label: $t('nav.works') },
			{ id: 'blogs', label: $t('nav.blogs'), hidden: !showBlogs },
			{ id: 'contacts', label: $t('nav.contacts') }
		].filter((l) => !l.hidden)
	);

	let active = $state('');
	let solid = $state(false);
	let open = $state(false);
	let langOpen = $state(false);

	onMount(() => {
		let queued = false;
		const update = () => {
			queued = false;
			solid = window.scrollY > window.innerHeight * 0.6;
			let current = '';
			for (const l of links) {
				const el = document.getElementById(l.id);
				if (el && el.getBoundingClientRect().top < window.innerHeight * 0.35) current = l.id;
			}
			active = current;
		};
		const onScroll = () => {
			if (!queued) {
				queued = true;
				requestAnimationFrame(update);
			}
		};
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				open = false;
				langOpen = false;
			}
		};
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('keydown', onKey);
		update();
		return () => {
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('keydown', onKey);
		};
	});
</script>

<header class="nav" class:solid={solid || open}>
	<div class="bar wrap">
		<a class="logo display" href="/#index">{$t('hero.name')}</a>

		<nav class="links" aria-label={$t('common.portfolio')}>
			{#each links as link (link.id)}
				<a
					href="/#{link.id}"
					class:active={active === link.id}
					aria-current={active === link.id ? 'true' : undefined}>{link.label}</a
				>
			{/each}
		</nav>

		<div class="tools">
			<div class="lang">
				<button
					type="button"
					class="mono square"
					aria-haspopup="true"
					aria-expanded={langOpen}
					aria-label={$t('common.selectLanguage')}
					onclick={() => (langOpen = !langOpen)}>{$currentLocale.toUpperCase()}</button
				>
				{#if langOpen}
					<ul class="langlist">
						{#each AVAILABLE_LOCALES as loc (loc.code)}
							<li>
								<button
									type="button"
									class:on={loc.code === $currentLocale}
									lang={loc.code}
									onclick={() => {
										setLocale(loc.code);
										langOpen = false;
									}}>{loc.native}</button
								>
							</li>
						{/each}
					</ul>
				{/if}
			</div>

			{#if resumeUrl}
				<a class="resume display" href={resumeUrl} target="_blank" rel="noopener noreferrer"
					>{$t('hero.resume')}</a
				>
			{/if}

			<button
				class="mono square menu"
				type="button"
				aria-expanded={open}
				aria-controls="nav-sheet"
				onclick={() => (open = !open)}
			>
				<span aria-hidden="true">{open ? '✕' : '☰'}</span><span class="sr-only">Menu</span>
			</button>
		</div>
	</div>

	{#if open}
		<nav id="nav-sheet" class="sheet" aria-label="Menu">
			{#each links as link, i (link.id)}
				<a href="/#{link.id}" class="display" onclick={() => (open = false)}>
					<span class="mono" aria-hidden="true">0{i + 1}</span>{link.label}
				</a>
			{/each}
		</nav>
	{/if}
</header>

<style>
	.nav {
		position: fixed;
		inset: 0 0 auto 0;
		z-index: 100;
		border-bottom: var(--line) solid transparent;
		transition:
			background-color 0.25s,
			border-color 0.25s;
	}

	.nav.solid {
		background: var(--ink);
		border-bottom-color: var(--paper);
	}

	.bar {
		display: flex;
		align-items: center;
		gap: clamp(12px, 2.4vw, 28px);
		height: var(--nav-h);
	}

	.logo {
		font-size: 28px;
		line-height: 1;
		color: var(--paper);
		text-decoration: none;
	}

	.links {
		display: none;
		gap: 6px;
		margin-inline: auto;
	}

	.links a {
		padding: 8px 12px;
		font-size: 15px;
		font-weight: 600;
		text-decoration: none;
		color: var(--paper);
		border-bottom: var(--line) solid transparent;
	}

	.links a:hover,
	.links a.active {
		border-bottom-color: var(--cyan);
	}

	.tools {
		display: flex;
		align-items: center;
		gap: 10px;
		margin-inline-start: auto;
	}

	.lang {
		position: relative;
	}

	.square {
		min-width: 44px;
		min-height: 40px;
		padding: 0 10px;
		border: 2px solid var(--paper);
		background: var(--ink);
		color: var(--paper);
		cursor: var(--hot, pointer);
	}

	.square:hover {
		background: var(--paper);
		color: var(--ink);
	}

	.langlist {
		position: absolute;
		inset-inline-end: 0;
		top: calc(100% + 6px);
		min-width: 190px;
		border: 2px solid var(--paper);
		background: var(--ink);
	}

	.langlist button {
		width: 100%;
		min-height: 42px;
		padding: 8px 12px;
		border: 0;
		background: none;
		text-align: start;
		cursor: var(--hot, pointer);
	}

	.langlist button:hover,
	.langlist button.on {
		background: var(--cyan);
		color: var(--ink);
	}

	.resume {
		padding: 10px 16px 8px;
		background: var(--cyan);
		color: var(--ink);
		font-size: 17px;
		letter-spacing: 0.06em;
		line-height: 1;
		text-decoration: none;
		white-space: nowrap;
	}

	.resume:hover {
		background: var(--paper);
	}

	.sheet {
		display: grid;
		background: var(--ink);
		border-top: 2px solid var(--paper);
		max-height: calc(100dvh - var(--nav-h));
		overflow-y: auto;
	}

	.sheet a {
		display: flex;
		align-items: baseline;
		gap: 14px;
		padding: 16px clamp(16px, 4vw, 56px);
		font-size: 34px;
		text-decoration: none;
		border-bottom: 1px solid #2a2a30;
	}

	.sheet .mono {
		color: var(--cyan);
	}

	.sheet a:hover,
	.sheet a:focus-visible {
		background: var(--paper);
		color: var(--ink);
	}

	@media (min-width: 900px) {
		.links {
			display: flex;
		}

		.tools {
			margin-inline-start: 0;
		}

		.menu,
		.sheet {
			display: none;
		}
	}
</style>
