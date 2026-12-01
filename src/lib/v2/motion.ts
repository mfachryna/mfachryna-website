/*
  The only motion helpers the site needs. No animation loops: work happens
  on scroll events (batched into one frame) and stops when the page stops.
*/

export const reducedMotion = () =>
	typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Reveal on scroll. Measures position rather than using an
   IntersectionObserver, because a fully clipped element never reports as
   intersecting, and the hidden state here is a clip-path. */
const pending = new Set<HTMLElement>();
let queued = false;

function check() {
	queued = false;
	const line = window.innerHeight * 0.88;
	for (const node of pending) {
		const r = node.getBoundingClientRect();
		if (r.top < line && r.bottom > 0) {
			node.classList.add('is-in');
			pending.delete(node);
		}
	}
	if (pending.size === 0) {
		window.removeEventListener('scroll', queue);
		window.removeEventListener('resize', queue);
	}
}

function queue() {
	if (!queued) {
		queued = true;
		requestAnimationFrame(check);
	}
}

export function reveal(node: HTMLElement) {
	if (reducedMotion()) {
		node.classList.add('is-in');
		return {};
	}
	if (pending.size === 0) {
		window.addEventListener('scroll', queue, { passive: true });
		window.addEventListener('resize', queue, { passive: true });
	}
	pending.add(node);
	queue();
	return {
		destroy() {
			pending.delete(node);
		}
	};
}

/**
 * Plays a muted video only while it is on screen and pauses it otherwise,
 * so off-screen video costs nothing. Under reduced motion it never plays
 * and the poster image stays.
 */
export function playInView(video: HTMLVideoElement) {
	if (reducedMotion()) {
		if (video.dataset.poster) video.poster = video.dataset.poster;
		video.removeAttribute('autoplay');
		video.pause();
		return {};
	}

	// the poster loads only once the video is getting close, so it never
	// competes with the images on the first screen
	const poster = video.dataset.poster;
	const near = poster
		? new IntersectionObserver(
				([e]) => {
					if (e.isIntersecting) {
						video.poster = poster;
						near?.disconnect();
					}
				},
				{ rootMargin: '600px 0px' }
			)
		: null;
	near?.observe(video);

	const io = new IntersectionObserver(
		([entry]) => {
			if (entry.isIntersecting) {
				if (video.preload === 'none') video.preload = 'auto';
				video.play().catch(() => {});
			} else {
				video.pause();
			}
		},
		{ threshold: 0.15 }
	);
	io.observe(video);
	return {
		destroy: () => {
			io.disconnect();
			near?.disconnect();
		}
	};
}
