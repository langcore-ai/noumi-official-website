import type { MenuSetting } from '@/payload-types'

export const headerDefaults = [
  { label: 'Features', href: '/features', children: [{ label: 'Security', href: '/security' }] },
  { label: 'Use Cases', href: '/use-cases' },
  {
    label: 'Resources',
    href: '/blog',
    children: [
      { label: 'Blog', href: '/blog' },
      { label: 'All comparisons', href: '/compare' },
      { label: 'vs ChatGPT', href: '/compare/noumi-vs-chatgpt' },
    ],
  },
  { label: 'Pricing', href: '/pricing' },
  { label: 'About Us', href: '/about' },
] as const satisfies NonNullable<MenuSetting['header']>
