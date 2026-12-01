<script lang="ts" module>
	import type { SceneKey } from './scene.svelte';

	/*
	  Which scene a job is drawn in. One scene per *kind* of role, so new
	  jobs added in the CMS never need new art. A tag named "scene:<key>"
	  (for example scene:caravan) always wins; otherwise the words in the
	  job's title, role, company, description and highlights decide.
	*/
	const RULES: [SceneKey, RegExp][] = [
		['trial', /intern|magang|trainee|odp|officer development|bootcamp|apprentice/],
		['teach', /assistant|asisten|mentor|lecturer|teacher|trainer|instructor|dosen|tutor/],
		['gate', /bank|finance|financial|syariah|insurance|government|enterprise|corporate|fintech/],
		['caravan', /agency|client|consult|freelance|outsourc|studio/],
		['build', /senior|lead|principal|architect|head of|startup|founder|co-founder|product|side project|indie/]
	];

	type Job = {
		title?: string;
		role?: string;
		company?: string;
		description?: string | null;
		content?: string | null;
		highlights?: string[];
		tags?: { name: string }[];
	};

	export function sceneFor(job: Job): SceneKey {
		const forced = job.tags?.find((t) => t.name.toLowerCase().startsWith('scene:'));
		if (forced) {
			const key = forced.name.slice(6).trim().toLowerCase();
			if (RULES.some(([k]) => k === key) || key === 'road') return key as SceneKey;
		}
		// The job title and role decide first; the company next; the long
		// description only when those say nothing.
		const pick = (parts: (string | null | undefined)[]) => {
			const text = parts.filter(Boolean).join(' ').toLowerCase();
			return RULES.find(([, re]) => re.test(text))?.[0];
		};
		return (
			pick([job.title, job.role]) ??
			pick([job.company]) ??
			pick([job.description, job.content, ...(job.highlights ?? [])]) ??
			'road'
		);
	}
</script>

<script lang="ts">
	/*
	  Chapter 3: The Climb. Experiences from /api/experiences.

	  The chapter opens on the stairway: the frame stays pinned and the
	  camera climbs from the foot of the stairs to the gate as you scroll.
	  Then every job is a full-width panel in the scene for its kind of
	  role, with the job's details set in a narration box on the calm side.
	*/
	import { t, currentLocale } from '$lib/i18n/store';
	import { localizeExperience, localizeDate } from '$lib/i18n/content';
	import type { ExperienceWithTags } from '$lib/types/experience';

	/* long highlight lists: show the first few, the rest behind "See more" */
	const LIMIT = 3;
	let expanded = $state(new Set<number>());
	function toggle(id: number) {
		const next = new Set(expanded);
		if (next.has(id)) next.delete(id);
		else next.add(id);
		expanded = next;
	}
	import DataSection from './data-section.svelte';
	import Scene from './scene.svelte';
	import { demoExperiences } from './demo-data';

	const chapter = $derived($t('story.chapter').replace('{n}', '3'));

	/* job i owns slice i of the pinned scroll */
	function windowFor(i: number, n: number) {
		const a = (i / n) * 100;
		const b = ((i + 1) / n) * 100;
		return `--rs: contain ${a.toFixed(2)}%; --re: contain ${b.toFixed(2)}%`;
	}
</script>

<section id="experiences" class="ink chapter" aria-labelledby="exp-title">
	<header class="wrap head intro">
		<p class="kicker">{chapter} · {$t('experience.badge')}</p>
		<h2 id="exp-title" class="display">{$t('experience.title')}</h2>
		<p class="sub">{$t('experience.subtitle')}</p>
	</header>

	<DataSection endpoint="/api/experiences" pick="experiences" reserve="140svh" empty={$t('experience.noExperiences')} demo={demoExperiences as unknown as ExperienceWithTags[]}>
		{#snippet children(items: ExperienceWithTags[])}
			<!-- oldest first: the climb starts at the foot of the stairs -->
			{@const jobs = [...items].sort((a, b) => +new Date(a.startDate) - +new Date(b.startDate))}
			{@const n = jobs.length}
			<div class="track" style="--n: {n}">
				<div class="stage">
					<div class="stairs">
						<picture aria-hidden="true">
							<source srcset="/images/v2/art/stair-sm.avif" type="image/avif" media="(max-width: 760px)" />
							<source srcset="/images/v2/art/stair-sm.webp" media="(max-width: 760px)" />
							<source srcset="/images/v2/art/stair.avif" type="image/avif" />
							<img src="/images/v2/art/stair.webp" alt="" loading="lazy" />
						</picture>
						<!-- the height ruler: one mark per job, newest at the top -->
						<ol class="ruler" aria-hidden="true">
							{#each jobs as job, i (job.id)}
								{@const lj = localizeExperience(job, $currentLocale)}
								<li style="--i: {i}; {windowFor(i, n)}">
									<span class="who">
										<span class="t">{lj.title}</span>
										<span class="c">{lj.company}</span>
									</span>
									<span class="yr">{new Date(job.startDate).getFullYear()}</span>
								</li>
							{/each}
						</ol>
					</div>

					<ol class="jobs">
						{#each jobs as raw, i (raw.id)}
							{@const exp = localizeExperience(raw, $currentLocale)}
							<li class="job" class:last={i === n - 1} style={windowFor(i, n)}>
								<Scene scene={sceneFor(exp)} class="shot" focus />
								<div class="info">
									<p class="step">{i + 1} / {n}</p>
									<p class="when mono">
										{localizeDate(exp.startDate, $currentLocale)} —
										{exp.endDate ? localizeDate(exp.endDate, $currentLocale) : $t('experience.present')}
									</p>
									<h3 class="display">{exp.title}</h3>
									<p class="org">
										{exp.company}{#if exp.role}<span> · {exp.role}</span>{/if}
									</p>
									{#if exp.description}<p class="desc">{exp.description}</p>{/if}
									{#if exp.highlights?.length}
										{@const all = exp.highlights}
										{@const open = expanded.has(raw.id)}
										<ul class="marks">
											{#each open ? all : all.slice(0, LIMIT) as line (line)}<li>{line}</li>{/each}
										</ul>
										{#if all.length > LIMIT}
											<button class="more" type="button" aria-expanded={open} onclick={() => toggle(raw.id)}>
												{open ? $t('experience.seeLess') : $t('experience.seeMore').replace('{n}', String(all.length - LIMIT))}
											</button>
										{/if}
									{/if}
								</div>
							</li>
						{/each}
					</ol>
				</div>
			</div>
		{/snippet}
	</DataSection>
</section>

<style>
	.chapter {
		border-top: var(--line) solid var(--paper);
		padding-bottom: clamp(48px, 7vw, 96px);
	}

	.intro {
		padding-top: clamp(56px, 8vw, 104px);
		margin-bottom: clamp(24px, 3vw, 40px);
	}

	/* ---------- phones and no-motion: a plain climb, top to bottom ---------- */

	.stage {
		width: var(--page);
		margin-inline: auto;
	}

	.stairs {
		display: none;
	}

	.jobs {
		display: grid;
		gap: 28px;
	}

	.job :global(.shot) {
		width: 100%;
		aspect-ratio: 16 / 9;
		border: var(--line) solid var(--paper);
	}

	.more {
		display: block;
		width: fit-content;
		margin-top: 10px;
		padding: 6px 12px;
		border: 2px solid var(--ink);
		background: none;
		color: var(--ink);
		font-family: var(--font-display);
		font-size: 14px;
		cursor: var(--hot, pointer);
	}

	.more:hover,
	.more:focus-visible {
		background: var(--ink);
		color: var(--paper);
	}

	.info {
		display: grid;
		gap: 6px;
		padding: 18px 20px;
		background: var(--paper);
		color: var(--ink);
		border: var(--line) solid var(--paper);
		border-top: 0;
	}

	.step {
		font-family: var(--font-display);
		font-size: 14px;
		color: var(--cyan-ink);
	}

	.when {
		color: var(--muted-on-paper);
	}

	h3 {
		font-size: clamp(26px, 2.6vw, 36px);
	}

	.org {
		font-weight: 700;
	}

	.org span {
		font-weight: 500;
		color: var(--muted-on-paper);
	}

	.desc {
		font-family: var(--font-tale);
		font-size: 16.5px;
		line-height: 1.55;
		color: #2c2a26;
	}

	.marks {
		display: grid;
		gap: 4px;
		margin-top: 4px;
	}

	.marks li {
		position: relative;
		padding-inline-start: 18px;
		font-size: 14.5px;
	}

	.marks li::before {
		content: '';
		position: absolute;
		inset-inline-start: 0;
		top: 0.7em;
		width: 10px;
		height: var(--line);
		background: var(--ink);
	}

	/* ---------- wide screens: one pinned stage ---------- */
	@media (min-width: 900px) {
		/* the climb breaks out of the page column and uses the screen's
		   width, so each scene shows close to its whole frame */
		.stage {
			--h: calc(100svh - var(--nav-h) - 48px);
			width: min(1640px, 100vw - 2 * clamp(16px, 3vw, 48px));
			margin-inline-start: 50%;
			translate: -50% 0;
			display: grid;
			/* the stairs never take more than 40% of the width, so on
			   squarer screens the scene keeps enough room */
			grid-template-columns: min(calc(var(--h) * 0.62), 40%) minmax(0, 1fr);
			gap: clamp(24px, 3vw, 48px);
			align-items: start;
		}

		.stairs {
			display: block;
			position: relative;
			height: var(--h);
			border: var(--line) solid var(--paper);
			overflow: hidden;
		}

		.stairs img {
			width: 100%;
			height: 100%;
			object-fit: cover;
			object-position: 50% 100%;
		}

		/* year marks up the right edge of the stairway, oldest at the foot */
		.ruler {
			position: absolute;
			top: 6%;
			bottom: 6%;
			right: 16px;
			left: 10px;
		}

		.ruler li {
			transform-origin: right center;
			position: absolute;
			right: 0;
			left: 0;
			justify-content: flex-end;
			bottom: calc(var(--i) / max(1, var(--n) - 1) * 100%);
			translate: 0 50%;
			display: flex;
			align-items: center;
			gap: 6px;
			color: var(--paper);
			font-family: var(--font-display);
			font-size: 15px;
			text-shadow: 0 0 3px var(--ink), 0 0 6px var(--ink);
		}

		/* title and company beside each year, on an ink tab */
		.who {
			display: grid;
			justify-items: end;
			max-width: 70%;
			padding: 4px 8px;
			background: rgba(10, 10, 12, 0.8);
			text-align: right;
			line-height: 1.15;
			text-shadow: none;
			transition: opacity 0.3s;
		}

		.who .t {
			font-family: var(--font-display);
			font-size: 13px;
		}

		.who .c {
			font-family: var(--font-body);
			font-size: 11px;
			color: var(--muted-on-ink);
		}

		.ruler li::after {
			content: '';
			width: 14px;
			height: var(--line);
			background: currentColor;
		}

		/* the card takes the room its text needs; the scene gets the rest,
		   never less than a third of the panel */
		.job {
			display: grid;
			grid-template-rows: minmax(calc(var(--h) * 0.3), 1fr) auto;
			height: var(--h);
		}

		.job :global(.shot) {
			aspect-ratio: auto;
			height: 100%;
			min-height: 0;
			clip-path: polygon(0 0, 100% 0, 100% 94%, 0 100%);
		}

		.info {
			margin-top: -18px;
			position: relative;
			max-height: calc(var(--h) * 0.7);
			overflow: auto;
			/* the fixed ✉ button sits at the bottom right: keep text clear of it */
			padding-inline-end: max(var(--pad-x, 24px), 76px);
			border-top: var(--line) solid var(--paper);
		}

		@supports (animation-timeline: view()) {
			@media (prefers-reduced-motion: no-preference) {
				.track {
					height: calc(var(--n) * 90svh + 100svh);
					view-timeline-name: --climb;
				}

				.stage {
					position: sticky;
					top: calc(var(--nav-h) + 24px);
				}

				/* the camera climbs the whole way while the jobs go by */
				.stairs img {
					animation: climb linear both;
					animation-timeline: --climb;
					animation-range: contain 0% contain 100%;
				}

				/* jobs stack in one place and replace each other */
				.jobs {
					display: grid;
				}

				.job {
					grid-area: 1 / 1;
					animation: turn-page linear both;
					animation-timeline: --climb;
					animation-range: var(--rs) var(--re);
				}

				.job.last {
					animation-name: turn-in;
				}

				/* the mark for the current job lights up */
				.ruler li {
					animation: mark linear both;
					animation-timeline: --climb;
					animation-range: var(--rs) var(--re);
				}

				.ruler li:last-child {
					animation-name: mark-in;
				}
			}
		}
	}

	@keyframes climb {
		from {
			object-position: 50% 100%;
		}
		to {
			object-position: 50% 0%;
		}
	}

	/* cut open from a slit, hold, then lift away */
	@keyframes turn-page {
		0% {
			opacity: 0;
			translate: 0 0;
			clip-path: inset(48% 0 48% 0);
		}
		/* stays exactly in place while it is read; only lifts as it leaves */
		14%,
		84% {
			opacity: 1;
			translate: 0 0;
			clip-path: inset(0 0 0 0);
		}
		100% {
			opacity: 0;
			translate: 0 -40px;
			clip-path: inset(0 0 100% 0);
		}
	}

	@keyframes turn-in {
		0% {
			opacity: 0;
			clip-path: inset(48% 0 48% 0);
		}
		14%,
		100% {
			opacity: 1;
			clip-path: inset(0 0 0 0);
		}
	}

	@keyframes mark {
		0%,
		100% {
			color: var(--paper);
			scale: 1;
		}
		14%,
		84% {
			color: var(--cyan);
			scale: 1.25;
		}
	}

	@keyframes mark-in {
		0% {
			color: var(--paper);
		}
		14%,
		100% {
			color: var(--cyan);
			scale: 1.25;
		}
	}
</style>
