import React, { useEffect, useRef, useState, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Check, Copy, Menu, Orbit, Play, Plus, X } from 'lucide-react'
import { email, featured, groups } from './apps'
import Scene from './Scene'
import Sound from './Sound'
import Guide from './Guide'
import './style.css'

const Phone = lazy(() => import('./Phone'))
const number = i => String(i).padStart(2,'0')
const movo = featured[0]

function AppIcon({app}) {
  const Glyph = app.Icon ?? Orbit
  return <span className={'icon '+app.id} aria-hidden="true">
    {app.image ? <img src={'/assets/'+app.image} alt=""/> : <Glyph strokeWidth={2}/>}
  </span>
}

function Launch({app}) {
  return <a href={app.url} target={app.url.startsWith('mailto:') ? undefined : '_blank'}
    rel="noopener noreferrer" className="btn primary">
    {app.action || 'Open '+app.name} <ArrowUpRight size={19}/>
  </a>
}

function Brand() {
  return <a className="brand" href="#home"><img src="/assets/nasrinai.png" alt=""/><span>NasrinAI <span>Space</span></span></a>
}

function Header({open, modal}) {
  const [menu, setMenu] = useState(false)
  const menuButton = useRef()
  const nav = useRef()
  useEffect(() => {
    if (!menu) return
    const close = e => {
      if (e.key === 'Escape') {
        setMenu(false)
        menuButton.current.focus()
      }
    }
    const dismiss = e => {
      if (!nav.current.contains(e.target) && !menuButton.current.contains(e.target)) setMenu(false)
    }
    nav.current.querySelector('a').focus({preventScroll:true})
    window.addEventListener('keydown',close)
    document.addEventListener('pointerdown',dismiss)
    document.addEventListener('focusin',dismiss)
    return () => {
      window.removeEventListener('keydown',close)
      document.removeEventListener('pointerdown',dismiss)
      document.removeEventListener('focusin',dismiss)
    }
  },[menu])
  return <header>
    <Brand/>
    <nav ref={nav} id="navigation" className={menu?'shown':''} aria-label="Main" onClick={()=>setMenu(false)}>
      <a href="#home" className="active">Home</a>
      <a href="#apps">Apps</a>
      <a href="#about">About</a>
      <button className="mobile-contact" onClick={()=>{menuButton.current.focus();open('contact')}}>Get in touch <ArrowUpRight size={16}/></button>
    </nav>
    <div className="tools">
      <Sound paused={modal?.type==='video'}/>
      <button className="btn glass contact" onClick={()=>open('contact')}>Get in touch <ArrowUpRight size={17}/></button>
      <button ref={menuButton} aria-controls="navigation" aria-expanded={menu} className="menu circle glass" aria-label={menu?'Close menu':'Open menu'} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button>
    </div>
  </header>
}

function Hero({open, modal}) {
  const [index, setIndex] = useState(0)
  const hero = useRef()
  const start = useRef()
  const app = featured[index]
  function move(by) { setIndex(i=>(i+by+featured.length)%featured.length) }
  useEffect(() => {
    function key(e) {
      if (modal || e.metaKey || e.altKey || e.ctrlKey || hero.current.getBoundingClientRect().bottom < innerHeight*.55) return
      if (e.key === 'ArrowLeft') move(-1)
      if (e.key === 'ArrowRight') move(1)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  },[modal])
  function end(e) {
    if (!start.current) return
    const t = e.changedTouches[0]
    const dx = t.clientX - start.current.clientX
    const dy = t.clientY - start.current.clientY
    if (Math.abs(dx)>55 && Math.abs(dy)<Math.abs(dx)*.6) move(dx<0?1:-1)
    start.current = null
  }
  return <section id="home" className="hero" ref={hero} aria-label="Featured apps" aria-roledescription="carousel"
    onTouchStart={e=>{start.current = e.touches.length===1?e.touches[0]:null}} onTouchEnd={end}>
    <Header open={open} modal={modal}/>
    <Scene hero={hero} hue={app.hue} paused={!!modal}/>
    <div className="hero-copy" aria-live="polite" aria-atomic="true">
      <div key={index} className="intro">
        <div className="category"><AppIcon app={app}/>{app.category}</div>
        <h1 className={app.name.length>6?'long':app.name.length>4?'medium':''}>{app.name}</h1>
        <p>{app.summary}</p>
        <div className="actions">
          <Launch app={app}/>
          {index===0 ? <button className="glass btn" onClick={()=>open({type:'video'})}><Play fill="currentColor" size={15}/> Watch demo</button> :
            <button className="glass btn" onClick={()=>open(app)}>Learn more <Plus size={17}/></button>}
        </div>
      </div>
    </div>
    <div className="controls">
      <div className="pager">
        <button className="circle glass" onClick={()=>move(-1)} aria-label="Previous app"><ArrowLeft/></button>
        <button className="circle glass" onClick={()=>move(1)} aria-label="Next app"><ArrowRight/></button>
        <div className="count">{number(index+1)}<span><i style={{width:100*(index+1)/featured.length+'%'}}/></span><b>{number(featured.length)}</b></div>
      </div>
      <div className="dock glass" role="group" aria-label="Select featured app" style={{'--selected':index}}>
        <span className="selection" aria-hidden="true"/>
        {featured.map((a,i)=><button key={a.id} className="item" aria-label={'Show '+a.name} aria-pressed={index===i} onClick={()=>setIndex(i)}>
          <AppIcon app={a}/><span className="tip">{a.name}</span></button>)}
      </div>
      <a className="scroll" href={index===0?'#movo':'#apps'}>Scroll to explore <ArrowDown size={17}/></a>
    </div>
  </section>
}

const features = [
  ['Wallet','See cash, cards, and e-wallet balances side by side. Add accounts without connecting to your bank.', 'wallet-cards', 0],
  ['Transactions','Log purchases by hand or scan a receipt. See income, expenses, and transfers grouped by day.', 'transactions', 2],
  ['Budgets','Set a spending limit, check upcoming renewals, and follow your progress toward a savings goal.', 'home-budgets', 7],
]

function Showcase({open}) {
  const [index, setIndex] = useState(0)
  const [visible, setVisible] = useState(false)
  const section = useRef()
  useEffect(()=>{
    const observer = new IntersectionObserver(([entry])=>{
      if (entry.isIntersecting) { setVisible(true); observer.disconnect() }
    }, { rootMargin:'250px' })
    observer.observe(section.current)
    return ()=>observer.disconnect()
  },[])
  const screen = '/assets/'+features[index][2]+'-dark.webp'
  return <section ref={section} id="movo" className="content showcase">
    <div className="show-copy reveal">
      <div className="category"><AppIcon app={movo}/>Inside MOVO</div>
      <h2>Your money,<br/>in one place.</h2>
      <div className="features">
        {features.map(([name,description],i)=><div className="feature" key={name}>
          <button onClick={()=>setIndex(i)} aria-expanded={index===i} aria-controls={'panel'+i}>
            <small>{number(i+1)}</small>{name} <ArrowRight size={20}/>
          </button>
          <div id={'panel'+i} className="feature-panel" aria-hidden={index!==i}><div><p>{description}</p></div></div>
        </div>)}
      </div>
      <div className="actions">
        <Launch app={movo}/>
        <button className="glass btn" onClick={()=>open({type:'video', chapter:features[index][3]})}><Play size={15} fill="currentColor"/>Watch demo</button>
      </div>
    </div>
    <div className="phone-stage reveal">
      <div className="orbits" aria-hidden="true"><i/><i/><i/></div>
      <div className="phone" role="img" aria-label={'MOVO '+features[index][0]+' screen with example data'}>
        {visible && <Suspense fallback={<img alt="" src={screen}/>}>
          <Phone screen={screen}/>
        </Suspense>}
      </div>
      <small>Sample data</small>
    </div>
  </section>
}

function Directory({open}) {
  const [group,setGroup] = useState(Object.keys(groups)[0])
  return <section className="content directory" id="apps">
    <div className="reveal">
      <div className="eyebrow"><i/>NasrinAI Space</div>
      <h2>Explore apps</h2>
      <div className="filters" role="group" aria-label="App collection">
        {Object.keys(groups).map(g=><button key={g} aria-pressed={group===g} onClick={()=>setGroup(g)}>{g}</button>)}
      </div>
    </div>
    <div className="collection" key={group}>
      {groups[group].map(app=><button className="entry" key={app.id} onClick={()=>open(app)}>
        <AppIcon app={app}/><span><strong>{app.fullName||app.name}</strong><small>{app.summary}</small></span><Plus size={20}/>
      </button>)}
    </div>
  </section>
}

function About({open}) {
  return <section className="content about" id="about">
    <img src="/assets/nova-laptop.webp" alt="Nova the fox using a laptop in orbit" loading="lazy" className="reveal"/>
    <div className="reveal">
      <div className="eyebrow"><i/>About NasrinAI Space</div>
      <h2>Meet Nova.</h2>
      <p>Nova is the fox in the flight suit and your guide to NasrinAI Space. This is home to the apps we build for everyday work, creativity, and money.</p>
      <p>Start with MOVO, make a video in Studio, or take a look at what’s in development.</p>
      <button className="btn glass" onClick={()=>open('contact')}>Get in touch <ArrowUpRight size={18}/></button>
    </div>
  </section>
}

function Contact() {
  const [status,setStatus] = useState('Copy address')
  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setStatus('Copied')
    } catch { setStatus('Select the address to copy') }
  }
  return <>
    <div className="eyebrow"><i/>NasrinAI Space</div>
    <h2>Get in touch</h2>
    <p>Questions about an app, feedback, or a collaboration? Email the NasrinAI team.</p>
    <a className="email" href={'mailto:'+email}>{email} <ArrowUpRight/></a>
    <button onClick={copy} className="btn glass">{status==='Copied'?<Check size={16}/>:<Copy size={16}/>}<span aria-live="polite">{status}</span></button>
  </>
}

function Modal({modal,close,open}) {
  const dialog = useRef()
  const video = modal.type==='video'
  useEffect(()=>{
    const el = dialog.current
    el.showModal()
    return ()=>el.close()
  },[])
  return <dialog ref={dialog} aria-label={modal.name || (video?'MOVO video guide':'Get in touch')}
    className={video?'video-modal':''} onCancel={close}
    onClick={e=>{ if(e.target===dialog.current) close() }}>
    <div className="modal-body">
      <button className="close circle glass" aria-label="Close dialog" onClick={close}><X size={18}/></button>
      {video?<Guide initialChapter={modal.chapter}/>:modal==='contact'?<Contact/>:<>
        <div className="category"><AppIcon app={modal}/>{modal.category}</div>
        <h2>{modal.fullName||modal.name}</h2>
        <p>{modal.detail||modal.summary}</p>
        <div className="actions">
          <Launch app={modal}/>
          {modal.id==='movo'&&<button onClick={()=>open({type:'video'})}><Play size={16}/>Watch demo</button>}
        </div>
      </>}
    </div>
  </dialog>
}

function App() {
  const [modal,open] = useState(null)
  useEffect(()=>{
    const io = new IntersectionObserver(entries=>{
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add('in')
        io.unobserve(entry.target)
      }
    })
    document.querySelectorAll('.reveal').forEach(el=>io.observe(el))
    return ()=>io.disconnect()
  },[])
  return <>
    <main>
      <Hero open={open} modal={modal}/>
      <Showcase open={open}/>
      <Directory open={open}/>
      <About open={open}/>
    </main>
    <footer>
      <Brand/>
      <div><a href="https://nasrinai.com/legal.html?doc=privacy">Privacy</a><a href="https://nasrinai.com/legal.html?doc=terms">Terms</a></div>
      <a href="#home" className="back">Back to top <ArrowUp size={17}/></a>
    </footer>
    {modal && <Modal modal={modal} open={open} close={()=>open(null)}/>}
  </>
}

createRoot(document.getElementById('root')).render(<App/>)
