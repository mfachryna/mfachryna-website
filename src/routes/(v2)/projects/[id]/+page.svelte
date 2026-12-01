<script lang="ts">
	/*
	  One project, told as a scroll unrolled on the desk: the screenshot is
	  the opening panel, the write-up is the page, the gallery is the panels
	  that follow.
	*/
	import { page } from '$app/state';
	import SEO from '$lib/components/seo.svelte';
	import { t, currentLocale } from '$lib/i18n/store';
	import { localizeProject } from '$lib/i18n/content';
	import { reveal } from '$lib/v2/motion';
	import '$lib/v2/article.css';
	import { coverFor, useCover, checkCover } from '$lib/v2/covers';

	let { data } = $props();

	const p = $derived(localizeProject(data.project, $currentLocale));
	const gallery = $derived(((data.project.images as string[] | undefined) ?? []).filter(Boolean));
	const tags = $derived((p.tags ?? []).map((tag) => (typeof tag === 'string' ? tag : tag.name)));
</script>

<SEO
	title="{p.title} | Muhammad Fachry Noorchoolish Arif"
	description={p.description}
	image={p.imageUrl || undefined}
	url={page.url.href}
	type="article"
/>

<article class="project ink">
	<div class="wrap">
		<a class="back" href="/projects">← {$t('work.title')}</a>

		<header class="head top">
			{#if p.featured}<p class="kicker">{$t('work.featured')}</p>{/if}
			<h1 class="display">{p.title}</h1>
			{#if p.subtitle}<p class="sub">{p.subtitle}</p>{/if}
		</header>

		<div class="facts">
			{#if tags.length}
				<ul class="stamps">
					{#each tags as tag (tag)}<li class="chip">{tag}</li>{/each}
				</ul>
			{/if}
			<p class="links">
				{#if p.liveUrl}
					<a class="btn" href={p.liveUrl} target="_blank" rel="noopener noreferrer">{$t('work.liveDemo')} ↗</a>
				{/if}
				{#if p.githubUrl}
					<a class="btn btn--line" href={p.githubUrl} target="_blank" rel="noopener noreferrer">{$t('work.github')} ↗</a>
				{/if}
			</p>
		</div>
	</div>

	{#if true}
		<figure class="wrap shot" use:reveal data-reveal="cut">
			<img src={p.imageUrl || coverFor(p, false)} alt={p.title} onerror={(e) => useCover(e, coverFor(p, false))} onload={(e) => checkCover(e, coverFor(p, false))} />
		</figure>
	{/if}

	<div class="wrap sheet-wrap">
		<div class="paper sheet">
			{#if p.description}<p class="lead">{p.description}</p>{/if}
			{#if p.content}
				<div class="article">{@html p.content}</div>
			{/if}
		</div>

		{#if gallery.length}
			<ul class="gallery">
				{#each gallery as src, i (src)}
					<li use:reveal data-reveal="cut" style="--delay: {(i % 3) * 80}ms">
						<img {src} alt="{p.title}, image {i + 1}" loading="lazy" />
					</li>
				{/each}
			</ul>
		{/if}

		<p class="end"><a class="btn btn--line" href="/projects">← {$t('work.title')}</a></p>
	</div>
</article>

<style>
	.project {
		padding: calc(var(--nav-h) + clamp(28px, 4vw, 56px)) 0 clamp(64px, 9vw, 120px);
	}

	.back {
		display: inline-block;
		margin-bottom: 24px;
		padding: 6px 0;
		font-family: var(--font-display);
		text-decoration: none;
		border-bottom: 2px solid var(--paper);
	}

	.back:hover {
		color: var(--cyan);
		border-color: var(--cyan);
	}

	h1 {
		font-size: clamp(40px, 6vw, 88px);
	}

	.facts {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		margin-bottom: clamp(24px, 3vw, 40px);
	}

	.stamps {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		color: var(--muted-on-ink);
	}

	.links {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
	}

	.shot {
		margin-block: 0 clamp(24px, 3vw, 40px);
	}

	.shot img {
		width: 100%;
		max-height: 80svh;
		object-fit: cover;
		object-position: 50% 0;
		border: var(--line) solid var(--paper);
	}

	.sheet-wrap {
		max-width: 920px;
	}

	.sheet {
		padding: clamp(24px, 4vw, 56px);
		border: 2px solid var(--ink);
		box-shadow: 10px 10px 0 #000;
	}

	.lead {
		font-family: var(--font-tale);
		font-weight: 700;
		font-size: clamp(19px, 1.6vw, 22px);
		line-height: 1.6;
		margin-bottom: 1.4em;
	}

	.gallery {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
		gap: 14px;
		margin-top: clamp(28px, 4vw, 48px);
	}

	.gallery img {
		width: 100%;
		aspect-ratio: 16 / 10;
		object-fit: cover;
		border: var(--line) solid var(--paper);
	}

	.end {
		margin-top: clamp(32px, 5vw, 56px);
	}
</style>
