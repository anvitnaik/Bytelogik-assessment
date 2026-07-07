import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ fetch }) => {
	const res = await fetch('/api/dashboard');
	const stats = await res.json();
	return { stats };
};
