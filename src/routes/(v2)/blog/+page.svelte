<script lang="ts">
	/*
	  The Writings: every post as a panel on a comic page. The newest post
	  on each page gets the big panel; the rest fill the page in pairs.
	*/
	import SEO from '$lib/components/seo.svelte';
	import { t, currentLocale } from '$lib/i18n/store';
	import { localizeBlog, localizeDate } from '$lib/i18n/content';
	import Pager from '$lib/v2/pager.svelte';
	import { reveal } from '$lib/v2/motion';

	let { data } = $props();

	const posts = $derived((data.blogs ?? []).map((b) => localizeBlog(b, $currentLocale)));
</script>

<SEO title="{$t('blog.title')} | Muhammad Fachry Noorchoolish Arif" description={$t('blog.subtitle')} />

<section class="writings ink">
	<picture class="bg" aria-hidden="true">
		<source srcset="/images/v2/art/scriptorium-sm.avif" type="image/avif" media="(max-width: 760px)" />
		<source srcset="/images/v2/art/scriptorium.avif" type="image/avif" />
		<img src="/images/v2/art/scriptorium.webp" alt="" />
	</picture>
	<header class="wrap head top">
		<p class="kicker">{$t('story.chapter').replace('{n}', '5')} · {$t('blog.badge')}</p>
		<h1 class="display">{$t('blog.title')}</h1>
		<p class="sub">{$t('blog.subtitle')}</p>
	</header>

	<div class="wrap">
		{#if posts.length === 0}
			<p class="empty">{data.error ? $t('common.error') : $t('blog.noBlogs')}</p>
		{:else}
			<ol class="page">
				{#each posts as post, i (post.id)}
					<li class:big={i === 0} use:reveal data-reveal="cut" style="--delay: {(i % 3) * 80}ms">
						<a class="panel" href="/blog/{post.slug}">
							<span class="blank display" aria-hidden="true">{post.title.charAt(0)}</span>
							{#if post.imageUrl}
								<span class="art" aria-hidden="true"><img src={post.imageUrl} alt="" loading="lazy" onerror={(e) => (e.currentTarget as HTMLImageElement).remove()} /></span>
							{/if}
							<span class="text">
								<span class="when">
									{localizeDate(post.publishedAt, $currentLocale)}
									{#if post.readingTime}· {post.readingTime} {$t('blog.minRead')}{/if}
								</span>
								<span class="title display">{post.title}</span>
								<span class="narr">{post.excerpt || post.description}</span>
							</span>
						</a>
					</li>
				{/each}
			</ol>
		{/if}

		<Pager page={data.pagination.page} pages={data.pagination.totalPages} base="/blog" />
	</div>
</section>

<style>
	.writings {
		min-height: 100svh;
		padding: calc(var(--nav-h) + clamp(40px, 6vw, 80px)) 0 clamp(64px, 9vw, 120px);
		position: relative;
		isolation: isolate;
	}

	h1 {
		font-size: clamp(44px, 7vw, 104px);
	}

	/* the writer's corner fades into the page below the header */
	.bg {
		position: absolute;
		inset: 0 0 auto;
		height: min(90svh, 820px);
		z-index: -1;
		-webkit-mask-image: linear-gradient(180deg, #000 40%, transparent);
		mask-image: linear-gradient(180deg, #000 40%, transparent);
	}

	.bg img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		filter: brightness(0.38);
	}

	.empty {
		font-size: 19px;
	}

	.page {
		display: grid;
		gap: 14px;
	}

	.panel {
		position: relative;
		display: block;
		height: 100%;
		min-height: 280px;
		overflow: hidden;
		color: var(--paper);
		text-decoration: none;
		border: var(--line) solid var(--paper);
		background: var(--ink);
	}

	/* no cover (or a broken one): the title's first letter, inked large */
	.blank {
		position: absolute;
		top: -0.18em;
		right: 0.04em;
		font-size: clamp(220px, 30vw, 460px);
		line-height: 1;
		color: transparent;
		-webkit-text-stroke: 2px rgba(242, 238, 228, 0.22);
		pointer-events: none;
	}

	.art img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		filter: brightness(0.72);
		transition:
			scale 0.6s var(--ease),
			filter 0.4s;
	}

	.panel::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(180deg, transparent 20%, rgba(10, 10, 12, 0.94) 80%);
	}

	.text {
		position: absolute;
		z-index: 1;
		left: 0;
		right: 0;
		bottom: 0;
		display: grid;
		gap: 8px;
		padding: clamp(16px, 2vw, 26px);
	}

	.when {
		font-family: var(--font-display);
		font-size: 14px;
		color: var(--cyan);
	}

	.title {
		font-size: clamp(22px, 2vw, 30px);
		line-height: 1.1;
	}

	.narr {
		width: fit-content;
		max-width: 56ch;
		padding: 8px 12px;
		background: var(--paper);
		color: var(--ink);
		border: 2px solid var(--ink);
		font-family: var(--font-tale);
		font-weight: 700;
		font-size: 14.5px;
		line-height: 1.45;
		display: -webkit-box;
		-webkit-line-clamp: 3;
		line-clamp: 3;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.panel:hover .art img,
	.panel:focus-visible .art img {
		scale: 1.06;
		filter: brightness(0.9);
	}

	.panel:hover .title,
	.panel:focus-visible .title {
		color: var(--cyan);
	}

	@media (min-width: 900px) {
		.page {
			grid-template-columns: 1fr 1fr;
			grid-auto-rows: 320px;
		}

		.big {
			grid-column: 1 / -1;
			grid-row: span 1;
		}

		.big .panel {
			min-height: 420px;
		}

		.big .title {
			font-size: clamp(32px, 3.4vw, 52px);
		}

		.page:has(.big) {
			grid-template-rows: 440px;
		}
	}
</style>
