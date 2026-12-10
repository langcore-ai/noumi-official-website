import type { GlobalConfig } from 'payload'

import { contentUpdateAccess } from '@/access/cms'
import { marketingGlobalReadAccess, PUBLIC_GLOBAL_VERSIONS } from '@/lib/site/publishing'

/**
 * AI 检索入口文件
 *
 * `/llms.txt` 与 `/llms-full.txt` 由前台路由实时读取本全局，避免把面向
 * AI 搜索的站点清单写死在 `public/`，发布后无需重新构建即可生效。
 */
export const LlmsTxt: GlobalConfig = {
  slug: 'llms',
  label: 'llms.txt',
  versions: PUBLIC_GLOBAL_VERSIONS,
  access: {
    /** 前台只读取已发布内容；匿名请求草稿会被拒绝 */
    read: marketingGlobalReadAccess,
    /** 与营销内容一致：内容编辑与翻译可更新 */
    update: contentUpdateAccess,
  },
  admin: {
    group: '设置',
    description: '保存并发布后立即由 /llms.txt 与 /llms-full.txt 提供，无需重新部署。',
  },
  fields: [
    {
      name: 'content',
      type: 'code',
      label: '/llms.txt 内容',
      required: true,
      admin: {
        language: 'markdown',
        description: 'llms.txt 规范文本：站点摘要 + 关键链接，供 AI 搜索与助手读取。',
      },
    },
    {
      name: 'fullContent',
      type: 'code',
      label: '/llms-full.txt 内容',
      required: true,
      admin: {
        language: 'markdown',
        description: '全文版：在 llms.txt 结构基础上补充完整正文，供需要一次读取全站内容的模型使用。',
      },
    },
  ],
}
