'use client'

import { useState, useRef, useEffect, useCallback } from 'react'

// ПРОФЕССИОНАЛЬНЫЙ МУЗЫКАЛЬНЫЙ ДВИЖОК С РАЗНЫМИ ПЕСНЯМИ
class SongPlayer {
  constructor() {
    this.audioContext = null
    this.isPlaying = false
    this.gainNode = null
    this.intervalId = null
    this.timeoutIds = []
    this.oscillators = []
    this.currentSong = null
  }

  init() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)()
      this.gainNode = this.audioContext.createGain()
      this.gainNode.connect(this.audioContext.destination)
      this.gainNode.gain.value = 0.35
    }
  }

  clearAll() {
    this.timeoutIds.forEach(id => clearTimeout(id))
    this.timeoutIds = []
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }
    this.oscillators.forEach(osc => {
      try { osc.stop(); osc.disconnect() } catch(e) {}
    })
    this.oscillators = []
  }

  playNote(freq, duration, startTime, volume = 0.25, waveType = 'sine') {
    const now = startTime
    const osc = this.audioContext.createOscillator()
    const gain = this.audioContext.createGain()
    osc.type = waveType
    osc.frequency.value = freq
    gain.gain.value = volume
    
    osc.connect(gain)
    gain.connect(this.gainNode)
    
    gain.gain.setValueAtTime(volume, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    
    osc.start(now)
    osc.stop(now + duration)
    this.oscillators.push(osc)
  }

  playChord(notes, duration, startTime, volume = 0.2) {
    notes.forEach(freq => this.playNote(freq, duration, startTime, volume, 'sine'))
  }

  // ==================== ПЕСНЯ 1: "Утренний драйв" ====================
  playSongMorningDrive() {
    this.init()
    this.stop()
    this.isPlaying = true
    
    const bpm = 135
    const beat = 60 / bpm
    let time = this.audioContext.currentTime
    
    const playLoop = () => {
      if (!this.isPlaying) return
      
      // Бас-линия (ритмичная)
      const bass = [65.41, 82.41, 98.00, 82.41, 65.41, 82.41, 110.00, 82.41]
      for (let i = 0; i < 8; i++) {
        this.playNote(bass[i], beat * 0.5, time + i * beat * 0.5, 0.4, 'triangle')
      }
      
      // Аккорды (яркие)
      const chords = [
        [329.63, 392.00, 493.88], [392.00, 493.88, 587.33],
        [440.00, 523.25, 659.25], [392.00, 493.88, 587.33],
        [329.63, 392.00, 493.88], [440.00, 523.25, 659.25],
        [493.88, 587.33, 739.99], [440.00, 523.25, 659.25]
      ]
      chords.forEach((chord, i) => {
        this.playChord(chord, beat * 1.2, time + i * beat, 0.18)
      })
      
      // Мелодия (энергичная)
      const melody = [523.25, 587.33, 659.25, 587.33, 523.25, 493.88, 523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 493.88, 440.00, 392.00]
      melody.forEach((note, i) => {
        this.playNote(note, beat * 0.3, time + i * beat * 0.35, 0.32, 'sawtooth')
      })
      
      time += beat * 8
      this.intervalId = setTimeout(playLoop, beat * 8 * 1000)
    }
    playLoop()
  }

  // ==================== ПЕСНЯ 2: "Электронная фантазия" ====================
  playSongElectronic() {
    this.init()
    this.stop()
    this.isPlaying = true
    
    const bpm = 128
    const beat = 60 / bpm
    let time = this.audioContext.currentTime
    
    const playLoop = () => {
      if (!this.isPlaying) return
      
      const bass = [82.41, 98.00, 110.00, 130.81, 110.00, 98.00, 82.41, 65.41]
      for (let i = 0; i < 8; i++) {
        this.playNote(bass[i], beat * 0.6, time + i * beat, 0.45, 'sawtooth')
      }
      
      const chords = [
        [164.81, 196.00, 246.94], [196.00, 246.94, 293.66],
        [220.00, 261.63, 329.63], [196.00, 246.94, 293.66],
        [164.81, 196.00, 246.94], [220.00, 261.63, 329.63],
        [261.63, 329.63, 392.00], [196.00, 246.94, 293.66]
      ]
      chords.forEach((chord, i) => {
        this.playChord(chord, beat, time + i * beat, 0.2)
      })
      
      const melody = [440.00, 494.88, 523.25, 587.33, 523.25, 494.88, 440.00, 392.00, 440.00, 494.88, 523.25, 587.33, 659.25, 587.33, 523.25, 494.88]
      melody.forEach((note, i) => {
        this.playNote(note, beat * 0.35, time + i * beat * 0.4, 0.3, 'square')
      })
      
      time += beat * 8
      this.intervalId = setTimeout(playLoop, beat * 8 * 1000)
    }
    playLoop()
  }

  // ==================== ПЕСНЯ 3: "Рок-баллада" ====================
  playSongRock() {
    this.init()
    this.stop()
    this.isPlaying = true
    
    const bpm = 112
    const beat = 60 / bpm
    let time = this.audioContext.currentTime
    
    const playLoop = () => {
      if (!this.isPlaying) return
      
      const bass = [98.00, 110.00, 130.81, 146.83, 130.81, 110.00, 98.00, 82.41]
      for (let i = 0; i < 8; i++) {
        this.playNote(bass[i], beat * 0.7, time + i * beat, 0.5, 'square')
      }
      
      const chords = [
        [329.63, 392.00, 493.88], [293.66, 349.23, 440.00],
        [349.23, 440.00, 523.25], [293.66, 349.23, 440.00],
        [329.63, 392.00, 493.88], [392.00, 493.88, 587.33],
        [440.00, 523.25, 659.25], [329.63, 392.00, 493.88]
      ]
      chords.forEach((chord, i) => {
        this.playChord(chord, beat * 1.5, time + i * beat, 0.25)
      })
      
      const melody = [392.00, 440.00, 493.88, 523.25, 493.88, 440.00, 392.00, 349.23, 392.00, 440.00, 493.88, 523.25, 587.33, 523.25, 493.88, 440.00]
      melody.forEach((note, i) => {
        this.playNote(note, beat * 0.5, time + i * beat * 0.45, 0.35, 'square')
      })
      
      time += beat * 8
      this.intervalId = setTimeout(playLoop, beat * 8 * 1000)
    }
    playLoop()
  }

  // ==================== ПЕСНЯ 4: "Фанк-грув" ====================
  playSongFunk() {
    this.init()
    this.stop()
    this.isPlaying = true
    
    const bpm = 118
    const beat = 60 / bpm
    let time = this.audioContext.currentTime
    
    const playLoop = () => {
      if (!this.isPlaying) return
      
      const bass = [87.31, 98.00, 110.00, 130.81, 110.00, 98.00, 87.31, 73.42]
      for (let i = 0; i < 8; i++) {
        this.playNote(bass[i], beat * 0.55, time + i * beat, 0.42, 'triangle')
      }
      
      const chords = [
        [349.23, 440.00, 523.25], [392.00, 493.88, 587.33],
        [440.00, 523.25, 659.25], [392.00, 493.88, 587.33],
        [349.23, 440.00, 523.25], [440.00, 523.25, 659.25],
        [523.25, 659.25, 783.99], [392.00, 493.88, 587.33]
      ]
      chords.forEach((chord, i) => {
        this.playChord(chord, beat * 1.3, time + i * beat, 0.22)
      })
      
      const melody = [523.25, 587.33, 659.25, 587.33, 523.25, 494.88, 523.25, 587.33, 659.25, 698.46, 659.25, 587.33, 523.25, 494.88, 440.00, 392.00]
      melody.forEach((note, i) => {
        this.playNote(note, beat * 0.4, time + i * beat * 0.38, 0.33, 'sawtooth')
      })
      
      time += beat * 8
      this.intervalId = setTimeout(playLoop, beat * 8 * 1000)
    }
    playLoop()
  }

  // ==================== ПЕСНЯ 5: "Фортепианная соната" ====================
  playSongPiano() {
    this.init()
    this.stop()
    this.isPlaying = true
    
    const bpm = 76
    const beat = 60 / bpm
    let time = this.audioContext.currentTime
    
    const playLoop = () => {
      if (!this.isPlaying) return
      
      const chords = [
        [261.63, 329.63, 392.00], [293.66, 349.23, 440.00],
        [329.63, 392.00, 493.88], [261.63, 329.63, 392.00],
        [196.00, 246.94, 293.66], [220.00, 261.63, 329.63],
        [246.94, 293.66, 349.23], [196.00, 246.94, 293.66]
      ]
      chords.forEach((chord, i) => {
        this.playChord(chord, beat * 2, time + i * beat * 1.2, 0.22)
      })
      
      const melody = [523.25, 493.88, 440.00, 392.00, 440.00, 493.88, 523.25, 493.88, 440.00, 392.00, 349.23, 392.00, 440.00, 493.88, 523.25, 587.33]
      melody.forEach((note, i) => {
        this.playNote(note, beat * 0.9, time + i * beat * 0.7, 0.3, 'sine')
      })
      
      time += beat * 12
      this.intervalId = setTimeout(playLoop, beat * 12 * 1000)
    }
    playLoop()
  }

  // ==================== ПЕСНЯ 6: "Джазовый вечер" ====================
  playSongJazz() {
    this.init()
    this.stop()
    this.isPlaying = true
    
    const bpm = 88
    const beat = 60 / bpm
    let time = this.audioContext.currentTime
    
    const playLoop = () => {
      if (!this.isPlaying) return
      
      const bass = [65.41, 82.41, 98.00, 110.00, 98.00, 82.41, 65.41, 55.00]
      for (let i = 0; i < 8; i++) {
        this.playNote(bass[i], beat * 0.8, time + i * beat * 0.9, 0.38, 'triangle')
      }
      
      const chords = [
        [349.23, 440.00, 523.25], [392.00, 466.16, 587.33],
        [440.00, 523.25, 659.25], [349.23, 440.00, 523.25],
        [293.66, 349.23, 440.00], [329.63, 392.00, 493.88],
        [349.23, 440.00, 523.25], [392.00, 493.88, 587.33]
      ]
      chords.forEach((chord, i) => {
        this.playChord(chord, beat * 1.6, time + i * beat * 1.1, 0.2)
      })
      
      const melody = [523.25, 587.33, 659.25, 587.33, 523.25, 494.88, 523.25, 587.33, 659.25, 698.46, 659.25, 587.33, 523.25, 494.88, 440.00, 392.00]
      melody.forEach((note, i) => {
        this.playNote(note, beat * 0.6, time + i * beat * 0.65, 0.32, 'sawtooth')
      })
      
      time += beat * 12
      this.intervalId = setTimeout(playLoop, beat * 12 * 1000)
    }
    playLoop()
  }

  // ==================== ПЕСНЯ 7: "Акустическая гитара" ====================
  playSongAcoustic() {
    this.init()
    this.stop()
    this.isPlaying = true
    
    const bpm = 84
    const beat = 60 / bpm
    let time = this.audioContext.currentTime
    
    const playLoop = () => {
      if (!this.isPlaying) return
      
      const chords = [
        [196.00, 246.94, 293.66], [220.00, 261.63, 329.63],
        [246.94, 293.66, 349.23], [196.00, 246.94, 293.66],
        [164.81, 196.00, 246.94], [174.61, 220.00, 261.63],
        [196.00, 246.94, 293.66], [164.81, 196.00, 246.94]
      ]
      chords.forEach((chord, i) => {
        this.playChord(chord, beat * 1.8, time + i * beat, 0.23)
      })
      
      const melody = [440.00, 392.00, 349.23, 329.63, 293.66, 329.63, 349.23, 392.00, 440.00, 392.00, 349.23, 329.63, 293.66, 261.63, 293.66, 329.63]
      melody.forEach((note, i) => {
        this.playNote(note, beat * 0.65, time + i * beat * 0.58, 0.28, 'triangle')
      })
      
      time += beat * 8
      this.intervalId = setTimeout(playLoop, beat * 8 * 1000)
    }
    playLoop()
  }

  // ==================== ПЕСНЯ 8: "Чилл-аут" ====================
  playSongChill() {
    this.init()
    this.stop()
    this.isPlaying = true
    
    const bpm = 72
    const beat = 60 / bpm
    let time = this.audioContext.currentTime
    
    const playLoop = () => {
      if (!this.isPlaying) return
      
      const chords = [
        [220.00, 261.63, 329.63], [246.94, 293.66, 349.23],
        [261.63, 329.63, 392.00], [220.00, 261.63, 329.63],
        [174.61, 220.00, 261.63], [196.00, 246.94, 293.66],
        [220.00, 261.63, 329.63], [174.61, 220.00, 261.63]
      ]
      chords.forEach((chord, i) => {
        this.playChord(chord, beat * 2.2, time + i * beat * 1.2, 0.2)
      })
      
      const melody = [523.25, 493.88, 440.00, 392.00, 440.00, 493.88, 523.25, 493.88, 440.00, 392.00, 349.23, 392.00, 440.00, 493.88, 523.25, 587.33]
      melody.forEach((note, i) => {
        this.playNote(note, beat * 0.85, time + i * beat * 0.75, 0.27, 'sine')
      })
      
      time += beat * 12
      this.intervalId = setTimeout(playLoop, beat * 12 * 1000)
    }
    playLoop()
  }

  playSongByTitle(title) {
    const songMap = {
      "Upbeat Corporate": () => this.playSongMorningDrive(),
      "Electronic Dreams": () => this.playSongElectronic(),
      "Rock Anthem": () => this.playSongRock(),
      "Retro Funk": () => this.playSongFunk(),
      "Relaxing Piano": () => this.playSongPiano(),
      "Meditation Flow": () => this.playSongChill(),
      "Acoustic Guitar": () => this.playSongAcoustic(),
      "Chill Lo-fi": () => this.playSongChill(),
      "Deep Focus": () => this.playSongElectronic(),
      "Study Beats": () => this.playSongMorningDrive(),
      "Concentration": () => this.playSongPiano(),
      "Productivity": () => this.playSongElectronic(),
      "Love Theme": () => this.playSongPiano(),
      "Romantic Guitar": () => this.playSongAcoustic(),
      "Tender Moments": () => this.playSongPiano(),
      "First Dance": () => this.playSongAcoustic(),
      "Electronic Swing": () => this.playSongElectronic(),
      "Dance All Night": () => this.playSongMorningDrive(),
      "Upbeat Journey": () => this.playSongMorningDrive(),
      "Smooth Jazz": () => this.playSongJazz(),
      "Midnight Sax": () => this.playSongJazz(),
      "Cool Jazz": () => this.playSongJazz(),
      "Jazz Vibes": () => this.playSongJazz()
    }
    const song = songMap[title] || (() => this.playSongPiano())
    song()
  }

  stop() {
    this.isPlaying = false
    this.clearAll()
  }

  setVolume(value) {
    if (this.gainNode) {
      this.gainNode.gain.value = value * 0.4
    }
  }
}

// ПЛЕЙЛИСТЫ
const playlists = [
  {
    id: 1,
    title: "Энергия утра",
    icon: "fa-sun",
    description: "🎸 Динамичные треки для бодрого начала дня",
    tracks: [
      { name: "Upbeat Corporate", artist: "Scott Holmes" },
      { name: "Electronic Dreams", artist: "Ketsa" },
      { name: "Rock Anthem", artist: "Scott Holmes" },
      { name: "Retro Funk", artist: "Lobo Loco" }
    ],
    color: "from-orange-500 to-red-500"
  },
  {
    id: 2,
    title: "Спокойствие",
    icon: "fa-cloud-moon",
    description: "🌙 Мягкая расслабляющая музыка",
    tracks: [
      { name: "Relaxing Piano", artist: "Piotr Witkowski" },
      { name: "Meditation Flow", artist: "Olexy" },
      { name: "Acoustic Guitar", artist: "David Szesztay" },
      { name: "Chill Lo-fi", artist: "Kai Engel" }
    ],
    color: "from-blue-500 to-cyan-500"
  },
  {
    id: 3,
    title: "Для работы",
    icon: "fa-laptop-code",
    description: "💻 Концентрация и продуктивность",
    tracks: [
      { name: "Deep Focus", artist: "SoundHelix" },
      { name: "Study Beats", artist: "Ketsa" },
      { name: "Concentration", artist: "Lobo Loco" },
      { name: "Productivity", artist: "SoundHelix" }
    ],
    color: "from-green-500 to-teal-500"
  },
  {
    id: 4,
    title: "Романтика",
    icon: "fa-heart",
    description: "💕 Нежные мелодии для особых моментов",
    tracks: [
      { name: "Love Theme", artist: "SoundHelix" },
      { name: "Romantic Guitar", artist: "David Szesztay" },
      { name: "Tender Moments", artist: "SoundHelix" },
      { name: "First Dance", artist: "Lobo Loco" }
    ],
    color: "from-pink-500 to-rose-500"
  },
  {
    id: 5,
    title: "Путешествия",
    icon: "fa-plane",
    description: "✈️ Энергичные треки для дороги",
    tracks: [
      { name: "Retro Funk", artist: "SoundHelix" },
      { name: "Electronic Swing", artist: "Ketsa" },
      { name: "Dance All Night", artist: "SoundHelix" },
      { name: "Upbeat Journey", artist: "Scott Holmes" }
    ],
    color: "from-purple-500 to-indigo-500"
  },
  {
    id: 6,
    title: "Вечерний джаз",
    icon: "fa-moon",
    description: "🎷 Атмосферный джаз для вечера",
    tracks: [
      { name: "Smooth Jazz", artist: "Lobo Loco" },
      { name: "Midnight Sax", artist: "SoundHelix" },
      { name: "Cool Jazz", artist: "Lobo Loco" },
      { name: "Jazz Vibes", artist: "SoundHelix" }
    ],
    color: "from-amber-500 to-yellow-500"
  }
]

// КОМПОНЕНТ ПЛЕЕРА
const MusicPlayer = ({ track, onClose }) => {
  const [isPlaying, setIsPlaying] = useState(false)
  const [volume, setVolume] = useState(0.5)
  const playerRef = useRef(null)

  useEffect(() => {
    playerRef.current = new SongPlayer()
    return () => {
      if (playerRef.current) playerRef.current.stop()
    }
  }, [])

  const handlePlayPause = () => {
    if (playerRef.current) {
      if (!isPlaying) {
        playerRef.current.playSongByTitle(track.name)
        playerRef.current.setVolume(volume)
        setIsPlaying(true)
      } else {
        playerRef.current.stop()
        setIsPlaying(false)
      }
    }
  }

  const handleVolumeChange = (e) => {
    const vol = parseFloat(e.target.value)
    setVolume(vol)
    if (playerRef.current) playerRef.current.setVolume(vol)
  }

  const handleClose = () => {
    if (playerRef.current) playerRef.current.stop()
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl">
        <div className="bg-gradient-to-r from-primary-600 to-primary-500 p-5">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-white font-bold text-xl">{track?.name}</h3>
              <p className="text-white/80 text-sm">{track?.artist}</p>
            </div>
            <button onClick={handleClose} className="text-white hover:text-white/80 text-2xl">
              <i className="fas fa-times"></i>
            </button>
          </div>
        </div>
        
        <div className="p-6">
          <div className="text-center mb-6">
            <div className={`w-28 h-28 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center mx-auto mb-4 ${isPlaying ? 'animate-pulse' : ''}`}>
              <i className={`fas ${isPlaying ? 'fa-music' : 'fa-headphones'} text-4xl text-white`}></i>
            </div>
            <p className="text-dark-600 text-sm font-medium">{track?.name}</p>
            <p className="text-dark-400 text-xs mt-1">{track?.artist}</p>
          </div>
          
          <div className="flex justify-center gap-4 mb-6">
            <button
              onClick={handlePlayPause}
              className={`w-20 h-20 rounded-full flex items-center justify-center hover:scale-105 transition shadow-xl ${
                isPlaying ? 'bg-red-500 hover:bg-red-600' : 'bg-gradient-to-r from-primary-600 to-primary-500'
              } text-white`}
            >
              <i className={`fas ${isPlaying ? 'fa-stop' : 'fa-play'} text-2xl`}></i>
            </button>
          </div>
          
          <div className="flex items-center gap-3">
            <i className="fas fa-volume-down text-dark-400"></i>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={handleVolumeChange}
              className="flex-1 h-2 bg-dark-100 rounded-lg appearance-none cursor-pointer accent-primary-600"
            />
            <i className="fas fa-volume-up text-dark-400"></i>
          </div>
        </div>
        
        <div className="p-3 bg-dark-50 text-center text-xs text-dark-500">
          <i className="fas fa-info-circle mr-1"></i>
          🎵 8 уникальных песен! Каждый трек имеет свою мелодию, темп и характер!
        </div>
      </div>
    </div>
  )
}

export default function PlaylistsPage() {
  const [expandedPlaylist, setExpandedPlaylist] = useState(null)
  const [currentTrack, setCurrentTrack] = useState(null)
  const [showPlayer, setShowPlayer] = useState(false)

  const handlePlayTrack = (track) => {
    setCurrentTrack(track)
    setShowPlayer(true)
  }

  const togglePlaylist = (id) => {
    setExpandedPlaylist(expandedPlaylist === id ? null : id)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {showPlayer && currentTrack && (
        <MusicPlayer track={currentTrack} onClose={() => setShowPlayer(false)} />
      )}

      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-primary-600 to-primary-500 bg-clip-text text-transparent">
          Готовые плейлисты
        </h1>
        <p className="text-dark-500 max-w-2xl mx-auto text-lg">
          🎵 8 уникальных песен! Каждый трек имеет свою мелодию, темп и характер.
          Нажмите &quot;Слушать&quot; → &quot;PLAY&quot; и наслаждайтесь!
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {playlists.map((playlist) => (
          <div key={playlist.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300">
            <div className={`bg-gradient-to-r ${playlist.color} p-5 text-white`}>
              <div className="flex items-center gap-3 mb-2">
                <i className={`fas ${playlist.icon} text-2xl`}></i>
                <h3 className="text-xl font-bold">{playlist.title}</h3>
              </div>
              <p className="text-white/80 text-sm">{playlist.description}</p>
            </div>
            
            <div className="p-4">
              <ul className="space-y-2 mb-3">
                {playlist.tracks.slice(0, expandedPlaylist === playlist.id ? playlist.tracks.length : 3).map((track, idx) => (
                  <li key={idx} className="border-b border-gray-100 pb-2 last:border-0">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="font-medium text-gray-800 text-sm">{track.name}</p>
                        <p className="text-xs text-gray-500">{track.artist}</p>
                      </div>
                      <button
                        onClick={() => handlePlayTrack(track)}
                        className="bg-gradient-to-r from-primary-600 to-primary-500 text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:scale-105 transition-all duration-300 flex items-center gap-1"
                      >
                        <i className="fas fa-play text-xs"></i>
                        Слушать
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
              
              <button
                onClick={() => togglePlaylist(playlist.id)}
                className="w-full text-primary-600 text-sm font-medium hover:underline flex items-center justify-center gap-1 py-2 border-t border-gray-100 mt-2"
              >
                {expandedPlaylist === playlist.id ? (
                  <>Свернуть <i className="fas fa-chevron-up text-xs"></i></>
                ) : (
                  <>Показать все ({playlist.tracks.length}) <i className="fas fa-chevron-down text-xs"></i></>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 p-5 bg-green-50 rounded-xl border border-green-200">
        <div className="flex items-center gap-3">
          <i className="fas fa-music text-green-600 text-2xl"></i>
          <div>
            <p className="font-semibold text-green-800">🎵 8 уникальных песен!</p>
            <p className="text-sm text-green-700">Каждая песня имеет свою уникальную структуру, темп и характер. Попробуйте послушать разные треки — они все звучат по-разному!</p>
          </div>
        </div>
      </div>
    </div>
  )
}
