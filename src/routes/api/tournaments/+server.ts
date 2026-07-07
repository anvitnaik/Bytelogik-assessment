import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import db from '$lib/server/db';
import { validateTournament } from '$lib/utils/validation';

export const GET: RequestHandler = async () => {
	try {
		const result = await db.query(`
			SELECT t.*,
				(SELECT COUNT(*)::int FROM tournament_players tp WHERE tp.tournament_id = t.id) AS player_count
			FROM tournaments t
			ORDER BY t.created_at DESC
		`);
		return json({ data: result.rows });
	} catch (err) {
		console.error('Tournaments list error:', err);
		return json({ error: 'Failed to fetch tournaments' }, { status: 500 });
	}
};

export const POST: RequestHandler = async ({ request }) => {
	try {
		const body = await request.json();
		const errors = validateTournament(body);
		if (errors.length > 0) {
			return json({ errors }, { status: 400 });
		}

		const result = await db.query(
			`INSERT INTO tournaments (name, location, start_date, end_date, max_players, description, status)
			 VALUES ($1, $2, $3, $4, $5, $6, $7)
			 RETURNING *`,
			[body.name, body.location, body.start_date, body.end_date, body.max_players, body.description || null, body.status || 'upcoming']
		);

		return json({ data: result.rows[0] }, { status: 201 });
	} catch (err) {
		console.error('Create tournament error:', err);
		return json({ error: 'Failed to create tournament' }, { status: 500 });
	}
};
