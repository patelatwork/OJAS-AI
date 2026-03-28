'use client'

import { createElement } from 'react'
import { useEffect } from 'react'

type LottiePlayerProps = {
    src: string
    className?: string
}

export function LottiePlayer({ src, className }: LottiePlayerProps) {
    useEffect(() => {
        if (typeof window === 'undefined') return
        if (document.querySelector('script[data-lottie-player="true"]')) return

        const script = document.createElement('script')
        script.src = 'https://unpkg.com/@lottiefiles/lottie-player@latest/dist/lottie-player.js'
        script.async = true
        script.setAttribute('data-lottie-player', 'true')
        document.body.appendChild(script)
    }, [])

    return (
        <div className={className}>
            {createElement('lottie-player', {
                src,
                background: 'transparent',
                speed: '1',
                loop: true,
                autoplay: true,
                style: { width: '100%', height: '100%' }
            })}
        </div>
    )
}
