import type { CollectionConfig } from 'payload'

import { contentCreateAccess, contentUpdateAccess } from '@/access/cms'
import {
  buildPreviewURL,
  contentDocumentReadAccess,
  getCollectionPreviewPath,
  PUBLIC_COLLECTION_VERSIONS,
} from '@/lib/site/publishing'

/** Editorial content for individual product comparisons. */
export const ComparePages: CollectionConfig = {
  slug: 'compare-pages',
  labels: { singular: 'Compare Page', plural: 'Compare Pages' },
  admin: {
    useAsTitle: 'competitor',
    defaultColumns: ['competitor', 'slug', '_status', 'updatedAt'],
    group: 'Content',
    description: '编辑首屏、八维对比表和页面底部的英文常见问题。',
    preview: (doc, options) =>
      buildPreviewURL({
        locale: options.locale,
        path: getCollectionPreviewPath('compare-pages', doc),
      }),
  },
  versions: PUBLIC_COLLECTION_VERSIONS,
  access: {
    read: contentDocumentReadAccess,
    create: contentCreateAccess,
    update: contentUpdateAccess,
    delete: contentCreateAccess,
  },
  fields: [
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      validate: (value: string | null | undefined) =>
        !value || /^noumi-vs-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
          ? true
          : '使用 noumi-vs- 开头的英文小写路径，例如 noumi-vs-chatgpt。',
      admin: { description: '页面路径为 /compare/{slug}。修改路径时需同步导航及重定向。' },
    },
    { name: 'competitor', type: 'text', required: true, label: '产品名称' },
    { name: 'lead', type: 'textarea', required: true, label: '首屏介绍' },
    { name: 'sectionTitle', type: 'text', required: true, label: '对比表标题' },
    { name: 'sectionDescription', type: 'textarea', required: true, label: '对比表说明' },
    {
      name: 'rows',
      type: 'array',
      label: '八维对比',
      minRows: 8,
      maxRows: 8,
      required: true,
      fields: [
        { name: 'dimension', type: 'text', required: true, label: '维度' },
        { name: 'noumi', type: 'textarea', required: true, label: 'Noumi 文案' },
        { name: 'competitor', type: 'textarea', required: true, label: '对方产品文案' },
      ],
    },
    {
      name: 'faqs',
      type: 'array',
      label: 'Common questions',
      labels: { singular: 'Question', plural: 'Questions' },
      fields: [
        { name: 'question', type: 'text', required: true, label: 'Question' },
        { name: 'answer', type: 'textarea', required: true, label: 'Answer' },
      ],
    },
    { name: 'logo', type: 'text', label: '产品标志路径' },
    { name: 'title', type: 'text', label: 'SEO 标题（可选）' },
    { name: 'description', type: 'textarea', label: 'SEO 描述（可选）' },
  ],
}
