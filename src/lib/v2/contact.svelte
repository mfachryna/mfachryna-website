<script lang="ts">
	/*
	  The final chapter: a letter you fill in as you read it. The same
	  fields, options, endpoint and error messages as the original form, set
	  inside one sentence ("I'm …, and I'm looking for …"), sealed with a
	  wax seal. Beside it, the direct way: the address in large type and the
	  other places to find him.
	*/
	import { t, currentLocale } from '$lib/i18n/store';
	import { translations } from '$lib/i18n/translations';
	import { reveal } from './motion';
	import Scene from './scene.svelte';
	import { EMAIL } from './contact-info';
	import GitHub from '$lib/assets/icons/contacts/github.svelte';
	import LinkedIn from '$lib/assets/icons/contacts/linkedin.svelte';
	import Instagram from '$lib/assets/icons/contacts/instagram.svelte';

	const channels = [
		{ name: 'LinkedIn', href: 'https://www.linkedin.com/in/mfachryna', icon: LinkedIn, label: 'in/mfachryna' },
		{ name: 'GitHub', href: 'https://github.com/mfachryna', icon: GitHub, label: '@mfachryna' },
		{ name: 'Instagram', href: 'https://instagram.com/mfachryna', icon: Instagram, label: '@mfachryna' }
	];

	const story = $derived(translations[$currentLocale]?.story ?? translations.en.story);
	/* text around the five blanks, in reading order: name, needs, project
	   type, budget, email. Each language words it its own way. */
	const line = $derived(story.letterLine as readonly string[]);
	/* an inline blank grows with what is typed, and is never narrower than its hint */
	const size = (value: string, hint: string) => Math.max(value.length, hint.length, 6) + 1;

	const dict = $derived(translations[$currentLocale]?.contact ?? translations.en.contact);

	const blank = { needs: '', name: '', email: '', projectType: '', budget: '', additional: '' };
	let form = $state({ ...blank });
	let errors = $state<Record<string, string>>({});
	let trap = $state('');
	let phase = $state<'idle' | 'sending' | 'sent' | 'error'>('idle');
	let message = $state('');

	function validate() {
		// in the order the blanks are read, so focus lands on the first one
		const e: Record<string, string> = {};
		if (!form.name.trim()) e.name = dict.errors.name;
		if (!form.needs.trim()) e.needs = dict.errors.needs;
		if (!form.projectType.trim()) e.projectType = dict.errors.projectType;
		if (!form.budget.trim()) e.budget = dict.errors.budget;
		if (!form.email.trim()) e.email = dict.errors.email;
		else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = dict.errors.emailValid;
		errors = e;
		return Object.keys(e).length === 0;
	}

	/* filling a blank clears its error */
	function clear(key: string) {
		if (!(key in errors)) return;
		const { [key]: _, ...rest } = errors;
		errors = rest;
	}

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (trap || phase === 'sending') return;
		if (!validate()) {
			document.getElementById(`c-${Object.keys(errors)[0]}`)?.focus();
			return;
		}
		phase = 'sending';
		message = '';
		try {
			const res = await fetch('/api/contact', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify(form)
			});
			const body = await res.json().catch(() => ({}));
			if (res.ok && body.success !== false) {
				phase = 'sent';
				message = dict.successMessage;
				form = { ...blank };
			} else {
				phase = 'error';
				message = body.message || dict.errorMessage;
			}
		} catch {
			phase = 'error';
			message = dict.errorMessage;
		}
	}
</script>

<section id="contacts" class="ink sec" aria-labelledby="contact-title">
	<div class="wrap grid">
		<header class="lead">
			<p class="kicker">{$t('story.final')} · {$t('contact.badge')}</p>
			<h2 id="contact-title" class="display title">{$t('contact.title')}</h2>
			<p class="sub">{$t('contact.subtitle')}</p>
		</header>

		<!-- him on the veranda, writing back -->
		<div class="night" use:reveal data-reveal="cut">
			<Scene scene="veranda" class="night-panel" />
			<p class="bubble">{$t('story.letter')}</p>
		</div>


		<form class="letter paper" class:sealed={phase === 'sent'} onsubmit={submit} novalidate use:reveal data-reveal="cut">
			<p class="hi">{story.letterHi}</p>

			{#snippet gap(
				key: 'name' | 'needs' | 'projectType' | 'budget' | 'email',
				label: string,
				options: readonly string[] | null
			)}
				<span class="slot">
					<input
						id="c-{key}"
						type={key === 'email' ? 'email' : 'text'}
						dir={key === 'email' ? 'ltr' : undefined}
						list={options ? `l-${key}` : undefined}
						bind:value={form[key]}
						oninput={() => clear(key)}
						placeholder={label}
						aria-label={label}
						size={size(form[key], label)}
						maxlength={key === 'email' ? 254 : 100}
						autocomplete={key === 'name' ? 'name' : key === 'email' ? 'email' : 'off'}
						spellcheck={key === 'email' ? 'false' : undefined}
						aria-invalid={!!errors[key]}
						aria-describedby={errors[key] ? `e-${key}` : undefined}
					/>
					{#if options}
						<datalist id="l-{key}">
							{#each options as option (option)}<option value={option}></option>{/each}
						</datalist>
					{/if}
				</span>
			{/snippet}

			<p class="line">
				{line[0]}{@render gap('name', dict.nameLabel, null)}{line[1]}{@render gap(
					'needs',
					dict.needsLabel,
					dict.needsOptions
				)}{line[2]}{@render gap('projectType', dict.projectTypeLabel, dict.projectTypeOptions)}{line[3]}{@render gap(
					'budget',
					dict.budgetLabel,
					dict.budgetOptions
				)}{line[4]}{@render gap('email', dict.emailLabel, null)}{line[5]}
			</p>

			{#if Object.keys(errors).length}
				<ul class="errs">
					{#each Object.entries(errors) as [key, msg] (key)}
						<li id="e-{key}"><a href="#c-{key}">{msg}</a></li>
					{/each}
				</ul>
			{/if}

			<label class="more" for="c-additional">{story.letterMore}</label>
			<textarea
				id="c-additional"
				bind:value={form.additional}
				placeholder={dict.descPlaceholder}
				rows="3"
				maxlength="5000"
			></textarea>

			<div class="trap" aria-hidden="true">
				<label for="c-site">Leave this empty</label>
				<input id="c-site" bind:value={trap} tabindex="-1" autocomplete="off" />
			</div>

			<div class="foot">
				<p class="status" class:bad={phase === 'error'} role="status" aria-live="polite">
					{phase === 'sent' ? `${story.letterSent} ${message}` : message}
				</p>
				<button class="seal" type="submit" disabled={phase === 'sending'}>
					<span>{phase === 'sending' ? dict.sending : dict.sendButton}</span>
				</button>
			</div>

			{#if phase === 'sent'}<span class="stamp display" aria-hidden="true">✓</span>{/if}
		</form>

		<div class="reach">
			<div class="direct">
				<p class="label">{$t('story.writeDirect')}</p>
				<a class="mail display" href="mailto:{EMAIL}">{EMAIL}</a>
			</div>

			<div class="else">
				<p class="label">{$t('story.elsewhere')}</p>
				<ul>
					{#each channels as c (c.name)}
						{@const Icon = c.icon}
						<li>
							<a href={c.href} target="_blank" rel="noopener noreferrer">
								<span class="ic" aria-hidden="true"><Icon /></span>
								<span class="nm display">{c.name}</span>
								<span class="hd">{c.label}</span>
								<span class="ar" aria-hidden="true">↗</span>
							</a>
						</li>
					{/each}
				</ul>
			</div>
		</div>
	</div>
</section>

<style>
	.sec {
		position: relative;
		padding: clamp(80px, 11vw, 160px) 0 clamp(56px, 7vw, 100px);
		border-top: var(--line) solid var(--paper);
		overflow: hidden;
	}

	.grid {
		display: grid;
		gap: clamp(48px, 6vw, 80px);
		align-items: start;
	}

	@media (min-width: 1000px) {
		/* heading across the top; the scene and the letter side by side at
		   the same height; the direct ways in one row underneath */
		.grid {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			grid-template-areas:
				'lead lead'
				'night letter'
				'reach reach';
			align-items: stretch;
		}

		.lead {
			grid-area: lead;
		}

		.night {
			grid-area: night;
			margin-top: 0;
		}

		.night :global(.night-panel) {
			aspect-ratio: auto;
			height: 100%;
			min-height: 520px;
		}

		.letter {
			grid-area: letter;
		}

		.reach {
			grid-area: reach;
			display: grid;
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			gap: clamp(48px, 6vw, 80px);
			align-items: start;
		}

		.reach .direct,
		.reach .else {
			margin-top: 0;
		}

	}

	/* ---------- the direct way ---------- */
	.kicker {
		font-family: var(--font-display);
		color: var(--cyan);
		font-size: 15px;
		letter-spacing: 0.04em;
	}

	.title {
		margin-top: 14px;
		font-size: clamp(56px, 7.4vw, 124px);
		line-height: 0.92;
		letter-spacing: -0.01em;
	}


	.night {
		position: relative;
		margin-top: clamp(28px, 3vw, 40px);
	}

	.night :global(.night-panel) {
		width: 100%;
		aspect-ratio: 4 / 5;
		border: var(--line) solid var(--paper);
	}

	.bubble {
		position: absolute;
		z-index: 2;
		top: 6%;
		left: 6%;
		max-width: 70%;
		padding: 10px 18px;
		background: #fff;
		color: var(--ink);
		border: var(--line) solid var(--ink);
		border-radius: 24px;
		font-family: var(--font-bubble);
		font-size: clamp(20px, 1.9vw, 26px);
		letter-spacing: 0.03em;
		line-height: 1.1;
	}

	.bubble::after {
		content: '';
		position: absolute;
		left: 58%;
		bottom: -18px;
		width: 22px;
		height: 20px;
		background: #fff;
		border-right: var(--line) solid var(--ink);
		border-bottom: var(--line) solid var(--ink);
		transform: skewX(30deg);
	}

	.sub {
		margin-top: 18px;
		max-width: 44ch;
		color: var(--muted-on-ink);
		font-size: 17px;
		line-height: 1.6;
	}

	.label {
		font-family: var(--font-display);
		font-size: 13px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--muted-on-ink);
	}

	.direct {
		margin-top: clamp(36px, 5vw, 56px);
	}

	.mail {
		display: inline-block;
		margin-top: 8px;
		font-size: clamp(22px, 2.5vw, 38px);
		line-height: 1.15;
		color: var(--paper);
		text-decoration: none;
		overflow-wrap: anywhere;
		background: linear-gradient(var(--cyan), var(--cyan)) 0 100% / 100% 3px no-repeat;
		transition:
			background-size 0.35s var(--ease),
			color 0.35s var(--ease);
	}

	.mail:hover,
	.mail:focus-visible {
		color: var(--ink);
		background-size: 100% 100%;
	}

	.else {
		margin-top: clamp(32px, 4vw, 48px);
	}

	.else ul {
		margin-top: 6px;
		border-top: 1.5px solid #2c2c32;
	}

	.else a {
		display: grid;
		grid-template-columns: 22px auto 1fr auto;
		align-items: center;
		gap: 14px;
		padding: 16px 2px;
		border-bottom: 1.5px solid #2c2c32;
		color: var(--paper);
		text-decoration: none;
		transition: padding 0.3s var(--ease), color 0.3s var(--ease);
	}

	.else a:hover,
	.else a:focus-visible {
		padding-inline: 12px 4px;
		color: var(--cyan);
	}

	.ic {
		display: block;
		width: 20px;
		height: 20px;
	}

	.nm {
		font-size: 22px;
	}

	.hd {
		font-size: 14px;
		color: var(--muted-on-ink);
	}

	.ar {
		font-size: 20px;
		transition: translate 0.3s var(--ease);
	}

	.else a:hover .ar {
		translate: 3px -3px;
	}

	/* ---------- the letter ---------- */
	.letter {
		position: relative;
		padding: clamp(28px, 4.4vw, 64px) clamp(22px, 4.4vw, 64px) clamp(28px, 3.6vw, 52px);
		rotate: -1deg;
		box-shadow: 14px 14px 0 #000;
		/* faint ruled lines, like letter paper */
		background:
			linear-gradient(transparent calc(100% - 1px), rgba(10, 10, 12, 0.08) 0) 0 0 / 100% 2.2em,
			var(--paper);
		font-family: var(--font-tale);
		font-size: clamp(19px, 1.75vw, 27px);
		line-height: 2.2;
		color: var(--ink);
	}

	/* a cyan margin rule, like a notebook */
	.letter::before {
		content: '';
		position: absolute;
		top: 0;
		bottom: 0;
		inset-inline-start: clamp(12px, 2vw, 28px);
		width: 2px;
		background: rgba(0, 170, 190, 0.45);
	}

	.hi {
		font-weight: 700;
		font-size: 1.15em;
	}

	.line {
		margin-top: 0.2em;
	}

	/* a space before each blank; the text after it brings its own */
	.slot {
		display: inline-block;
		margin-inline-start: 0.28em;
	}

	.slot input {
		max-width: 100%;
		padding: 0 0.15em;
		border: 0;
		border-bottom: 2.5px solid var(--ink);
		background: rgba(0, 229, 255, 0.08);
		font: inherit;
		font-weight: 700;
		line-height: 1.3;
		color: var(--ink);
	}

	.slot input::placeholder {
		font-weight: 400;
		font-style: italic;
		color: #8a8579;
	}

	.slot input:focus {
		outline: none;
		background: rgba(0, 229, 255, 0.22);
		border-bottom-color: var(--cyan-ink);
	}

	.slot input[aria-invalid='true'] {
		border-bottom-color: #b3261e;
		background: rgba(179, 38, 30, 0.08);
	}

	.errs {
		margin-top: 10px;
		display: grid;
		gap: 2px;
		font-family: var(--font-body, inherit);
		font-size: 15px;
		line-height: 1.5;
	}

	.errs a {
		color: #b3261e;
	}

	.more {
		display: block;
		margin-top: 0.8em;
		font-weight: 700;
	}

	textarea {
		display: block;
		width: 100%;
		min-height: 6.6em;
		padding: 0;
		border: 0;
		background: transparent;
		font: inherit;
		line-height: 2.2;
		color: var(--ink);
		resize: vertical;
	}

	textarea:focus {
		outline: none;
		background: rgba(0, 229, 255, 0.08);
	}

	.trap {
		position: absolute;
		inset-inline-start: -9999px;
	}

	.foot {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 20px;
		margin-top: 4px;
	}

	.status {
		font-size: 16px;
		line-height: 1.5;
	}

	.status.bad {
		color: #b3261e;
	}

	/* the wax seal */
	.seal {
		flex: none;
		display: grid;
		place-items: center;
		width: clamp(112px, 10vw, 140px);
		aspect-ratio: 1;
		border: 0;
		border-radius: 50%;
		background:
			radial-gradient(circle at 32% 28%, rgba(255, 255, 255, 0.45), transparent 38%),
			var(--cyan);
		box-shadow:
			inset 0 0 0 6px var(--cyan),
			inset 0 0 0 8px var(--ink),
			5px 6px 0 var(--ink);
		color: var(--ink);
		font-family: var(--font-display);
		font-size: clamp(15px, 1.3vw, 18px);
		line-height: 1.1;
		text-align: center;
		cursor: var(--hot, pointer);
		rotate: -10deg;
		transition:
			rotate 0.3s var(--ease),
			scale 0.3s var(--ease),
			box-shadow 0.3s var(--ease);
	}

	.seal span {
		max-width: 78%;
	}

	.seal:hover,
	.seal:focus-visible {
		rotate: 0deg;
		scale: 1.06;
	}

	.seal:active {
		scale: 0.94;
		box-shadow:
			inset 0 0 0 6px var(--cyan),
			inset 0 0 0 8px var(--ink),
			1px 2px 0 var(--ink);
	}

	.seal[disabled] {
		opacity: 0.6;
		cursor: progress;
	}

	.stamp {
		position: absolute;
		top: 18px;
		inset-inline-end: 24px;
		display: grid;
		place-items: center;
		width: 84px;
		height: 84px;
		border: 4px solid var(--cyan-ink);
		color: var(--cyan-ink);
		font-size: 44px;
		rotate: 12deg;
		animation: stamp 0.35s var(--ease) both;
	}

	@keyframes stamp {
		from {
			scale: 2.4;
			opacity: 0;
		}
	}

	@media (max-width: 640px) {
		.letter {
			rotate: 0deg;
			box-shadow: 8px 8px 0 #000;
		}

		.foot {
			flex-direction: column-reverse;
			align-items: flex-start;
		}

		.seal {
			align-self: flex-end;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.stamp {
			animation: none;
		}
	}
</style>
