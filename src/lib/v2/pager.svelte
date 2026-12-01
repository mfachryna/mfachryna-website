<script lang="ts">
	/* Previous / next pages of an archive, as two seals and a page count. */
	import { t } from '$lib/i18n/store';

	let { page, pages, base }: { page: number; pages: number; base: string } = $props();
</script>

{#if pages > 1}
	<nav class="pager" aria-label="Pages">
		{#if page > 1}
			<a class="btn btn--line" href="{base}?page={page - 1}" rel="prev">← {$t('common.previous')}</a>
		{:else}
			<span></span>
		{/if}
		<span class="count">{page} / {pages}</span>
		{#if page < pages}
			<a class="btn btn--line" href="{base}?page={page + 1}" rel="next">{$t('common.next')} →</a>
		{:else}
			<span></span>
		{/if}
	</nav>
{/if}

<style>
	.pager {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		gap: 16px;
		margin-top: clamp(36px, 5vw, 56px);
	}

	.pager > :last-child {
		justify-self: end;
	}

	.count {
		font-family: var(--font-display);
		font-size: 18px;
	}
</style>
