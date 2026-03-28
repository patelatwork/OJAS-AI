import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import connectToDatabase from '@/lib/mongodb'
import { User } from '@/models/User'

export const maxDuration = 60

export async function POST(req: NextRequest) {
    try {
        const { userId } = await auth()
        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await req.json()
        const { scores } = body

        if (
            !scores ||
            typeof scores.vata !== 'number' ||
            typeof scores.pitta !== 'number' ||
            typeof scores.kapha !== 'number'
        ) {
            return NextResponse.json({ error: 'Invalid scores format' }, { status: 400 })
        }

        const { vata, pitta, kapha } = scores

        const total = vata + pitta + kapha
        const vPct = (vata / total) * 100
        const pPct = (pitta / total) * 100
        const kPct = (kapha / total) * 100

        const doshaScores = [
            { dosha: 'Vata', pct: vPct, raw: vata },
            { dosha: 'Pitta', pct: pPct, raw: pitta },
            { dosha: 'Kapha', pct: kPct, raw: kapha }
        ].sort((a, b) => b.pct - a.pct)

        const [first, second, third] = doshaScores

        let dominantDosha = `${first.dosha}-${second.dosha}`

        if (first.pct >= 60) {
            dominantDosha = first.dosha
        } else if (first.pct - second.pct <= 20 && second.pct >= 25) {
            dominantDosha = `${first.dosha}-${second.dosha}`
        } else if (first.pct - third.pct <= 15) {
            dominantDosha = 'Tridoshic'
        }

        const apiUrl = process.env.OJAS_API_URL

        // 1. Save initial onboarding scores and status synchronously so it doesn't fail
        await connectToDatabase()

        const updatePayload: Record<string, unknown> = {
            'prakriti.scores': { vata, pitta, kapha },
            'prakriti.dominantDosha': dominantDosha,
            hasCompletedOnboarding: true
        }

        let updatedUser = await User.findOneAndUpdate(
            { clerkId: userId },
            { $set: updatePayload },
            { upsert: true, setDefaultsOnInsert: true, returnDocument: 'after' }
        )

        if (!updatedUser) {
            return NextResponse.json({ error: 'User not found in database' }, { status: 404 })
        }

        // 2. Try fetching RAG recommendations
        let aiRecommendations = null

        if (apiUrl) {
            try {
                const aiPrompt = `Based on the scores calculated: Vata: ${vPct.toFixed(1)}%, Pitta: ${pPct.toFixed(1)}%, Kapha: ${kPct.toFixed(1)}%
Based on their ${dominantDosha} Prakriti, please provide:
1. Top 5 herbs recommended for their constitution
2. Foods to eat and foods to avoid
3. Daily routine recommendations (sleep, exercise, meals)
4. Key health areas to be mindful of
5. One specific Ayurvedic practice they should start immediately`

                console.log('Sending RAG prompt to', `${apiUrl}/chat`)

                const chatResponse = await fetch(`${apiUrl}/chat`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ question: aiPrompt })
                })

                if (chatResponse.ok) {
                    const chatData = await chatResponse.json()

                    // Parse response safely to avoid saving an object to a string field
                    if (chatData?.answer) {
                        aiRecommendations = chatData.answer
                    } else if (chatData?.response) {
                        aiRecommendations = chatData.response
                    } else if (typeof chatData === 'string') {
                        aiRecommendations = chatData
                    } else {
                        aiRecommendations = JSON.stringify(chatData)
                    }

                    console.log(
                        'Successfully received RAG recommendations',
                        typeof aiRecommendations,
                        aiRecommendations ? aiRecommendations.substring(0, 50) + '...' : 'empty'
                    )
                } else {
                    const errText = await chatResponse.text()
                    console.error(
                        'Failed to fetch from Ojas API for recommendations. Status:',
                        chatResponse.status,
                        errText
                    )
                }
            } catch (chatError) {
                console.error('Error querying SLM for recommendations:', chatError)
            }
        } else {
            console.error('OJAS_API_URL is not defined in environment variables')
        }

        // 3. Update the recommendations field if we got it
        if (aiRecommendations) {
            console.log('Updating recommendations in DB for User:', userId)
            const finalUser = await User.findOneAndUpdate(
                { clerkId: userId },
                { $set: { 'prakriti.recommendations': aiRecommendations } },
                { returnDocument: 'after' }
            )
            if (finalUser) {
                updatedUser = finalUser
                console.log('DB update successful. Has recommendations:', !!finalUser.prakriti?.recommendations)
            } else {
                console.error('DB update failed - returned null')
            }
        } else {
            console.log('No AI recommendations received or it was empty.')
        }

        return NextResponse.json({ success: true, user: updatedUser })
    } catch (error) {
        console.error('Error in onboarding API:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
