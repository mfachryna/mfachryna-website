<script lang="ts">
	/*
	  Chapter 5: The Writings. Blogs from /api/blogs, shown only when the
	  BLOGS flag is on, exactly like the original.

	  The latest posts are laid out as one comic page: every post is a panel
	  cut from a scene, its title set as lettering over the art and its
	  summary in a narration box. The first post gets the big panel. The
	  gutters are slanted, and each panel is cut open as it scrolls in.
	*/
	import { t, currentLocale } from '$lib/i18n/store';
	import { localizeBlog, localizeDate } from '$lib/i18n/content';
	import type { BlogWithTags } from '$lib/types/blog';
	import DataSection from './data-section.svelte';
	import { reveal } from './motion';
	import { demoBlogs } from './demo-data';
</script>

<section id="blogs" class="ink sec" aria-labelledby="blog-title">
	<header class="wrap head">
		<p class="kicker">{$t('story.chapter').replace('{n}', '5')} · {$t('blog.badge')}</p>
		<h2 id="blog-title" class="display">{$t('blog.title')}</h2>
		<p class="sub">{$t('blog.subtitle')}</p>
	</header>

	<div class="wrap">
		<DataSection endpoint="/api/blogs?limit=4" pick="blogs" reserve="640px" empty={$t('blog.noBlogs')} demo={demoBlogs as unknown as BlogWithTags[]}>
			{#snippet children(items: BlogWithTags[])}
				<ol class="page" class:single={items.length === 1}>
					{#each items.slice(0, 4) as raw, i (raw.id)}
						{@const post = localizeBlog(raw, $currentLocale)}
						<li class="cell c{i}" use:reveal data-reveal="cut" style="--delay: {i * 90}ms">
							<a class="panel" href="/blog/{post.slug}">
								<span class="blank display" aria-hidden="true">{post.title.charAt(0)}</span>
								{#if post.imageUrl}
									<span class="art" aria-hidden="true"><img src={post.imageUrl} alt="" loading="lazy" onerror={(e) => (e.currentTarget as HTMLImageElement).remove()} /></span>
								{/if}
								<span class="no" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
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
				<p class="all">
					<a class="btn btn--line" href="/blog">{$t('blog.viewAll')} →</a>
				</p>
			{/snippet}
		</DataSection>
	</div>
</section>

<style>
	.sec {
		padding: clamp(72px, 10vw, 140px) 0;
		border-top: var(--line) solid var(--paper);
	}

	.page {
		display: grid;
		gap: 12px;
	}

	.panel {
		position: relative;
		display: block;
		height: 100%;
		min-height: 300px;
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
		transition:
			scale 0.6s var(--ease),
			filter 0.4s;
		filter: brightness(0.75);
	}

	/* ink falls over the lower half so the lettering stays readable */
	.panel::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(180deg, transparent 25%, rgba(10, 10, 12, 0.92) 78%);
	}

	.no {
		position: absolute;
		z-index: 1;
		top: 12px;
		left: 12px;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border: var(--line) solid var(--cyan);
		color: var(--cyan);
		background: rgba(10, 10, 12, 0.6);
		font-family: var(--font-display);
		font-size: 18px;
		rotate: -4deg;
	}

	.text {
		position: absolute;
		z-index: 1;
		left: 0;
		right: 0;
		bottom: 0;
		display: grid;
		gap: 8px;
		padding: clamp(16px, 2vw, 24px);
	}

	.when {
		font-family: var(--font-display);
		font-size: 14px;
		color: var(--cyan);
	}

	.title {
		font-size: clamp(22px, 2.2vw, 30px);
		line-height: 1.1;
		text-shadow: 0 2px 0 var(--ink);
	}

	/* the summary is a narration box */
	.narr {
		width: fit-content;
		max-width: 52ch;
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

	.all {
		margin-top: clamp(28px, 4vw, 44px);
	}

	/* ---------- wide screens: a real comic page ---------- */
	@media (min-width: 900px) {
		.page {
			grid-template-columns: 1.25fr 1fr 1fr;
			grid-template-rows: 300px 300px;
			gap: 14px;
		}

		/* the latest post is the big panel */
		.c0 {
			grid-row: 1 / 3;
		}

		.c0 .title {
			font-size: clamp(30px, 3vw, 44px);
		}

		.c1 {
			grid-column: 2 / 4;
		}

		/* slanted gutters */
		.c0 .panel {
			clip-path: polygon(0 0, 100% 0, 94% 100%, 0 100%);
		}

		.c1 .panel {
			clip-path: polygon(4% 0, 100% 0, 100% 100%, 0 100%);
			margin-left: -6%;
			width: 106%;
		}

		.c2 .panel {
			clip-path: polygon(0 0, 100% 0, 92% 100%, 0 100%);
			margin-left: -8%;
			width: 108%;
		}

		.c3 .panel {
			clip-path: polygon(8% 0, 100% 0, 100% 100%, 0 100%);
		}

		.c1 .text,
		.c2 .text {
			padding-left: clamp(28px, 4vw, 52px);
		}

		.single {
			grid-template-columns: 1fr;
			grid-template-rows: 420px;
		}
	}
</style>
