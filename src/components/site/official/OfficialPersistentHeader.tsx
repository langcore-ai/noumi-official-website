'use client'

import type { MenuSetting } from '@/payload-types'

import { useEffect, useRef } from 'react'

import { usePathname, useSearchParams } from 'next/navigation'

import { OfficialHomeHeader, type ActiveNavItem } from './OfficialHomeChrome'

/**
 * 根据当前路径推导主导航高亮项。
 * @param pathname 当前前台路径
 * @returns 需要高亮的主导航项
 */
function getActivePrimaryNavItem(pathname: string): ActiveNavItem | undefined {
  if (pathname === '/features' || pathname.startsWith('/features/')) {
    return '/features'
  }

  if (pathname === '/use-cases' || pathname.startsWith('/use-cases/')) {
    return '/use-cases'
  }

  if (pathname === '/blog' || pathname.startsWith('/blog/')) {
    return '/blog'
  }

  if (pathname === '/compare' || pathname.startsWith('/compare/')) {
    return '/compare'
  }

  if (pathname === '/pricing') {
    return '/pricing'
  }

  if (pathname === '/about' || pathname.startsWith('/about/')) {
    return '/about'
  }

  return undefined
}

/**
 * 持久在线官网头部；高亮由客户端路径即时计算。
 * @returns 当前路由对应的头部
 */
export function OfficialPersistentHeader({ menu }: { menu?: MenuSetting | null }) {
  const pathname = usePathname() || '/'
  const category = useSearchParams()?.get('category')
  const headerWrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const wrapper = headerWrapperRef.current
    const shell = wrapper?.parentElement
    if (!wrapper || !shell) return

    const updateHeight = () => {
      shell.style.setProperty(
        '--official-header-height',
        `${wrapper.getBoundingClientRect().height}px`,
      )
    }
    const observer = new ResizeObserver(updateHeight)
    observer.observe(wrapper)
    updateHeight()
    const closeOutside = (event: PointerEvent) => {
      const target = event.target
      if (!(target instanceof Node)) return
      for (const group of wrapper.querySelectorAll<HTMLDetailsElement>('details[open]')) {
        if (!group.contains(target)) group.open = false
      }
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      observer.disconnect()
      shell.style.removeProperty('--official-header-height')
    }
  }, [])

  useEffect(() => {
    headerWrapperRef.current
      ?.querySelectorAll<HTMLDetailsElement>('details[open]')
      .forEach((group) => {
        group.open = false
      })
    // 切页后关闭移动端菜单，避免持久 header 保留上一次的展开状态。
    headerWrapperRef.current
      ?.querySelectorAll<HTMLInputElement>('.mobile-nav__toggle')
      .forEach((input) => {
        input.checked = false
      })
  }, [pathname, category])

  return (
    <div className="official-persistent-header" ref={headerWrapperRef}>
      <OfficialHomeHeader
        menu={menu}
        pathname={pathname}
        category={category}
        activeItem={getActivePrimaryNavItem(pathname)}
      />
    </div>
  )
}
