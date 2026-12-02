import { notFound } from 'next/navigation'
import { getOfficialComparePage } from '@/lib/site/compare-cms'
import { compareMetadata, ComparePage } from '../ComparePage'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props) {
  const data = await getOfficialComparePage((await params).slug)
  return data ? compareMetadata(data) : {}
}

export default async function CompareDetailPage({ params }: Props) {
  const data = await getOfficialComparePage((await params).slug)
  if (!data) notFound()
  return <ComparePage data={data} />
}
