export interface Player {
	id: number;
	name: string;
	age: number;
	rating: number;
	country: string;
	email: string;
	phone: string;
	created_at: string;
}

export interface Tournament {
	id: number;
	name: string;
	location: string;
	start_date: string;
	end_date: string;
	status: 'upcoming' | 'active' | 'completed';
	max_players: number;
	description: string;
	created_at: string;
	player_count?: number;
}

export interface Match {
	id: number;
	tournament_id: number;
	player1_id: number;
	player2_id: number | null;
	winner_id: number | null;
	round: number;
	is_bye: boolean;
	created_at: string;
	player1_name?: string;
	player2_name?: string;
	winner_name?: string;
}

export interface TournamentPlayer {
	player_id: number;
	tournament_id: number;
	joined_at: string;
	name: string;
	rating: number;
	country: string;
}

export interface Standing {
	player_id: number;
	player_name: string;
	wins: number;
	losses: number;
	byes: number;
	points: number;
	win_percentage: number;
}

export interface DashboardStats {
	total_players: number;
	total_tournaments: number;
	completed_matches: number;
	active_tournament: Tournament | null;
	recent_matches: Match[];
}

export interface ValidationError {
	field: string;
	message: string;
}

export interface ApiResponse<T = unknown> {
	data?: T;
	error?: string;
	errors?: ValidationError[];
}

export interface PaginatedResponse<T> {
	data: T[];
	total: number;
	page: number;
	limit: number;
	totalPages: number;
}
