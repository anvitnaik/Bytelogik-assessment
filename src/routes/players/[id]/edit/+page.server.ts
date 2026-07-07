import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ fetch, params }) => {
	const res = await fetch(`/api/players/${params.id}`);
	if (!res.ok) throw error(404, 'Player not found');
	const result = await res.json();
	return { player: result.data };
};
