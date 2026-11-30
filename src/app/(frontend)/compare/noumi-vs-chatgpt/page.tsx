import { compareMetadata, ComparePage } from '../ComparePage'
import chatgpt from '../chatgpt.json'

export const metadata = compareMetadata(chatgpt)

export default function NoumiVsChatGPTPage() {
  return <ComparePage data={chatgpt} />
}
