import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import db from '$lib/server/db';
import type { Standing } from '$lib/types';

export const GET: RequestHandler = async ({ params }) => {
	try {
		const playersRes = await db.query(`
			SELECT tp.player_id, p.name
			FROM tournament_players tp
			JOIN players p ON tp.player_id = p.id
			WHERE tp.tournament_id = $1
		`, [params.id]);

		const matchesRes = await db.query(
			'SELECT * FROM matches WHERE tournament_id = $1',
			[params.id]
		);

		const standings: Standing[] = playersRes.rows.map((player) => {
			let wins = 0;
			let losses = 0;
			let byes = 0;

			for (const match of matchesRes.rows) {
				const isPlayer1 = match.player1_id === player.player_id;
				const isPlayer2 = match.player2_id === player.player_id;

				if (!isPlayer1 && !isPlayer2) continue;

				if (match.is_bye) {
					byes++;
				} else if (match.winner_id === player.player_id) {
					wins++;
				} else {
					losses++;
				}
			}

			const totalPlayed = wins + losses;
			const points = wins * 3 + byes * 1;
			const win_percentage = totalPlayed > 0 ? Math.round((wins / totalPlayed) * 100 * 100) / 100 : 0;

			return {
				player_id: player.player_id,
				player_name: player.name,
				wins,
				losses,
				byes,
				points,
				win_percentage
			};
		});

		standings.sort((a, b) => b.points - a.points || b.wins - a.wins);

		return json({ data: standings });
	} catch (err) {
		console.error('Rankings error:', err);
		return json({ error: 'Failed to compute rankings' }, { status: 500 });
	}
};
