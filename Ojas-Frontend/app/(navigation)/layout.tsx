import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import connectToDatabase from '@/lib/mongodb'
import { User } from '@/models/User'

export default async function NavigationLayout({ children }: { children: React.ReactNode }) {
    const { userId } = await auth()

    if (userId) {
        await connectToDatabase()
        const user = await User.findOne({ clerkId: userId }).lean()

        if (user && !user.hasCompletedOnboarding) {
            redirect('/onboarding')
        }
    }

    return <>{children}</>
}
