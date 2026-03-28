'use client'

import { useState, useEffect } from 'react'
import { MoonIcon, SunIcon } from 'lucide-react'

export function ThemeToggle() {
    const [isDark, setIsDark] = useState(
        typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false
    )

    useEffect(() => {
        const observer = new MutationObserver(() => setIsDark(document.documentElement.classList.contains('dark')))
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
        return () => observer.disconnect()
    }, [])

    return (
        <button
            onClick={() => window.dispatchEvent(new Event('toggle-theme'))}
            className="flex h-10 w-10 items-center justify-center rounded-full text-stone-600 hover:bg-[#F6F3EE] dark:text-stone-300 dark:hover:bg-[#23251a] hover:text-[#924C00] dark:hover:text-[#E27A08] transition-colors"
            title="Toggle theme">
            {isDark ? <SunIcon size={18} /> : <MoonIcon size={18} />}
        </button>
    )
}
