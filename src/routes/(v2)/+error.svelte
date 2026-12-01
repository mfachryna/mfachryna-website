<script lang="ts">
	import { page } from '$app/state';
</script>

<svelte:head>
	<title>{page.status} — Fachry</title>
</svelte:head>

<section class="wrap lost">
	<p class="mono">Error {page.status}</p>
	<h1 class="display">Missing page.</h1>
	<p>{page.error?.message ?? 'This panel was never drawn.'}</p>
	<a class="btn" href="/">Back to the cover <span aria-hidden="true">→</span></a>
</section>

<style>
	.lost {
		display: grid;
		gap: 18px;
		justify-items: start;
		min-height: 80svh;
		align-content: center;
		padding-top: var(--nav-h);
	}

	h1 {
		font-size: clamp(64px, 14vw, 190px);
		color: var(--moon);
		
	}
</style>
