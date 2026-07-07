import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import db from '$lib/server/db';
import { validatePlayer } from '$lib/utils/validation';

export const GET: RequestHandler = async ({ params }) => {
	try {
		const result = await db.query('SELECT * FROM players WHERE id = $1', [params.id]);
		if (result.rows.length === 0) {
			return json({ error: 'Player not found' }, { status: 404 });
		}
		return json({ data: result.rows[0] });
	} catch (err) {
		console.error('Get player error:', err);
		return json({ error: 'Failed to fetch player' }, { status: 500 });
	}
};

export const PUT: RequestHandler = async ({ params, request }) => {
	try {
		const body = await request.json();
		const errors = validatePlayer(body);
		if (errors.length > 0) {
			return json({ errors }, { status: 400 });
		}

		const existing = await db.query(
			'SELECT id FROM players WHERE email = $1 AND id != $2',
			[body.email, params.id]
		);
		if (existing.rows.length > 0) {
			return json({ error: 'Another player with this email already exists' }, { status: 400 });
		}

		const result = await db.query(
			`UPDATE players SET name = $1, age = $2, rating = $3, country = $4, email = $5, phone = $6
			 WHERE id = $7 RETURNING *`,
			[body.name, body.age, body.rating, body.country, body.email, body.phone || null, params.id]
		);

		if (result.rows.length === 0) {
			return json({ error: 'Player not found' }, { status: 404 });
		}

		return json({ data: result.rows[0] });
	} catch (err) {
		console.error('Update player error:', err);
		return json({ error: 'Failed to update player' }, { status: 500 });
	}
};

export const DELETE: RequestHandler = async ({ params }) => {
	try {
		const result = await db.query('DELETE FROM players WHERE id = $1 RETURNING id', [params.id]);
		if (result.rows.length === 0) {
			return json({ error: 'Player not found' }, { status: 404 });
		}
		return json({ message: 'Player deleted successfully' });
	} catch (err) {
		console.error('Delete player error:', err);
		return json({ error: 'Failed to delete player' }, { status: 500 });
	}
};
