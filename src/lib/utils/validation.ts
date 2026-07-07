import type { ValidationError } from '$lib/types';

export function validatePlayer(data: Record<string, unknown>): ValidationError[] {
	const errors: ValidationError[] = [];

	if (!data.name || String(data.name).trim().length < 2) {
		errors.push({ field: 'name', message: 'Name must be at least 2 characters' });
	}

	if (!data.email || !isValidEmail(String(data.email))) {
		errors.push({ field: 'email', message: 'Please enter a valid email address' });
	}

	const age = Number(data.age);
	if (!data.age || isNaN(age) || age < 5 || age > 120) {
		errors.push({ field: 'age', message: 'Age must be between 5 and 120' });
	}

	const rating = Number(data.rating);
	if (data.rating === undefined || data.rating === '' || isNaN(rating) || rating < 0 || rating > 3000) {
		errors.push({ field: 'rating', message: 'Rating must be between 0 and 3000' });
	}

	if (!data.country || String(data.country).trim().length < 2) {
		errors.push({ field: 'country', message: 'Country is required' });
	}

	if (data.phone && String(data.phone).trim().length > 0) {
		const phone = String(data.phone).replace(/[\s\-\(\)]/g, '');
		if (phone.length < 7 || phone.length > 15) {
			errors.push({ field: 'phone', message: 'Phone number seems invalid' });
		}
	}

	return errors;
}

export function validateTournament(data: Record<string, unknown>): ValidationError[] {
	const errors: ValidationError[] = [];

	if (!data.name || String(data.name).trim().length < 3) {
		errors.push({ field: 'name', message: 'Tournament name must be at least 3 characters' });
	}

	if (!data.location || String(data.location).trim().length < 2) {
		errors.push({ field: 'location', message: 'Location is required' });
	}

	if (!data.start_date) {
		errors.push({ field: 'start_date', message: 'Start date is required' });
	}

	if (!data.end_date) {
		errors.push({ field: 'end_date', message: 'End date is required' });
	}

	if (data.start_date && data.end_date) {
		const start = new Date(String(data.start_date));
		const end = new Date(String(data.end_date));
		if (end <= start) {
			errors.push({ field: 'end_date', message: 'End date must be after start date' });
		}
	}

	const maxPlayers = Number(data.max_players);
	if (!data.max_players || isNaN(maxPlayers) || maxPlayers < 2 || maxPlayers > 256) {
		errors.push({ field: 'max_players', message: 'Max players must be between 2 and 256' });
	}

	return errors;
}

export function isValidEmail(email: string): boolean {
	const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
	return pattern.test(email);
}
