import { useEffect, useRef, useState } from 'react'
import soundtrack from './assets/soundtrack.wav?url'

const volume = 0.26
const preference = 'year-review-music'

function Speaker({ enabled }: { enabled: boolean }) {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 9h4l5-4v14l-5-4H3z" />
    {enabled ? <path d="M15 9a4 4 0 0 1 0 6m2.8-8.8a8 8 0 0 1 0 11.6" /> : <path d="m16 9 5 6m0-6-5 6" />}
  </svg>
}

export function MusicControl() {
  const player = useRef<HTMLAudioElement>(null)
  const mixer = useRef<AudioContext | null>(null)
  const allowed = useRef(true)
  const starting = useRef(false)
  const [playing, setPlaying] = useState(false)

  function start() {
    const audio = player.current
    if (!audio || !allowed.current || starting.current || !audio.paused) return
    starting.current = true
    if (!mixer.current) {
      audio.volume = volume
      if (typeof AudioContext !== 'undefined') {
        try {
          const context = new AudioContext()
          const gain = context.createGain()
          gain.gain.value = volume
          context.createMediaElementSource(audio).connect(gain).connect(context.destination)
          mixer.current = context
          audio.volume = 1
        } catch {
          // The media element still supplies soft volume without Web Audio.
        }
      }
    }
    if (mixer.current?.state === 'suspended') void mixer.current.resume().catch(() => {})
    void audio.play().catch(() => {}).finally(() => { starting.current = false })
  }

  useEffect(() => {
    try { allowed.current = localStorage.getItem(preference) !== 'muted' } catch {}
    function unlock(event: Event) {
      if (!(event.target as Element | null)?.closest?.('.music')) start()
    }
    window.addEventListener('pointerup', unlock)
    window.addEventListener('click', unlock)
    window.addEventListener('keydown', unlock)
    return () => {
      window.removeEventListener('pointerup', unlock)
      window.removeEventListener('click', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])

  function toggle() {
    const audio = player.current
    if (!audio) return
    const enable = audio.paused && !starting.current
    allowed.current = enable
    try { localStorage.setItem(preference, enable ? 'enabled' : 'muted') } catch {}
    if (enable) start()
    else audio.pause()
  }

  return <div className="music">
    <audio ref={player} src={soundtrack} preload="none" loop
      onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setPlaying(false)} />
    <button type="button" onClick={toggle} aria-label={playing ? 'Mute background music' : 'Enable background music'} aria-pressed={playing}>
      <Speaker enabled={playing} />
    </button>
  </div>
}
