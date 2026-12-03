'use client'

import { LazyFilm } from './LazyFilm'

/** Homepage introduction film, loaded only when the visitor starts it. */
export function OfficialIntroVideo() {
  return (
    <section aria-labelledby="intro-video-title" className="redesign-intro-video" id="intro-video">
      <div className="redesign-shell">
        <h2 className="redesign-intro-video__title" id="intro-video-title">
          <span className="intro-video-title-line">
            Noumi helps you turn requirements into a more compelling solution,
          </span>
          <br />
          <span>
            with <u>factual accuracy</u> and <u>professional output quality</u>
          </span>
        </h2>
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
