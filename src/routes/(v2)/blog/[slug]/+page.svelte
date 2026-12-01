<script lang="ts">
	/*
	  One post: a title panel over the library pillars, then the text on a
	  paper page with the facts and contents on a rail beside it.
	*/
	import { page } from '$app/state';
	import SEO from '$lib/components/seo.svelte';
	import { t, currentLocale } from '$lib/i18n/store';
	import { localizeBlog, localizeDate } from '$lib/i18n/content';
	import '$lib/v2/article.css';

	let { data } = $props();

	const post = $derived(localizeBlog(data.blog, $currentLocale));
	const toc = $derived((data.tocs?.[$currentLocale] ?? data.tocs?.en ?? data.toc) ?? []);
	const tags = $derived(((data.blog.tags as { id: number; name: string }[] | undefined) ?? []).map((x) => x.name));

	const structuredData = $derived({
		'@context': 'https://schema.org',
		'@type': 'BlogPosting',
		headline: post.title,
		description: post.description,
		datePublished: post.publishedAt,
		dateModified: post.updatedAt ?? post.publishedAt,
		mainEntityOfPage: page.url.href,
		author: { '@type': 'Person', name: 'Muhammad Fachry Noorchoolish Arif' }
	});
</script>

<SEO
	title="{post.title} | Muhammad Fachry's Blog"
	description={post.description}
	url={page.url.href}
	type="article"
	{structuredData}
/>

<article class="post ink">
	<header class="cover">
		<picture class="art" aria-hidden="true">
			<source srcset="/images/v2/art/pillars.avif" type="image/avif" />
			<img src="/images/v2/art/pillars.webp" alt="" />
		</picture>
		<div class="wrap cover-text">
			<a class="back" href="/blog">← {$t('blog.backToAll')}</a>
			<h1 class="display">{post.title}</h1>
			{#if post.description}<p class="caption lead">{post.description}</p>{/if}
		</div>
	</header>

	<div class="wrap body">
		<aside class="rail">
			<dl>
				{#if post.publishedAt}
					<div>
						<dt>{$t('blog.published')}</dt>
						<dd>
							<time datetime={new Date(post.publishedAt).toISOString()}>
								{localizeDate(post.publishedAt, $currentLocale)}
							</time>
						</dd>
					</div>
				{/if}
				{#if post.readingTime}
					<div>
						<dt>{$t('blog.reading')}</dt>
						<dd>{post.readingTime} {$t('blog.minRead')}</dd>
					</div>
				{/if}
				{#if tags.length}
					<div>
						<dt>{$t('blog.topics')}</dt>
						<dd class="stamps">{#each tags as tag (tag)}<span class="chip">{tag}</span>{/each}</dd>
					</div>
				{/if}
			</dl>

			{#if toc.length > 1}
				<nav class="toc" aria-label={$t('blog.onThisPage')}>
					<p class="toc-h">{$t('blog.onThisPage')}</p>
					<ol>
						{#each toc as item (item.id)}
							<li class:sub={item.level === 3}><a href="#{item.id}">{item.text}</a></li>
						{/each}
					</ol>
				</nav>
			{/if}
		</aside>

		<div class="paper sheet">
			{#if post.content}
				<div class="article">{@html post.content}</div>
			{:else}
				<p class="article">{$t('blog.noContent')} {$t('blog.checkBackSoon')}</p>
			{/if}
		</div>
	</div>

	<p class="wrap end"><a class="btn btn--line" href="/blog">← {$t('blog.backToAll')}</a></p>
</article>

<style>
	.post {
		padding-bottom: clamp(64px, 9vw, 120px);
	}

	.cover {
		position: relative;
		display: grid;
		align-items: end;
		min-height: min(70svh, 620px);
		padding: calc(var(--nav-h) + 32px) 0 clamp(28px, 4vw, 48px);
		overflow: hidden;
		border-bottom: var(--line) solid var(--paper);
	}

	.art img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		filter: brightness(0.45);
	}

	.cover-text {
		position: relative;
		display: grid;
		gap: 16px;
		justify-items: start;
	}

	.back {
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
		max-width: 22ch;
		font-size: clamp(36px, 5.4vw, 80px);
		text-shadow: 0 3px 0 var(--ink);
	}

	.lead {
		max-width: 60ch;
		font-size: clamp(16px, 1.4vw, 19px);
	}

	.body {
		display: grid;
		gap: clamp(24px, 4vw, 48px);
		margin-top: clamp(32px, 5vw, 64px);
	}

	dl {
		display: flex;
		flex-wrap: wrap;
		gap: 16px 28px;
		margin: 0;
	}

	dt {
		font-family: var(--font-display);
		font-size: 13px;
		color: var(--cyan);
	}

	dd {
		margin: 4px 0 0;
	}

	.stamps {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	.toc {
		display: none;
	}

	.sheet {
		min-width: 0;
		padding: clamp(24px, 4vw, 56px);
		border: 2px solid var(--ink);
		box-shadow: 10px 10px 0 #000;
	}

	.end {
		margin-top: clamp(32px, 5vw, 56px);
	}

	@media (min-width: 1000px) {
		.body {
			grid-template-columns: 220px minmax(0, 820px);
			justify-content: center;
			align-items: start;
		}

		.rail {
			position: sticky;
			top: calc(var(--nav-h) + 32px);
		}

		dl {
			display: grid;
		}

		.toc {
			display: block;
			margin-top: 28px;
			padding-top: 18px;
			border-top: 2px solid var(--paper);
		}

		.toc-h {
			font-family: var(--font-display);
			font-size: 13px;
			color: var(--cyan);
			margin-bottom: 8px;
		}

		.toc ol {
			display: grid;
			gap: 8px;
		}

		.toc a {
			font-size: 14px;
			color: var(--muted-on-ink);
			text-decoration: none;
		}

		.toc a:hover {
			color: var(--paper);
		}

		.toc .sub {
			padding-left: 12px;
		}
	}
</style>
