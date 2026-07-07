import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import db from '$lib/server/db';
import { validatePlayer } from '$lib/utils/validation';

export const GET: RequestHandler = async ({ url }) => {
	try {
		const search = url.searchParams.get('search') || '';
		const sort = url.searchParams.get('sort') || 'created_at';
		const order = url.searchParams.get('order') === 'asc' ? 'ASC' : 'DESC';
		const page = Math.max(1, parseInt(url.searchParams.get('page') || '1'));
		const limit = Math.max(1, Math.min(100, parseInt(url.searchParams.get('limit') || '10')));
		const offset = (page - 1) * limit;

		const allowedSorts = ['name', 'rating', 'age', 'created_at'];
		const sortColumn = allowedSorts.includes(sort) ? sort : 'created_at';

		let whereClause = '';
		const params: (string | number)[] = [];

		if (search) {
			params.push(`%${search}%`, `%${search}%`);
			whereClause = `WHERE name ILIKE $1 OR email ILIKE $2`;
		}

		const countQuery = `SELECT COUNT(*)::int AS total FROM players ${whereClause}`;
		const countRes = await db.query(countQuery, params);
		const total = countRes.rows[0].total;

		const dataParams = [...params, limit, offset];
		const dataQuery = `
			SELECT * FROM players ${whereClause}
			ORDER BY ${sortColumn} ${order}
			LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}
		`;
		const dataRes = await db.query(dataQuery, dataParams);

		return json({
			data: dataRes.rows,
			total,
			page,
			limit,
			totalPages: Math.ceil(total / limit)
		});
	} catch (err) {
		console.error('Players list error:', err);
		return json({ error: 'Failed to fetch players' }, { status: 500 });
	}
};

export const POST: RequestHandler = async ({ request }) => {
	try {
		const body = await request.json();
		const errors = validatePlayer(body);
		if (errors.length > 0) {
			return json({ errors }, { status: 400 });
		}

		const existing = await db.query('SELECT id FROM players WHERE email = $1', [body.email]);
		if (existing.rows.length > 0) {
			return json({ error: 'A player with this email already exists' }, { status: 400 });
		}

		const result = await db.query(
			`INSERT INTO players (name, age, rating, country, email, phone)
			 VALUES ($1, $2, $3, $4, $5, $6)
			 RETURNING *`,
			[body.name, body.age, body.rating, body.country, body.email, body.phone || null]
		);

		return json({ data: result.rows[0] }, { status: 201 });
	} catch (err) {
		console.error('Create player error:', err);
		return json({ error: 'Failed to create player' }, { status: 500 });
	}
};
