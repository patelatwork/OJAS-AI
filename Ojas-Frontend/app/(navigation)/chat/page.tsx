'use client'

import { Conversation, ConversationContent, ConversationScrollButton } from '@/components/ai-elements/conversation'
import { MessageBranch, MessageBranchContent, MessageContent, MessageResponse } from '@/components/ai-elements/message'
import type { PromptInputMessage } from '@/components/ai-elements/prompt-input'
import { PromptInput, PromptInputSubmit, PromptInputTextarea } from '@/components/ai-elements/prompt-input'
import { SearchResults } from '@/components/ai-elements/search-results'
import { Source, Sources, SourcesContent, SourcesTrigger } from '@/components/ai-elements/sources'
import { SpeakButton } from '@/components/ai-elements/speak-button'
import { SpeechInput } from '@/components/ai-elements/speech-input'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useLanguage } from '@/lib/language-context'
import type { ToolUIPart } from 'ai'
import { SparklesIcon, UserIcon, SendIcon, LanguagesIcon } from 'lucide-react'
import { nanoid } from 'nanoid'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'

import { ThinkingIndicator } from '@/components/chat/thinking-indicator'
import { WelcomeScreen } from '@/components/chat/welcome-screen'

interface MessageType {
    key: string
    from: 'user' | 'assistant'
    createdAt?: Date
    sources?: Array<{ document?: string; page?: number; paragraph?: string; href?: string; title?: string }>
    language?: string
    versions: {
        id: string
        content: string
    }[]
    reasoning?: {
        content: string
        duration: number
    }
    tools?: {
        name: string
        description: string
        status: ToolUIPart['state']
        parameters: Record<string, unknown>
        result: string | undefined
        error: string | undefined
    }[]
}

interface PersistedChatMessage {
    id: string
    role: 'user' | 'assistant'
    content: string
    createdAt: string
    sources?: { href: string; title: string }[]
}

interface PersistedChatResponse {
    chat: {
        chatId: string
        messages: PersistedChatMessage[]
    }
}

function LanguageSelector({
    userLanguage,
    setUserLanguage,
    getLanguageName
}: {
    userLanguage: string
    setUserLanguage: (lang: string) => void
    getLanguageName: (code: string) => string
}) {
    const commonLanguages = ['en', 'hi', 'gu', 'ta', 'te', 'bn', 'kn', 'ml', 'pa', 'mr', 'es', 'fr', 'de', 'zh', 'ar']

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className="bg-transparent! text-[#924C00] dark:text-[#E27A08] hover:opacity-80 p-2 h-auto w-auto transition-opacity shrink-0 shadow-none border-none pointer-events-auto outline-none ring-0 focus:ring-0 focus-visible:ring-0 focus:outline-none hover:bg-transparent"
                    title={`Language: ${getLanguageName(userLanguage)}`}>
                    <LanguagesIcon className="size-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="end"
                className="w-48 bg-[#F8F6F0] dark:bg-[#23251a] border-[#E5E2DD] dark:border-[#3a3d2f] rounded-2xl p-2 shadow-lg">
                {commonLanguages.map((lang) => (
                    <DropdownMenuItem
                        key={lang}
                        onClick={() => setUserLanguage(lang)}
                        className={`cursor-pointer rounded-xl px-3 py-2.5 transition-colors focus:bg-[#EBE7DF] dark:focus:bg-[#2a2c1f] focus:text-[#924C00] dark:focus:text-[#E27A08] ${userLanguage === lang ? 'bg-[#FAEFE8] text-[#924C00] dark:bg-[#352518] dark:text-[#E27A08] font-bold' : 'text-stone-700 dark:text-[#e4e4cc] font-medium'}`}>
                        {getLanguageName(lang)}
                        {userLanguage === lang && ' ✓'}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

function ChatPageContent() {
    const [text, setText] = useState<string>('')
    const [historyIndex, setHistoryIndex] = useState(-1)
    const [status, setStatus] = useState<'submitted' | 'streaming' | 'ready' | 'error'>('ready')
    const [messages, setMessages] = useState<MessageType[]>([])
    const [chatId, setChatId] = useState<string | null>(null)
    const router = useRouter()
    const searchParams = useSearchParams()
    const activeChatId = searchParams.get('chatId')
    const initialQuery = searchParams.get('q')
    const initialQueryHandled = useRef(false)
    const userPrompts = useMemo(
        () => messages.filter((m) => m.from === 'user').map((m) => m.versions[0].content),
        [messages]
    )
    const [isThinking, setIsThinking] = useState(false)
    const isFetchingRef = useRef(false)
    const bottomRef = useRef<HTMLDivElement | null>(null)
    const { userLanguage, setUserLanguage, getLanguageName } = useLanguage()
    const speechLangMap: Record<string, string> = {
        en: 'en-US',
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
    const speechLang = speechLangMap[userLanguage] || 'en-US'

    const scrollToBottom = useCallback(() => {
        setTimeout(() => {
            bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
        }, 100)
    }, [])

    const handleFetch = useCallback(
        async (currentMessages: MessageType[]) => {
            if (isFetchingRef.current) return
            isFetchingRef.current = true
            setStatus('streaming')
            setIsThinking(true)

            const sentMessages = currentMessages.map((m) => ({
                role: m.from,
                content: m.versions[0].content
            }))

            const assistantMessageId = `assistant-${nanoid()}`
            let sources: MessageType['sources'] = []
            let assistantContent = ''
            let messageLanguage = userLanguage

            const upsertAssistantMessage = (content: string) => {
                setMessages((prev) => {
                    const exists = prev.some((m) => m.key === assistantMessageId)
                    const updated = { id: assistantMessageId, content }

                    if (exists) {
                        return prev.map((msg) =>
                            msg.key === assistantMessageId
                                ? { ...msg, sources, language: messageLanguage, versions: [updated] }
                                : msg
                        )
                    }

                    return [
                        ...prev,
                        {
                            from: 'assistant' as const,
                            key: assistantMessageId,
                            createdAt: new Date(),
                            sources,
                            language: messageLanguage,
                            versions: [updated]
                        }
                    ]
                })
                setIsThinking(false)
                scrollToBottom()
            }

            try {
                const response = await fetch('/api/chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        messages: sentMessages,
                        chatId,
                        model: 'default',
                        webSearch: false,
                        userLanguage: userLanguage
                    })
                })

                if (!response.ok) {
                    const errData = await response.json().catch(() => ({}))
                    setIsThinking(false)
                    toast.error('Failed to communicate with AI', {
                        description: errData.error || response.statusText,
                        className:
                            'bg-[#F8F6F0] text-[#924C00] border-[#E5E2DD] dark:bg-[#23251a] dark:text-[#E27A08] dark:border-[#3a3d2f]'
                    })
                    setStatus('ready')
                    throw new Error(errData.error || response.statusText)
                }

                const reader = response.body?.getReader()
                if (!reader) throw new Error('No reader')

                const decoder = new TextDecoder()
                let rawBuffer = ''
                let metadataParsed = false

                while (true) {
                    const { done, value } = await reader.read()
                    if (done) break

                    const chunk = decoder.decode(value, { stream: true })
                    if (!metadataParsed) {
                        rawBuffer += chunk
                        const newlineIndex = rawBuffer.indexOf('\n')
                        if (newlineIndex !== -1) {
                            const metadataLine = rawBuffer.slice(0, newlineIndex)
                            const rest = rawBuffer.slice(newlineIndex + 1)
                            rawBuffer = ''
                            metadataParsed = true

                            try {
                                const metadata = JSON.parse(metadataLine)
                                if (metadata.chatId) {
                                    setChatId(metadata.chatId)
                                    router.replace(`/chat?chatId=${metadata.chatId}`)
                                }
                                if (metadata.sources) sources = metadata.sources
                                if (metadata.detectedLanguage) {
                                    messageLanguage = metadata.detectedLanguage
                                    setUserLanguage(metadata.detectedLanguage)
                                }
                            } catch {
                                assistantContent += metadataLine + '\n'
                                upsertAssistantMessage(assistantContent)
                            }
                            if (rest) {
                                assistantContent += rest
                                upsertAssistantMessage(assistantContent)
                            }
                        }
                    } else {
                        assistantContent += chunk
                        upsertAssistantMessage(assistantContent)
                    }
                }

                if (typeof window !== 'undefined') {
                    window.dispatchEvent(new Event('chat-history-updated'))
                    // Update credits after the full stream has finished and credits have been successfully deducted
                    window.dispatchEvent(new Event('credits-updated'))
                }
            } catch (error) {
                console.error('Chat error:', error)
                toast.error('Failed to get response')
            } finally {
                setIsThinking(false)
                setStatus('ready')
                isFetchingRef.current = false
            }
        },
        [chatId, router, scrollToBottom, userLanguage, setUserLanguage]
    )

    const addUserMessage = useCallback(
        (content: string) => {
            const userMessageId = `user-${nanoid()}`
            const userMessage: MessageType = {
                from: 'user',
                key: userMessageId,
                createdAt: new Date(),
                versions: [{ content, id: userMessageId }]
            }
            setMessages((prev) => {
                const nextMessages = [...prev, userMessage]
                handleFetch(nextMessages).catch(console.error)
                return nextMessages
            })
            scrollToBottom()
        },
        [handleFetch, scrollToBottom]
    )

    const handleSubmit = useCallback(
        (message: PromptInputMessage) => {
            if (!(message.text || message.files?.length)) return

            setStatus('streaming')
            if (message.files?.length) {
                toast.success('Files attached')
            }

            addUserMessage(message.text || 'Sent with attachments')
            setText('')
            setHistoryIndex(-1)
        },
        [addUserMessage]
    )

    const isSubmitDisabled = useMemo(
        () => text.trim().length === 0 || status === 'streaming' || status === 'submitted',
        [text, status]
    )

    const handleKeyDown = useCallback(
        (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
            if (e.key === 'ArrowUp') {
                if (text === '' || historyIndex !== -1) {
                    if (historyIndex < userPrompts.length - 1) {
                        const nextIndex = historyIndex + 1
                        setText(userPrompts[userPrompts.length - 1 - nextIndex] || '')
                        setHistoryIndex(nextIndex)
                        e.preventDefault()
                    }
                }
            } else if (e.key === 'ArrowDown') {
                if (historyIndex !== -1) {
                    if (historyIndex > 0) {
                        const nextIndex = historyIndex - 1
                        setText(userPrompts[userPrompts.length - 1 - nextIndex] || '')
                        setHistoryIndex(nextIndex)
                        e.preventDefault()
                    } else {
                        setText('')
                        setHistoryIndex(-1)
                        e.preventDefault()
                    }
                }
            }
        },
        [historyIndex, text, userPrompts]
    )

    useEffect(() => {
        if (initialQuery && !initialQueryHandled.current && !activeChatId) {
            initialQueryHandled.current = true

            setTimeout(() => {
                addUserMessage(initialQuery)
                const newParams = new URLSearchParams(searchParams.toString())
                newParams.delete('q')
                const newQueryString = newParams.toString()
                router.replace(newQueryString ? `/chat?${newQueryString}` : '/chat')
            }, 100)
        }
    }, [initialQuery, activeChatId, addUserMessage, searchParams, router])

    useEffect(() => {
        const loadChat = async () => {
            if (isFetchingRef.current) {
                return
            }

            if (!activeChatId) {
                setChatId(null)
                setMessages([])
                return
            }

            if (activeChatId === chatId && messages.length > 0) {
                return
            }

            try {
                const response = await fetch(`/api/chats/${activeChatId}`)
                if (!response.ok) {
                    let details = ''
                    try {
                        const payload = (await response.json()) as { error?: string }
                        details = payload.error ? `: ${payload.error}` : ''
                    } catch {
                        details = ''
                    }

                    if (response.status === 404) {
                        setChatId(null)
                        setMessages([])
                        router.replace('/chat')
                        toast.error('This chat no longer exists')
                        return
                    }

                    throw new Error(`Failed to fetch chat (${response.status})${details}`)
                }

                const data = (await response.json()) as PersistedChatResponse
                const loadedMessages: MessageType[] = (data.chat.messages || []).map((message, index) => ({
                    key: message.id || `${message.role}-${index}`,
                    from: message.role,
                    createdAt: new Date(message.createdAt),
                    sources: message.sources,
                    versions: [{ id: message.id || `${message.role}-${index}`, content: message.content }]
                }))

                setChatId(data.chat.chatId)
                setMessages(loadedMessages)
            } catch (error) {
                console.error(error)
                toast.error('Unable to load this chat')
            }
        }

        loadChat().catch(console.error)
    }, [activeChatId, chatId, messages.length, router])

    return (
        <div className="flex-1 overflow-hidden relative h-full">
            <Conversation className="h-full w-full">
                <ConversationContent className="p-4 lg:p-8 space-y-6 lg:space-y-8 pb-24">
                    {messages.length === 0 && !isThinking ? (
                        <WelcomeScreen
                            onSuggestionClick={(suggestion) => {
                                setStatus('submitted')
                                addUserMessage(suggestion)
                            }}
                        />
                    ) : (
                        <>
                            {/* System greeting logic removed as user inputs own text via UI, but mimicking UI... */}
                            {messages.map(({ versions, ...message }) => (
                                <MessageBranch defaultBranch={0} key={message.key}>
                                    <MessageBranchContent>
                                        {versions.map((version) => (
                                            <div
                                                key={version.id}
                                                className={`flex w-full mb-6 ${message.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                                                {message.from === 'assistant' && (
                                                    <div className="hidden sm:flex mr-4 shrink-0 rounded-full w-10 h-10 bg-[#7C9D83] dark:bg-[#496800] text-white items-center justify-center shadow-sm">
                                                        <SparklesIcon size={18} />
                                                    </div>
                                                )}
                                                <div className={`flex flex-col gap-1 max-w-[85%] lg:max-w-[75%]`}>
                                                    <div
                                                        className={`
                                                                px-6 py-5 shadow-[0_10px_30px_rgba(28,28,25,0.04)] dark:shadow-none text-[0.95rem] leading-[1.6]
                                                                ${
                                                                    message.from === 'user'
                                                                        ? 'bg-linear-to-br from-[#E27A08] to-[#924C00] text-white rounded-[2rem] rounded-tr-[0.5rem]'
                                                                        : 'bg-[#FCF9F4] sm:bg-[#F6F3EE] dark:bg-[#23251a] text-[#1b1d0e] dark:text-[#e4e4cc] border border-[#DCC1B0]/20 dark:border-transparent rounded-[2rem] rounded-tl-[0.5rem]'
                                                                }
                                                            `}>
                                                        {message.from === 'assistant' ? (
                                                            <SearchResults
                                                                answer={
                                                                    <MessageContent
                                                                        onCopy={(e) => {
                                                                            const selection = window
                                                                                .getSelection()
                                                                                ?.toString()
                                                                            if (selection) {
                                                                                e.preventDefault()
                                                                                e.clipboardData.setData(
                                                                                    'text/plain',
                                                                                    selection.replace(/\n{2,}/g, '\n')
                                                                                )
                                                                            }
                                                                        }}
                                                                        className="bg-transparent! p-0! prose-p:leading-relaxed text-[#1C1C19]! dark:text-[#fbfbe2]!">
                                                                        <MessageResponse>
                                                                            {version.content}
                                                                        </MessageResponse>
                                                                    </MessageContent>
                                                                }
                                                                sources={
                                                                    message.sources
                                                                        ?.filter((s) => s != null)
                                                                        .map((s) => {
                                                                            return {
                                                                                document: s.document || 'document.pdf',
                                                                                page: s.page || 1,
                                                                                paragraph: s.paragraph
                                                                            }
                                                                        }) || []
                                                                }
                                                            />
                                                        ) : (
                                                            <>
                                                                {message.sources && message.sources.length > 0 && (
                                                                    <Sources>
                                                                        <SourcesTrigger
                                                                            count={message.sources.length}
                                                                        />
                                                                        <SourcesContent>
                                                                            {message.sources.map((source, idx) => {
                                                                                const encodedDoc = encodeURIComponent(
                                                                                    source.document?.trim() ||
                                                                                        'document.pdf'
                                                                                )
                                                                                return (
                                                                                    <Source
                                                                                        href={`/docs/${encodedDoc}#page=${source.page}`}
                                                                                        key={idx}
                                                                                        title={`${source.document} (p.${source.page})`}
                                                                                    />
                                                                                )
                                                                            })}
                                                                        </SourcesContent>
                                                                    </Sources>
                                                                )}
                                                                <MessageContent
                                                                    onCopy={(e) => {
                                                                        const selection = window
                                                                            .getSelection()
                                                                            ?.toString()
                                                                        if (selection) {
                                                                            e.preventDefault()
                                                                            e.clipboardData.setData(
                                                                                'text/plain',
                                                                                selection.replace(/\n{2,}/g, '\n')
                                                                            )
                                                                        }
                                                                    }}
                                                                    className={`bg-transparent! p-0! prose-p:leading-relaxed ${message.from === 'user' ? 'text-white/95! prose-invert' : 'text-[#1C1C19]! dark:text-[#fbfbe2]!'}`}>
                                                                    <MessageResponse>{version.content}</MessageResponse>
                                                                </MessageContent>
                                                            </>
                                                        )}
                                                    </div>
                                                    <div
                                                        className={`text-[0.65rem] font-bold tracking-widest uppercase mt-2 opacity-60 flex gap-1 items-center ${message.from === 'user' ? 'justify-end text-stone-500' : 'text-stone-500'}`}>
                                                        {message.from === 'user' ? 'YOU' : 'AI'} •{' '}
                                                        {message.createdAt
                                                            ? message.createdAt.toLocaleTimeString([], {
                                                                  hour: '2-digit',
                                                                  minute: '2-digit'
                                                              })
                                                            : 'JUST NOW'}
                                                        {message.from === 'assistant' && version.content && (
                                                            <SpeakButton
                                                                text={version.content}
                                                                language={message.language}
                                                                className="ml-2 opacity-100"
                                                            />
                                                        )}
                                                    </div>
                                                </div>
                                                {message.from === 'user' && (
                                                    <div className="hidden sm:flex ml-4 shrink-0 rounded-full w-10 h-10 bg-[#924C00] text-white items-center justify-center shadow-sm">
                                                        <UserIcon size={18} />
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </MessageBranchContent>
                                </MessageBranch>
                            ))}
                            {isThinking && <ThinkingIndicator />}
                            <div ref={bottomRef} />
                            <div className="h-6" />
                        </>
                    )}
                </ConversationContent>
                <ConversationScrollButton className="bg-[#E27A08] text-white hover:bg-[#924C00]" />
            </Conversation>

            {/* Floating Input Pill */}
            <div className="absolute bottom-0 w-full z-10 bg-linear-to-t from-[#FCF9F4] via-[#FCF9F4]/90 to-transparent dark:from-[#161711] dark:via-[#161711]/90 pt-8 pb-6 px-4 pointer-events-none flex flex-col items-center">
                <div className="w-full max-w-2xl mx-auto flex flex-col items-center justify-center gap-2 mb-[env(safe-area-inset-bottom)] pointer-events-auto">
                    <div className="w-full bg-[#fbfbe2]/90 dark:bg-[#1b1d0e]/90 backdrop-blur-xl rounded-full p-2 pr-2 shadow-lg border border-[#dcc1b0]/30 dark:border-white/10 flex items-center gap-2 transition-transform">
                        <PromptInput
                            globalDrop
                            multiple
                            onSubmit={handleSubmit}
                            className="w-full flex items-center min-h-12.5 bg-transparent border-none p-0 outline-none ring-0 shadow-none m-0 ml-3">
                            <PromptInputTextarea
                                onChange={(e) => {
                                    setText(e.target.value)
                                    setHistoryIndex(-1)
                                }}
                                onKeyDown={handleKeyDown}
                                value={text}
                                placeholder="Ask about herbs, sleep, or your dosha..."
                                className="flex-1 bg-transparent border-none text-[1.05rem] md:text-[1.05rem] placeholder:text-stone-400 dark:placeholder:text-stone-500 py-3 px-3 min-h-6 resize-none focus-visible:ring-0 shadow-none rounded-none outline-none leading-none items-center flex"
                            />

                            <div className="flex items-center gap-4 ml-auto mr-2">
                                <LanguageSelector
                                    userLanguage={userLanguage}
                                    setUserLanguage={setUserLanguage}
                                    getLanguageName={getLanguageName}
                                />
                                <SpeechInput
                                    className="bg-transparent! text-[#924C00] dark:text-[#E27A08] hover:opacity-80 p-2 h-auto w-auto transition-opacity shrink-0 shadow-none border-none pointer-events-auto outline-none ring-0 focus:ring-0 focus-visible:ring-0 focus:outline-none hover:bg-transparent"
                                    onTranscriptionChange={(t) => setText((p) => (p ? `${p} ${t}` : t))}
                                    lang={speechLang}
                                    size="icon-sm"
                                />
                                <PromptInputSubmit
                                    disabled={isSubmitDisabled}
                                    status={status}
                                    className="bg-transparent! text-[#924C00] dark:text-[#E27A08] hover:opacity-80 p-3 h-auto w-auto transition-opacity shrink-0 shadow-none border-none pointer-events-auto outline-none ring-0 focus:ring-0 focus-visible:ring-0 focus:outline-none">
                                    <SendIcon size={20} className="relative right-0.5" />
                                </PromptInputSubmit>
                            </div>
                        </PromptInput>
                    </div>
                    <div className="text-[0.65rem] text-stone-500 dark:text-stone-400 font-medium tracking-wide pointer-events-auto">
                        AI can make mistakes. Please verify important information.
                    </div>
                </div>
            </div>
        </div>
    )
}

export default function ChatPage() {
    return (
        <Suspense fallback={<div className="flex-1" />}>
            <ChatPageContent />
        </Suspense>
    )
}
