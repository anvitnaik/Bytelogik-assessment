import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import db from '$lib/server/db';
import type { DashboardStats } from '$lib/types';

export const GET: RequestHandler = async () => {
	try {
		const [playersRes, tournamentsRes, matchesRes, activeRes, recentRes] = await Promise.all([
			db.query('SELECT COUNT(*)::int AS count FROM players'),
			db.query('SELECT COUNT(*)::int AS count FROM tournaments'),
			db.query('SELECT COUNT(*)::int AS count FROM matches WHERE is_bye = false'),
			db.query('SELECT * FROM tournaments WHERE status = $1 LIMIT 1', ['active']),
			db.query(`
				SELECT m.*, 
					p1.name AS player1_name, 
					p2.name AS player2_name, 
					w.name AS winner_name
				FROM matches m
				LEFT JOIN players p1 ON m.player1_id = p1.id
				LEFT JOIN players p2 ON m.player2_id = p2.id
				LEFT JOIN players w ON m.winner_id = w.id
				ORDER BY m.created_at DESC
				LIMIT 5
			`)
		]);

		const stats: DashboardStats = {
			total_players: playersRes.rows[0].count,
			total_tournaments: tournamentsRes.rows[0].count,
			completed_matches: matchesRes.rows[0].count,
			active_tournament: activeRes.rows[0] || null,
			recent_matches: recentRes.rows
		};

		return json({ data: stats });
	} catch (err) {
		console.error('Dashboard error:', err);
		return json({ error: 'Failed to load dashboard stats' }, { status: 500 });
	}
};
