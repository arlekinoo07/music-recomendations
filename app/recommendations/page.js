'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

const moods = [
  {
    id: 'calm',
    name: 'Спокойное',
    icon: 'fa-cloud-moon',
    color: 'from-sky-500 to-cyan-500',
    description: 'Мягкие и расслабляющие композиции',
  },
  {
    id: 'focus',
    name: 'Для работы',
    icon: 'fa-brain',
    color: 'from-emerald-500 to-teal-500',
    description: 'Ненавязчивые треки для концентрации',
  },
  {
    id: 'energetic',
    name: 'Энергичное',
    icon: 'fa-bolt',
    color: 'from-orange-500 to-rose-500',
    description: 'Бодрая музыка с хорошим темпом',
  },
  {
    id: 'romantic',
    name: 'Романтика',
    icon: 'fa-heart',
    color: 'from-pink-500 to-rose-500',
    description: 'Теплые и чувственные мелодии',
  },
]

function formatDuration(seconds) {
  if (!seconds || Number.isNaN(seconds)) {
    return 'Не указано'
  }

  const totalSeconds = Math.max(0, Math.round(seconds))
  const minutes = Math.floor(totalSeconds / 60)
  const restSeconds = totalSeconds % 60

  return `${minutes}:${String(restSeconds).padStart(2, '0')}`
}

export default function RecommendationsPage() {
  const [selectedMood, setSelectedMood] = useState('calm')
  const [tracks, setTracks] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')
  const [meta, setMeta] = useState({
    vibe: '',
    keywords: [],
    source: 'fallback',
    hasMore: false,
  })
  const latestRequestRef = useRef(0)

  const selectedMoodInfo = useMemo(
    () => moods.find((mood) => mood.id === selectedMood) ?? moods[0],
    [selectedMood]
  )

  const loadTracks = useCallback(async ({ mood, reset, currentTracks = [] }) => {
    const requestId = Date.now()
    latestRequestRef.current = requestId

    if (reset) {
      setLoading(true)
      setError('')
      setMeta({
        vibe: '',
        keywords: [],
        source: 'fallback',
        hasMore: false,
      })
    } else {
      setLoadingMore(true)
      setError('')
    }

    try {
      const response = await fetch('/api/recommendations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          mood,
          excludeIds: reset ? [] : currentTracks.map((track) => track.id),
        }),
      })

      const data = await response.json()

      if (latestRequestRef.current !== requestId) {
        return
      }

      if (!response.ok) {
        throw new Error(data.error || 'Не удалось загрузить музыку.')
      }

      setMeta({
        vibe: data.vibe,
        keywords: data.keywords ?? [],
        source: data.source ?? 'fallback',
        hasMore: Boolean(data.hasMore),
      })

      setTracks((currentTracks) => {
        const nextTracks = reset ? data.tracks : [...currentTracks, ...data.tracks]
        return nextTracks
      })
    } catch (requestError) {
      if (latestRequestRef.current !== requestId) {
        return
      }

      setError(requestError.message || 'Не удалось загрузить музыку.')
    } finally {
      if (latestRequestRef.current === requestId) {
        setLoading(false)
        setLoadingMore(false)
      }
    }
  }, [])

  useEffect(() => {
    loadTracks({ mood: selectedMood, reset: true, currentTracks: [] })
  }, [loadTracks, selectedMood])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-900 via-slate-800 to-sky-900 px-6 py-8 md:px-10 md:py-10 text-white mb-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(125,211,252,0.25),_transparent_35%),radial-gradient(circle_at_bottom_left,_rgba(244,114,182,0.18),_transparent_32%)]" />
        <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-sm uppercase tracking-[0.35em] text-sky-200 mb-3">
              AI Music Discovery
            </p>
            <h1 className="text-3xl md:text-5xl font-bold leading-tight mb-4">
              Нейросеть подбирает музыку из открытых источников, а вы слушаете сразу на странице
            </h1>
            <p className="text-slate-200 text-base md:text-lg max-w-2xl">
              Выберите настроение, и мы найдем 10 доступных треков с прямым аудио. Кнопка &quot;Еще&quot;
              подгружает следующую десятку без повторов.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 min-w-full sm:min-w-[320px] lg:min-w-[360px]">
            {moods.map((mood) => (
              <button
                key={mood.id}
                type="button"
                onClick={() => setSelectedMood(mood.id)}
                className={`rounded-2xl border px-4 py-4 text-left transition-all duration-300 ${
                  selectedMood === mood.id
                    ? 'border-white/60 bg-white/18 shadow-lg shadow-sky-950/20'
                    : 'border-white/10 bg-white/8 hover:bg-white/14'
                }`}
              >
                <div className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${mood.color} mb-3`}>
                  <i className={`fas ${mood.icon} text-white`} />
                </div>
                <div className="font-semibold text-white">{mood.name}</div>
                <div className="text-sm text-slate-300">{mood.description}</div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-6">
        <div className="card p-5 md:p-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between mb-6">
            <div>
              <p className="text-sm uppercase tracking-[0.25em] text-primary-500 mb-2">
                Подборка
              </p>
              <h2 className="text-2xl font-bold text-dark-700">
                {selectedMoodInfo.name}: 10 треков в открытом доступе
              </h2>
              <p className="text-dark-500 mt-2">
                {meta.vibe || 'Подбираем музыку, которую можно включить прямо сейчас.'}
              </p>
              <p className="text-xs text-dark-400 mt-2">
                Первая загрузка может занять 2-6 секунд, следующие подборки приходят быстрее.
              </p>
            </div>

            <div className="rounded-2xl bg-primary-50 px-4 py-3 text-sm text-dark-600">
              <div>
                Источник подбора: <span className="font-semibold">{meta.source === 'ai' ? 'нейросеть' : 'резервный алгоритм'}</span>
              </div>
              <div className="mt-1">
                Ключевые слова: {meta.keywords.length ? meta.keywords.join(', ') : 'подбираются'}
              </div>
            </div>
          </div>

          {loading ? (
            <div className="grid gap-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="animate-pulse rounded-3xl border border-primary-100 bg-primary-50/60 p-5">
                  <div className="h-4 w-32 rounded bg-primary-100 mb-3" />
                  <div className="h-7 w-3/4 rounded bg-primary-100 mb-3" />
                  <div className="h-4 w-1/2 rounded bg-primary-100" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-3xl border border-red-200 bg-red-50 px-5 py-6 text-red-700">
              <div className="font-semibold mb-2">Не получилось загрузить музыку</div>
              <p className="text-sm">{error}</p>
              <button
                type="button"
                onClick={() => loadTracks({ mood: selectedMood, reset: true })}
                className="btn-secondary mt-4"
              >
                Попробовать снова
              </button>
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {tracks.map((track, index) => {
                return (
                  <div
                    key={track.id}
                    className="rounded-3xl border border-dark-100 bg-white p-5 transition-all duration-300 hover:border-primary-200 hover:shadow-md"
                  >
                    <div className="flex flex-col gap-4">
                      <div className="flex gap-4 text-left">
                        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${selectedMoodInfo.color} text-white`}>
                          <span className="text-sm font-bold">{String(index + 1).padStart(2, '0')}</span>
                        </div>

                        <div>
                          <div className="text-xs uppercase tracking-[0.2em] text-dark-400 mb-2">
                            Открытый трек
                          </div>
                          <h3 className="text-xl font-semibold text-dark-700">{track.title}</h3>
                          <p className="text-dark-500 mt-1">
                            {track.artist} • {formatDuration(track.durationSeconds)}
                          </p>
                          <p className="text-sm text-dark-400 mt-2">
                            {track.collection}
                          </p>
                        </div>
                      </div>

                      <audio
                        controls
                        preload="none"
                        className="w-full"
                        src={track.audioUrl}
                      >
                        Ваш браузер не поддерживает аудио.
                      </audio>

                      <div className="flex flex-wrap gap-3">
                        <a
                          href={track.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-secondary"
                        >
                          <i className="fas fa-arrow-up-right-from-square" />
                          Источник
                        </a>
                        <a
                          href={track.audioUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-primary"
                        >
                          <i className="fas fa-download" />
                          Открыть аудио
                        </a>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {!loading && !error && tracks.length > 0 && (
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={() => loadTracks({ mood: selectedMood, reset: false, currentTracks: tracks })}
                disabled={loadingMore || !meta.hasMore}
                className={`btn-primary ${(!meta.hasMore || loadingMore) ? 'opacity-70 cursor-not-allowed' : ''}`}
              >
                <i className={`fas ${loadingMore ? 'fa-spinner fa-spin' : 'fa-rotate-right'}`} />
                {loadingMore ? 'Подбираем еще 10...' : meta.hasMore ? 'Еще 10 песен' : 'Больше треков пока нет'}
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card p-5 md:p-6">
          <p className="text-sm uppercase tracking-[0.25em] text-primary-500 mb-3">
            Как слушать
          </p>
          <div className="space-y-3 text-sm text-dark-600">
            <p>Каждая карточка уже содержит встроенный плеер, можно запускать музыку сразу в списке.</p>
            <p>Нажмите `Еще 10 песен`, чтобы подгрузить следующую подборку и получить больше треков на странице.</p>
          </div>
        </div>

        <div className="card p-5 md:p-6">
          <p className="text-sm uppercase tracking-[0.25em] text-primary-500 mb-3">
            Что подбирается
          </p>
          <div className="space-y-3 text-sm text-dark-600">
            <p>1. Нейросеть формирует поисковые фразы под выбранное настроение.</p>
            <p>2. Сервер ищет музыку в открытых каталогах с прямыми аудиофайлами.</p>
            <p>3. На странице показываются несколько песен сразу, и у каждой свой встроенный player.</p>
          </div>
        </div>
      </section>
    </div>
  )
}
