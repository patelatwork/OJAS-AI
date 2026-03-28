import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { deductCredits } from '@/lib/credits'

export async function POST(req: NextRequest) {
    try {
        const { userId } = await auth()
        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        try {
            await deductCredits(userId, 3)
        } catch (error: unknown) {
            return NextResponse.json({ error: (error as Error).message || 'Insufficient credits' }, { status: 402 })
        }

        const formData = await req.formData()
        const image = formData.get('image')

        if (!image) {
            return NextResponse.json({ error: 'No image file provided' }, { status: 400 })
        }

        // Forward the file as multipart/form-data to Ojas-Drishti microservice
        const visionFormData = new FormData()
        visionFormData.append('file', image)

        const visionApi = process.env.VISION_API_URL
        if (!visionApi) {
            throw new Error('VISION_API_URL is not defined')
        }

        const visionResponse = await fetch(visionApi, {
            method: 'POST',
            body: visionFormData
        })

        if (!visionResponse.ok) {
            return NextResponse.json({ error: 'Vision API failed' }, { status: 500 })
        }

        const visionData = await visionResponse.json()
        const detectedHerb = visionData.herb_name

        let slmResponse = `Found ${detectedHerb}. Retrieving Ayurvedic properties...`

        try {
            const apiUrl = process.env.OJAS_API_URL
            if (apiUrl && detectedHerb) {
                const chatResponse = await fetch(`${apiUrl}/chat`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        question: `I just scanned an image and identified the plant as ${detectedHerb}. What are its Ayurvedic properties, benefits, and common uses? Keep it concise.`
                    })
                })

                if (chatResponse.ok) {
                    const chatData = await chatResponse.json()
                    slmResponse = chatData.answer || slmResponse
                } else {
                    console.error('Failed to fetch from Ojas API:', await chatResponse.text())
                }
            }
        } catch (error) {
            console.error('Error fetching SLM properties:', error)
        }

        return NextResponse.json({
            identified_herb: detectedHerb,
            confidence: visionData.confidence,
            vision_status: visionData.status,
            ayurvedic_details: slmResponse,
            raw_label: visionData.raw_label,
            message: visionData.message
        })
    } catch (error) {
        console.error('Error in /api/scan-herb:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
