import { redirect, type Handle } from '@sveltejs/kit';

/*
  The 2025 site moved to /v1. /blog and /projects have pages on the current
  site again; /experiences/... still forwards to its old home. Remove a prefix from this list once
  the current site has its own page at that address.
*/
const MOVED = ['/experiences'];

export const handle: Handle = async ({ event, resolve }) => {
	const { pathname, search } = event.url;

	if (MOVED.some((prefix) => pathname === prefix || pathname.startsWith(prefix + '/'))) {
		redirect(307, `/v1${pathname}${search}`);
	}

	const response = await resolve(event);
	// ask AI crawlers not to train on the page or its images (robots.txt
	// and the firewall do the blocking; this states the terms)
	response.headers.set('X-Robots-Tag', 'noai, noimageai');
	return response;
};
