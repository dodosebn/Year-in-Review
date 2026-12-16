import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'

const bundledTracks = Object.entries(import.meta.glob<string>(
  './assets/soundtrack*.{mp3,m4a,ogg,wav}', { eager: true, import: 'default', query: '?url' },
)).sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true })).map(([, url]) => url)

const volume = 0.26
const fadeSeconds = 2.5
const preference = 'year-review-music'

function Speaker({ enabled }: { enabled: boolean }) {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 9h4l5-4v14l-5-4H3z" />
    {enabled ? <path d="M15 9a4 4 0 0 1 0 6m2.8-8.8a8 8 0 0 1 0 11.6" /> : <path d="m16 9 5 6m0-6-5 6" />}
  </svg>
}

export function MusicControl() {
  const first = useRef<HTMLAudioElement>(null)
  const second = useRef<HTMLAudioElement>(null)
  const picker = useRef<HTMLInputElement>(null)
  const tracks = useRef(bundledTracks)
  const local = useRef<string[]>([])
  const context = useRef<AudioContext | null>(null)
  const gains = useRef(new Map<HTMLAudioElement, GainNode>())
  const active = useRef(0)
  const index = useRef(0)
  const wanted = useRef(true)
  const busy = useRef(false)
  const revision = useRef(0)
  const fade = useRef<number | undefined>(undefined)
  const retiring = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState(false)
  const [message, setMessage] = useState('')

  function deck(slot = active.current) {
    return (slot === 0 ? first : second).current
  }

  function setLevel(audio: HTMLAudioElement, level: number) {
    const gain = gains.current.get(audio)
    if (gain) gain.gain.value = level
    else audio.volume = level
  }

  function activateMixer() {
    if (typeof AudioContext === 'undefined') return
    if (!context.current) {
      const mixer = new AudioContext()
      context.current = mixer
      for (const audio of [first.current, second.current]) {
        if (!audio) continue
        const gain = mixer.createGain()
        gain.gain.value = volume
        mixer.createMediaElementSource(audio).connect(gain).connect(mixer.destination)
        audio.volume = 1
        gains.current.set(audio, gain)
      }
    }
    if (context.current.state === 'suspended') void context.current.resume().catch(() => {})
  }

  function finishFade() {
    window.clearInterval(fade.current)
    fade.current = undefined
    retiring.current?.pause()
    retiring.current = null
    const audio = deck()
    if (audio) setLevel(audio, volume)
  }

  function loadTrack(audio: HTMLAudioElement, url: string, preload: 'metadata' | 'auto') {
    audio.preload = preload
    if (audio.getAttribute('src') !== url) audio.src = url
  }

  function prepareNext() {
    if (tracks.current.length < 2) return
    const incoming = deck(1 - active.current)
    const nextUrl = tracks.current[(index.current + 1) % tracks.current.length]
    if (incoming && incoming !== retiring.current) loadTrack(incoming, nextUrl, 'metadata')
  }

  async function start() {
    const audio = deck()
    const url = tracks.current[index.current]
    if (!audio || !url || busy.current || !wanted.current) return
    const attempt = revision.current
    activateMixer()
    loadTrack(audio, url, 'auto')
    audio.loop = tracks.current.length === 1
    setLevel(audio, volume)
    try {
      await audio.play()
      if (!wanted.current) audio.pause()
      if (attempt !== revision.current) return
      setPlaying(!audio.paused)
      setMessage('')
      if (!audio.paused) prepareNext()
    } catch {
      if (attempt === revision.current) setPlaying(false)
    }
  }

  async function advance(outgoing: HTMLAudioElement) {
    if (outgoing !== deck() || !wanted.current || busy.current || tracks.current.length < 2) return
    const slot = 1 - active.current
    const incoming = deck(slot)
    if (!incoming) return
    finishFade()
    busy.current = true
    const attempt = revision.current
    const next = (index.current + 1) % tracks.current.length
    loadTrack(incoming, tracks.current[next], 'auto')
    incoming.currentTime = 0
    incoming.loop = false
    setLevel(incoming, 0)
    try {
      await incoming.play()
      if (attempt !== revision.current || !wanted.current) return
      active.current = slot
      index.current = next
      retiring.current = outgoing
      const startTime = performance.now()
      const remaining = outgoing.duration - outgoing.currentTime
      const duration = Math.min(fadeSeconds, Math.max(0, remaining)) * 1000
      if (!duration || outgoing.ended) {
        finishFade()
        prepareNext()
        return
      }
      fade.current = window.setInterval(() => {
        const weight = Math.min(1, (performance.now() - startTime) / duration)
        setLevel(outgoing, volume * (1 - weight))
        setLevel(incoming, volume * weight)
        if (weight === 1) {
          finishFade()
          prepareNext()
        }
      }, 40)
    } catch {
      if (attempt === revision.current && outgoing.ended) {
        setPlaying(false)
        setMessage('The next audio track could not play.')
      }
    } finally {
      if (attempt === revision.current) busy.current = false
    }
  }

  useEffect(() => {
    try { wanted.current = localStorage.getItem(preference) !== 'muted' } catch {}
    function unlock(event: Event) {
      if ((event.target as Element | null)?.closest?.('.music')) return
      const audio = deck()
      if (wanted.current && audio?.paused) void start()
    }
    window.addEventListener('pointerup', unlock)
    window.addEventListener('keydown', unlock)
    return () => {
      window.removeEventListener('pointerup', unlock)
      window.removeEventListener('keydown', unlock)
      window.clearInterval(fade.current)
      for (const url of local.current) URL.revokeObjectURL(url)
    }
  }, [])

  function remember(enabled: boolean) {
    wanted.current = enabled
    try { localStorage.setItem(preference, enabled ? 'enabled' : 'muted') } catch {}
  }

  function toggle() {
    if (playing || busy.current || (deck() && !deck()!.paused)) {
      remember(false)
      revision.current++
      busy.current = false
      finishFade()
      first.current?.pause()
      second.current?.pause()
      setPlaying(false)
    } else if (tracks.current.length) {
      remember(true)
      void start()
    } else {
      picker.current?.click()
    }
  }

  function selectTracks(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? [])
    if (!files.length) return
    revision.current++
    busy.current = false
    finishFade()
    first.current?.pause()
    second.current?.pause()
    for (const url of local.current) URL.revokeObjectURL(url)
    local.current = files.map(file => URL.createObjectURL(file))
    tracks.current = local.current
    active.current = 0
    index.current = 0
    remember(true)
    void start()
    event.currentTarget.value = ''
  }

  function checkEnd(audio: HTMLAudioElement) {
    const remaining = audio.duration - audio.currentTime
    if (remaining <= fadeSeconds && remaining >= 0) void advance(audio)
  }

  return <div className="music">
    {[first, second].map((ref, slot) => <audio key={slot} ref={ref} preload="none"
      onTimeUpdate={event => checkEnd(event.currentTarget)}
      onEnded={event => {
        if (event.currentTarget !== deck()) return
        if (tracks.current.length > 1) void advance(event.currentTarget)
        else setPlaying(false)
      }} />)}
    <input ref={picker} type="file" accept="audio/*,.mp3,.m4a,.ogg,.wav" multiple hidden onChange={selectTracks} />
    <button type="button" onClick={toggle} aria-label={playing ? 'Mute background music' : tracks.current.length ? 'Enable background music' : 'Choose background music'} aria-pressed={playing}>
      <Speaker enabled={playing} />
    </button>
    <span className="sr-only" role="status">{message}</span>
  </div>
}
