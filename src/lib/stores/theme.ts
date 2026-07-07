import { writable } from 'svelte/store';
import { browser } from '$app/environment';

type Theme = 'light' | 'dark';

const stored = browser ? (localStorage.getItem('theme') as Theme) : null;
const initial: Theme = stored || 'light';

export const theme = writable<Theme>(initial);

export function toggleTheme() {
	theme.update(current => {
		const next = current === 'light' ? 'dark' : 'light';
		if (browser) {
			localStorage.setItem('theme', next);
			document.documentElement.setAttribute('data-theme', next);
		}
		return next;
	});
}

if (browser) {
	document.documentElement.setAttribute('data-theme', initial);
}
