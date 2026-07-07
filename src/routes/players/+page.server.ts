import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ fetch, url }) => {
	const search = url.searchParams.get('search') || '';
	const sort = url.searchParams.get('sort') || 'created_at';
	const order = url.searchParams.get('order') || 'desc';
	const page = url.searchParams.get('page') || '1';

	const res = await fetch(
		`/api/players?search=${search}&sort=${sort}&order=${order}&page=${page}&limit=10`
	);
	const result = await res.json();

	return {
		players: result.data,
		total: result.total,
		page: result.page,
		totalPages: result.totalPages,
		search,
		sort,
		order
	};
};
