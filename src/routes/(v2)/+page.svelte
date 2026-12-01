<script lang="ts">
	/* Same content and anchors as the original home page, retold as a
	   manhwa: cover → about → technologies → experiences → the cut → works
	   → blogs → contacts. */
	import SEO from '$lib/components/seo.svelte';
	import Hero from '$lib/v2/hero.svelte';
	import About from '$lib/v2/about.svelte';
	import Arsenal from '$lib/v2/arsenal.svelte';
	import Experiences from '$lib/v2/experiences.svelte';
	import Cut from '$lib/v2/cut.svelte';
	import Works from '$lib/v2/works.svelte';
	import Blogs from '$lib/v2/blogs.svelte';
	import Contact from '$lib/v2/contact.svelte';
	import Approach from '$lib/v2/approach.svelte';

	let { data } = $props();

	const structuredData = {
		'@context': 'https://schema.org',
		'@type': 'WebSite',
		name: 'Muhammad Fachry Noorchoolish Arif',
		url: 'https://mfachryna.my.id'
	};
</script>

<SEO
	title="Home | Muhammad Fachry Noorchoolish Arif"
	description="Personal portfolio of Muhammad Fachry Noorchoolish Arif, a Software Engineer specializing in web development."
	image="/images/v2/art/hero.webp"
	{structuredData}
/>

<Hero resumeUrl={data.resumeUrl} />
<About />
<Arsenal />
<Experiences />
<Cut />
<Works />
{#if data.showBlogs}
	<Blogs />
{/if}
<Approach />
<Contact />
