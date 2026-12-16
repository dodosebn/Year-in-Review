import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react'
import { acts, scenes } from '../scenes'
import { MusicControl } from '../MusicControl'
 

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
const mobilePlayback = '(max-width: 759px), (orientation: landscape) and (max-height: 479px) and (pointer: coarse)'
const photos = import.meta.glob<string>('../assets/*.{jpg,jpeg,png,webp,avif}', {
  eager: true, import: 'default', query: '?url',
})
const photoByName = new Map(Object.entries(photos).map(([path, url]) => [
  path.split('/').at(-1)!.replace(/\.[^.]+$/, ''), url,
]))

const thumbnails = import.meta.glob<string>('../assets/preview/*.jpg', {
  eager: true, import: 'default', query: '?url',
})
const photoPreview = (name: string) => thumbnails['../assets/preview/' + name + '.jpg'] ?? photoByName.get(name)
const openingPhotos = ['convocation', 'anniversary', 'florence'].filter(name => photoByName.has(name))

function photoName(scene: typeof scenes[number]) {
  return scene.act === 'academic' ? (scene.photo ? 'convocation' : '') : scene.id
}

const photoDescriptions: Record<string, string> = {
  convocation: 'My convocation portrait in Poznań, wearing my graduation cap and gown',
  anniversary: 'My husband and I in blue and gold traditional attire',
  birthday: 'A portrait of me in a turquoise gown and coral beads',
  travel: 'Posing by the waterfront in Gdańsk',
  gdansk: 'Smiling beside a ship on the Gdańsk waterfront',
  wroclaw: 'Standing outside the yellow railway station in Wrocław',
  florence: 'Standing at an overlook above Florence',
  programmes: 'Unfailing Love Church Women’s Health and Wellness Day poster',
  'his-birthday': 'My husband enjoying dinner at a restaurant',
  faith: 'Smiling in front of a church and statue',
  gratitude: 'A black-and-white portrait of me smiling',
  '2027': 'Jumping with joy above the Florence skyline',
}


function readingTime(scene: typeof scenes[number], hasPhoto: boolean) {
  const words = [scene.title, scene.kicker, scene.body].filter(Boolean).join(' ').split(/\s+/).length
  return Math.max(hasPhoto ? 11_000 : 6_000, 2_400 + words * 390)
}

function Review() {
  const [position, setPosition] = useState({ index: 0, direction: 1 })
  const gesture = useRef<{ id: number; x: number; y: number } | null>(null)
  const { index, direction } = position
  const scene = scenes[index]
  const name = photoName(scene)
  const photo = photoPreview(name)
  const collage = index === 0 && openingPhotos.length > 0
  const [viewing, setViewing] = useState<string | null>(null)
  const viewer = useRef<HTMLDialogElement>(null)
  const pendingTap = useRef<number | undefined>(undefined)
  const tappedPhoto = useRef<string | null>(null)
  const [mobile, setMobile] = useState(false)
  const [paused, setPaused] = useState(false)
  const [holding, setHolding] = useState(false)
  const [hidden, setHidden] = useState(false)
  const progress = useRef<HTMLElement>(null)
  const timer = useRef<Animation | null>(null)
  const fraction = scene.beat / acts[scene.chapter].moments.length
  const nextFraction = (scene.beat + 1) / acts[scene.chapter].moments.length
  const duration = readingTime(scene, Boolean(photo || collage))

  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    if (connection?.saveData) return
    const next = scenes.slice(index + 1).map(photoName).map(photoPreview).filter((url): url is string => Boolean(url)).slice(0, 2)
    const preload = window.setTimeout(() => {
      for (const src of next) {
        const preview = new Image()
        preview.fetchPriority = 'low'
        preview.src = src
      }
    }, 160)
    return () => window.clearTimeout(preload)
  }, [index])

  useEffect(() => () => {
    window.clearTimeout(pendingTap.current)
    tappedPhoto.current = null
  }, [index])

  useEffect(() => {
    if (viewing && viewer.current && !viewer.current.open) viewer.current.showModal()
  }, [viewing])

  function photoClick(photoId: string, keyboard: boolean) {
    if (keyboard || tappedPhoto.current === photoId) {
      window.clearTimeout(pendingTap.current)
      tappedPhoto.current = null
      setViewing(photoId)
      return
    }
    window.clearTimeout(pendingTap.current)
    tappedPhoto.current = photoId
    pendingTap.current = window.setTimeout(() => {
      tappedPhoto.current = null
      if (mobile) setPaused(true)
    }, 350)
  }

  function photoButton(photoId: string, preview: string, description: string) {
    return <button className="photo-control" type="button" aria-label={'View full-screen: ' + description}
      title="Double-tap or double-click to view full-screen"
      onClick={event => photoClick(photoId, event.detail === 0)}>
      <img src={preview} alt={description} decoding="async" fetchPriority={collage ? 'auto' : 'high'} />
    </button>
  }

  useEffect(() => {
    const query = matchMedia(mobilePlayback)
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const syncViewport = () => setMobile(query.matches)
    const syncVisibility = () => setHidden(document.hidden)
    const syncMotion = () => setPaused(motion.matches)
    syncViewport()
    syncVisibility()
    syncMotion()
    query.addEventListener('change', syncViewport)
    motion.addEventListener('change', syncMotion)
    document.addEventListener('visibilitychange', syncVisibility)
    return () => {
      query.removeEventListener('change', syncViewport)
      motion.removeEventListener('change', syncMotion)
      document.removeEventListener('visibilitychange', syncVisibility)
    }
  }, [])

  useEffect(() => {
    if (!mobile || !progress.current) return
    const animation = progress.current.animate(
      [{ transform: 'scaleX(' + fraction + ')' }, { transform: 'scaleX(' + nextFraction + ')' }],
      { duration, fill: 'both' },
    )
    animation.pause()
    timer.current = animation
    animation.onfinish = () => {
      if (index === last) return
      setPosition(current => current.index === index ? { index: index + 1, direction: 1 } : current)
    }
    return () => {
      animation.cancel()
      timer.current = null
    }
  }, [mobile, index, fraction, nextFraction, duration])

  useEffect(() => {
    const animation = timer.current
    if (!animation || animation.playState === 'finished') return
    if (paused || holding || hidden || viewing) animation.pause()
    else animation.play()
  }, [mobile, index, duration, paused, holding, hidden, viewing])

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

  return <><main className="story" data-act={scene.act} tabIndex={0} aria-label="2026 Year in Review"
    onKeyDown={onKey} onPointerDown={onPointerDown} onPointerUp={onPointerUp}
    onPointerDownCapture={event => { if (mobile && event.isPrimary) setHolding(true) }}
    onPointerUpCapture={event => { if (event.isPrimary) setHolding(false) }}
    onLostPointerCapture={() => setHolding(false)}
    onPointerLeave={() => setHolding(false)}
    onPointerCancel={() => { gesture.current = null; setHolding(false) }}>
    <header className="hud">
      <div className="progress" aria-hidden="true">
        {acts.map((act, chapter) => {
          const fraction = chapter < scene.chapter ? 1 : chapter === scene.chapter ? (scene.beat + 1) / act.moments.length : 0
          return <span key={act.id} style={{ '--fill': fraction } as CSSProperties}><i key={mobile && chapter === scene.chapter ? scene.id : act.id} ref={chapter === scene.chapter ? progress : undefined} /></span>
        })}
      </div>
      <div className="chapter-label"><span>{scene.label}</span><span>{index + 1} / {scenes.length}</span><MusicControl /></div>
    </header>

    <article key={scene.id} className="frame" data-photo={Boolean(photo || collage) || undefined} data-collage={collage || undefined} data-wide-photo={Boolean(photo && (scene.id === "programmes" || scene.id === "2027")) || undefined} data-stat={scene.value !== undefined || undefined} data-long-title={scene.title.length >= 28 || undefined}
      style={{ '--direction': direction, '--beat': scene.beat } as CSSProperties}>
      <div className="art" aria-hidden="true"><i /><i /><i /></div>
      {photo && <figure className="portrait">
        {photoButton(name, photo, photoDescriptions[name] ?? scene.title)}
        {scene.photo && <figcaption>My convocation · Poznań, Poland</figcaption>}
      </figure>}
      {collage && <div className="opening-collage" aria-label="Photos from the year">
        {openingPhotos.map(photoId => <div key={photoId}>{photoButton(photoId, photoPreview(photoId)!, photoDescriptions[photoId])}</div>)}
      </div>}
      <div className="copy">
        {scene.kicker && <p className="kicker">{scene.kicker}</p>}
        {scene.value !== undefined && <Counter value={scene.value} decimals={scene.decimals} />}
        <h1><span>{scene.value !== undefined && <span className="sr-only">{scene.value.toFixed(scene.decimals ?? 0)} </span>}{scene.title}</span></h1>
        {scene.body && <p className="body">{scene.body}</p>}
      </div>
    </article>

    <div className="controls">
      <button type="button" disabled={index === 0} aria-label="Previous scene" onClick={() => move(-1)}>‹</button>
      {mobile && index !== last && <button className="playback" type="button"
        aria-label={paused ? 'Resume autoplay' : 'Pause autoplay'} onClick={() => setPaused(value => !value)}>
        <span aria-hidden="true">{paused ? '▶' : 'Ⅱ'}</span>{paused ? 'Play' : 'Pause'}
      </button>}
      {!mobile && index === 0 && <span>Tap or swipe to begin</span>}
      {index === last && <button type="button" className="replay" onClick={() => move(1)}>Replay</button>}
      <button type="button" aria-label={index === last ? 'Replay story' : 'Next scene'} onClick={() => move(1)}>›</button>
    </div>
    <p className="sr-only" role="status">{scene.label}. Scene {index + 1} of {scenes.length}. {scene.value?.toFixed(scene.decimals ?? 0)} {scene.title}</p>
  </main>
  <dialog className="photo-viewer" ref={viewer} aria-label="Full-screen photo"
    onClose={() => setViewing(null)} onClick={event => {
      if (event.target === event.currentTarget) event.currentTarget.close()
    }}>
    <button type="button" aria-label="Close full-screen photo" onClick={() => viewer.current?.close()}>×</button>
    {viewing && <img src={photoByName.get(viewing)} alt={photoDescriptions[viewing] ?? scene.title}
      decoding="async" style={{ backgroundImage: 'url("' + photoPreview(viewing) + '")' }} />}
  </dialog></>
}
