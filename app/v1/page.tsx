import Landing from '@/components/landing'
import PageLoader from '@/components/page-loader'
import '@/app/landing.css'
import '@/app/system.css'
import '@/app/trailer.css'
import '@/app/studio.css'
import '@/app/story.css'
import '@/app/chapters.css'

// The previous landing page, kept for comparison while the new one is reviewed.
export const metadata = { robots: { index: false } }

export default function PreviousLanding() {
  return (
    <>
      <PageLoader />
      <Landing />
    </>
  )
}
