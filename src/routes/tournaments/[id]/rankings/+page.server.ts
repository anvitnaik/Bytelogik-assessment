import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ fetch, params }) => {
	const [tournamentRes, rankingsRes] = await Promise.all([
		fetch(`/api/tournaments/${params.id}`),
		fetch(`/api/tournaments/${params.id}/rankings`)
	]);

	const tournament = await tournamentRes.json();
	const rankings = await rankingsRes.json();

	return {
		tournament: tournament.data,
		standings: rankings.data
	};
};
