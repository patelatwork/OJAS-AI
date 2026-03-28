'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useMemo, useState } from 'react'

import { Button } from '@/components/ui/button'
import { CheckIcon, PencilIcon, PlusIcon, XIcon } from 'lucide-react'

interface ChatHistoryItem {
    chatId: string
    title: string
    updatedAt: string
}

interface HistorySidebarProps {
    isOpen: boolean
    onClose: () => void
}

export const HistorySidebar = ({ isOpen, onClose }: HistorySidebarProps) => {
    const [history, setHistory] = useState<ChatHistoryItem[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [editingChatId, setEditingChatId] = useState<string | null>(null)
    const [editingTitle, setEditingTitle] = useState('')
    const [isSavingTitle, setIsSavingTitle] = useState(false)
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()

    const activeChatId = useMemo(() => searchParams.get('chatId'), [searchParams])

    const fetchHistory = useCallback(async () => {
        try {
            setIsLoading(true)
            const response = await fetch('/api/chats')
            if (!response.ok) {
                throw new Error('Failed to fetch chat history')
            }

            const data = (await response.json()) as { chats: ChatHistoryItem[] }
            setHistory(data.chats || [])
        } catch (error) {
            console.error(error)
        } finally {
            setIsLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchHistory().catch(console.error)
    }, [fetchHistory, pathname, searchParams])

    useEffect(() => {
        const onHistoryUpdated = () => fetchHistory().catch(console.error)
        window.addEventListener('chat-history-updated', onHistoryUpdated)
        return () => window.removeEventListener('chat-history-updated', onHistoryUpdated)
    }, [fetchHistory])

    const handleNewChat = () => {
        router.push('/chat')
        if (window.innerWidth < 1024) onClose()
    }

    const handleClearAll = async () => {
        try {
            const response = await fetch('/api/chats', { method: 'DELETE' })
            if (!response.ok) {
                throw new Error('Failed to clear chats')
            }

            setHistory([])
            router.push('/chat')
            if (window.innerWidth < 1024) onClose()
        } catch (error) {
            console.error(error)
        }
    }

    const startEditingTitle = (chat: ChatHistoryItem) => {
        setEditingChatId(chat.chatId)
        setEditingTitle(chat.title)
    }

    const cancelEditingTitle = () => {
        setEditingChatId(null)
        setEditingTitle('')
    }

    const saveTitle = async (chatId: string) => {
        const trimmedTitle = editingTitle.trim().slice(0, 80)
        if (!trimmedTitle) {
            cancelEditingTitle()
            return
        }

        try {
            setIsSavingTitle(true)
            const response = await fetch(`/api/chats/${chatId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ title: trimmedTitle })
            })

            if (!response.ok) {
                throw new Error('Failed to update title')
            }

            setHistory((prev) => prev.map((item) => (item.chatId === chatId ? { ...item, title: trimmedTitle } : item)))
            cancelEditingTitle()

            if (typeof window !== 'undefined') {
                window.dispatchEvent(new Event('chat-history-updated'))
            }
        } catch (error) {
            console.error(error)
        } finally {
            setIsSavingTitle(false)
        }
    }

    const formatTime = (value: string) =>
        new Date(value).toLocaleString([], {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })

    return (
        <div
            className={`fixed inset-y-0 left-0 z-50 shrink-0 flex flex-col bg-[#F6F3EE] dark:bg-[#23251a] lg:bg-[#FCF9F4] lg:dark:bg-[#161711] border-r border-[#E5E2DD] dark:border-[#2d3023] transform transition-all duration-300 ease-in-out lg:relative ${isOpen ? 'translate-x-0' : '-translate-x-full lg:hidden'} w-80`}>
            <div className="flex justify-between items-center h-16 px-6 border-b border-[#E5E2DD] dark:border-[#2d3023] lg:border-none">
                <h2 className="text-xl font-serif font-semibold text-[#924C00] dark:text-[#E27A08]">History</h2>
                <Button
                    variant="ghost"
                    size="icon"
                    className="lg:hidden text-[#924C00] dark:text-[#E27A08]"
                    onClick={onClose}>
                    <XIcon />
                </Button>
            </div>

            <div className="px-6 pb-2">
                <button
                    onClick={handleNewChat}
                    className="w-full flex items-center justify-center gap-2 rounded-full border border-[#DCC1B0]/50 dark:border-[#e27a08]/30 bg-white dark:bg-[#23251a] text-[#924C00] dark:text-[#E27A08] hover:bg-[#FCF9F4] dark:hover:bg-[#2d3023] transition-colors py-3 shadow-[0_4px_10px_rgba(28,28,25,0.02)]">
                    <PlusIcon size={16} />
                    <span className="font-semibold text-sm">New Chat</span>
                </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-8">
                <div>
                    <div className="px-4 mb-3 text-[0.65rem] font-bold tracking-widest text-[#755750] dark:text-stone-400 uppercase">
                        Recent Conversations
                    </div>
                    <div className="space-y-1">
                        {isLoading && history.length === 0 ? (
                            <div className="px-4 py-3 text-xs text-stone-500 dark:text-stone-400">Loading...</div>
                        ) : history.length === 0 ? (
                            <div className="px-4 py-3 text-xs text-stone-500 dark:text-stone-400">No chats yet</div>
                        ) : (
                            history.map((chat) => {
                                const isActive = activeChatId === chat.chatId
                                const isEditing = editingChatId === chat.chatId
                                return (
                                    <div
                                        key={chat.chatId}
                                        className={`w-full px-4 py-3 rounded-3xl transition-colors ${
                                            isActive
                                                ? 'bg-[#E5E2DD] dark:bg-[#3d4230] text-[#1b1d0e] dark:text-white'
                                                : 'text-stone-600 dark:text-[#dcc1b0] hover:bg-[#E5E2DD]/50 dark:hover:bg-[#2d3023]'
                                        }`}>
                                        <div className="flex items-start gap-2">
                                            <button
                                                onClick={() => {
                                                    router.push(`/chat?chatId=${chat.chatId}`)
                                                    if (window.innerWidth < 1024) onClose()
                                                }}
                                                className="flex-1 text-left min-w-0">
                                                {isEditing ? (
                                                    <input
                                                        autoFocus
                                                        value={editingTitle}
                                                        onChange={(event) => setEditingTitle(event.target.value)}
                                                        onClick={(event) => event.stopPropagation()}
                                                        onKeyDown={(event) => {
                                                            if (event.key === 'Enter') {
                                                                event.preventDefault()
                                                                saveTitle(chat.chatId).catch(console.error)
                                                            }
                                                            if (event.key === 'Escape') {
                                                                event.preventDefault()
                                                                cancelEditingTitle()
                                                            }
                                                        }}
                                                        className="w-full rounded-md border border-[#DCC1B0]/60 dark:border-[#3d4230] bg-white/70 dark:bg-[#161711] px-2 py-1 text-sm"
                                                        maxLength={80}
                                                    />
                                                ) : (
                                                    <div className="font-medium text-sm truncate">{chat.title}</div>
                                                )}
                                                <div className="text-[0.65rem] mt-1.5 opacity-60 uppercase tracking-widest font-semibold">
                                                    {formatTime(chat.updatedAt)}
                                                </div>
                                            </button>

                                            {isEditing ? (
                                                <button
                                                    type="button"
                                                    onClick={(event) => {
                                                        event.stopPropagation()
                                                        saveTitle(chat.chatId).catch(console.error)
                                                    }}
                                                    disabled={isSavingTitle}
                                                    className="shrink-0 rounded-full p-1.5 hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-50"
                                                    title="Save title">
                                                    <CheckIcon size={14} />
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={(event) => {
                                                        event.stopPropagation()
                                                        startEditingTitle(chat)
                                                    }}
                                                    className="shrink-0 rounded-full p-1.5 hover:bg-black/5 dark:hover:bg-white/10"
                                                    title="Edit title">
                                                    <PencilIcon size={14} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                )
                            })
                        )}
                    </div>
                </div>
            </div>

            <div className="p-4 border-t border-[#E5E2DD] dark:border-[#2d3023]">
                <button
                    onClick={handleClearAll}
                    className="text-xs font-semibold text-stone-500 hover:text-[#ba1a1a] transition-colors flex items-center gap-2 px-2 py-1">
                    Clear all chats
                </button>
            </div>
        </div>
    )
}
