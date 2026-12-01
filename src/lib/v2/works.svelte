<script lang="ts">
	/* Works from /api/projects, in the scroll hall. Each project is a wide
	   panel: its cover on one side, the write-up on the other. */
	import { t, currentLocale } from '$lib/i18n/store';
	import { localizeProject } from '$lib/i18n/content';
	import type { ProjectWithTags } from '$lib/types/project';
	import DataSection from './data-section.svelte';
	import { reveal } from './motion';
	import WorkRing from './work-ring.svelte';
	import { demoProjects } from './demo-data';
</script>

<section id="work" class="paper sec" aria-labelledby="work-title">

	<div class="wrap">
		<header class="head intro">
			<!-- the cut before this section ends on the chapter card that already
			     shows this title: keep it for screen readers only -->
			<h2 id="work-title" class="sr-only">{$t('story.chapter').replace('{n}', '4')} · {$t('work.title')}</h2>
			<p class="sub">{$t('work.subtitle')}</p>
		</header>

		<DataSection endpoint="/api/projects?limit=12" pick="projects" reserve="160svh" empty={$t('work.noProjects')} demo={demoProjects as unknown as ProjectWithTags[]}>
			{#snippet children(items: ProjectWithTags[])}
				{@const ring = items.length >= 4}
				{#if ring}<WorkRing items={items.map((p) => localizeProject(p, $currentLocale))} more={$t('work.loadMore')} />{/if}
				<ol class="list" class:compact={ring} class:sr-only={ring}>
					{#each items as raw, i (raw.id)}
						{@const p = localizeProject(raw, $currentLocale)}
						<li class:flip={i % 2 === 1}>
							<article class="row">
								<a
									class="frame cover"
									href="/projects/{p.id}"
									tabindex="-1"
									aria-hidden="true"
									use:reveal
									data-reveal="cut"
								>
									{#if p.thumbnailUrl || p.imageUrl}
										<img src={p.thumbnailUrl || p.imageUrl} alt="" loading="lazy" />
									{/if}
									<span class="no display">0{i + 1}</span>
								</a>

								<div class="body">
									{#if p.featured}<p class="caption">{$t('work.featured')}</p>{/if}
									<h3 class="display">
										<a href="/projects/{p.id}">{p.title}</a>
									</h3>
									{#if p.subtitle}<p class="subt">{p.subtitle}</p>{/if}
									<p class="desc">{p.description}</p>
									{#if p.tags?.length}
										<ul class="tags">
											{#each p.tags as tag (typeof tag === 'string' ? tag : tag.id)}
												<li class="chip">{typeof tag === 'string' ? tag : tag.name}</li>
											{/each}
										</ul>
									{/if}
									<p class="links mono">
										{#if p.liveUrl}
											<a href={p.liveUrl} target="_blank" rel="noopener noreferrer">{$t('work.liveDemo')} ↗</a>
										{/if}
										{#if p.githubUrl}
											<a href={p.githubUrl} target="_blank" rel="noopener noreferrer">{$t('work.github')} ↗</a>
										{/if}
									</p>
								</div>
							</article>
						</li>
					{/each}
				</ol>

				{#if !ring}<p class="all">
					<a class="btn btn--line" href="/projects">{$t('work.loadMore')} →</a>
				</p>{/if}
			{/snippet}
		</DataSection>
	</div>
</section>

<style>
	/* only the subtitle shows here (the title is on the chapter card just
	   above): a short caption line, not a full header block */
	.sec:has(.intro) {
		padding-top: clamp(20px, 2.4vw, 32px);
	}

	.intro {
		margin-bottom: clamp(16px, 2vw, 24px);
	}

	.intro :global(.sub) {
		font-family: var(--font-tale);
		font-size: clamp(18px, 1.6vw, 22px);
		color: var(--ink);
	}

	.sec {
		padding: 0;
	}


	.list {
		display: grid;
		gap: clamp(36px, 5vw, 64px);
	}

	.row {
		display: grid;
		gap: clamp(18px, 3vw, 40px);
		align-items: center;
	}

	.cover {
		display: block;
		aspect-ratio: 16 / 10;
		background: var(--ink);
	}

	.cover img {
		transition: transform 0.6s var(--ease);
	}

	.row:hover .cover img {
		transform: scale(1.04);
	}

	.no {
		position: absolute;
		left: 0;
		bottom: 0;
		padding: 6px 12px 2px;
		background: var(--paper);
		color: var(--ink);
		font-size: 34px;
		line-height: 1;
		border-top: var(--line) solid var(--ink);
		border-right: var(--line) solid var(--ink);
	}

	.body {
		display: grid;
		gap: 12px;
		justify-items: start;
	}

	h3 {
		font-size: clamp(32px, 4vw, 56px);
	}

	h3 a {
		text-decoration: none;
		background: linear-gradient(var(--cyan-ink), var(--cyan-ink)) left 96% / 0 4px no-repeat;
		transition: background-size 0.35s var(--ease);
	}

	h3 a:hover,
	h3 a:focus-visible {
		background-size: 100% 4px;
	}

	.subt {
		font-weight: 700;
		color: var(--cyan-ink);
	}

	.desc {
		max-width: 60ch;
		color: var(--muted-on-paper);
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.links {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 20px;
	}

	.links a {
		padding: 6px 0;
		text-decoration: none;
		border-bottom: 2px solid var(--ink);
	}

	.links a:hover {
		color: var(--cyan-ink);
		border-color: var(--cyan-ink);
	}

	.all {
		margin-top: clamp(36px, 5vw, 56px);
	}

	/* Under the ring the covers have already been seen: the list keeps only
	   the write-ups, as a numbered index. */
	.compact {
		gap: 0;
		border-top: var(--line) solid var(--ink);
	}

	.compact .cover {
		display: none;
	}

	.compact .row {
		grid-template-columns: 1fr;
		padding: clamp(20px, 2.6vw, 28px) 0;
		border-bottom: 1.5px solid var(--ink);
	}

	.compact h3 {
		font-size: clamp(24px, 2.6vw, 34px);
	}

	/* the index reads like a ledger: number seal, title, one serif line */
	.compact .row {
		grid-template-columns: 64px 1fr;
		column-gap: 18px;
	}

	.compact .row::before {
		content: counter(work, decimal-leading-zero);
		counter-increment: work;
		display: grid;
		place-items: center;
		width: 52px;
		height: 52px;
		border: var(--line) solid var(--cyan-ink);
		color: var(--cyan-ink);
		font-family: var(--font-display);
		font-size: 22px;
		rotate: -4deg;
	}

	.compact {
		counter-reset: work;
	}

	.compact .desc {
		font-family: var(--font-tale);
		font-size: 16px;
		color: #3a3732;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.compact .body > :global(.caption) {
		display: none;
	}

	@media (min-width: 900px) {
		.row {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		}

		.flip .cover {
			order: 2;
		}
	}
</style>
