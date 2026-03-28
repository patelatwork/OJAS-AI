import { auth } from '@clerk/nextjs/server'
import connectToDatabase from '@/lib/mongodb'
import { User } from '@/models/User'
import { AnalysisDashboard } from './analysis-dashboard'

export default async function AnalysisPage() {
    const { userId } = await auth()

    let userPrakritiData = null
    let firstName = 'Seeker'

    if (userId) {
        await connectToDatabase()
        const user = await User.findOne({ clerkId: userId }).lean()
        if (user) {
            firstName = user.firstName || 'Seeker'

            if (user.prakriti?.scores) {
                const { vata, pitta, kapha } = user.prakriti.scores
                const total = vata + pitta + kapha
                if (total > 0) {
                    userPrakritiData = {
                        dominantDosha: user.prakriti.dominantDosha || 'Vata-Pitta-Kapha',
                        secondaryDosha: user.prakriti.secondaryDosha || null,
                        vata: Math.round((vata / total) * 100),
                        pitta: Math.round((pitta / total) * 100),
                        kapha: Math.round((kapha / total) * 100),
                        recommendations: user.prakriti.recommendations || null
                    }
                }
            }
        }
    }

    return (
        <div className="flex h-full w-full flex-col p-6 lg:p-10 bg-[#FCF9F4] dark:bg-[#161711] text-[#1b1d0e] dark:text-[#fbfbe2] overflow-y-auto pt-safe">
            <div className="max-w-5xl w-full mx-auto pb-24 mt-8">
                <AnalysisDashboard firstName={firstName} prakriti={userPrakritiData} />
            </div>
        </div>
    )
}
