import { beforeEach, describe, expect, it, vi } from 'vitest'

const { find, draftMode } = vi.hoisted(() => ({ find: vi.fn(), draftMode: vi.fn() }))

vi.mock('react', () => ({ cache: <T>(fn: T) => fn }))
vi.mock('next/headers', () => ({ draftMode }))
vi.mock('@/lib/site/payload-client', () => ({
  getSitePayloadClient: async () => ({ find }),
}))

import { getOfficialComparePage, getPublishedComparisonPaths } from '@/lib/site/compare-cms'
import { getCompareSeed } from '@/lib/site/compare-content'

describe('published comparison reads', () => {
  beforeEach(() => {
    find.mockReset()
    draftMode.mockReset()
    draftMode.mockResolvedValue({ isEnabled: false })
  })

  it('renders saved CMS content instead of the seed copy', async () => {
    find.mockResolvedValue({
      docs: [{ ...getCompareSeed('noumi-vs-loopio'), lead: 'Published copy from Payload.' }],
    })
    const page = await getOfficialComparePage('noumi-vs-loopio')
    expect(page?.html).toContain('Published copy from Payload.')
    expect(find).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'compare-pages',
        overrideAccess: false,
        where: { slug: { equals: 'noumi-vs-loopio' } },
      }),
    )
    expect(find.mock.calls[0][0].draft).not.toBe(true)
  })

  it.each(['noumi-vs-chatgpt', 'noumi-vs-loopio', 'noumi-vs-missing'])(
    'does not resurrect unavailable %s from bundled seed data',
    async (slug) => {
      find.mockResolvedValue({ docs: [] })
      expect(await getOfficialComparePage(slug)).toBeNull()
    },
  )

  it('renders FAQ edits and respects an empty list from Payload', async () => {
    const page = getCompareSeed('noumi-vs-sifthub')!
    const edited = { question: 'A saved question?', answer: 'A saved answer.' }
    const catalogue = { docs: [page, getCompareSeed('noumi-vs-gong')!] }
    find.mockResolvedValueOnce({ docs: [{ ...page, faqs: [edited] }] })
      .mockResolvedValueOnce(catalogue)
    const updated = await getOfficialComparePage(page.slug)
    expect(updated?.html).toContain(edited.answer)
    expect(updated?.html).toContain('class="ed-related-card"')
    find.mockResolvedValueOnce({ docs: [{ ...page, faqs: [] }] })
      .mockResolvedValueOnce(catalogue)
    const cleared = await getOfficialComparePage(page.slug)
    expect(cleared?.html).not.toContain('id="ed-qa"')
    expect(cleared?.schema['@graph'].some((node) => node['@type'] === 'FAQPage')).toBe(false)
  })

  it('keeps draft-only records out of public reads', async () => {
    const draft = {
      ...getCompareSeed('noumi-vs-gong'),
      _status: 'draft',
      lead: 'Private draft copy.',
    }
    find.mockImplementation(async (options: { overrideAccess?: boolean }) => ({
      docs: options.overrideAccess === false ? [] : [draft],
    }))
    expect(await getOfficialComparePage('noumi-vs-gong')).toBeNull()
  })

  it('allows a validated preview session to read its draft', async () => {
    draftMode.mockResolvedValue({ isEnabled: true })
    find.mockResolvedValue({
      docs: [{ ...getCompareSeed('noumi-vs-gong'), _status: 'draft', lead: 'Private draft copy.' }],
    })
    expect((await getOfficialComparePage('noumi-vs-gong'))?.html).toContain('Private draft copy.')
    expect(find.mock.calls[0][0].draft).toBe(true)
  })

  it('uses public permissions when no request-scoped draft cookie is available', async () => {
    draftMode.mockRejectedValue(new Error('No request scope'))
    find.mockResolvedValue({ docs: [] })
    expect(await getOfficialComparePage('noumi-vs-gong')).toBeNull()
    expect(find.mock.calls[0][0].overrideAccess).toBe(false)
  })

  it('uses the published catalogue for sitemap and snapshot paths even during preview', async () => {
    draftMode.mockResolvedValue({ isEnabled: true })
    find.mockResolvedValue({ docs: [{ slug: 'noumi-vs-loopio' }, { slug: 'noumi-vs-chatgpt' }] })
    expect(await getPublishedComparisonPaths()).toEqual([
      '/compare/noumi-vs-loopio',
      '/compare/noumi-vs-chatgpt',
    ])
    expect(find.mock.calls[0][0]).toMatchObject({
      collection: 'compare-pages',
      overrideAccess: false,
      pagination: false,
    })
    expect(find.mock.calls[0][0].draft).not.toBe(true)
  })
})
