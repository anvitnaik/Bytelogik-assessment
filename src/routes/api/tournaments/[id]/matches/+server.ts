import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import db from '$lib/server/db';

export const GET: RequestHandler = async ({ params }) => {
	try {
		const result = await db.query(`
			SELECT m.*,
				p1.name AS player1_name,
				p2.name AS player2_name,
				w.name AS winner_name
			FROM matches m
			LEFT JOIN players p1 ON m.player1_id = p1.id
			LEFT JOIN players p2 ON m.player2_id = p2.id
			LEFT JOIN players w ON m.winner_id = w.id
			WHERE m.tournament_id = $1
			ORDER BY m.round ASC, m.id ASC
		`, [params.id]);

		return json({ data: result.rows });
	} catch (err) {
		console.error('Tournament matches error:', err);
		return json({ error: 'Failed to fetch matches' }, { status: 500 });
	}
};
