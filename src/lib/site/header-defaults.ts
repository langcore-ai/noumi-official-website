import type { MenuSetting } from '@/payload-types'
import footerDefaults from './footer-defaults.json'

export const comparisonMenuLinks =
  footerDefaults.footer.find((column) => column.title === 'Compare')?.links ?? []

export const resourceMenuLinks = [
  { label: 'Blog', href: '/blog' },
  { label: 'Productivity', href: '/blog?category=productivity' },
  { label: 'Tutorials', href: '/blog?category=tutorials' },
  { label: 'AI Tools', href: '/blog?category=ai-tools' },
  ...comparisonMenuLinks.slice(0, 6),
]

export const headerDefaults = [
  { label: 'Features', href: '/features', children: [{ label: 'Security', href: '/security' }] },
  { label: 'Use Cases', href: '/use-cases' },
  {
    label: 'Resources',
    href: '/blog',
    children: resourceMenuLinks,
  },
  { label: 'Pricing', href: '/pricing' },
  { label: 'About Us', href: '/about' },
] as const satisfies NonNullable<MenuSetting['header']>
