import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react'
import { acts, scenes } from '../scenes'
import convocation from '../assets/convocation.jpg?url'

export const Route = createFileRoute('/')({ component: Review })

function Counter({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const number = useRef<HTMLElement>(null)
  useEffect(() => {
    const element = number.current
    if (!element || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const start = performance.now()
    let frame: number
    function tick(now: number) {
      const progress = Math.min((now - start) / 600, 1)
      element!.textContent = (value * (1 - (1 - progress) ** 3)).toFixed(decimals)
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    element.textContent = (0).toFixed(decimals)
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, decimals])
  return <strong className="number" ref={number} aria-hidden="true">{value.toFixed(decimals)}</strong>
}

const last = scenes.length - 1

function Review() {
  const [position, setPosition] = useState({ index: 0, direction: 1 })
  const gesture = useRef<{ id: number; x: number; y: number } | null>(null)
  const { index, direction } = position
  const scene = scenes[index]

  function move(step: number) {
    setPosition(current => {
      const next = current.index === last && step > 0 ? 0 : Math.max(0, current.index + step)
      return next === current.index ? current : { index: next, direction: step }
    })
  }

  function onKey(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.target instanceof HTMLButtonElement) return
    if (['ArrowRight', 'ArrowDown', ' ', 'PageDown'].includes(event.key)) {
      event.preventDefault()
      move(1)
    } else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(event.key)) {
      event.preventDefault()
      move(-1)
    }
  }

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    if (!event.isPrimary || event.button !== 0 || (event.target as Element).closest('button')) return
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function onPointerUp(event: PointerEvent<HTMLElement>) {
    const start = gesture.current
    gesture.current = null
    if (!start || start.id !== event.pointerId) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) {
      move(dx < 0 ? 1 : -1)
    } else if (Math.abs(dx) < 14 && Math.abs(dy) < 14) {
      const bounds = event.currentTarget.getBoundingClientRect()
      move(index === 0 || event.clientX > bounds.left + bounds.width * 0.32 ? 1 : -1)
    }
  }

  return <main className="story" data-act={scene.act} tabIndex={0} aria-label="2026 Year in Review"
    onKeyDown={onKey} onPointerDown={onPointerDown} onPointerUp={onPointerUp}
    onPointerCancel={() => { gesture.current = null }}>
    <header className="hud">
      <div className="progress" aria-hidden="true">
        {acts.map((act, chapter) => {
          const fraction = chapter < scene.chapter ? 1 : chapter === scene.chapter ? (scene.beat + 1) / act.moments.length : 0
          return <span key={act.id} style={{ '--fill': fraction } as CSSProperties}><i /></span>
        })}
      </div>
      <div className="chapter-label"><span>{scene.label}</span><span>{index + 1} / {scenes.length}</span></div>
    </header>

    <article key={scene.id} className="frame" data-photo={scene.photo || undefined} data-stat={scene.value !== undefined || undefined}
      style={{ '--direction': direction, '--beat': scene.beat } as CSSProperties}>
      <div className="art" aria-hidden="true"><i /><i /><i /></div>
      {scene.photo && <figure className="portrait"><img src={convocation} width="960" height="1280" alt="My convocation portrait in Poznań, wearing my graduation cap and gown" /><figcaption>My convocation · Poznań, Poland</figcaption></figure>}
      <div className="copy">
        {scene.kicker && <p className="kicker">{scene.kicker}</p>}
        {scene.value !== undefined && <Counter value={scene.value} decimals={scene.decimals} />}
        <h1><span>{scene.value !== undefined && <span className="sr-only">{scene.value.toFixed(scene.decimals ?? 0)} </span>}{scene.title}</span></h1>
        {scene.body && <p className="body">{scene.body}</p>}
      </div>
    </article>

    <div className="controls">
      <button type="button" disabled={index === 0} aria-label="Previous scene" onClick={() => move(-1)}>‹</button>
      {index === 0 && <span>Tap or swipe to begin</span>}
      {index === last && <button type="button" className="replay" onClick={() => move(1)}>Replay</button>}
      <button type="button" aria-label={index === last ? 'Replay story' : 'Next scene'} onClick={() => move(1)}>›</button>
    </div>
    <p className="sr-only" role="status">{scene.label}. Scene {index + 1} of {scenes.length}. {scene.value?.toFixed(scene.decimals ?? 0)} {scene.title}</p>
  </main>
}
