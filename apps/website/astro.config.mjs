// @ts-check
import starlight from '@astrojs/starlight'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'astro/config'

// The pull request preview builds under another base path.
const base = process.env.SITE_BASE ?? '/unpartial/'

export default defineConfig({
	site: 'https://cyberuni.github.io',
	base,
	server: { open: base },
	vite: { plugins: [tailwindcss()] },
	integrations: [
		starlight({
			title: 'unpartial',
			description: 'Fill in a partial object with default values, with types.',
			favicon: '/img/logo.svg',
			logo: {
				light: './src/assets/logo-light.svg',
				dark: './src/assets/logo-dark.svg',
				alt: 'unpartial'
			},
			social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/cyberuni/unpartial' }],
			customCss: ['./src/styles/global.css'],
			sidebar: [
				{ label: 'Overview', link: '/' },
				{ label: 'API reference', slug: 'reference' },
				{ label: 'How values merge', slug: 'merging' }
			]
		})
	]
})
