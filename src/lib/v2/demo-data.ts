/*
  Sample content for LOCAL DEVELOPMENT ONLY.

  When `bun run dev` cannot reach the database, the home page sections fall
  back to this so the layout can still be built and reviewed. It is never
  used in a production build (see data-section.svelte), so a live outage
  shows the normal error state, not fake content.

  Text comes from prisma/seed.ts and prisma/seed-blogs.ts. Project covers
  point at story art because the seed's cover files are not in the repo.
*/

const tag = (id: number, name: string) => ({ id, name });

export const demoExperiences = [
	{
		id: 1,
		title: 'Officer Development Program IT',
		role: 'Trainee',
		company: 'PT. Bank Syariah Indonesia Tbk.',
		location: 'Jakarta, Indonesia | On-site',
		startDate: '2025-12-01',
		endDate: null,
		description: 'Learning about banking operation, corporate finance, leadership and other.',
		highlights: [
			'Training in banking operations and corporate finance',
			'Developing leadership skills through structured program',
			'Learning Islamic banking principles and applications'
		],
		tags: [tag(1, 'Banking'), tag(2, 'Leadership')]
	},
	{
		id: 2,
		title: 'Software Engineer',
		role: 'Backend',
		company: 'PT. Suitmedia Kreasi Indonesia',
		location: 'Jakarta, Indonesia | Full-Time',
		startDate: '2023-04-01',
		endDate: '2025-11-30',
		description:
			'Working as a backend engineer on multiple client projects for companies including PT Eigerindo Multi Produk Industri, PT Kustodian Sentral Efek Indonesia, Dompet Dhuafa, Danone Indonesia, and ITB.',
		highlights: [
			'Managed five maintenance projects and one developmental phase project',
			'Resolved 40% of bugs or adjustments ahead of estimated time',
			'Improved system performance by 20%',
			'Warehouse Management System: developed stock movement across stores'
		],
		tags: [tag(3, 'Laravel'), tag(4, 'PHP'), tag(5, 'MySQL')]
	},
	{
		id: 3,
		title: 'Software Engineer Intern',
		role: 'Backend',
		company: 'PT. Suitmedia Kreasi Indonesia',
		location: 'Jakarta, Indonesia | Internship',
		startDate: '2022-02-01',
		endDate: '2022-07-31',
		description: 'Interned as a backend developer for an omnichannel application with focus on loyalty programs.',
		highlights: [
			'Three complete sprint cycles on an omnichannel loyalty program',
			'Designed the data storage architecture in MySQL',
			'Integrated with order management and point of sale'
		],
		tags: [tag(3, 'Laravel'), tag(5, 'MySQL')]
	},
	{
		id: 4,
		title: 'Laboratory Assistant',
		role: 'Teaching Assistant',
		company: 'Faculty of Computer Science Brawijaya University',
		location: 'Malang, Indonesia | Part-Time',
		startDate: '2021-02-01',
		endDate: '2022-12-31',
		description: 'Assisted with teaching and grading multiple computer science courses.',
		highlights: [
			'Taught and graded a 36-person class about Software Engineering',
			'Taught and graded a 34-person class about Algorithms and Data Structure using Java',
			'Taught and graded a 37-person class about Basic Operating Systems'
		],
		tags: [tag(6, 'Java'), tag(7, 'Teaching')]
	}
];

const cover = (n: string) => `/images/v2/art/${n}-sm.avif`;

export const demoProjects = [
	['Obsidian & MCP Blog Publishing Engine', 'AI-assisted Obsidian to PostgreSQL publishing pipeline', 'An Obsidian plugin and MCP server that turn notes into published posts: Markdown to editor HTML, automatic tagging, database upsert and AI-assisted cross-posting.', 'bg-room', 'https://github.com/mfachryna', 'https://mfachryna.my.id/blog', true],
	['Personal Portfolio', 'Interactive developer portfolio', 'Built with SvelteKit and TailwindCSS with server-side rendering, dark and light modes, animations and a custom CMS on Prisma.', 'bg-hall', 'https://github.com/mfachryna/frontend-fe', null, true],
	['Omnichannel Loyalty Platform', 'Customer rewards and engagement system', 'Laravel loyalty system integrated with order management and point of sale for point conversion and vouchers.', 'bg-courtyard', null, null, true],
	['Warehouse Management System', 'Retail inventory tracking solution', 'New stock movement across stores and a lookup that finds goods in other stores for point of sale.', 'bg-gate', null, null, true],
	['Upskilling Go Project', 'Backend microservices with performance testing', 'Banking, shopping and social apps with go-chi and PostgreSQL, load-tested with k6 and deployed to AWS ECS.', 'bg-array', 'https://github.com/mfachryna/go-upskilling', null, false],
	['KPI App for Teachers', 'Performance management system', 'Teacher performance evaluation app built with Laravel Livewire and MySQL, deployed to a VPS.', 'bg-road', 'https://github.com/mfachryna/kpi-teacher', null, false],
	['Notion-GCalendar Sync', 'Productivity automation tool', 'A Go tool that keeps Notion tables and Google Calendar in sync.', 'bg-ridge', 'https://github.com/mfachryna/notion-gcalendar', null, false],
	['Crowdfunding Platform', 'Digital fundraising solution', 'Maintained the Laravel API and the Nuxt.js CMS of a crowdfunding app.', 'bg-pass', null, null, false]
].map(([title, subtitle, description, art, githubUrl, liveUrl, featured], i) => ({
	id: i + 1,
	title,
	subtitle,
	description,
	imageUrl: cover(art as string),
	thumbnailUrl: null,
	githubUrl,
	liveUrl,
	featured,
	order: i + 1,
	tags: [tag(1, i % 2 ? 'Laravel' : 'Go')]
}));

export const demoBlogs = [
	['sveltekit-ssr-article-body', 'Why your SvelteKit article body is missing from the HTML', 'A CMS-authored post rendered in onMount is invisible to crawlers and shifts the layout on hydration. Here is the fix and why it matters.', '2026-02-14', 7],
	['caching-without-going-stale', 'Caching a database-backed site without going stale', 'stale-while-revalidate lets you cache aggressively at the CDN while your own edits still show up immediately.', '2026-01-28', 6],
	['selecting-less-prisma-omit', 'Selecting less: the query that fetches whole articles to draw a card', 'List views routinely pull entire article bodies they never render. Prisma omit fixes it without an error-prone allowlist.', '2026-01-09', 5],
	['fail-closed-api-routes', 'Fail closed: guarding API routes by default', 'Per-route auth checks protect the routes you remember. A prefix guard protects the ones you forget.', '2025-12-11', 8]
].map(([slug, title, description, publishedAt, readingTime], i) => ({
	id: i + 1,
	slug,
	title,
	description,
	excerpt: description,
	publishedAt,
	readingTime,
	published: true,
	tags: []
}));
