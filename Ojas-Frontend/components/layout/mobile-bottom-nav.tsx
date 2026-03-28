'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import { HeartPulseIcon, LayoutDashboardIcon, MessageCircleIcon, SettingsIcon, SproutIcon } from 'lucide-react'

const NAV_ITEMS = [
    { icon: LayoutDashboardIcon, href: '/', id: 'home', label: 'Home' },
    { icon: MessageCircleIcon, href: '/chat', id: 'chat', label: 'Chat' },
    { icon: SproutIcon, href: '/pokedex', id: 'pokedex', label: 'Herbs' },
    { icon: HeartPulseIcon, href: '/analysis', id: 'analysis', label: 'Dosha' },
    { icon: SettingsIcon, href: '/settings', id: 'settings', label: 'Settings' }
]

export function MobileBottomNav() {
    const pathname = usePathname()

    return (
        <div className="lg:hidden shrink-0 z-50 relative pointer-events-none drop-shadow-[0_-4px_12px_rgba(0,0,0,0.12)] dark:drop-shadow-[0_-4px_16px_rgba(0,0,0,0.5)]">
            {/* Solid flat background base of the navbar */}
            <div className="absolute inset-0 bg-[#FCF9F4] dark:bg-[#161711] pointer-events-auto" />

            <nav className="flex items-center justify-between w-full h-18 relative pointer-events-auto pb-[env(safe-area-inset-bottom)] box-content">
                {NAV_ITEMS.map((item) => {
                    const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href))

                    return (
                        <Link
                            key={item.id}
                            href={item.href}
                            className="relative flex flex-1 flex-col items-center justify-center h-18 z-10 tap-highlight-transparent">
                            {/* Seamless Bulge Background Cutout */}
                            {isActive && (
                                <motion.div
                                    layoutId="nav-bg-bulge"
                                    className="absolute h-10 text-[#FCF9F4] dark:text-[#161711] z-0 pointer-events-none"
                                    style={{ width: '5.5rem', top: '-1.25rem', left: 'calc(50% - 2.75rem)' }}
                                    transition={{ type: 'spring', bounce: 0.35, duration: 0.6 }}>
                                    {/* 
                                      Path maths details optimized for smooth gaussian-like bell curve.
                                      Height mapped perfectly to match bounding box without scaling artifacts.
                                    */}
                                    <svg
                                        viewBox="0 0 88 40"
                                        fill="currentColor"
                                        width="100%"
                                        height="100%"
                                        preserveAspectRatio="none">
                                        <path d="M0,40 L0,20 C18,20 26,2 44,2 C62,2 70,20 88,20 L88,40 Z" />
                                    </svg>
                                </motion.div>
                            )}

                            {/* Center Ball & Icon */}
                            <div
                                className="absolute flex items-center justify-center z-10 transition-transform duration-500 ease-out"
                                style={{
                                    width: '3rem',
                                    height: '3rem',
                                    top: '0.75rem',
                                    left: 'calc(50% - 1.5rem)',
                                    transform: isActive ? 'translateY(-1.5rem)' : 'translateY(0)' // <-- TWEAK HEIGHT HERE: Change -1.5rem to higher negative (e.g. -1.8rem) to go UP, or lower negative (e.g. -1.2rem) to go DOWN deeper into navbar
                                }}>
                                {isActive && (
                                    <motion.div
                                        layoutId="nav-ball"
                                        className="absolute inset-0 bg-linear-to-br from-[#E27A08] to-[#924C00] rounded-full shadow-[0_4px_10px_rgba(226,122,8,0.4)]"
                                        transition={{ type: 'spring', bounce: 0.35, duration: 0.6 }}
                                    />
                                )}
                                <item.icon
                                    size={isActive ? 20 : 22}
                                    strokeWidth={isActive ? 2.5 : 2}
                                    className={`relative z-20 transition-colors duration-300 ${
                                        isActive ? 'text-white' : 'text-stone-500 dark:text-[#dcc1b0]'
                                    }`}
                                />
                            </div>

                            {/* Label */}
                            <span
                                className={`text-[10px] font-sans tracking-tight transition-all duration-300 absolute left-1/2 -translate-x-1/2 whitespace-nowrap ${
                                    isActive
                                        ? 'opacity-100 text-[#924C00] dark:text-[#E27A08] font-medium bottom-[0.45rem]'
                                        : 'opacity-100 text-stone-500 dark:text-[#dcc1b0] font-medium bottom-[0.45rem]'
                                }`}>
                                {item.label}
                            </span>
                        </Link>
                    )
                })}
            </nav>
        </div>
    )
}
