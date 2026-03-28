'use client'

import { LeafIcon } from 'lucide-react'

const suggestions = [
    "What's my dosha type?",
    'Remedies for better sleep',
    'Ayurvedic morning routine',
    'Foods to pacify Pitta'
]

interface WelcomeScreenProps {
    onSuggestionClick: (suggestion: string) => void
}

export const WelcomeScreen = ({ onSuggestionClick }: WelcomeScreenProps) => {
    return (
        <div className="flex h-full flex-col items-center justify-center gap-6 px-4 py-8 text-center max-w-lg mx-auto">
            <div className="rounded-full bg-linear-to-br from-[#E27A08]/10 to-[#924C00]/5 p-6 text-[#924C00] dark:text-[#E27A08] ring-8 ring-[#F6F3EE] dark:ring-[#23251a]">
                <LeafIcon size={48} strokeWidth={1.5} />
            </div>
            <h2 className="text-3xl font-serif text-[#1b1d0e] dark:text-[#fbfbe2]">
                Namaste! How can I help you today?
            </h2>
            <p className="text-stone-500 dark:text-[#dcc1b0] leading-relaxed">
                Ask about your body constitution, holistic remedies, or daily wellness routines to balance your doshas.
            </p>
            <div className="grid w-full grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                {suggestions.map((suggestion) => (
                    <button
                        key={suggestion}
                        onClick={() => onSuggestionClick(suggestion)}
                        className="flex items-center gap-3 rounded-[1.5rem] border border-[#DCC1B0]/20 bg-[#FCF9F4] dark:bg-[#23251a] py-4 pr-4 pl-8 text-left transition-all hover:border-[#E27A08]/50 shadow-[0_10px_30px_rgba(28,28,25,0.02)]">
                        <div className="text-[0.8rem] font-medium text-stone-700 dark:text-[#e4e4cc]">{suggestion}</div>
                    </button>
                ))}
            </div>
        </div>
    )
}
