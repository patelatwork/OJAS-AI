'use client'

import { useState, useEffect } from 'react'
import { GlobeIcon, MoonIcon, SunIcon, CoinsIcon } from 'lucide-react'
import { UserButton } from '@clerk/nextjs'

export default function SettingsPage() {
    const [isDarkMode, setIsDarkMode] = useState(
        typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false
    )
    const [credits, setCredits] = useState<number | null>(null)

    useEffect(() => {
        // Fetch credits
        const fetchCredits = async () => {
            try {
                const res = await fetch('/api/user/credits')
                if (res.ok) {
                    const data = await res.json()
                    setCredits(data.credits)
                }
            } catch {
                console.error('Failed to fetch credits')
            }
        }
        fetchCredits()

        // Realtime credit syncing
        const handleCreditUpdate = () => fetchCredits()
        window.addEventListener('credits-updated', handleCreditUpdate)

        const handleThemeChange = () => {
            setIsDarkMode(document.documentElement.classList.contains('dark'))
        }

        // Listen to native class changes to sync state (optional, but robust)
        const observer = new MutationObserver(handleThemeChange)
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

        return () => {
            window.removeEventListener('credits-updated', handleCreditUpdate)
            observer.disconnect()
        }
    }, [])

    const toggleTheme = () => {
        // Optimistic UI update
        setIsDarkMode(!isDarkMode)
        window.dispatchEvent(new Event('toggle-theme'))
    }

    return (
        <div className="flex h-full w-full flex-col p-6 lg:p-10 bg-[#FCF9F4] dark:bg-[#161711] text-[#1b1d0e] dark:text-[#fbfbe2] overflow-y-auto">
            <h1 className="text-3xl font-serif font-bold text-[#924C00] dark:text-[#E27A08] mb-8">Settings</h1>

            <div className="flex flex-col gap-6 max-w-2xl w-full">
                {/* Credits Widget */}
                <div className="flex items-center justify-between p-5 bg-[#F6F3EE] dark:bg-[#23251a] rounded-2xl border border-[#E5E2DD] dark:border-[#2d3023]">
                    <div className="flex flex-col">
                        <span className="font-medium text-lg">Your Credits</span>
                        <span className="text-sm text-stone-500 dark:text-stone-400">
                            Credits available for AI features
                        </span>
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 bg-linear-to-br from-[#E27A08] to-[#924C00] text-white rounded-xl shadow-sm">
                        <CoinsIcon size={20} />
                        <span className="font-semibold text-lg">{credits !== null ? credits : '...'}</span>
                    </div>
                </div>

                {/* Profile Setting */}
                <div className="flex items-center justify-between p-5 bg-[#F6F3EE] dark:bg-[#23251a] rounded-2xl border border-[#E5E2DD] dark:border-[#2d3023]">
                    <div className="flex flex-col">
                        <span className="font-medium text-lg">Account Profile</span>
                        <span className="text-sm text-stone-500 dark:text-stone-400">
                            Manage your personal details and preferences
                        </span>
                    </div>
                    <div className="scale-125 pr-2">
                        <UserButton
                            appearance={{
                                elements: {
                                    userButtonAvatarBox: 'w-10 h-10 shadow-md'
                                }
                            }}
                        />
                    </div>
                </div>

                {/* Appearance Setting */}
                <div className="flex items-center justify-between p-5 bg-[#F6F3EE] dark:bg-[#23251a] rounded-2xl border border-[#E5E2DD] dark:border-[#2d3023]">
                    <div className="flex flex-col">
                        <span className="font-medium text-lg">Appearance</span>
                        <span className="text-sm text-stone-500 dark:text-stone-400">
                            Toggle between light and dark themes
                        </span>
                    </div>
                    <button
                        onClick={toggleTheme}
                        className="flex items-center justify-center w-12 h-12 bg-[#FCF9F4] dark:bg-[#161711] rounded-full border border-[#E5E2DD] dark:border-[#2d3023] hover:bg-[#E5E2DD] dark:hover:bg-[#2d3023] transition-colors shadow-sm">
                        {isDarkMode ? (
                            <SunIcon size={22} className="text-[#E27A08]" />
                        ) : (
                            <MoonIcon size={22} className="text-[#924C00]" />
                        )}
                    </button>
                </div>

                {/* Language Setting */}
                <div className="flex items-center justify-between p-5 bg-[#F6F3EE] dark:bg-[#23251a] rounded-2xl border border-[#E5E2DD] dark:border-[#2d3023]">
                    <div className="flex flex-col">
                        <span className="font-medium text-lg">Language</span>
                        <span className="text-sm text-stone-500 dark:text-stone-400">
                            Select your preferred language
                        </span>
                    </div>
                    <button className="flex items-center gap-2 px-4 py-2.5 bg-[#FCF9F4] dark:bg-[#161711] rounded-xl border border-[#E5E2DD] dark:border-[#2d3023] hover:bg-[#E5E2DD] dark:hover:bg-[#2d3023] transition-colors font-medium shadow-sm">
                        <GlobeIcon size={18} />
                        English (EN)
                    </button>
                </div>
            </div>
        </div>
    )
}
