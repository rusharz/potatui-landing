// The six built-in themes, worked out the same way as potatui's src/view/theme.blood.
export type Kind = 'keyword' | 'string' | 'comment' | 'number' | 'type' | 'function' | 'property' | 'variable' | 'operator' | 'punctuation';

export interface Theme {
	name: string;
	dark: boolean;
	bg: string; fg: string; muted: string; panel: string; bar: string; border: string; accent: string;
	hover: string; selection: string; line: string; lineNumber: string; activeNumber: string;
	error: string; warning: string; ok: string; popup: string;
	syntax: Record<Kind, string>;
}

const hex = (n: number) => '#' + n.toString(16).padStart(6, '0');

/** `percent` of `a` over `b`. */
function mix(a: number, b: number, percent: number): number {
	let out = 0;
	for (const s of [16, 8, 0]) out |= Math.round((((a >> s) & 255) * percent + ((b >> s) & 255) * (100 - percent)) / 100) << s;
	return out;
}

function themeOf(name: string, dark: boolean, bg: number, fg: number, accent: number, c: number[]): Theme {
	return {
		name, dark, bg: hex(bg), fg: hex(fg), accent: hex(accent),
		muted: hex(mix(fg, bg, 70)), panel: hex(mix(bg, 0, dark ? 88 : 96)), bar: hex(mix(bg, 0, dark ? 78 : 92)),
		border: hex(mix(fg, bg, 18)), hover: hex(mix(fg, bg, 10)), selection: hex(mix(accent, bg, 30)), line: hex(mix(fg, bg, 5)),
		lineNumber: hex(mix(fg, bg, 40)), activeNumber: hex(mix(fg, bg, 82)), popup: hex(mix(fg, bg, 6)),
		error: hex(c[0]), warning: hex(c[2]), ok: hex(c[3]),
		syntax: {
			keyword: hex(c[6]), string: hex(c[3]), comment: hex(mix(fg, bg, 65)), number: hex(c[1]), type: hex(c[4]),
			function: hex(c[5]), property: hex(c[0]), variable: hex(fg), operator: hex(c[4]), punctuation: hex(mix(fg, bg, 75))
		}
	};
}

export const themes: Theme[] = [
	{
		name: 'Potatui Dark', dark: true,
		bg: '#1b1e26', fg: '#d5dae5', muted: '#7d8598', panel: '#171a21', bar: '#14161c', border: '#2c313d', accent: '#7aa2f7',
		hover: '#262b37', selection: '#34456b', line: '#222630', lineNumber: '#4e566a', activeNumber: '#b4bccd',
		error: '#f0717e', warning: '#e8be6a', ok: '#8bd08f', popup: '#20242e',
		syntax: {
			keyword: '#c792ea', string: '#a5d6a7', comment: '#6b7489', number: '#f7a76c', type: '#7fd1de',
			function: '#82aaff', property: '#ef8891', variable: '#d5dae5', operator: '#89b7d6', punctuation: '#9aa3b5'
		}
	},
	themeOf('Potatui Light', false, 0xfafafa, 0x2e3440, 0x2f6fde, [0xc4314b, 0xb35900, 0x8a6500, 0x2b7a3e, 0x0f7285, 0x2f5fc4, 0x8a3fb0]),
	themeOf('Potatui Midnight', true, 0x000000, 0xe6e6e6, 0x4da3ff, [0xff6b6b, 0xffa657, 0xf2d060, 0x7ee787, 0x76e3ea, 0x79b8ff, 0xd2a8ff]),
	themeOf('Potatui Forest', true, 0x1c2420, 0xd3ddd0, 0x8cc98a, [0xe58578, 0xe0a56b, 0xd9c26e, 0x9ccb86, 0x7fc4b4, 0x84b0cf, 0xc2a0d4]),
	themeOf('Potatui Rose', true, 0x241b24, 0xe8dce4, 0xf08cb4, [0xf07a8a, 0xf0a878, 0xe6c87a, 0x9fcf9a, 0x8cc8d0, 0x9ab0f0, 0xcfa0e8]),
	themeOf('Potatui Sand', false, 0xf6efe0, 0x3f352c, 0xb0561e, [0xb23a32, 0xa8521a, 0x806010, 0x55701f, 0x2a7370, 0x35648f, 0x84487f])
];

/** The page's own colours, for the miniature. Not one of potatui's built-in themes. */
export const pageTheme: Theme = {
	name: 'Page', dark: true,
	bg: '#11100f', fg: '#f1efec', muted: '#a19e9a', panel: '#0d0c0c', bar: '#191716', border: '#33302e', accent: '#ff4d47',
	hover: '#211f1d', selection: '#5c1614', line: '#1f1c1b', lineNumber: '#6b6764', activeNumber: '#f1efec',
	error: '#ff4d47', warning: '#d8c48f', ok: '#a9b48a', popup: '#191716',
	syntax: {
		keyword: '#ff4d47', string: '#d8c48f', comment: '#85817d', number: '#d8c48f', type: '#b9b0a4',
		function: '#f1efec', property: '#d5d1cc', variable: '#f1efec', operator: '#a19e9a', punctuation: '#a19e9a'
	}
};

/** CSS variables for anything drawn in a theme. */
export function cssOf(t: Theme): string {
	const flat = Object.entries(t).filter(([, v]) => typeof v === 'string' && v.startsWith('#'));
	return [...flat, ...Object.entries(t.syntax).map(([k, v]) => ['s-' + k, v])].map(([k, v]) => `--${k}:${v}`).join(';');
}
