'use client'

import { Suspense, useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import { HistoryIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'

import { HistorySidebar } from '@/components/layout/history-sidebar'
import { MainSidebar } from '@/components/layout/main-sidebar'
import { MobileBottomNav } from '@/components/layout/mobile-bottom-nav'
import { Toaster } from 'sonner'

export function AppShell({
    children,
    isAuthenticated = false
}: {
    children: React.ReactNode
    isAuthenticated?: boolean
}) {
    const [isDarkMode, setIsDarkMode] = useState(false)
    const [isHistoryOpen, setIsHistoryOpen] = useState(false)
    const [isMainSidebarCollapsed, setIsMainSidebarCollapsed] = useState(false)
    const pathname = usePathname()
    const isLandingPage = pathname === '/' && !isAuthenticated
    const isAuthPage = pathname.startsWith('/sign-in') || pathname.startsWith('/sign-up')

    useEffect(() => {
        // Defer reading from localStorage to avoid synchronous state updates in effect
        const initTimeout = setTimeout(() => {
            const storedTheme = window.localStorage.getItem('theme')
            if (storedTheme === 'dark') {
                setIsDarkMode(true)
            } else if (storedTheme === 'light') {
                setIsDarkMode(false)
            } else {
                setIsDarkMode(window.matchMedia('(prefers-color-scheme: dark)').matches)
            }
        }, 0)

        return () => clearTimeout(initTimeout)
    }, [])

    // Ensure desktop opens panels by default
    useEffect(() => {
        const checkWindowSize = () => {
            if (window.innerWidth >= 1024) {
                setIsHistoryOpen(true)
            } else {
                setIsHistoryOpen(false)
            }
        }
        checkWindowSize()
        window.addEventListener('resize', checkWindowSize)
        return () => window.removeEventListener('resize', checkWindowSize)
    }, [])

    useEffect(() => {
        const handleThemeToggle = () => setIsDarkMode((prev) => !prev)
        window.addEventListener('toggle-theme', handleThemeToggle)
        return () => window.removeEventListener('toggle-theme', handleThemeToggle)
    }, [])

    useEffect(() => {
        const root = document.documentElement
        if (isDarkMode) {
            root.classList.add('dark')
            root.style.colorScheme = 'dark'
            localStorage.setItem('theme', 'dark')
        } else {
            root.classList.remove('dark')
            root.style.colorScheme = 'light'
            localStorage.setItem('theme', 'light')
        }
    }, [isDarkMode])

    if (isAuthPage || isLandingPage) {
        return <>{children}</>
    }

    return (
        <div className="flex h-dvh w-full bg-[#fbfbe2] dark:bg-[#1b1d0e] lg:bg-[#FCF9F4] lg:dark:bg-[#161711] text-[#1b1d0e] dark:text-[#fbfbe2] font-sans overflow-hidden transition-colors duration-300">
            <Toaster
                position="top-center"
                theme={isDarkMode ? 'dark' : 'light'}
                toastOptions={{
                    unstyled: false,
                    classNames: {
                        toast: 'dark:bg-[#2a2c1f] dark:text-[#fbfbe2] dark:border-[#3d4229] bg-[#F8F6F0] text-[#1b1d0e] border-[#cfc5b6] shadow-xl font-sans rounded-xl border',
                        description: 'text-stone-500 dark:text-stone-400',
                        title: 'text-[#924C00] dark:text-[#E27A08] font-bold text-base'
                    }
                }}
            />
            {/* Overlay for mobile sidebars */}
            {isHistoryOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/20 dark:bg-black/60 backdrop-blur-[2px] lg:hidden transition-opacity"
                    onClick={() => setIsHistoryOpen(false)}
                />
            )}

            {/* History Pane - Only show History mostly on Chat, but keeping global for now as user requested to persist layout */}
            {pathname.startsWith('/chat') && (
                <Suspense fallback={null}>
                    <HistorySidebar isOpen={isHistoryOpen} onClose={() => setIsHistoryOpen(false)} />
                </Suspense>
            )}

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col min-w-0 h-dvh bg-[#FCF9F4] dark:bg-[#161711] relative">
                {pathname.startsWith('/chat') && (
                    <header className="flex h-16 items-center justify-between px-4 lg:px-8 border-b border-[#E5E2DD] dark:border-[#2d3023] bg-[#FCF9F4]/80 dark:bg-[#161711]/80 backdrop-blur-md z-20 shrink-0">
                        <div className="flex items-center gap-2">
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => pathname.startsWith('/chat') && setIsHistoryOpen(!isHistoryOpen)}
                                className={`lg:hidden -ml-2 ${pathname.startsWith('/chat') ? 'text-[#924C00] dark:text-[#E27A08]' : 'invisible'}`}
                                title={pathname.startsWith('/chat') ? 'Open History' : undefined}>
                                <HistoryIcon size={20} />
                            </Button>
                            <span className="font-serif text-xl font-bold text-[#924C00] dark:text-[#E27A08] lg:hidden tracking-tight">
                                Ojas.Ai
                            </span>
                        </div>

                        <div className="flex items-center gap-4">
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setIsHistoryOpen(!isHistoryOpen)}
                                className="hidden lg:flex text-[#924C00] dark:text-[#E27A08] transition-colors hover:bg-[#E5E2DD]/50 dark:hover:bg-[#2d3023]"
                                title={isHistoryOpen ? 'Close History' : 'Open History'}>
                                <HistoryIcon size={18} />
                            </Button>
                        </div>
                    </header>
                )}

                <div className="flex-1 overflow-hidden relative">
                    <motion.div
                        key={pathname}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, ease: 'easeOut' }}
                        className="h-full w-full">
                        {children}
                    </motion.div>
                </div>

                {/* Mobile Bottom Navigation */}
                <MobileBottomNav />
            </main>

            {/* Main Nav (Rightmost) - Desktop Only */}
            <MainSidebar
                isCollapsed={isMainSidebarCollapsed}
                onToggleCollapse={() => setIsMainSidebarCollapsed(!isMainSidebarCollapsed)}
                isDarkMode={isDarkMode}
                onToggleTheme={() => setIsDarkMode(!isDarkMode)}
            />
        </div>
    )
}
