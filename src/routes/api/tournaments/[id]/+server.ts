import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import db from '$lib/server/db';
import { validateTournament } from '$lib/utils/validation';

export const GET: RequestHandler = async ({ params }) => {
	try {
		const result = await db.query(`
			SELECT t.*,
				(SELECT COUNT(*)::int FROM tournament_players tp WHERE tp.tournament_id = t.id) AS player_count
			FROM tournaments t
			WHERE t.id = $1
		`, [params.id]);

		if (result.rows.length === 0) {
			return json({ error: 'Tournament not found' }, { status: 404 });
		}
		return json({ data: result.rows[0] });
	} catch (err) {
		console.error('Get tournament error:', err);
		return json({ error: 'Failed to fetch tournament' }, { status: 500 });
	}
};

export const PUT: RequestHandler = async ({ params, request }) => {
	try {
		const body = await request.json();
		const errors = validateTournament(body);
		if (errors.length > 0) {
			return json({ errors }, { status: 400 });
		}

		const result = await db.query(
			`UPDATE tournaments 
			 SET name = $1, location = $2, start_date = $3, end_date = $4, max_players = $5, description = $6, status = $7
			 WHERE id = $8 RETURNING *`,
			[body.name, body.location, body.start_date, body.end_date, body.max_players, body.description || null, body.status || 'upcoming', params.id]
		);

		if (result.rows.length === 0) {
			return json({ error: 'Tournament not found' }, { status: 404 });
		}
		return json({ data: result.rows[0] });
	} catch (err) {
		console.error('Update tournament error:', err);
		return json({ error: 'Failed to update tournament' }, { status: 500 });
	}
};

export const DELETE: RequestHandler = async ({ params }) => {
	try {
		const result = await db.query('DELETE FROM tournaments WHERE id = $1 RETURNING id', [params.id]);
		if (result.rows.length === 0) {
			return json({ error: 'Tournament not found' }, { status: 404 });
		}
		return json({ message: 'Tournament deleted successfully' });
	} catch (err) {
		console.error('Delete tournament error:', err);
		return json({ error: 'Failed to delete tournament' }, { status: 500 });
	}
};
