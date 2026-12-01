import { RESUME_URL, BLOGS } from '$env/static/private';

// Same two values the original site loads: the resume link and the blog flag.
export function load() {
	return {
		resumeUrl: RESUME_URL || null,
		showBlogs: BLOGS === 'true'
	};
}
