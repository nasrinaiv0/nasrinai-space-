import React, { useEffect, useRef, useState } from 'react'
import { ListVideo, ListOrdered } from 'lucide-react'
import { chapters } from './guideTimeline.json'

const time = seconds => Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0')

export default function Guide({initialChapter=0}) {
  const video = useRef()
  const start = useRef(chapters[initialChapter].start)
  const list = useRef()
  const [active, setActive] = useState(initialChapter)
  const [failed, setFailed] = useState(false)
  const [showSteps, setShowSteps] = useState(false)
  const chapter = chapters[active]

  function seek(seconds) {
    const player = video.current
    if (player.readyState === 0) start.current = seconds
    else player.currentTime = seconds
    player.play().catch(() => {})
  }

  useEffect(() => {
    const row = list.current?.querySelector('[aria-current]')
    if (!row) return
    const viewport = list.current.getBoundingClientRect()
    const rect = row.getBoundingClientRect()
    if (rect.top < viewport.top || rect.bottom > viewport.bottom) {
      list.current.scrollTop += rect.top - viewport.top - (viewport.height - rect.height)/2
    }
  }, [active, showSteps])

  return <div className="guide">
    {failed ? <div key={active} className="transcript">
      <p>Video unavailable. Follow the steps below.</p>
      <h3>{chapter.title}</h3>
      <ol>{chapter.steps.map(step=><li key={step.at}>{step.text}</li>)}</ol>
    </div> :
      <video ref={video} controls playsInline autoPlay={!matchMedia('(prefers-reduced-motion: reduce)').matches}
        aria-label="MOVO walkthrough" src="/assets/movo-guide-v3.mp4"
        onLoadedMetadata={e=>{if (start.current) e.currentTarget.currentTime = start.current}}
        onError={()=>{setShowSteps(false); setFailed(true)}}
        onTimeUpdate={e=>setActive(Math.max(0,chapters.findLastIndex(ch=>ch.start<=e.currentTarget.currentTime)))}>
        <track kind="captions" src="/assets/guide.vtt" srcLang="en" label="English"/>
      </video>}
    <div className="chapters">
      <h2>MOVO guide</h2>
      {!failed && <div className="guide-modes" role="group" aria-label="Guide view">
        <button aria-pressed={!showSteps} onClick={()=>setShowSteps(false)}><ListVideo size={17}/> Chapters</button>
        <button aria-pressed={showSteps} onClick={()=>setShowSteps(true)}><ListOrdered size={17}/> Steps</button>
      </div>}
      <div ref={list} className="guide-list" key={showSteps ? chapter.title : 'chapters'}>
        {showSteps ? <>
          <h3>{chapter.title}</h3>
          {chapter.steps.map(step=><button key={step.at} onClick={()=>seek(step.at)}>
            <span>{time(step.at)}</span>{step.text}
          </button>)}
        </> : chapters.map((c,i)=><button onClick={()=>{setActive(i); if(!failed) seek(c.start)}} key={c.start}
          aria-current={i===active?'step':undefined}>
          <span>{time(c.start)}</span>{c.title}
        </button>)}
      </div>
    </div>
  </div>
}
