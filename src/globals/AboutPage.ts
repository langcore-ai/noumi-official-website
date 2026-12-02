import type { GlobalConfig } from 'payload'

import { contentUpdateAccess } from '@/access/cms'
import {
  buildPreviewURL,
  getGlobalPreviewPath,
  marketingGlobalReadAccess,
  PUBLIC_GLOBAL_VERSIONS,
} from '@/lib/site/publishing'

/** About 页面全局配置。 */
export const AboutPage: GlobalConfig = {
  slug: 'about-page',
  label: 'About Page',
  versions: PUBLIC_GLOBAL_VERSIONS,
  access: {
    /** 前台读取公开内容，后台内容角色可读取草稿。 */
    read: marketingGlobalReadAccess,
    /** About 属于营销内容，仅内容编辑与翻译角色可更新。 */
    update: contentUpdateAccess,
  },
  admin: {
    group: 'Pages',
    preview: (_doc, options) =>
      buildPreviewURL({
        locale: options.locale,
        path: getGlobalPreviewPath('about-page'),
      }),
  },
  fields: [
    {
      name: 'story',
      type: 'group',
      label: 'About story · 页面文案',
      fields: [
        { name: 'eyebrow', type: 'text', label: '首屏角标（已停用）', admin: { hidden: true } },
        { name: 'title', type: 'textarea', label: '愿景标题' },
        { name: 'intro', type: 'textarea', label: '愿景说明' },
        { name: 'whyLabel', type: 'text', label: '缘起角标（已停用）', admin: { hidden: true } },
        { name: 'whyTitle', type: 'textarea', label: '为什么做 Noumi：标题' },
        {
          name: 'whyBody',
          type: 'textarea',
          label: '为什么做 Noumi：正文',
          admin: { description: '每组第一行填写小标题，换一行填写正文。组与组之间空一行。' },
        },
        {
          name: 'deskSrc',
          type: 'text',
          label: '团队照片组：桌面图片 URL',
          admin: { hidden: true },
        },
        { name: 'deskAlt', type: 'text', label: '桌面图片说明', admin: { hidden: true } },
        { name: 'teamLabel', type: 'text', label: '团队角标（已停用）', admin: { hidden: true } },
        { name: 'teamTitle', type: 'textarea', label: '团队故事标题' },
        { name: 'teamBody', type: 'textarea', label: '团队经历与创业缘起' },
        { name: 'cultureBody', type: 'textarea', label: '团队工作理念', admin: { hidden: true } },
        {
          name: 'inviteTitle',
          type: 'text',
          label: '照片区：成员引导标题',
        },
        {
          name: 'inviteBody',
          type: 'textarea',
          label: '段内联系邀请：正文',
          admin: { hidden: true },
        },
        { name: 'email', type: 'text', label: '联系邮箱', admin: { hidden: true } },
        { name: 'company', type: 'text', label: '公司主体' },
        { name: 'securityLabel', type: 'text', label: '安全资质文案' },
        { name: 'securityHref', type: 'text', label: '安全页面链接' },
        { name: 'peopleLabel', type: 'text', label: '照片区：成员链接文案' },
        {
          name: 'trustTitle',
          type: 'text',
          label: '信任区标题（已停用）',
          admin: { hidden: true },
        },
        { name: 'audience', type: 'text', label: '服务人群' },
      ],
    },
    {
      name: 'photos',
      type: 'array',
      label: 'Photo albums · 照片与排序',
      maxRows: 16,
      admin: {
        description: '所有照片集中在首屏，前十张使用错落照片墙布局。图片地址可填写媒体库文件 URL。',
      },
      fields: [
        { name: 'src', type: 'text', required: true, label: '图片 URL' },
        { name: 'alt', type: 'text', required: true, label: '图片说明（无障碍）' },
        {
          name: 'placement',
          type: 'select',
          admin: { hidden: true },
          options: ['hero', 'life'],
          defaultValue: 'hero',
          required: true,
        },
        {
          name: 'focus',
          type: 'text',
          defaultValue: '50% 50%',
          label: '裁切焦点（横向% 纵向%）',
          validate: (value: unknown) =>
            !value || /^\d{1,3}% \d{1,3}%$/.test(String(value)) || '格式：50% 50%',
        },
      ],
    },
    {
      name: 'people',
      type: 'array',
      label: 'People · 成员与个人链接',
      admin: { description: '填写头像的前四位成员展示在团队区，其他成员保留作存档。' },
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'role', type: 'text' },
        { name: 'href', type: 'text', label: '个人主页 URL' },
        { name: 'portraitSrc', type: 'text', label: '头像 URL' },
      ],
    },
    {
      name: 'teamMembers',
      type: 'array',
      localized: true,
      label: '团队成员',
      admin: {
        description: '历史成员存档；新版前台使用上方 People 字段。',
      },
      fields: [
        {
          name: 'avatar',
          type: 'upload',
          relationTo: 'media',
          label: '头像',
        },
        {
          name: 'name',
          type: 'text',
          label: '名字',
        },
        {
          name: 'role',
          type: 'text',
          label: '职位',
        },
        {
          name: 'description',
          type: 'textarea',
          label: '描述',
        },
      ],
    },
    {
      name: 'faqEyebrow',
      type: 'text',
      localized: true,
      label: '历史 FAQ 角标',
    },
    {
      name: 'faqTitle',
      type: 'text',
      localized: true,
      label: '历史 FAQ 标题',
    },
    {
      name: 'faqDescription',
      type: 'textarea',
      localized: true,
      label: '历史 FAQ 描述',
    },
    {
      name: 'faqItems',
      type: 'array',
      localized: true,
      label: '历史 FAQ（不在 About 展示）',
      admin: {
        description: '回答支持少量 HTML，例如 <a> 链接；未填写的问题或回答前台保持为空。',
      },
      fields: [
        {
          name: 'question',
          type: 'text',
          label: '问题',
        },
        {
          name: 'answer',
          type: 'textarea',
          label: '回答',
        },
      ],
    },
  ],
}
