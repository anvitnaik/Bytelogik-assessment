export function formatDate(dateStr: string): string {
	const date = new Date(dateStr);
	return date.toLocaleDateString('en-US', {
		year: 'numeric',
		month: 'short',
		day: 'numeric'
	});
}

export function formatDateTime(dateStr: string): string {
	const date = new Date(dateStr);
	return date.toLocaleDateString('en-US', {
		year: 'numeric',
		month: 'short',
		day: 'numeric',
		hour: '2-digit',
		minute: '2-digit'
	});
}

export function getStatusColor(status: string): string {
	switch (status) {
		case 'upcoming': return 'var(--primary)';
		case 'active': return 'var(--success)';
		case 'completed': return 'var(--text-secondary)';
		default: return 'var(--text-secondary)';
	}
}

export function exportToCsv(data: Record<string, unknown>[], filename: string) {
	if (data.length === 0) return;

	const headers = Object.keys(data[0]);
	const csvRows = [
		headers.join(','),
		...data.map(row =>
			headers.map(h => {
				const val = String(row[h] ?? '');
			return val.includes(',') || val.includes('"')
					? `"${val.replace(/"/g, '""')}"`
					: val;
			}).join(',')
		)
	];

	const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
	const url = URL.createObjectURL(blob);
	const link = document.createElement('a');
	link.href = url;
	link.download = `${filename}.csv`;
	link.click();
	URL.revokeObjectURL(url);
}

export function debounce<T extends (...args: unknown[]) => void>(fn: T, ms: number): T {
	let timeout: ReturnType<typeof setTimeout>;
	return ((...args: unknown[]) => {
		clearTimeout(timeout);
		timeout = setTimeout(() => fn(...args), ms);
	}) as T;
}
