import { notFound } from 'next/navigation'
import { getOfficialComparePage } from '@/lib/site/compare-cms'
import { compareMetadata, ComparePage } from '../ComparePage'

export async function generateMetadata() {
  const data = await getOfficialComparePage('noumi-vs-chatgpt')
  return data ? compareMetadata(data) : {}
}

export default async function NoumiVsChatGPTPage() {
  const data = await getOfficialComparePage('noumi-vs-chatgpt')
  if (!data) notFound()
  return <ComparePage data={data} />
}
