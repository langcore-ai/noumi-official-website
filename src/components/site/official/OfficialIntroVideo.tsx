'use client'

import { LazyFilm } from './LazyFilm'
import { OfficialDeliveryHeadline } from './OfficialDeliveryHeadline'

/** Homepage introduction film, loaded only when the visitor starts it. */
export function OfficialIntroVideo() {
  return (
    <section aria-labelledby="intro-video-title" className="redesign-intro-video" id="intro-video">
      <div className="redesign-shell">
        <OfficialDeliveryHeadline
          as="h2"
          id="intro-video-title"
          className="redesign-intro-video__title"
        />
        <div className="redesign-intro-video__frame">
          <LazyFilm
            ariaLabel="Meet Noumi: Your Secure Workspace for Requirements, Proposals, Decks and More"
            sizes="(max-width: 900px) calc(100vw - 32px), 960px"
          />
        </div>
      </div>
    </section>
  )
}
