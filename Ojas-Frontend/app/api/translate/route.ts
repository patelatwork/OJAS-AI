import { NextRequest, NextResponse } from 'next/server'

export const maxDuration = 30

interface TranslateRequest {
    text: string
    from: string // source language code (e.g., 'hi', 'es', 'auto')
    to: string // target language code (e.g., 'en', 'hi')
}

interface MyMemoryResponse {
    responseData: {
        translatedText: string
        match: number
    }
    responseStatus: number
    responseDetails?: string
}

// Language detection using MyMemory's auto-detect
async function detectLanguage(text: string): Promise<string> {
    try {
        // Use a small sample for detection
        const sampleText = text.slice(0, 100)
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(sampleText)}&langpair=autodetect|en`

        const response = await fetch(url)
        const data = (await response.json()) as MyMemoryResponse & {
            detectedLanguage?: string
        }

        // MyMemory returns detected language in some responses
        if (data.detectedLanguage) {
            return data.detectedLanguage
        }

        // Fallback: simple heuristic based on character sets
        return detectLanguageHeuristic(text)
    } catch {
        return 'en'
    }
}

// Simple heuristic language detection based on character ranges
function detectLanguageHeuristic(text: string): string {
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

    // Default to English
    return 'en'
}

async function translateText(
    text: string,
    from: string,
    to: string
): Promise<{ translatedText: string; detectedLanguage: string }> {
    // If same language, return as is
    if (from === to || (from === 'en' && to === 'en')) {
        return { translatedText: text, detectedLanguage: from }
    }

    // Detect language if 'auto'
    let sourceLanguage = from
    if (from === 'auto') {
        sourceLanguage = await detectLanguage(text)
    }

    // If detected as same as target, return as is
    if (sourceLanguage === to) {
        return { translatedText: text, detectedLanguage: sourceLanguage }
    }

    // Use MyMemory API for translation
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sourceLanguage}|${to}`

    const response = await fetch(url)
    const data = (await response.json()) as MyMemoryResponse

    if (data.responseStatus !== 200) {
        throw new Error(data.responseDetails || 'Translation failed')
    }

    return {
        translatedText: data.responseData.translatedText,
        detectedLanguage: sourceLanguage
    }
}

export async function POST(req: NextRequest) {
    try {
        const { text, from, to } = (await req.json()) as TranslateRequest

        if (!text || !to) {
            return NextResponse.json({ error: 'Missing required fields: text, to' }, { status: 400 })
        }

        const sourceLanguage = from || 'auto'
        const result = await translateText(text, sourceLanguage, to)

        return NextResponse.json({
            translatedText: result.translatedText,
            detectedLanguage: result.detectedLanguage,
            originalText: text
        })
    } catch (error) {
        console.error('Translation error:', error)
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Translation failed' },
            { status: 500 }
        )
    }
}

// GET endpoint for simple translations
export async function GET(req: NextRequest) {
    const searchParams = req.nextUrl.searchParams
    const text = searchParams.get('text')
    const from = searchParams.get('from') || 'auto'
    const to = searchParams.get('to') || 'en'

    if (!text) {
        return NextResponse.json({ error: 'Missing text parameter' }, { status: 400 })
    }

    try {
        const result = await translateText(text, from, to)
        return NextResponse.json({
            translatedText: result.translatedText,
            detectedLanguage: result.detectedLanguage,
            originalText: text
        })
    } catch (error) {
        console.error('Translation error:', error)
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Translation failed' },
            { status: 500 }
        )
    }
}
