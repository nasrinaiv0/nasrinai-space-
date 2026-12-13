import React, { useEffect, useRef, useState } from 'react'

// Project a field of moving points with depth. Rendering sleeps off-screen.
function particles(canvas, scene, motion) {
  const ctx = canvas.getContext('2d')
  let frame, visible = false, last = 0, width, height
  const stars = Array.from({length: 135}, () => ({
    x: Math.random() - .5, y: Math.random() - .5, z: .2 + Math.random() * .8,
    phase: Math.random() * Math.PI * 2,
  }))
  function size() {
    const ratio = Math.min(devicePixelRatio, 1.5)
    width = canvas.clientWidth
    height = canvas.clientHeight
    canvas.width = width * ratio
    canvas.height = height * ratio
    ctx.setTransform(ratio,0,0,ratio,0,0)
  }
  function draw(now) {
    frame = requestAnimationFrame(draw)
    if (now - last < 32) return
    const dt = Math.min(now - last, 70)
    last = now
    ctx.clearRect(0,0,width,height)
    ctx.fillStyle = '#d7ecff'
    for (const s of stars) {
      s.z -= dt * .000011
      if (s.z < .19) s.z = 1
      const x = width * (.5 + s.x / s.z)
      const y = height * (.5 + s.y / s.z)
      if (x<0 || x>width || y<0 || y>height) continue
      const r = .58 / s.z
      ctx.globalAlpha = (.52 + Math.sin(now/880 + s.phase)*.45) * Math.min(1, (1-s.z)*8, (s.z-.19)*8)
      ctx.beginPath()
      ctx.arc(x,y,r,0,Math.PI*2)
      ctx.fill()
      if (r>1.4) {
        ctx.fillRect(x-4*r,y-.28,8*r,.56)
        ctx.fillRect(x-.28,y-4*r,.56,8*r)
      }
    }
  }
  function sync() {
    cancelAnimationFrame(frame)
    if (visible && !motion.matches) frame = requestAnimationFrame(draw)
    else ctx.clearRect(0,0,width,height)
  }
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() })
  observer.observe(scene)
  const resize = new ResizeObserver(size)
  resize.observe(canvas)
  motion.addEventListener('change', sync)
  return () => {
    cancelAnimationFrame(frame)
    observer.disconnect()
    resize.disconnect()
    motion.removeEventListener('change', sync)
  }
}

export default function Scene({ hero, hue, paused }) {
  const layer = useRef()
  const canvas = useRef()
  const [greeting, setGreeting] = useState(0)
  useEffect(() => {
    if (paused) return
    const parent = hero.current
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const clean = particles(canvas.current, parent, motion)
    function move(e) {
      const dx = e.clientX / innerWidth - .5
      const dy = e.clientY / innerHeight - .5
      layer.current.style.setProperty('--x', (e.pointerType === 'mouse' ? dx : 0).toString())
      layer.current.style.setProperty('--y', (e.pointerType === 'mouse' ? dy : 0).toString())
    }
    function scroll() {
      const y = Math.max(-parent.getBoundingClientRect().top, 0)
      if (y <= parent.offsetHeight + 100) layer.current.style.setProperty('--depth', y + 'px')
    }
    scroll()
    parent.addEventListener('pointermove', move)
    window.addEventListener('scroll', scroll, {passive:true})
    return () => {
      clean()
      parent.removeEventListener('pointermove', move)
      window.removeEventListener('scroll', scroll)
    }
  }, [hero, paused])
  useEffect(() => {
    if (!greeting) return
    const id = setTimeout(() => setGreeting(0), 3200)
    return () => clearTimeout(id)
  }, [greeting])
  return <div ref={layer} className="scene">
    <div className="earth" style={{filter:'hue-rotate('+hue+'deg)'}}/>
    <canvas ref={canvas} aria-hidden="true"/>
    <i className="meteor" aria-hidden="true"/>
    <div className="flight">
      <button className="fox" aria-label="Say hello to Nova, the NasrinAI Space fox" onClick={() => setGreeting(t=>t+1)}>
        <img src="/assets/nova.webp" alt="" fetchPriority="high" draggable="false"/>
        {greeting>0 && <span key={greeting} className="hello" role="status">
          {greeting % 2 ? 'Hi, I’m Nova!' : 'Welcome to Space!'}
        </span>}
      </button>
    </div>
  </div>
}
