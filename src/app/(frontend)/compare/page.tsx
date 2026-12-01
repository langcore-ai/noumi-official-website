import { compareMetadata, ComparePage } from './ComparePage'
import overview from './overview.json'

export const metadata = compareMetadata(overview)

export default function CompareOverviewPage() {
  return <ComparePage data={overview} />
}
