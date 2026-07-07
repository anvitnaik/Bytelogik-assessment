import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import db from '$lib/server/db';

export const DELETE: RequestHandler = async ({ params }) => {
	try {
		const result = await db.query(
			'DELETE FROM tournament_players WHERE tournament_id = $1 AND player_id = $2 RETURNING *',
			[params.id, params.playerId]
		);

		if (result.rows.length === 0) {
			return json({ error: 'Player is not enrolled in this tournament' }, { status: 404 });
		}

		return json({ message: 'Player removed from tournament' });
	} catch (err) {
		console.error('Remove player error:', err);
		return json({ error: 'Failed to remove player from tournament' }, { status: 500 });
	}
};
