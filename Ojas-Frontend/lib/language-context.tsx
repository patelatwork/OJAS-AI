'use client'

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

export const LANGUAGE_NAMES: Record<string, string> = {
    en: 'English',
    hi: 'Hindi',
    es: 'Spanish',
    fr: 'French',
    de: 'German',
    it: 'Italian',
    pt: 'Portuguese',
    zh: 'Chinese',
    ja: 'Japanese',
    ko: 'Korean',
    ar: 'Arabic',
    ru: 'Russian',
    ta: 'Tamil',
    te: 'Telugu',
    bn: 'Bengali',
    gu: 'Gujarati',
    kn: 'Kannada',
    ml: 'Malayalam',
    pa: 'Punjabi',
    mr: 'Marathi',
    th: 'Thai',
    el: 'Greek',
    he: 'Hebrew'
}

interface LanguageContextType {
    // The user's preferred language (detected from speech or manually set)
    userLanguage: string
    // Set the user's language
    setUserLanguage: (lang: string) => void
    // Translate text from one language to another
    translate: (text: string, from: string, to: string) => Promise<string>
    // Translate to English for backend
    translateToEnglish: (text: string) => Promise<{ english: string; detectedLanguage: string }>
    // Translate from English to user's language
    translateFromEnglish: (text: string) => Promise<string>
    // Speak text using browser Web Speech API
    speak: (text: string, language?: string) => Promise<void>
    // Is TTS currently playing
    isSpeaking: boolean
    // Currently speaking text (to identify which button is playing)
    currentSpeakingText: string | null
    // Stop TTS playback
    stopSpeaking: () => void
    // Get language display name
    getLanguageName: (code: string) => string
}

const LanguageContext = createContext<LanguageContextType | null>(null)

export function LanguageProvider({ children }: { children: ReactNode }) {
    const [userLanguage, setUserLanguage] = useState('en')
    const [isSpeaking, setIsSpeaking] = useState(false)
    const [currentSpeakingText, setCurrentSpeakingText] = useState<string | null>(null)
    const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null)

    const translate = useCallback(async (text: string, from: string, to: string): Promise<string> => {
        // Skip if same language or empty text
        if (from === to || !text.trim()) {
            return text
        }

        try {
            const response = await fetch('/api/translate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text, from, to })
            })

            if (!response.ok) {
                throw new Error('Translation failed')
            }

            const data = await response.json()
            return data.translatedText || text
        } catch (error) {
            console.error('Translation error:', error)
            return text // Return original on error
        }
    }, [])

    const translateToEnglish = useCallback(
        async (text: string): Promise<{ english: string; detectedLanguage: string }> => {
            if (!text.trim()) {
                return { english: text, detectedLanguage: userLanguage }
            }

            try {
                const response = await fetch('/api/translate', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ text, from: 'auto', to: 'en' })
                })

                if (!response.ok) {
                    throw new Error('Translation failed')
                }

                const data = await response.json()

                // Update user language if detected
                if (data.detectedLanguage && data.detectedLanguage !== userLanguage) {
                    setUserLanguage(data.detectedLanguage)
                }

                return {
                    english: data.translatedText || text,
                    detectedLanguage: data.detectedLanguage || 'en'
                }
            } catch (error) {
                console.error('Translation error:', error)
                return { english: text, detectedLanguage: userLanguage }
            }
        },
        [userLanguage]
    )

    const translateFromEnglish = useCallback(
        async (text: string): Promise<string> => {
            if (userLanguage === 'en' || !text.trim()) {
                return text
            }

            return translate(text, 'en', userLanguage)
        },
        [userLanguage, translate]
    )

    const stopSpeaking = useCallback(() => {
        if (audioElement) {
            audioElement.pause()
            audioElement.currentTime = 0
            setAudioElement(null)
        }
        // Also stop browser TTS if active
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel()
        }
        setIsSpeaking(false)
        setCurrentSpeakingText(null)
    }, [audioElement])

    // Browser's built-in TTS with sentence chunking
    const playBrowserTTS = useCallback((text: string, language: string) => {
        if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
            console.error('[TTS] Speech Synthesis not supported')
            setIsSpeaking(false)
            setCurrentSpeakingText(null)
            return
        }

        // Cancel any ongoing speech
        window.speechSynthesis.cancel()

        // Map language codes to BCP-47 codes for speechSynthesis
        const langMap: Record<string, string> = {
            en: 'en-IN',
            hi: 'hi-IN',
            gu: 'gu-IN',
            ta: 'ta-IN',
            te: 'te-IN',
            bn: 'bn-IN',
            kn: 'kn-IN',
            ml: 'ml-IN',
            pa: 'pa-IN',
            mr: 'mr-IN',
            es: 'es-ES',
            fr: 'fr-FR',
            de: 'de-DE',
            it: 'it-IT',
            pt: 'pt-BR',
            zh: 'zh-CN',
            ja: 'ja-JP',
            ko: 'ko-KR',
            ar: 'ar-SA',
            ru: 'ru-RU'
        }

        const lang = langMap[language] || 'en-IN'

        const speakText = () => {
            // Get available voices and find best match
            const voices = window.speechSynthesis.getVoices()
            console.log('[TTS] All available voices:', voices.map((v) => `${v.name} [${v.lang}]`).join(', '))

            // Find voices that match the target language
            const exactMatches = voices.filter((v) => v.lang.toLowerCase() === lang.toLowerCase())
            const langCodeMatches = voices.filter((v) =>
                v.lang.toLowerCase().startsWith(lang.split('-')[0].toLowerCase())
            )

            let selectedVoice: SpeechSynthesisVoice | null = null

            if (exactMatches.length > 0) {
                // Prefer local voices
                selectedVoice = exactMatches.find((v) => v.localService) || exactMatches[0]
                console.log('[TTS] Found exact match voice:', selectedVoice.name, selectedVoice.lang)
            } else if (langCodeMatches.length > 0) {
                selectedVoice = langCodeMatches.find((v) => v.localService) || langCodeMatches[0]
                console.log('[TTS] Found partial match voice:', selectedVoice.name, selectedVoice.lang)
            } else {
                console.error('[TTS] NO VOICE FOUND for language:', lang)
                console.error('[TTS] Available language codes:', [...new Set(voices.map((v) => v.lang))])
                console.warn(`[TTS] To enable ${language.toUpperCase()} speech, please install language pack:`)
                console.warn('[TTS] Windows: Settings → Time & Language → Language → Add Gujarati/Hindi')
                console.warn('[TTS] The text will be spoken but may sound incorrect with default voice')
            }

            // Split into chunks (browser limit ~200 chars per utterance)
            const chunks = text.match(/[^.!?]+[.!?]+/g) || [text]

            console.log('[TTS] Speaking with lang:', lang, '- Chunks:', chunks.length)
            console.log(
                '[TTS] Selected voice:',
                selectedVoice
                    ? `${selectedVoice.name} [${selectedVoice.lang}]`
                    : 'default (may not support this language)'
            )
            console.log('[TTS] Text preview:', text.substring(0, 100))

            let completedChunks = 0

            chunks.forEach((chunk, i) => {
                const utterance = new SpeechSynthesisUtterance(chunk.trim())
                utterance.lang = lang
                utterance.rate = 0.9
                utterance.pitch = 1

                // Set the voice if we found one
                if (selectedVoice) {
                    utterance.voice = selectedVoice
                }

                utterance.onstart = () => {
                    console.log(`[TTS] Started chunk ${i + 1}/${chunks.length}`)
                }

                utterance.onend = () => {
                    completedChunks++
                    console.log(`[TTS] Completed chunk ${i + 1}/${chunks.length}`)
                    if (completedChunks === chunks.length) {
                        console.log('[TTS] All chunks completed')
                        setIsSpeaking(false)
                        setCurrentSpeakingText(null)
                    }
                }

                utterance.onerror = (event) => {
                    console.error('[TTS] Speech error on chunk', i + 1, ':', event.error)
                    setIsSpeaking(false)
                    setCurrentSpeakingText(null)
                }

                console.log(`[TTS] Queuing chunk ${i + 1}:`, chunk.trim().substring(0, 50))
                window.speechSynthesis.speak(utterance)
            })

            // Log current state
            console.log('[TTS] Speech synthesis pending:', window.speechSynthesis.pending)
            console.log('[TTS] Speech synthesis speaking:', window.speechSynthesis.speaking)
        }

        // Wait for voices to load if needed
        const voices = window.speechSynthesis.getVoices()
        console.log('[TTS] Available voices count:', voices.length)

        if (voices.length === 0) {
            console.log('[TTS] Waiting for voices to load...')
            window.speechSynthesis.onvoiceschanged = () => {
                const loadedVoices = window.speechSynthesis.getVoices()
                console.log('[TTS] Voices loaded:', loadedVoices.length)
                console.log('[TTS] Available languages:', [...new Set(loadedVoices.map((v) => v.lang))])
                speakText()
                window.speechSynthesis.onvoiceschanged = null // Clean up
            }
        } else {
            console.log('[TTS] Voices already loaded')
            console.log('[TTS] Available languages:', [...new Set(voices.map((v) => v.lang))])
            speakText()
        }
    }, [])

    const speak = useCallback(
        async (text: string, language?: string) => {
            if (!text.trim()) return

            const targetLanguage = language || userLanguage

            console.log('[TTS] Speak called with language:', targetLanguage)
            console.log('[TTS] Text length:', text.length)

            // Stop any current playback
            stopSpeaking()

            // Small delay to ensure cancel has completed
            await new Promise((resolve) => setTimeout(resolve, 100))

            setIsSpeaking(true)
            setCurrentSpeakingText(text)

            // Use browser TTS with chunking
            playBrowserTTS(text, targetLanguage)
        },
        [userLanguage, stopSpeaking, playBrowserTTS]
    )

    const getLanguageName = useCallback((code: string): string => {
        return LANGUAGE_NAMES[code] || code.toUpperCase()
    }, [])

    const value = useMemo(
        () => ({
            userLanguage,
            setUserLanguage,
            translate,
            translateToEnglish,
            translateFromEnglish,
            speak,
            isSpeaking,
            currentSpeakingText,
            stopSpeaking,
            getLanguageName
        }),
        [
            userLanguage,
            translate,
            translateToEnglish,
            translateFromEnglish,
            speak,
            isSpeaking,
            currentSpeakingText,
            stopSpeaking,
            getLanguageName
        ]
    )

    return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
    const context = useContext(LanguageContext)
    if (!context) {
        throw new Error('useLanguage must be used within a LanguageProvider')
    }
    return context
}
