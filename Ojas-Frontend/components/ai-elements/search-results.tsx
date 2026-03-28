'use client'

import React from 'react'
import { FileTextIcon } from 'lucide-react'
import { Sources, SourcesContent, SourcesTrigger } from '@/components/ai-elements/sources'

export interface SearchResultsProps {
    answer: React.ReactNode
    sources?: {
        document: string
        page: number
        paragraph?: string
    }[]
}

export function SearchResults({ answer, sources = [] }: SearchResultsProps) {
    const handleSourceClick = (document: string, page: number) => {
        const formattedDocument = encodeURIComponent(document.trim())
        const baseUrl = '/docs/' + formattedDocument

        const finalUrl = `${baseUrl}#page=${page}`

        window.open(finalUrl, '_blank')
    }

    return (
        <div className="flex flex-col w-full">
            {sources && sources.length > 0 && (
                <Sources className="mt-0 mb-4">
                    <SourcesTrigger count={sources.length} />
                    <SourcesContent className="flex flex-row flex-wrap gap-2 mt-4 w-full">
                        {sources.map((source, index) => (
                            <button
                                key={index}
                                onClick={() => handleSourceClick(source.document, source.page)}
                                className="group flex items-center gap-2 max-w-55 px-3 py-1.5 bg-secondary/50 text-secondary-foreground rounded-full hover:bg-secondary hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-ring transition-all duration-200 border"
                                aria-label={`View source from ${source.document} page ${source.page}`}>
                                <FileTextIcon className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
                                <span className="truncate text-xs font-medium">
                                    {source.document.replace('.pdf', '')}
                                </span>
                                <span className="text-[10px] font-semibold text-muted-foreground bg-background px-1.5 py-0.5 rounded-md ml-auto shrink-0 border">
                                    p.{source.page}
                                </span>
                            </button>
                        ))}
                    </SourcesContent>
                </Sources>
            )}

            <div className="text-foreground leading-relaxed">{answer}</div>
        </div>
    )
}
