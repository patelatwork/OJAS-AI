import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { nanoid } from 'nanoid'

import connectToDatabase from '@/lib/mongodb'
import { Chat } from '@/models/Chat'
import { User } from '@/models/User'
import { deductCredits, checkCredits } from '@/lib/credits'

export const maxDuration = 60

type Source = {
    document?: string
    page?: number
    paragraph?: string
}

type IncomingMessage = {
    role: 'user' | 'assistant'
    content: string
    sources?: Source[]
}

interface TranslateResponse {
    translatedText: string
    detectedLanguage: string
    originalText: string
}

async function translateText(text: string, from: string, to: string): Promise<TranslateResponse> {
    if (from === to || !text.trim()) {
        return { translatedText: text, detectedLanguage: from, originalText: text }
    }

    const MAX_CHUNK_LENGTH = 400 // MyMemory limit is 500, we use 400 for safety

    try {
        console.log(`[translateText] Translating from ${from} to ${to}`)
        console.log(`[translateText] Text length:`, text.length)
        console.log(`[translateText] Text sample:`, text.substring(0, 100))

        // If text is longer than limit, split into chunks
        if (text.length > MAX_CHUNK_LENGTH) {
            console.log('[translateText] Text too long, splitting into chunks')

            // Split by sentences/paragraphs to maintain context
            const chunks: string[] = []
            const paragraphs = text.split(/\n\n+/)

            for (const paragraph of paragraphs) {
                if (paragraph.length <= MAX_CHUNK_LENGTH) {
                    chunks.push(paragraph)
                } else {
                    // Split long paragraphs by sentences
                    const sentences = paragraph.match(/[^.!?]+[.!?]+/g) || [paragraph]
                    let currentChunk = ''

                    for (const sentence of sentences) {
                        if ((currentChunk + sentence).length > MAX_CHUNK_LENGTH) {
                            if (currentChunk) chunks.push(currentChunk.trim())
                            currentChunk = sentence
                        } else {
                            currentChunk += (currentChunk ? ' ' : '') + sentence
                        }
                    }
                    if (currentChunk) chunks.push(currentChunk.trim())
                }
            }

            console.log(`[translateText] Split into ${chunks.length} chunks`)

            // Translate each chunk with a small delay between requests
            const translatedChunks: string[] = []
            for (let i = 0; i < chunks.length; i++) {
                const chunk = chunks[i]
                console.log(`[translateText] Translating chunk ${i + 1}/${chunks.length} (${chunk.length} chars)`)

                const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(chunk)}&langpair=${from}|${to}`
                const response = await fetch(url)
                const data = await response.json()

                if (data.responseStatus === 200 && data.responseData?.translatedText) {
                    translatedChunks.push(data.responseData.translatedText)
                } else {
                    console.error(`[translateText] Chunk ${i + 1} failed:`, data.responseDetails)
                    translatedChunks.push(chunk) // Keep original if translation fails
                }

                // Small delay to avoid rate limiting
                if (i < chunks.length - 1) {
                    await new Promise((resolve) => setTimeout(resolve, 200))
                }
            }

            const fullTranslation = translatedChunks.join('\n\n')
            console.log(`[translateText] Full translated result length:`, fullTranslation.length)
            console.log(`[translateText] Translated result sample:`, fullTranslation.substring(0, 100))

            return {
                translatedText: fullTranslation,
                detectedLanguage: from,
                originalText: text
            }
        }

        // Single request for short text
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${from}|${to}`
        const response = await fetch(url)
        const data = await response.json()

        console.log(`[translateText] MyMemory response status:`, data.responseStatus)

        // Check if we have translated text (even with non-200 status)
        const translatedText = data.responseData?.translatedText

        if (!translatedText || data.responseStatus === 403) {
            console.error('[translateText] Translation failed:', data.responseDetails || 'Unknown error')
            return { translatedText: text, detectedLanguage: from, originalText: text }
        }

        console.log(`[translateText] Translated result length:`, translatedText.length)
        console.log(`[translateText] Translated result:`, translatedText.substring(0, 100))

        return {
            translatedText,
            detectedLanguage: from,
            originalText: text
        }
    } catch (error) {
        console.error('[translateText] Translation fetch error:', error)
        return { translatedText: text, detectedLanguage: from, originalText: text }
    }
}

// Detect language using heuristics
function detectLanguage(text: string): string {
    // Hindi/Devanagari script
    if (/[\u0900-\u097F]/.test(text)) return 'hi'
    // Arabic script
    if (/[\u0600-\u06FF]/.test(text)) return 'ar'
    // Chinese characters
    if (/[\u4E00-\u9FFF]/.test(text)) return 'zh'
    // Japanese Hiragana/Katakana
    if (/[\u3040-\u30FF]/.test(text)) return 'ja'
    // Korean Hangul
    if (/[\uAC00-\uD7AF]/.test(text)) return 'ko'
    // Tamil script
    if (/[\u0B80-\u0BFF]/.test(text)) return 'ta'
    // Telugu script
    if (/[\u0C00-\u0C7F]/.test(text)) return 'te'
    // Bengali script
    if (/[\u0980-\u09FF]/.test(text)) return 'bn'
    // Gujarati script
    if (/[\u0A80-\u0AFF]/.test(text)) return 'gu'
    // Kannada script
    if (/[\u0C80-\u0CFF]/.test(text)) return 'kn'
    // Malayalam script
    if (/[\u0D00-\u0D7F]/.test(text)) return 'ml'
    // Punjabi/Gurmukhi script
    if (/[\u0A00-\u0A7F]/.test(text)) return 'pa'
    // Thai script
    if (/[\u0E00-\u0E7F]/.test(text)) return 'th'
    // Russian/Cyrillic
    if (/[\u0400-\u04FF]/.test(text)) return 'ru'
    // Greek
    if (/[\u0370-\u03FF]/.test(text)) return 'el'
    // Hebrew
    if (/[\u0590-\u05FF]/.test(text)) return 'he'

    return 'en'
}

export async function POST(req: NextRequest) {
    try {
        const { userId } = await auth()
        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        await connectToDatabase()

        const hasCredits = await checkCredits(userId, 5)
        if (!hasCredits) {
            return NextResponse.json({ error: 'Insufficient credits' }, { status: 402 })
        }

        const {
            messages,
            chatId,
            userLanguage: providedLanguage
        } = (await req.json()) as {
            messages: IncomingMessage[]
            chatId?: string
            userLanguage?: string
        }

        const normalizedChatId = chatId || `chat-${nanoid()}`
        const lastMessage = messages?.[messages.length - 1]

        if (!lastMessage) {
            return NextResponse.json({ error: 'No message found' }, { status: 400 })
        }

        const originalQuestion = lastMessage.content || ''

        const detectedLanguage = providedLanguage || detectLanguage(originalQuestion)
        const isEnglish = detectedLanguage === 'en'

        console.log('[Chat API] Detected language:', detectedLanguage)
        console.log('[Chat API] Original question:', originalQuestion.substring(0, 50))

        let englishQuestion = originalQuestion
        if (!isEnglish) {
            const translated = await translateText(originalQuestion, detectedLanguage, 'en')
            englishQuestion = translated.translatedText
            console.log('[Chat API] Translated to English:', englishQuestion.substring(0, 50))
        }

        let question = englishQuestion

        if (userId) {
            const user = await User.findOne({ clerkId: userId }).lean()
            if (user?.prakriti?.dominantDosha && user?.prakriti?.scores) {
                const { dominantDosha, scores, recommendations } = user.prakriti
                const { vata, pitta, kapha } = scores
                const total = vata + pitta + kapha

                if (total > 0) {
                    const vPct = (vata / total) * 100
                    const pPct = (pitta / total) * 100
                    const kPct = (kapha / total) * 100

                    let systemInstruction = `System Instruction: The user has a ${dominantDosha} Prakriti (Ayurvedic body type) with scores Vata: ${vPct.toFixed(1)}%, Pitta: ${pPct.toFixed(1)}%, Kapha: ${kPct.toFixed(1)}%. First address the question generally, and then provide personalized suggestions based on their ${dominantDosha} Prakriti.`

                    if (recommendations) {
                        const lines = recommendations.split('\n')
                        const meaningfulTokens = lines
                            .map((line) => {
                                const trimmed = line.trim()

                                if (trimmed.startsWith('**')) {
                                    return trimmed.replace(/\*\*/g, '')
                                }

                                const colonIndex = trimmed.indexOf(':')
                                if (colonIndex > 0 && colonIndex < 40) {
                                    return trimmed
                                        .substring(0, colonIndex)
                                        .replace(/^[\d\.\*\-\s]+/, '')
                                        .trim()
                                }
                                return null
                            })
                            .filter(Boolean)
                            .join(', ')

                        systemInstruction += `\nHere is a summary of the user's base recommendations: ${meaningfulTokens}`
                    }

                    question = `${systemInstruction}\n\nUser Question: ${question}`
                }
            }
        }

        const apiUrl = process.env.OJAS_API_URL
        if (!apiUrl) {
            throw new Error('OJAS_API_URL is not defined')
        }

        const abortController = new AbortController()
        const timeoutId = setTimeout(() => abortController.abort(), 120000)
        try {
            const response = await fetch(`${apiUrl}/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ question }),
                signal: abortController.signal
            })
            clearTimeout(timeoutId)

            if (!response.ok) {
                console.error(`Ojas API error: ${response.status}`, await response.text())
                return NextResponse.json(
                    { error: 'Failed to communicate with chat service' },
                    { status: response.status }
                )
            }

            const data = await response.json()
            const englishAnswer = data.answer || ''

            console.log('[Chat API] English answer received:', englishAnswer.substring(0, 50))
            console.log('[Chat API] Will translate back to:', detectedLanguage)

            let answer = englishAnswer
            if (!isEnglish && englishAnswer) {
                try {
                    const translated = await translateText(englishAnswer, 'en', detectedLanguage)
                    answer = translated.translatedText
                    console.log('[Chat API] Translated answer:', answer.substring(0, 50))
                } catch (error) {
                    console.error('[Chat API] Translation failed:', error)
                }
            }

            const rawSources = Array.isArray(data.sources)
                ? data.sources
                : Array.isArray(data.evidence)
                  ? data.evidence
                  : []

            const sources = rawSources.map((e: unknown, index: number) => {
                if (typeof e === 'object' && e !== null) {
                    const obj = e as { document?: string; page?: number; paragraph?: string }
                    return {
                        document: obj.document || `Document ${index + 1}`,
                        page: obj.page || 1,
                        paragraph: obj.paragraph
                    }
                }
                return {
                    document: typeof e === 'string' ? e : `Document ${index + 1}`,
                    page: 1
                }
            })

            const firstUserMessage = messages.find((message) => message.role === 'user')
            const title = (firstUserMessage?.content || 'New chat').trim().slice(0, 80)

            const now = new Date()
            const persistedMessages = [
                ...messages.map((message, index) => ({
                    id: `message-${index + 1}`,
                    role: message.role,
                    content: message.content,
                    createdAt: now,
                    sources: message.sources || []
                })),
                {
                    id: `assistant-${messages.length + 1}`,
                    role: 'assistant' as const,
                    content: answer,
                    createdAt: now,
                    sources
                }
            ]

            await Chat.findOneAndUpdate(
                { chatId: normalizedChatId, userId },
                {
                    $set: {
                        messages: persistedMessages
                    },
                    $setOnInsert: {
                        title
                    }
                },
                {
                    upsert: true,
                    new: true,
                    setDefaultsOnInsert: true
                }
            )

            try {
                await deductCredits(userId, 5)
            } catch (error) {
                console.error('[Chat API] Failed to deduct credits after RAG fetch:', error)
            }

            const encoder = new TextEncoder()
            const customStream = new ReadableStream({
                async start(controller) {
                    try {
                        const metadata = JSON.stringify({
                            chatId: normalizedChatId,
                            sources,
                            detectedLanguage,
                            originalAnswer: englishAnswer
                        })
                        controller.enqueue(encoder.encode(metadata + '\n'))

                        const words = answer.split(/(\s+)/)
                        for (const word of words) {
                            if (!word) continue
                            controller.enqueue(encoder.encode(word))
                            await new Promise((resolve) => setTimeout(resolve, 30))
                        }
                    } catch (error) {
                        controller.error(error)
                    } finally {
                        controller.close()
                    }
                }
            })

            return new Response(customStream, {
                headers: {
                    'Content-Type': 'text/plain; charset=utf-8',
                    'X-Content-Type-Options': 'nosniff'
                }
            })
        } catch (e: unknown) {
            if (e instanceof Error && e.name === 'AbortError') {
                console.error('Fetch request timed out')
                return NextResponse.json({ error: 'Upstream service timeout' }, { status: 504 })
            }
            throw e
        }
    } catch (error) {
        console.error('Route error:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
