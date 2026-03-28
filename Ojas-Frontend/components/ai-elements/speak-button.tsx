'use client'

import { Button } from '@/components/ui/button'
import { useLanguage } from '@/lib/language-context'
import { cn } from '@/lib/utils'
import { Volume2Icon, VolumeXIcon, Loader2Icon } from 'lucide-react'
import type { ComponentProps } from 'react'
import { useCallback, useState } from 'react'

export interface SpeakButtonProps extends Omit<ComponentProps<typeof Button>, 'onClick'> {
    text: string
    language?: string
}

export function SpeakButton({ text, language, className, ...props }: SpeakButtonProps) {
    const { speak, currentSpeakingText, stopSpeaking, userLanguage } = useLanguage()
    const [isLoading, setIsLoading] = useState(false)

    // This button is playing if the currentSpeakingText matches this button's text
    const isThisPlaying = currentSpeakingText === text

    const handleClick = useCallback(async () => {
        if (isThisPlaying) {
            stopSpeaking()
            return
        }

        setIsLoading(true)
        try {
            await speak(text, language || userLanguage)
        } finally {
            setIsLoading(false)
        }
    }, [text, language, userLanguage, speak, stopSpeaking, isThisPlaying])

    return (
        <Button
            variant="ghost"
            size="icon"
            className={cn(
                'h-7 w-7 rounded-full opacity-60 hover:opacity-100 transition-opacity',
                isThisPlaying && 'text-[#E27A08] opacity-100',
                className
            )}
            onClick={handleClick}
            disabled={!text || isLoading}
            title={isThisPlaying ? 'Stop speaking' : 'Listen'}
            {...props}>
            {isLoading ? (
                <Loader2Icon className="size-4 animate-spin" />
            ) : isThisPlaying ? (
                <VolumeXIcon className="size-4" />
            ) : (
                <Volume2Icon className="size-4" />
            )}
        </Button>
    )
}
