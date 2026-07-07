import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import db from '$lib/server/db';
import { generatePairings, randomWinner } from '$lib/utils/pairing';

export const POST: RequestHandler = async ({ params }) => {
	try {
		const playersRes = await db.query(
			'SELECT player_id FROM tournament_players WHERE tournament_id = $1',
			[params.id]
		);

		const playerIds: number[] = playersRes.rows.map((r) => r.player_id);
		if (playerIds.length < 2) {
			return json({ error: 'Need at least 2 enrolled players to generate a round' }, { status: 400 });
		}

		const roundRes = await db.query(
			'SELECT COALESCE(MAX(round), 0)::int AS max_round FROM matches WHERE tournament_id = $1',
			[params.id]
		);
		const nextRound = roundRes.rows[0].max_round + 1;

		const { pairs, bye } = generatePairings(playerIds);

		const insertedIds: number[] = [];

		for (const [p1, p2] of pairs) {
			const winner = randomWinner(p1, p2);
			const res = await db.query(
				`INSERT INTO matches (tournament_id, player1_id, player2_id, winner_id, round, is_bye)
				 VALUES ($1, $2, $3, $4, $5, false)
				 RETURNING id`,
				[params.id, p1, p2, winner, nextRound]
			);
			insertedIds.push(res.rows[0].id);
		}

		if (bye !== null) {
			const res = await db.query(
				`INSERT INTO matches (tournament_id, player1_id, player2_id, winner_id, round, is_bye)
				 VALUES ($1, $2, NULL, $3, $4, true)
				 RETURNING id`,
				[params.id, bye, bye, nextRound]
			);
			insertedIds.push(res.rows[0].id);
		}

		const matches = await db.query(`
			SELECT m.*,
				p1.name AS player1_name,
				p2.name AS player2_name,
				w.name AS winner_name
			FROM matches m
			LEFT JOIN players p1 ON m.player1_id = p1.id
			LEFT JOIN players p2 ON m.player2_id = p2.id
			LEFT JOIN players w ON m.winner_id = w.id
			WHERE m.id = ANY($1)
			ORDER BY m.id ASC
		`, [insertedIds]);

		return json({ data: matches.rows, round: nextRound }, { status: 201 });
	} catch (err) {
		console.error('Generate round error:', err);
		return json({ error: 'Failed to generate round' }, { status: 500 });
	}
};
