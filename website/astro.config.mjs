// Knowhere documentation website (Astro + Starlight), English (root) and French (/fr/).
// Pages are generated from ../docs and ../ai-manual by scripts/sync-content.mjs.
import { defineConfig } from 'astro/config'
import starlight from '@astrojs/starlight'

export default defineConfig({
  // Set SITE / BASE when deploying (e.g. GitHub Pages under /knowhere/).
  site: process.env.SITE || undefined,
  base: process.env.BASE || '/',
  integrations: [
    starlight({
      title: 'Knowhere',
      description: 'A UML-first modelling language and method for designing agentic systems in StarUML.',
      defaultLocale: 'root',
      locales: {
        root: { label: 'English', lang: 'en' },
        fr: { label: 'Français', lang: 'fr' }
      },
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/isomys-tech/knowhere' }],
      sidebar: [
        {
          label: 'Start',
          translations: { fr: 'Démarrer' },
          items: [
            { slug: 'guide/getting-started' },
            { slug: 'guide/limitations' },
            { slug: 'guide/architecture' }
          ]
        },
        {
          label: 'Modelling',
          translations: { fr: 'Modélisation' },
          items: [
            { slug: 'guide/static-modeling' },
            { slug: 'guide/interactions' },
            { slug: 'guide/workflows' },
            { slug: 'guide/state-machines' },
            { slug: 'guide/deployment' },
            { slug: 'guide/glossary' }
          ]
        },
        {
          label: 'AI User Manual',
          translations: { fr: 'Manuel pour les IA' },
          items: [
            { slug: 'ai-manual' },
            { slug: 'ai-manual/static-semantics' },
            { slug: 'ai-manual/interaction-semantics' },
            { slug: 'ai-manual/workflow-semantics' },
            { slug: 'ai-manual/state-machine-semantics' },
            { slug: 'ai-manual/deployment-semantics' },
            { slug: 'ai-manual/mdj-encoding' }
          ]
        }
      ]
    })
  ]
})
