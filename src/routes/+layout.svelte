<script lang="ts">
	// Root layout stays empty on purpose: each site version brings its own
	// shell and styles (`/v1` is the 2025 site, `/` is the current one).
	let { children } = $props();
</script>

{@render children?.()}
