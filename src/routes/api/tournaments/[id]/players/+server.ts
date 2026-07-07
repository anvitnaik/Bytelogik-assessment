import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import db from '$lib/server/db';

export const GET: RequestHandler = async ({ params }) => {
	try {
		const result = await db.query(`
			SELECT tp.tournament_id, tp.player_id, tp.joined_at,
				p.name, p.rating, p.country
			FROM tournament_players tp
			JOIN players p ON tp.player_id = p.id
			WHERE tp.tournament_id = $1
			ORDER BY tp.joined_at ASC
		`, [params.id]);

		return json({ data: result.rows });
	} catch (err) {
		console.error('Tournament players error:', err);
		return json({ error: 'Failed to fetch tournament players' }, { status: 500 });
	}
};

export const POST: RequestHandler = async ({ params, request }) => {
	try {
		const body = await request.json();
		const { player_id } = body;

		if (!player_id) {
			return json({ error: 'player_id is required' }, { status: 400 });
		}

		const tournament = await db.query('SELECT * FROM tournaments WHERE id = $1', [params.id]);
		if (tournament.rows.length === 0) {
			return json({ error: 'Tournament not found' }, { status: 404 });
		}

		const player = await db.query('SELECT id FROM players WHERE id = $1', [player_id]);
		if (player.rows.length === 0) {
			return json({ error: 'Player not found' }, { status: 404 });
		}

		const alreadyEnrolled = await db.query(
			'SELECT 1 FROM tournament_players WHERE tournament_id = $1 AND player_id = $2',
			[params.id, player_id]
		);
		if (alreadyEnrolled.rows.length > 0) {
			return json({ error: 'Player is already enrolled in this tournament' }, { status: 400 });
		}

		const currentCount = await db.query(
			'SELECT COUNT(*)::int AS count FROM tournament_players WHERE tournament_id = $1',
			[params.id]
		);
		if (currentCount.rows[0].count >= tournament.rows[0].max_players) {
			return json({ error: 'Tournament has reached maximum player capacity' }, { status: 400 });
		}

		const result = await db.query(
			`INSERT INTO tournament_players (tournament_id, player_id)
			 VALUES ($1, $2) RETURNING *`,
			[params.id, player_id]
		);

		return json({ data: result.rows[0] }, { status: 201 });
	} catch (err) {
		console.error('Enroll player error:', err);
		return json({ error: 'Failed to enroll player' }, { status: 500 });
	}
};
