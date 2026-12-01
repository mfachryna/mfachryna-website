<script lang="ts">
	import '$lib/v2/base.css';
	import SiteNav from '$lib/v2/site-nav.svelte';
	import SiteFooter from '$lib/v2/site-footer.svelte';
	import SlashClick from '$lib/v2/slash-click.svelte';
	import Reach from '$lib/v2/reach.svelte';

	let { children, data } = $props();
</script>

<svelte:head>
	<!-- the prologue's three layers are the first thing anyone sees -->
	<link rel="preload" as="image" fetchpriority="high" type="image/avif" href="/images/v2/art/l-sky.avif" media="(min-width: 761px)" />
	<link rel="preload" as="image" fetchpriority="high" type="image/avif" href="/images/v2/art/l-mountains.avif" media="(min-width: 761px)" />
	<link rel="preload" as="image" fetchpriority="high" type="image/avif" href="/images/v2/art/l-man.avif" media="(min-width: 761px)" />
	<link rel="preload" as="image" fetchpriority="high" type="image/avif" href="/images/v2/art/l-sky-sm.avif" media="(max-width: 760px)" />
	<link rel="preload" as="image" fetchpriority="high" type="image/avif" href="/images/v2/art/l-mountains-sm.avif" media="(max-width: 760px)" />
	<link rel="preload" as="image" fetchpriority="high" type="image/avif" href="/images/v2/art/l-man-sm.avif" media="(max-width: 760px)" />
</svelte:head>

<a class="skip-link" href="#main">Skip to content</a>
<SiteNav resumeUrl={data.resumeUrl} showBlogs={data.showBlogs} />
<main id="main">
	{@render children?.()}
</main>
<SiteFooter resumeUrl={data.resumeUrl} showBlogs={data.showBlogs} />
<SlashClick />
<Reach />
