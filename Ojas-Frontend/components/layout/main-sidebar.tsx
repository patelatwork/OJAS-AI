'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { UserButton } from '@clerk/nextjs'
import { toast } from 'sonner'
import {
    GlobeIcon,
    HeartPulseIcon,
    LayoutDashboardIcon,
    MessageCircleIcon,
    MoonIcon,
    SproutIcon,
    SunIcon,
    CoinsIcon
} from 'lucide-react'

interface MainSidebarProps {
    ref?: React.RefObject<HTMLElement | null>
    isCollapsed: boolean
    onToggleCollapse: () => void
    isDarkMode: boolean
    onToggleTheme: () => void
}

export const MainSidebar = ({ ref, isCollapsed, onToggleCollapse, isDarkMode, onToggleTheme }: MainSidebarProps) => {
    const pathname = usePathname()
    const [credits, setCredits] = useState<number | null>(null)

    useEffect(() => {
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

        // Listen for realtime updates when API calls consume credits
        const handleCreditUpdate = () => {
            fetchCredits()
        }
        window.addEventListener('credits-updated', handleCreditUpdate)

        return () => window.removeEventListener('credits-updated', handleCreditUpdate)
    }, [])

    return (
        <aside
            ref={ref}
            className={`hidden lg:flex flex-col border-l border-[#E5E2DD] dark:border-[#2d3023] z-10 transition-all duration-300 py-6 pl-4 pr-3 ${isCollapsed ? 'w-20' : 'w-65'}`}>
            <div className={`mb-10 ${isCollapsed ? 'flex justify-center' : 'px-3 flex justify-between items-start'}`}>
                {!isCollapsed ? (
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-[#924C00] dark:text-[#E27A08] font-serif">
                            Ojas.Ai
                        </h1>
                        <p className="text-[0.60rem] font-bold tracking-widest text-[#755750] dark:text-stone-400 uppercase mt-1">
                            THE ENLIGHTENED EDITORIAL
                        </p>
                    </div>
                ) : (
                    <div
                        onClick={onToggleCollapse}
                        className="cursor-pointer hover:opacity-80 transition-opacity flex items-center justify-center p-2 rounded-xl hover:bg-[#F6F3EE] dark:hover:bg-[#23251a]"
                        title="Expand Menu">
                        <h1 className="text-sm font-bold tracking-tight text-[#924C00] dark:text-[#E27A08] font-serif">
                            Ojas.Ai
                        </h1>
                    </div>
                )}
            </div>

            <nav className="flex flex-1 flex-col gap-1.5">
                {[
                    { icon: LayoutDashboardIcon, label: 'Home', href: '/' },
                    { icon: MessageCircleIcon, label: 'AI Chat', href: '/chat' },
                    { icon: SproutIcon, label: 'Herb Pokedex', href: '/pokedex' },
                    { icon: HeartPulseIcon, label: 'Dosha Analysis', href: '/analysis' }
                ].map((item) => {
                    const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href))
                    return (
                        <Link
                            key={item.label}
                            href={item.href}
                            className={`flex items-center rounded-2xl transition-colors ${
                                isCollapsed ? 'w-12 h-12 justify-center mx-auto p-0' : 'w-full px-4 py-3.5 gap-3'
                            } ${
                                isActive
                                    ? 'bg-linear-to-br from-[#E27A08] to-[#924C00] text-white shadow-sm'
                                    : 'text-stone-600 dark:text-[#dcc1b0] hover:bg-[#F6F3EE] dark:hover:bg-[#23251a] hover:text-[#924C00] dark:hover:text-[#E27A08]'
                            }`}
                            title={isCollapsed ? item.label : undefined}>
                            <item.icon size={18} strokeWidth={2} className="shrink-0" />
                            {!isCollapsed && (
                                <span className="font-medium text-[0.95rem] whitespace-nowrap overflow-hidden">
                                    {item.label}
                                </span>
                            )}
                        </Link>
                    )
                })}
            </nav>

            <div className="mt-auto space-y-1">
                <button
                    onClick={() => {
                        toast('Credits & Usage', {
                            description: `You currently have ${credits !== null ? credits : '...'} credits left.\n\nUsage Check:\n• Main RAG: 5 Credits\n• Herb Pokedex: 3 Credits\n• Coming soon: Tier 2 (1 Credit) & Free Tier`,
                            icon: <CoinsIcon size={20} className="text-[#924C00] dark:text-[#E27A08] mt-0.5" />,
                            style: {
                                backgroundColor: isDarkMode ? '#23251a' : '#F8F6F0',
                                borderColor: isDarkMode ? '#3a3d2f' : '#E5E2DD'
                            }
                        })
                    }}
                    className={`flex items-center transition-colors hover:text-[#924C00] dark:hover:text-[#E27A08] text-[#924C00] dark:text-[#E27A08] bg-[#F6F3EE] dark:bg-[#23251a] hover:bg-[#F6F3EE]/80 dark:hover:bg-[#23251a]/80 mb-2 ${isCollapsed ? 'w-12 h-12 justify-center mx-auto p-0' : 'w-full px-4 py-3.5 gap-3'} rounded-3xl`}
                    title={isCollapsed ? 'Credits' : undefined}>
                    <CoinsIcon size={18} className="shrink-0" />
                    {!isCollapsed && (
                        <span className="font-semibold text-[0.95rem] whitespace-nowrap overflow-hidden">
                            {credits !== null ? `${credits} Credits` : '...'}
                        </span>
                    )}
                </button>
                <button
                    onClick={() => {
                        toast('Language Settings', {
                            description:
                                'You can change the language of your prompt in the language toggle on the chat bar.',
                            icon: <GlobeIcon size={20} className="text-[#924C00] dark:text-[#E27A08] mt-0.5" />,
                            style: {
                                backgroundColor: isDarkMode ? '#23251a' : '#F8F6F0',
                                borderColor: isDarkMode ? '#3a3d2f' : '#E5E2DD'
                            }
                        })
                    }}
                    className={`flex items-center transition-colors hover:text-[#1b1d0e] dark:hover:text-white text-stone-500 dark:text-stone-400 hover:bg-[#E5E2DD]/50 dark:hover:bg-[#2d3023] ${isCollapsed ? 'w-12 h-12 justify-center mx-auto p-0' : 'w-full px-4 py-3.5 gap-3'} rounded-3xl`}
                    title={isCollapsed ? 'Language' : undefined}>
                    <GlobeIcon size={18} className="shrink-0" />
                    {!isCollapsed && (
                        <span className="font-medium text-[0.95rem] whitespace-nowrap overflow-hidden">
                            Language (EN)
                        </span>
                    )}
                </button>
                <button
                    onClick={onToggleTheme}
                    className={`flex items-center transition-colors hover:text-[#1b1d0e] dark:hover:text-white text-stone-500 dark:text-stone-400 hover:bg-[#E5E2DD]/50 dark:hover:bg-[#2d3023] ${isCollapsed ? 'w-12 h-12 justify-center mx-auto p-0' : 'w-full px-4 py-3.5 gap-3'} rounded-3xl`}
                    title={isCollapsed ? 'Toggle Theme' : undefined}
                    suppressHydrationWarning>
                    {isDarkMode ? (
                        <SunIcon size={18} className="shrink-0" />
                    ) : (
                        <MoonIcon size={18} className="shrink-0" />
                    )}
                    {!isCollapsed && (
                        <span className="font-medium text-[0.95rem] whitespace-nowrap overflow-hidden">
                            {isDarkMode ? 'Light Mode' : 'Dark Mode'}
                        </span>
                    )}
                </button>
                <div
                    className={`flex items-center transition-colors hover:text-[#1b1d0e] dark:hover:text-white text-stone-500 dark:text-stone-400 hover:bg-[#E5E2DD]/50 dark:hover:bg-[#2d3023] ${isCollapsed ? 'w-12 h-12 justify-center mx-auto p-0 cursor-auto' : 'w-full px-4 py-3.5 gap-3 cursor-pointer'} rounded-3xl`}
                    title={isCollapsed ? 'Profile' : undefined}
                    onClick={(e) => {
                        if (!isCollapsed) {
                            const btn = e.currentTarget.querySelector('.cl-userButtonTrigger') as HTMLElement | null
                            if (btn) btn.click()
                        }
                    }}>
                    <div className="shrink-0 flex items-center justify-center">
                        <UserButton
                            appearance={{
                                elements: {
                                    userButtonAvatarBox: 'w-[18px] h-[18px]'
                                }
                            }}
                        />
                    </div>
                    {!isCollapsed && (
                        <span className="font-medium text-[0.95rem] whitespace-nowrap overflow-hidden">Profile</span>
                    )}
                </div>
            </div>
        </aside>
    )
}
