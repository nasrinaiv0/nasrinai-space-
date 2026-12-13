import React, { useEffect, useRef, useState } from 'react'

// Slow, beating fifths create a quiet space ambience without a looping audio file.
function ambience() {
  const ctx = new AudioContext()
  const volume = ctx.createGain()
  volume.gain.value = 0
  volume.connect(ctx.destination)
  const voices = [110, 164.81, 220.15, 277.18, 329.63, 493.88]
  voices.forEach((freq, i) => {
    const note = ctx.createOscillator()
    const swell = ctx.createOscillator()
    const envelope = ctx.createGain()
    const amount = ctx.createGain()
    note.frequency.value = freq
    envelope.gain.value = 0.04 / (1 + i * 0.6)
    swell.frequency.value = 0.035 + 0.009 * i
    amount.gain.value = envelope.gain.value * 0.86
    swell.connect(amount).connect(envelope.gain)
    note.connect(envelope).connect(volume)
    note.start()
    swell.start()
  })
  return { ctx, volume }
}

export default function Sound({ paused }) {
  const [on, setOn] = useState(false)
  const audio = useRef()
  useEffect(() => {
    if (!audio.current) return
    const {ctx, volume} = audio.current
    let timer
    function update() {
      const play = on && !paused && !document.hidden
      clearTimeout(timer)
      if (play) ctx.resume()
      volume.gain.setTargetAtTime(play ? 0.65 : 0, ctx.currentTime, play ? 0.6 : 0.08)
      if (!play) timer = setTimeout(() => ctx.suspend(), 450)
    }
    update()
    document.addEventListener('visibilitychange', update)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', update)
    }
  }, [on, paused])
  useEffect(() => () => { audio.current?.ctx.close() }, [])
  if (!window.AudioContext) return null
  return <button className="sound" aria-pressed={on} aria-label="Ambient sound"
    onClick={() => {
      audio.current ??= ambience()
      if (!on) audio.current.ctx.resume()
      setOn(!on)
    }}>
    <span className="equalizer" aria-hidden="true"><i/><i/><i/><i/><i/></span>
    <span>Sound {on ? 'on' : 'off'}</span>
  </button>
}
