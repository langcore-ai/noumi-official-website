import { USECASE_LIBRARY_PATH } from '@/lib/site/usecase-library-routes'
import { permanentRedirect } from 'next/navigation'

export default function Page() {
  permanentRedirect(USECASE_LIBRARY_PATH)
}
