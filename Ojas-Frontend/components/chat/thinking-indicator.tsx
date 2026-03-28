'use client'

import { LeafIcon } from 'lucide-react'
import { useEffect, useState } from 'react'

const thinkingPhrases = [
    'Reading the ancient texts...',
    'Consulting the Charaka Samhita...',
    'Balancing the three doshas...',
    'Seeking wisdom from Sushruta...',
    'Meditating on your question...'
]

export const ThinkingIndicator = () => {
    const [phraseIndex, setPhraseIndex] = useState(() => Math.floor(Math.random() * thinkingPhrases.length))

    useEffect(() => {
        const interval = setInterval(() => {
            setPhraseIndex((prev) => {
                let next: number
                do {
                    next = Math.floor(Math.random() * thinkingPhrases.length)
                } while (next === prev)
                return next
            })
        }, 4500)
        return () => clearInterval(interval)
    }, [])

    return (
        <div className="flex items-center gap-3 max-w-[90%] pb-4 lg:mb-0">
            <div className="flex items-center gap-3 rounded-[1.5rem] border border-[#dcc1b0]/30 dark:border-[#2d3023] bg-[#FCF9F4] dark:bg-[#1b1d0e] px-5 py-4 shadow-sm">
                <div className="relative flex h-5 w-5 shrink-0">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E27A08] opacity-60" />
                    <span className="relative inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#924C00]">
                        <LeafIcon size={11} className="text-[#fbfbe2]" />
                    </span>
                </div>
                <p
                    key={phraseIndex}
                    className="text-sm italic text-stone-500 dark:text-stone-400 animate-in fade-in duration-700">
                    {thinkingPhrases[phraseIndex]}
                </p>
                <div className="flex gap-1 ml-2">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#E27A08] [animation-delay:0ms]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#924C00] [animation-delay:150ms]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#E27A08] [animation-delay:300ms]" />
                </div>
            </div>
        </div>
    )
}
