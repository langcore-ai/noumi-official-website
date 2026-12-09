import { PrototypePage } from '@/components/site/prototype/PrototypePage'
import { prototypeMetadata } from '@/lib/site/prototype/pages'
import '../prototype-pages.css'

export function generateMetadata() {
  return prototypeMetadata('/use-cases', {
    image: '/assets/social/og-use-cases-v2.png',
    supersededImage: '/api/media/file/Noumi-OG-UseCases-1200x630.png',
  })
}
export default function Page() {
  return <PrototypePage route="/use-cases" />
}
