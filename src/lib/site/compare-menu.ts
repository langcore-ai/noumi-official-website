import type { MenuSetting } from '@/payload-types'
import { comparisonMenuLinks, headerDefaults, resourceMenuLinks } from './header-defaults'

type MenuLink = { href: string; label: string; id?: string | null; hidden?: boolean | null }

function orderedLinks(existing: MenuLink[], wanted: MenuLink[]) {
  const curated = wanted.map((link) => {
    const prior = existing.find((item) => item.href === link.href)
    return { ...prior, ...link }
  })
  return [
    ...curated,
    ...existing.filter(
      (item) =>
        !item.href.startsWith('/compare/noumi-vs-') &&
        !wanted.some((link) => link.href === item.href),
    ),
  ]
}

export function withComparisonMenuLinks(menu: Pick<MenuSetting, 'header' | 'footer'>) {
  const header: NonNullable<MenuSetting['header']> = structuredClone(
    menu.header ?? [...headerDefaults],
  )
  const resources =
    header.find((item) => item.label.toLowerCase() === 'resources') ??
    header.find((item) => item.href === '/blog')
  if (resources) {
    if (resources.label.trim().toLowerCase() === 'blog') resources.label = 'Resources'
    resources.children = orderedLinks(resources.children ?? [], resourceMenuLinks)
  } else header.push({ label: 'Resources', href: '/blog', children: resourceMenuLinks })

  const footer = structuredClone(menu.footer ?? [])
  const comparisons = footer.find((column) => column.title.toLowerCase() === 'compare')
  if (comparisons) comparisons.links = orderedLinks(comparisons.links ?? [], comparisonMenuLinks)
  else {
    const product = footer.findIndex((column) => column.title.toLowerCase() === 'product')
    footer.splice(product < 0 ? footer.length : product + 1, 0, { title: 'Compare', links: [...comparisonMenuLinks] })
  }
  return { header, footer }
}
