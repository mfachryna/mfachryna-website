<script lang="ts">
	/*
	  The Archive: every project, as scrolls hung on the library wall. The
	  screenshot is printed in ink and turns to colour on hover or focus.
	*/
	import SEO from '$lib/components/seo.svelte';
	import { t, currentLocale } from '$lib/i18n/store';
	import { localizeProject } from '$lib/i18n/content';
	import Pager from '$lib/v2/pager.svelte';
	import { reveal } from '$lib/v2/motion';
	import { coverFor, useCover, checkCover } from '$lib/v2/covers';

	let { data } = $props();

	const projects = $derived((data.projects ?? []).map((p) => localizeProject(p, $currentLocale)));
	const offset = $derived((data.pagination.page - 1) * data.pagination.limit);

</script>

<SEO title="{$t('work.title')} | Muhammad Fachry Noorchoolish Arif" description={$t('work.subtitle')} />

<section class="hall ink">
	<picture class="bg" aria-hidden="true">
		<source srcset="/images/v2/art/archives-sm.avif" type="image/avif" media="(max-width: 760px)" />
		<source srcset="/images/v2/art/archives.avif" type="image/avif" />
		<img src="/images/v2/art/archives.webp" alt="" />
	</picture>

	<header class="wrap head top">
		<p class="kicker">{$t('story.chapter').replace('{n}', '4')} · {$t('work.badge')}</p>
		<h1 class="display">{$t('work.title')}</h1>
		<p class="sub">{$t('work.subtitle')}</p>
	</header>

	<div class="wrap">
		{#if projects.length === 0}
			<p class="empty">{data.error ? $t('common.error') : $t('work.noProjects')}</p>
		{:else}
			<ol class="wall">
				{#each projects as p, i (p.id)}
					<li use:reveal data-reveal="rise" style="--delay: {(i % 4) * 70}ms">
						<a class="scroll" href="/projects/{p.id}">
							<span class="paper">
								<span class="blank display" aria-hidden="true">{p.title.charAt(0)}</span>
								{#if true}
									<img class="shot" src={p.thumbnailUrl || p.imageUrl || coverFor(p)} alt="" loading="lazy" onerror={(e) => useCover(e, coverFor(p))} onload={(e) => checkCover(e, coverFor(p))} />
								{/if}
								<span class="tone" aria-hidden="true"></span>
							</span>
							<img class="scroll-art" src="/images/v2/art/scroll-sm.webp" alt="" loading="lazy" aria-hidden="true" />
							<span class="label">
								<span class="no">{String(offset + i + 1).padStart(2, '0')}</span>
								<span class="title display">{p.title}</span>
								{#if p.subtitle}<span class="subt">{p.subtitle}</span>{/if}
							</span>
						</a>
					</li>
				{/each}
			</ol>
		{/if}

		<Pager page={data.pagination.page} pages={data.pagination.totalPages} base="/projects" />
	</div>
</section>

<style>
	.hall {
		position: relative;
		min-height: 100svh;
		padding: calc(var(--nav-h) + clamp(40px, 6vw, 80px)) 0 clamp(64px, 9vw, 120px);
		isolation: isolate;
	}

	.bg {
		position: absolute;
		inset: 0;
		z-index: -1;
	}

	.bg img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		filter: brightness(0.35);
	}

	h1 {
		font-size: clamp(44px, 7vw, 104px);
	}

	.empty {
		font-size: 19px;
	}

	.wall {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
		gap: clamp(28px, 4vw, 48px) clamp(18px, 3vw, 36px);
	}

	/* the scroll art is 800 × 1511; its paper sits at these insets */
	.scroll {
		position: relative;
		display: block;
		aspect-ratio: 800 / 1511;
		color: var(--paper);
		text-decoration: none;
		transition: translate 0.3s var(--ease);
	}

	.scroll:hover,
	.scroll:focus-visible {
		translate: 0 -8px;
	}

	.scroll-art {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}

	.paper {
		position: absolute;
		left: 15.5%;
		right: 15.75%;
		top: 17.07%;
		bottom: 8.41%;
		overflow: hidden;
		background: var(--paper);
	}

	.blank {
		position: absolute;
		inset: 0 0 42% 0;
		display: grid;
		place-items: center;
		font-size: clamp(56px, 6vw, 96px);
		color: var(--ink);
	}

	.shot {
		position: relative;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 0;
		filter: grayscale(1) contrast(1.35) brightness(1.05);
		transition: filter 0.5s var(--ease);
	}

	.tone {
		position: absolute;
		inset: 0;
		background: radial-gradient(circle, rgba(10, 10, 12, 0.35) 0 0.9px, transparent 1.2px) 0 0 / 5px 5px;
		mix-blend-mode: multiply;
		transition: opacity 0.5s var(--ease);
	}

	.scroll:hover .shot,
	.scroll:focus-visible .shot {
		filter: none;
	}

	.scroll:hover .tone,
	.scroll:focus-visible .tone {
		opacity: 0;
	}

	/* the label hangs on the lower paper */
	.label {
		position: absolute;
		left: 15.5%;
		right: 15.75%;
		bottom: 8.41%;
		display: grid;
		gap: 4px;
		padding: 12px 12px 10px;
		background: var(--ink);
	}

	.no {
		font-family: var(--font-display);
		font-size: 14px;
		color: var(--cyan);
	}

	.title {
		font-size: clamp(16px, 1.3vw, 20px);
		line-height: 1.1;
	}

	.subt {
		font-size: 12.5px;
		line-height: 1.35;
		color: var(--muted-on-ink);
	}

	.scroll:hover .title,
	.scroll:focus-visible .title {
		color: var(--cyan);
	}
</style>
