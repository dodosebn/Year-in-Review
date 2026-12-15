import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { chapters, stops } from '../story'

export const Route = createFileRoute('/')({ component: Review })

function Counter({ value, decimals, label, active }: { value: number; decimals: number; label: string; active: boolean }) {
  const [display, setDisplay] = useState(value)
  useEffect(() => {
    if (!active || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame: number
    const start = performance.now()
    function count(now: number) {
      const progress = Math.min((now - start) / 900, 1)
      setDisplay(value * (1 - (1 - progress) ** 3))
      if (progress < 1) frame = requestAnimationFrame(count)
    }
    frame = requestAnimationFrame(count)
    return () => cancelAnimationFrame(frame)
  }, [active, value])
  return <div className="stat"><strong aria-hidden="true">{display.toFixed(decimals)}</strong><span className="sr-only">{value.toFixed(decimals)} </span><span>{label}</span></div>
}

function Sculpture() {
  return <div className="art" aria-hidden="true">
    <div className="glow" />
    <div className="orbit">
      {Array.from({ length: 10 }, (_, index) => <i key={index} style={{ '--ring': index } as CSSProperties} />)}
    </div>
    <span className="spark one">✦</span><span className="spark two">✧</span>
  </div>
}

const [convocationPhoto] = Object.values(import.meta.glob<string>('../assets/convocation.{jpg,jpeg,png,webp}', { eager: true, query: '?url', import: 'default' }))

function Portrait() {
  return <figure className="portrait">
    <div className="portrait-window">
      {convocationPhoto ? <img src={convocationPhoto} alt="My convocation portrait" loading="lazy" /> : <span aria-hidden="true">✦</span>}
    </div>
    <figcaption>{convocationPhoto ? 'My convocation' : 'Space for my convocation portrait'}</figcaption>
  </figure>
}

function Review() {
  const [active, setActive] = useState('intro')
  const main = useRef<HTMLElement>(null)
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        setActive(entry.target.id)
        entry.target.classList.add('seen')
      }
    }, { rootMargin: '-42% 0px -42% 0px' })
    main.current?.querySelectorAll('section').forEach(section => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  return <>
    <a className="skip" href="#intro">Skip to story</a>
    <header className="topbar">
      <a className="brand" href="#intro"><span>✳</span> 2026 IN REVIEW</a>
      <nav aria-label="Story chapters" className="chapter-nav">
        {stops.map(stop => <a key={stop.id} href={ '#' + stop.id } aria-current={active === stop.id ? 'location' : undefined} title={stop.nav}><span className="sr-only">{stop.nav}</span></a>)}
      </nav>
      <details className="index">
        <summary>Chapters</summary>
        <ul>{stops.map(stop => <li key={stop.id}><a href={'#' + stop.id} onClick={event => event.currentTarget.closest('details')?.removeAttribute('open')}>{stop.nav}</a></li>)}</ul>
      </details>
    </header>
    <main ref={main}>
      <section id="intro" className="scene opening seen" data-current={active === "intro" || undefined} aria-labelledby="intro-title">
        <div className="layout">
          <div className="copy">
            <p className="eyebrow">MY YEAR IN REVIEW</p>
            <h1 id="intro-title">A year of<br /><em>becoming.</em></h1>
            <p className="intro-line">Growth, grace, impact &amp; becoming.</p>
            <a className="action" href="#academic">Begin the story</a>
          </div>
          <Sculpture />
        </div>
        <div className="section-footer"><span>2026</span><span>Five chapters, one year</span></div>
      </section>
      {chapters.map((chapter, index) => <section key={chapter.id} id={chapter.id} className="scene chapter" data-current={active === chapter.id || undefined} aria-labelledby={chapter.id + '-title'}>
        <div className="layout">
          <div className="copy">
            <p className="eyebrow">CHAPTER {String(index + 1).padStart(2, '0')}</p>
            <h2 id={chapter.id + '-title'}>{chapter.title}</h2>
            <p className="tagline">{chapter.line}</p>
            <ul className="notes">{chapter.notes.map(note => <li key={note}>{note}</li>)}</ul>
            <a className="action" href={'#' + stops[index + 2].id}>{index === chapters.length - 1 ? 'Closing reflection' : 'Next chapter'}</a>
          </div>
          <div className="chapter-art">
            <Sculpture />
            {chapter.id === 'academic' && <Portrait />}
            {chapter.stats.length > 0 && <div className="stats">{chapter.stats.map(stat => <Counter key={stat.label} {...stat} active={active === chapter.id} />)}</div>}
          </div>
        </div>
      </section>)}
      <section id="reflection" className="scene reflection" data-current={active === "reflection" || undefined} aria-labelledby="reflection-title">
        <div className="layout">
          <div className="copy">
            <p className="eyebrow">CLOSING REFLECTION</p>
            <h2 id="reflection-title">Here’s to greater <em>possibilities.</em></h2>
            <p className="tagline">2026 was a year of growth, purpose, love and impact.</p>
            <p>I expanded my knowledge, strengthened my faith, embraced leadership and celebrated the beautiful moments of life.</p>
            <p>I’m grateful for how far I’ve come and excited about who I’m becoming. Here’s to 2027!</p>
            <a className="action" href="#intro">Return to the beginning</a>
          </div>
          <Sculpture />
        </div>
      </section>
    </main>
  </>
}
