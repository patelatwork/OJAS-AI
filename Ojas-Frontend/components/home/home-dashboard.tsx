'use client'

import { Sparkles, ArrowRight, MessageCircleIcon } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export function HomeDashboard({
    firstName = 'Seeker',
    prakriti,
    recentChats = []
}: {
    firstName?: string
    prakriti?: { dominantDosha: string; vata: number; pitta: number; kapha: number } | null
    recentChats?: Array<{ id: string; title: string; updatedAt: string }>
}) {
    const router = useRouter()
    const [searchQuery, setSearchQuery] = useState('')

    // Default values if no real prakriti data yet
    const vataVal = prakriti?.vata ?? 15
    const pittaVal = prakriti?.pitta ?? 70
    const kaphaVal = prakriti?.kapha ?? 15
    const dominant = prakriti?.dominantDosha || 'Pitta'

    // SVG dash calculations
    const kaphaDash = `${kaphaVal}, 100`
    const vataDashOffset = `-${kaphaVal}`
    const vataDash = `${vataVal}, 100`
    const pittaDashOffset = `-${kaphaVal + vataVal}`
    const pittaDash = `${pittaVal}, 100`

    const handleSearch = (e?: React.FormEvent) => {
        if (e) e.preventDefault()
        if (searchQuery.trim()) {
            router.push(`/chat?q=${encodeURIComponent(searchQuery.trim())}`)
        } else {
            router.push('/chat')
        }
    }

    return (
        <div className="relative h-full w-full overflow-y-auto bg-[#FCF9F4] text-[#1b1d0e] dark:bg-[#161711] dark:text-[#fbfbe2]">
            <div className="mx-auto max-w-6xl px-6 pb-20 pt-18 lg:px-10">
                <div className="mb-10 w-full max-w-3xl pt-safe">
                    <h1 className="font-serif text-5xl font-bold dark:text-white">
                        Namaste, <span className="text-[#924C00] dark:text-[#E27A08]">{firstName}</span>.
                    </h1>
                    <p className="mt-4 text-lg text-stone-600 dark:text-stone-300">
                        Your prana is balanced today. The harmonious flow encourages mindful intention and grounding.
                        Let the elements guide your journey.
                    </p>
                </div>

                <div className="mb-12">
                    <form
                        onSubmit={handleSearch}
                        className="relative flex h-16 w-full max-w-4xl items-center rounded-full bg-white px-2 shadow-sm dark:bg-[#23251a]">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F6F3EE] text-[#924C00] dark:bg-[#2d3023] dark:text-[#E27A08]">
                            <Sparkles className="h-5 w-5" />
                        </div>
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Tell me how you feel... (e.g., 'Headache after lunch')"
                            className="h-full w-full bg-transparent px-4 text-[#1b1d0e] placeholder-stone-400 outline-none dark:text-[#fbfbe2]"
                        />
                        <button
                            type="submit"
                            className="flex h-12 items-center shrink-0 gap-2 rounded-full bg-[#A05700] px-6 font-semibold text-white hover:bg-[#924C00] dark:bg-[#E27A08] dark:hover:bg-[#C96B03] transition-colors">
                            Consult AI <ArrowRight className="h-4 w-4" />
                        </button>
                    </form>
                </div>

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-12 mb-16">
                    {/* Your Prakriti */}
                    <div className="relative overflow-hidden rounded-[2rem] bg-white p-8 shadow-sm dark:bg-[#23251a] lg:col-span-4 flex flex-col">
                        <h2 className="font-serif text-2xl font-bold">Your Prakriti</h2>
                        <p className="text-sm text-stone-500">Dynamic balance of elements</p>

                        <div className="my-auto py-8 flex justify-center relative">
                            <div className="relative flex h-48 w-48 items-center justify-center rounded-full">
                                <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                                    {/* Kapha */}
                                    <path
                                        className="text-[#6a8775]"
                                        strokeDasharray={kaphaDash}
                                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="4"
                                    />
                                    {/* Vata */}
                                    <path
                                        className="text-[#E27A08]"
                                        strokeDasharray={vataDash}
                                        strokeDashoffset={vataDashOffset}
                                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="4"
                                    />
                                    {/* Pitta */}
                                    <path
                                        className="text-[#1b1d0e] dark:text-[#E5E2DD]"
                                        strokeDasharray={pittaDash}
                                        strokeDashoffset={pittaDashOffset}
                                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="4"
                                    />
                                </svg>

                                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                                    <span className="font-serif text-3xl font-bold text-[#1b1d0e] dark:text-[#E27A08]">
                                        {dominant.split('-')[0] || dominant}
                                    </span>
                                    <span className="text-xs font-semibold tracking-widest text-[#755750]">
                                        {dominant.includes('-') && dominant !== 'Vata-Pitta-Kapha'
                                            ? dominant.split('-')[1] + ' SUB'
                                            : 'DOMINANT'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between text-sm font-medium">
                            <div className="flex flex-col gap-2">
                                <div className="flex items-center gap-2">
                                    <span className="h-3 w-3 rounded-full bg-[#E27A08]"></span> Vata: {vataVal}%
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="h-3 w-3 rounded-full bg-[#1b1d0e] dark:bg-[#E5E2DD]"></span> Pitta:{' '}
                                    {pittaVal}%
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="h-3 w-3 rounded-full bg-[#6a8775]"></span> Kapha: {kaphaVal}%
                                </div>
                            </div>
                            <Link
                                href="/analysis"
                                className="text-[#924C00] dark:text-[#E27A08] hover:underline flex items-center gap-1 cursor-pointer">
                                Full Analysis <ArrowRight className="h-3 w-3" />
                            </Link>
                        </div>
                    </div>

                    {/* Recent Conversations */}
                    <div className="rounded-[2rem] bg-white p-8 shadow-sm dark:bg-[#23251a] lg:col-span-8 flex flex-col">
                        <div className="flex justify-between items-center mb-8">
                            <h2 className="font-serif text-2xl font-bold">Recent Insights</h2>
                            <Link
                                href="/chat"
                                className="text-xs font-bold uppercase tracking-[0.15em] text-stone-500 hover:text-stone-800 transition-colors cursor-pointer">
                                All Chats
                            </Link>
                        </div>

                        <div className="flex flex-col gap-6 flex-1">
                            {recentChats.length === 0 ? (
                                <div className="flex flex-1 flex-col items-center justify-center text-stone-500 py-10 opacity-70">
                                    <MessageCircleIcon className="h-8 w-8 mb-3" />
                                    <p>Start a conversation to see it here.</p>
                                </div>
                            ) : (
                                recentChats.map((chat, i) => (
                                    <Link
                                        href={`/chat?chatId=${chat.id}`}
                                        key={chat.id}
                                        className="flex items-start gap-5 group cursor-pointer">
                                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#eff3f0] text-[#6a8775] dark:bg-[#2a302a] transition-colors group-hover:bg-[#E5E2DD] dark:group-hover:bg-[#3a3d2f]">
                                            {i % 2 === 0 ? (
                                                <MessageCircleIcon className="h-6 w-6" />
                                            ) : (
                                                <Sparkles className="h-6 w-6" />
                                            )}
                                        </div>
                                        <div className="flex flex-1 flex-col pt-1 border-b border-[#E5E2DD] dark:border-[#2d3023] pb-6 group-hover:border-[#cfc5b6] transition-colors">
                                            <div className="flex justify-between w-full">
                                                <h3 className="font-bold text-lg text-stone-800 dark:text-[#fbfbe2] group-hover:text-[#924C00] dark:group-hover:text-[#E27A08] transition-colors line-clamp-1">
                                                    {chat.title}
                                                </h3>
                                                <span className="text-sm font-medium text-stone-400 shrink-0 ml-4">
                                                    {new Date(chat.updatedAt).toLocaleDateString(undefined, {
                                                        month: 'short',
                                                        day: 'numeric'
                                                    })}
                                                </span>
                                            </div>
                                            <p className="text-stone-500 mt-1 line-clamp-1">
                                                Explore this consultation
                                            </p>
                                        </div>
                                    </Link>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
