/** @type {import('tailwindcss').Config} */

/*
 * Tailwind is used for layout utilities only. Preflight (the global reset) is
 * disabled because it leaked into the whole wp-admin document; a scoped
 * equivalent lives in src/styles/base.css. Colour aliases map to the design
 * tokens in src/styles/tokens.css so utilities and components share one palette.
 */
const neutral = { 50: '#f8f9fc', 100: '#f1f3f9', 200: '#e1e5ef', 300: '#c9d0df', 400: '#8590a3', 500: '#5b6778', 600: '#465063', 700: '#323b4e', 800: '#1f2638', 900: '#151a2d' };
const brand = { 50: '#eef0fe', 100: '#dde1fd', 200: '#bfc5f8', 300: '#bfc5f8', 400: '#5a60e8', 500: '#5a60e8', 600: '#3b3fd8', 700: '#2f33b8', 800: '#252894', 900: '#252894' };
const green = { 50: '#e9f8f1', 100: '#e9f8f1', 200: '#a5dec8', 300: '#a5dec8', 400: '#0e8f64', 500: '#0e8f64', 600: '#0b7a55', 700: '#0b7a55', 800: '#0b7a55' };
const amber = { 50: '#fff6e5', 100: '#fff6e5', 200: '#f3cf8a', 300: '#f3cf8a', 400: '#c26a00', 500: '#c26a00', 600: '#c26a00', 700: '#9a4b00', 800: '#9a4b00' };
const red = { 50: '#fef1f0', 100: '#fef1f0', 200: '#f5bdb9', 300: '#f5bdb9', 400: '#c22a2a', 500: '#c22a2a', 600: '#c22a2a', 700: '#a11f1f', 800: '#a11f1f' };

export default {
	content: [ './src/**/*.{js,jsx}' ],
	corePlugins: {
		preflight: false,
	},
	theme: {
		extend: {
			colors: {
				ink: { DEFAULT: '#151a2d', 2: '#323b4e' },
				muted: '#5b6778',
				faint: '#5b6778',
				line: { DEFAULT: '#e1e5ef', soft: '#f1f3f9' },
				page: '#f4f5fa',
				// One brand colour everywhere: every screen accent is the kit's primary.
				act: { DEFAULT: '#3b3fd8', soft: '#eef0fe' },
				menu: { DEFAULT: '#3b3fd8', soft: '#eef0fe' },
				pop: { DEFAULT: '#3b3fd8', soft: '#eef0fe' },
				mail: { DEFAULT: '#3b3fd8', soft: '#eef0fe' },
				form: { DEFAULT: '#3b3fd8', soft: '#eef0fe' },
				bot: { DEFAULT: '#3b3fd8', soft: '#eef0fe' },
				set: { DEFAULT: '#5b6778', soft: '#f1f3f9' },
				navy: { DEFAULT: '#151a2d', deep: '#151a2d' },
				// Tailwind hue names still used in markup resolve to the kit's palette.
				slate: neutral,
				gray: neutral,
				indigo: brand,
				blue: brand,
				violet: brand,
				pink: brand,
				emerald: green,
				amber,
				rose: red,
				red,
			},
			fontFamily: {
				display: [ 'inherit' ],
				sans: [ 'inherit' ],
				mono: [ '"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace' ],
			},
			borderRadius: { card: '12px', tile: '8px', lg: '8px', md: '8px', xl: '12px', '2xl': '12px', '3xl': '16px' },
			boxShadow: {
				card: '0 1px 2px rgba(21,26,45,.05)',
				lift: '0 2px 6px rgba(21,26,45,.08), 0 1px 2px rgba(21,26,45,.04)',
			},
		},
	},
	plugins: [],
};
