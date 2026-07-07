import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ fetch, params }) => {
	const [tournamentRes, playersRes, matchesRes] = await Promise.all([
		fetch(`/api/tournaments/${params.id}`),
		fetch(`/api/tournaments/${params.id}/players`),
		fetch(`/api/tournaments/${params.id}/matches`)
	]);

	if (!tournamentRes.ok) throw error(404, 'Tournament not found');

	const tournament = await tournamentRes.json();
	const players = await playersRes.json();
	const matches = await matchesRes.json();

	return {
		tournament: tournament.data,
		enrolledPlayers: players.data,
		matches: matches.data
	};
};
