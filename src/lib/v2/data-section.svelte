<script lang="ts" module>
	/* What each endpoint returned this visit. Coming back to the page (for
	   example from a project or a post) renders it at once, at full height,
	   so the browser can put you back exactly where you were. */
	const cache = new Map<string, { items: unknown[]; demo: boolean }>();
</script>

<script lang="ts" generics="T">
	/*
	  Same data flow as the original lazy-section: the section fetches its own
	  API endpoint shortly before it scrolls into view and shows a skeleton,
	  an error with a retry, or an empty note. The page never blocks on the
	  database, and one failed section does not break the others.
	*/
	import { onMount, untrack, type Snippet } from 'svelte';
	import { t } from '$lib/i18n/store';
	import { dev } from '$app/environment';

	let {
		endpoint,
		pick,
		empty,
		demo = [],
		reserve = '60svh',
		children
	}: {
		endpoint: string;
		/** key of the array inside the JSON response, e.g. "projects" */
		pick: string;
		empty: string;
		/** sample items shown only in `bun run dev` when the API fails */
		demo?: T[];
		/** space held while loading, close to the final height, so nothing jumps */
		reserve?: string;
		children: Snippet<[T[]]>;
	} = $props();

	// the endpoint never changes for one section, so read it once
	const hit = untrack(() => cache.get(endpoint));
	let items = $state<T[]>((hit?.items as T[]) ?? []);
	let phase = $state<'idle' | 'loading' | 'ready' | 'error'>(hit ? 'ready' : 'idle');
	let usingDemo = $state(hit?.demo ?? false);

	async function load() {
		phase = 'loading';
		// Don't wait on a database that isn't there: dev gives up after
		// 1.5 s and shows the sample content; production after 12 s.
		const ctrl = new AbortController();
		const timer = setTimeout(() => ctrl.abort(), dev && demo.length ? 1500 : 12000);
		try {
			const res = await fetch(endpoint, { signal: ctrl.signal });
			if (!res.ok) throw new Error(String(res.status));
			const body = await res.json();
			items = (Array.isArray(body) ? body : (body?.[pick] ?? [])) as T[];
			phase = 'ready';
			usingDemo = false;
			cache.set(endpoint, { items, demo: false });
		} catch {
			// Local development without a database: show sample content so
			// the layout can be reviewed. Never in a production build.
			if (dev && demo.length) {
				items = demo;
				usingDemo = true;
				phase = 'ready';
				cache.set(endpoint, { items, demo: true });
			} else {
				phase = 'error';
			}
		} finally {
			clearTimeout(timer);
		}
	}

	onMount(() => {
		// Start straight away (when the browser is idle) so the content is
		// ready long before the visitor scrolls to it.
		if (hit) return; // already on screen from this visit
		const start = () => load();
		if ('requestIdleCallback' in window) {
			const id = requestIdleCallback(start, { timeout: 600 });
			return () => cancelIdleCallback(id);
		}
		const id = setTimeout(start, 120);
		return () => clearTimeout(id);
	});
</script>

<div class="host" aria-busy={phase === 'loading'} style="--reserve: {reserve}">
	{#if phase === 'idle' || phase === 'loading'}
		<div class="skeleton" role="status">
			<span class="sr-only">{$t('common.loading')}</span>
		</div>
	{:else if phase === 'error'}
		<div class="note" role="alert">
			<p>{$t('common.error')}</p>
			<button class="btn btn--line" type="button" onclick={load}>{$t('common.tryAgain')}</button>
		</div>
	{:else if items.length === 0}
		<div class="note"><p>{empty}</p></div>
	{:else}
		{#if usingDemo}
			<p class="demo mono">Sample data · database not reachable (dev only)</p>
		{/if}
		<div class="ready" class:instant={!!hit}>{@render children(items)}</div>
	{/if}
</div>

<style>
	.host {
		min-height: 120px;
	}

	/* holds the section's space with a slow ink shimmer */
	.skeleton {
		height: var(--reserve);
		background:
			linear-gradient(100deg, transparent 30%, rgba(127, 127, 127, 0.1) 50%, transparent 70%) 0 0 / 250% 100%,
			rgba(127, 127, 127, 0.05);
		animation: shimmer 1.6s linear infinite;
	}

	@keyframes shimmer {
		from {
			background-position: 120% 0;
		}
		to {
			background-position: -130% 0;
		}
	}

	/* the content arrives with a soft fade instead of popping in */
	.ready {
		animation: arrive 0.6s var(--ease) both;
	}

	.ready.instant {
		animation: none;
	}

	@keyframes arrive {
		from {
			opacity: 0;
		}
	}

	.note {
		display: grid;
		justify-items: start;
		gap: 16px;
		padding: clamp(22px, 3.5vw, 40px);
		border: 2px dashed currentColor;
	}

.demo {
		width: fit-content;
		margin-bottom: 14px;
		padding: 4px 10px;
		border: 2px dashed currentColor;
		opacity: 0.7;
	}

	.note p {
		font-size: 18px;
	}

	@media (prefers-reduced-motion: reduce) {
		.skeleton,
		.ready {
			animation: none;
		}
	}
</style>
