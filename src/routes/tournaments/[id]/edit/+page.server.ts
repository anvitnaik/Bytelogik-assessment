import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ fetch, params }) => {
	const res = await fetch(`/api/tournaments/${params.id}`);
	if (!res.ok) throw error(404, 'Tournament not found');
	const result = await res.json();
	return { tournament: result.data };
};
