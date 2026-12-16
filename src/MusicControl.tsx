import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'

const [soundtrack] = Object.values(import.meta.glob<string>(
  './assets/soundtrack.{mp3,m4a,ogg,wav}', { eager: true, import: 'default', query: '?url' },
))

export function MusicControl() {
  const player = useRef<HTMLAudioElement>(null)
  const picker = useRef<HTMLInputElement>(null)
  const localTrack = useRef<string | null>(null)
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState(false)

  useEffect(() => () => {
    if (localTrack.current) URL.revokeObjectURL(localTrack.current)
  }, [])

  async function play(audio: HTMLAudioElement) {
    setError(false)
    try {
      await audio.play()
    } catch {
      setError(true)
    }
  }

  function toggle() {
    const audio = player.current
    if (!audio) return
    if (!audio.paused) audio.pause()
    else if (localTrack.current || soundtrack) void play(audio)
    else picker.current?.click()
  }

  function selectTrack(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    const audio = player.current
    if (!file || !audio) return
    const previous = localTrack.current
    localTrack.current = URL.createObjectURL(file)
    audio.src = localTrack.current
    if (previous) URL.revokeObjectURL(previous)
    audio.volume = 0.32
    void play(audio)
    event.currentTarget.value = ''
  }

  return <div className="music">
    <audio ref={player} src={soundtrack} preload="none" loop
      onPlay={event => { event.currentTarget.volume = 0.32; setPlaying(true) }}
      onPause={() => setPlaying(false)}
      onError={() => { setPlaying(false); setError(true) }} />
    <input ref={picker} type="file" accept="audio/*,.mp3,.m4a,.ogg,.wav" hidden onChange={selectTrack} />
    <button type="button" onClick={toggle} aria-label={playing ? 'Turn music off' : 'Turn music on or choose an audio file'} aria-pressed={playing}>
      <span aria-hidden="true">♫</span> {playing ? 'On' : 'Off'}
    </button>
    {error && <button type="button" className="music-error" onClick={() => picker.current?.click()}>Try another audio file</button>}
  </div>
}
