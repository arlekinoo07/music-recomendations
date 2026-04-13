import { NextResponse } from 'next/server'

const OPENAI_API_URL = 'https://api.openai.com/v1/responses'
const INTERNET_ARCHIVE_SEARCH_URL = 'https://archive.org/advancedsearch.php'
const INTERNET_ARCHIVE_METADATA_URL = 'https://archive.org/metadata'
const PAGE_SIZE = 10
const CACHE_POOL_SIZE = 30
const SEARCH_POOL_SIZE = 16
const MAX_ARCHIVE_PAGES = 2
const METADATA_BATCH_SIZE = 4
const OPENAI_TIMEOUT_MS = 2500
const ARCHIVE_TIMEOUT_MS = 5000
const METADATA_TIMEOUT_MS = 2500
const CACHE_TTL_MS = 15 * 60 * 1000

const recommendationsCache = new Map()

const moodConfigs = {
  calm: {
    label: 'Спокойное',
    fallbackKeywords: ['calm piano', 'ambient meditation', 'soft instrumental', 'peaceful guitar'],
    vibe: 'Спокойная подборка для отдыха, чтения и вечернего фона.',
  },
  focus: {
    label: 'Для работы',
    fallbackKeywords: ['focus ambient', 'study instrumental', 'minimal piano', 'lofi chill'],
    vibe: 'Ровная музыка без резких перепадов, чтобы легче концентрироваться.',
  },
  energetic: {
    label: 'Энергичное',
    fallbackKeywords: ['upbeat electronic', 'indie pop', 'funk groove', 'driving instrumental'],
    vibe: 'Бодрые треки для движения, прогулки и хорошего темпа.',
  },
  romantic: {
    label: 'Романтика',
    fallbackKeywords: ['romantic piano', 'love instrumental', 'soft jazz', 'warm acoustic'],
    vibe: 'Теплые, воздушные композиции для мягкого настроения.',
  },
}

function pickAudioFile(files = []) {
  const supportedFormats = ['vbr mp3', '128kbps mp3', 'mp3', 'ogg vorbis', 'flac']

  return files.find((file) => {
    const format = String(file.format || '').toLowerCase()
    const name = String(file.name || '').toLowerCase()

    if (!name || file.private) {
      return false
    }

    const isAudioFile =
      name.endsWith('.mp3') ||
      name.endsWith('.ogg') ||
      name.endsWith('.flac') ||
      name.endsWith('.m4a')

    return isAudioFile && supportedFormats.some((entry) => format.includes(entry))
  })
}

function toArray(value) {
  if (!value) {
    return []
  }

  return Array.isArray(value) ? value : [value]
}

function safeNumber(value) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

function extractOutputText(responseData) {
  if (typeof responseData?.output_text === 'string' && responseData.output_text.trim()) {
    return responseData.output_text.trim()
  }

  const content = responseData?.output
    ?.flatMap((item) => item?.content || [])
    ?.map((item) => item?.text || '')
    ?.join('\n')
    ?.trim()

  return content || ''
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 4000) {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs)

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    })
  } finally {
    clearTimeout(timeoutId)
  }
}

async function buildSearchPlan(moodKey) {
  const config = moodConfigs[moodKey] || moodConfigs.calm
  const apiKey = process.env.OPENAI_API_KEY

  if (!apiKey) {
    return {
      keywords: config.fallbackKeywords,
      vibe: config.vibe,
      source: 'fallback',
    }
  }

  try {
    const response = await fetchWithTimeout(
      OPENAI_API_URL,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-5-mini',
          reasoning: { effort: 'minimal' },
          instructions:
            'You create concise music search plans for open audio catalogs. Return only valid JSON.',
          input: `Mood: ${config.label}.
Need 4 short English search phrases for legal public music catalogs with instrumental or openly accessible music.
Return JSON with this exact shape:
{"keywords":["term 1","term 2","term 3","term 4"],"vibe":"one short sentence in Russian"}
Rules:
- phrases must be 2 to 4 words
- avoid artist names
- optimize for public/open audio archives
- no markdown`,
        }),
      },
      OPENAI_TIMEOUT_MS
    )

    if (!response.ok) {
      throw new Error(`OpenAI error ${response.status}`)
    }

    const data = await response.json()
    const text = extractOutputText(data)
    const parsed = JSON.parse(text)
    const keywords = toArray(parsed.keywords)
      .map((item) => String(item).trim())
      .filter(Boolean)
      .slice(0, 4)

    if (!keywords.length) {
      throw new Error('Empty keywords')
    }

    return {
      keywords,
      vibe: String(parsed.vibe || config.vibe),
      source: 'ai',
    }
  } catch {
    return {
      keywords: config.fallbackKeywords,
      vibe: config.vibe,
      source: 'fallback',
    }
  }
}

function buildArchiveQuery(keywords) {
  const keywordQuery = keywords
    .map((keyword) => {
      const sanitized = keyword.replace(/"/g, '').trim()
      return `(title:"${sanitized}" OR subject:"${sanitized}" OR description:"${sanitized}")`
    })
    .join(' OR ')

  return `mediatype:(audio) AND collection:(opensource_audio) AND (${keywordQuery})`
}

async function fetchArchiveDocs(keywords, page) {
  const query = new URLSearchParams()
  query.set('q', buildArchiveQuery(keywords))
  query.append('fl[]', 'identifier')
  query.append('fl[]', 'title')
  query.append('fl[]', 'creator')
  query.append('fl[]', 'collection')
  query.set('sort', 'downloads desc')
  query.set('rows', String(SEARCH_POOL_SIZE))
  query.set('page', String(page))
  query.set('output', 'json')

  const response = await fetchWithTimeout(
    `${INTERNET_ARCHIVE_SEARCH_URL}?${query.toString()}`,
    { next: { revalidate: 0 } },
    ARCHIVE_TIMEOUT_MS
  )

  if (!response.ok) {
    throw new Error('Archive search failed')
  }

  const data = await response.json()
  const docs = data?.response?.docs || []
  const totalFound = Number(data?.response?.numFound || 0)

  return { docs, totalFound }
}

async function hydrateTrack(doc) {
  try {
    const metadataResponse = await fetchWithTimeout(
      `${INTERNET_ARCHIVE_METADATA_URL}/${encodeURIComponent(doc.identifier)}`,
      { next: { revalidate: 0 } },
      METADATA_TIMEOUT_MS
    )

    if (!metadataResponse.ok) {
      return null
    }

    const metadata = await metadataResponse.json()
    const audioFile = pickAudioFile(metadata?.files)

    if (!audioFile?.name) {
      return null
    }

    const collection = toArray(metadata?.metadata?.collection).join(', ') || 'Internet Archive'
    const creator = metadata?.metadata?.creator || doc.creator || 'Неизвестный исполнитель'
    const title = metadata?.metadata?.title || doc.title || doc.identifier
    const durationSeconds = safeNumber(audioFile.length)

    return {
      id: String(doc.identifier),
      title: String(title),
      artist: String(Array.isArray(creator) ? creator.join(', ') : creator),
      collection,
      durationSeconds,
      audioUrl: `https://archive.org/download/${encodeURIComponent(doc.identifier)}/${encodeURIComponent(audioFile.name)}`,
      sourceUrl: `https://archive.org/details/${encodeURIComponent(doc.identifier)}`,
    }
  } catch {
    return null
  }
}

async function hydrateTracksBatch(docs, excluded, limit) {
  const collectedTracks = []

  for (let index = 0; index < docs.length && collectedTracks.length < limit; index += METADATA_BATCH_SIZE) {
    const batch = docs.slice(index, index + METADATA_BATCH_SIZE)
    const hydratedTracks = await Promise.all(batch.map(hydrateTrack))

    for (const track of hydratedTracks) {
      if (!track || excluded.has(track.id)) {
        continue
      }

      excluded.add(track.id)
      collectedTracks.push(track)

      if (collectedTracks.length >= limit) {
        break
      }
    }
  }

  return collectedTracks
}

async function buildTrackPool(mood) {
  const searchPlan = await buildSearchPlan(mood)
  const excluded = new Set()
  const collectedTracks = []
  let page = 1
  let totalFound = 0

  while (collectedTracks.length < CACHE_POOL_SIZE && page <= MAX_ARCHIVE_PAGES) {
    const { docs, totalFound: found } = await fetchArchiveDocs(searchPlan.keywords, page)
    totalFound = found

    if (!docs.length) {
      break
    }

    const filteredDocs = docs.filter((doc) => doc?.identifier && !excluded.has(String(doc.identifier)))
    const remainingSlots = CACHE_POOL_SIZE - collectedTracks.length
    const hydratedTracks = await hydrateTracksBatch(filteredDocs, excluded, remainingSlots)
    collectedTracks.push(...hydratedTracks)
    page += 1
  }

  return {
    tracks: collectedTracks.slice(0, CACHE_POOL_SIZE),
    vibe: searchPlan.vibe,
    keywords: searchPlan.keywords,
    source: searchPlan.source,
    hasMore: totalFound > collectedTracks.length,
    createdAt: Date.now(),
  }
}

function getCachedPool(mood) {
  const cached = recommendationsCache.get(mood)

  if (!cached) {
    return null
  }

  if (Date.now() - cached.createdAt > CACHE_TTL_MS) {
    recommendationsCache.delete(mood)
    return null
  }

  return cached
}

async function getTracksForMood({ mood, excludeIds }) {
  const excluded = new Set((excludeIds || []).map((item) => String(item)))
  let trackPool = getCachedPool(mood)

  if (!trackPool) {
    trackPool = await buildTrackPool(mood)
    recommendationsCache.set(mood, trackPool)
  }

  let availableTracks = trackPool.tracks.filter((track) => !excluded.has(track.id))

  if (!availableTracks.length) {
    trackPool = await buildTrackPool(mood)
    recommendationsCache.set(mood, trackPool)
    availableTracks = trackPool.tracks.filter((track) => !excluded.has(track.id))
  }

  return {
    tracks: availableTracks.slice(0, PAGE_SIZE),
    vibe: trackPool.vibe,
    keywords: trackPool.keywords,
    source: trackPool.source,
    hasMore: availableTracks.length > PAGE_SIZE || trackPool.hasMore,
  }
}

export async function POST(request) {
  try {
    const body = await request.json()
    const mood = String(body?.mood || 'calm')
    const excludeIds = Array.isArray(body?.excludeIds) ? body.excludeIds : []
    const result = await getTracksForMood({ mood, excludeIds })

    return NextResponse.json(result)
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Сервис рекомендаций сейчас отвечает слишком долго. Попробуйте еще раз.',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
