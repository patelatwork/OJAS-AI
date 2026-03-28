'use client'

import { useState } from 'react'
import { Upload, ImageIcon, Loader2 } from 'lucide-react'
import Image from 'next/image'

interface ScanResult {
    identified_herb: string
    confidence: number
    vision_status: string
    ayurvedic_details: string
    raw_label?: string
    message?: string
}

export default function PokedexPage() {
    const [file, setFile] = useState<File | null>(null)
    const [previewUrl, setPreviewUrl] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)
    const [result, setResult] = useState<ScanResult | null>(null)
    const [error, setError] = useState<string | null>(null)

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const selectedFile = e.target.files[0]
            setFile(selectedFile)
            setPreviewUrl(URL.createObjectURL(selectedFile))
            setResult(null)
            setError(null)
        }
    }

    const handleUpload = async () => {
        if (!file) return

        setLoading(true)
        setError(null)

        try {
            const formData = new FormData()
            formData.append('image', file)

            const response = await fetch('/api/scan-herb', {
                method: 'POST',
                body: formData
            })

            if (!response.ok) {
                const errData = await response.json().catch(() => ({}))
                throw new Error(errData.error || 'Failed to scan herb')
            }

            const data = await response.json()
            console.log('Pokedex API response:', data)
            setResult(data)

            // Dispatch event to update credits
            window.dispatchEvent(new Event('credits-updated'))
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex h-full w-full flex-col items-center justify-start p-8 bg-[#FCF9F4] dark:bg-[#161711] text-[#1b1d0e] dark:text-[#fbfbe2] overflow-y-auto">
            <div className="max-w-2xl w-full flex flex-col items-center mt-24 pb-24">
                <h1 className="text-4xl font-serif font-bold text-[#924C00] dark:text-[#E27A08] mb-4">Herb Pokedex</h1>
                <p className="text-lg text-stone-600 dark:text-stone-400 mb-8 text-center">
                    Upload an image of a medicinal plant to identify it and discover its Ayurvedic properties.
                </p>

                <div className="w-full bg-white dark:bg-[#1C1E15] p-6 rounded-2xl shadow-sm border border-[#EBE4D5] dark:border-[#2C2E22]">
                    <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-[#D2C8A9] dark:border-[#3C3E32] rounded-xl bg-[#FAF8F5] dark:bg-[#1A1A1A] relative hover:bg-[#F2EBDC] dark:hover:bg-[#252525] transition-colors">
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        {previewUrl ? (
                            <Image
                                src={previewUrl}
                                alt="Preview"
                                className="max-h-64 object-contain rounded-md mb-4"
                                width={400}
                                height={400}
                            />
                        ) : (
                            <ImageIcon className="w-16 h-16 text-[#A19A80] dark:text-[#6A6C62] mb-4" />
                        )}
                        <p className="font-medium text-[#5B5034] dark:text-[#A1A1A1]">
                            {file ? file.name : 'Click or drag & drop to upload'}
                        </p>
                        <p className="text-sm text-[#8A8168] dark:text-[#6A6C62] mt-2">Supports JPG, PNG</p>
                    </div>

                    <button
                        onClick={handleUpload}
                        disabled={!file || loading}
                        className="mt-6 w-full py-3 px-4 rounded-xl font-medium flex items-center justify-center gap-2 bg-[#425021] hover:bg-[#344018] text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                        {loading ? <Loader2 className="animate-spin" /> : <Upload className="w-5 h-5" />}
                        {loading ? 'Analyzing...' : 'Identify Herb'}
                    </button>
                </div>

                {error && (
                    <div className="w-full mt-6 p-4 rounded-xl bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900">
                        {error}
                    </div>
                )}

                {result && (
                    <div className="w-full mt-8 p-6 rounded-2xl bg-white dark:bg-[#1C1E15] shadow-sm border border-[#EBE4D5] dark:border-[#2C2E22] flex flex-col gap-4">
                        <div className="flex items-center justify-between border-b border-[#EBE4D5] dark:border-[#2C2E22] pb-4">
                            <h2 className="text-2xl font-serif font-bold text-[#425021] dark:text-[#a0c33a]">
                                {result.identified_herb || 'Unknown Herb'}
                            </h2>
                            <div className="flex items-center gap-2 text-sm font-medium px-3 py-1 rounded-full bg-[#FCF9F4] dark:bg-[#2C2E22] text-[#924C00] dark:text-[#E27A08]">
                                Confidence: {result.confidence?.toFixed(2)}%
                            </div>
                        </div>

                        {result.vision_status === 'warning' && result.message && (
                            <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300 rounded-lg text-sm">
                                {result.message}
                            </div>
                        )}

                        <div className="prose prose-stone dark:prose-invert max-w-none prose-p:leading-relaxed">
                            <h3 className="text-lg font-semibold text-[#5B5034] dark:text-[#A1A1A1]">
                                Ayurvedic Insights
                            </h3>
                            <div className="text-stone-700 dark:text-stone-300 whitespace-pre-wrap">
                                {result.ayurvedic_details}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
