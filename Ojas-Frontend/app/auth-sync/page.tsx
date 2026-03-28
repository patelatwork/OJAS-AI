import { redirect } from 'next/navigation'
import { currentUser } from '@clerk/nextjs/server'
import connectToDatabase from '@/lib/mongodb'
import { User } from '@/models/User'
import { Spinner } from '@/components/ui/spinner'

export default async function AuthSyncPage() {
    // 1. Fetch the authenticated user from Clerk
    const clerkUser = await currentUser()

    if (!clerkUser) {
        redirect('/sign-in')
    }

    // 2. Connect to Database safely
    await connectToDatabase()

    // 3. Check if user already exists in Mongoose
    let dbUser = await User.findOne({ clerkId: clerkUser.id })

    // 4. Create the user if they are logging in for the very first time
    if (!dbUser) {
        dbUser = await User.create({
            clerkId: clerkUser.id,
            email: clerkUser.emailAddresses[0]?.emailAddress || '',
            firstName: clerkUser.firstName || '',
            lastName: clerkUser.lastName || '',
            hasCompletedOnboarding: false,
            credits: 60
        })
    }

    // 5. Route based on onboarding status
    if (!dbUser.hasCompletedOnboarding) {
        redirect('/onboarding')
    } else {
        redirect('/chat') // Replace with '/dashboard' if needed, assuming user goes to AI chat
    }

    // Render a loading state while the server component processes
    return (
        <div className="flex h-screen w-full items-center justify-center bg-background">
            <div className="flex flex-col items-center space-y-4">
                <Spinner size="lg" />
                <p className="text-muted-foreground animate-pulse">Syncing your profile...</p>
            </div>
        </div>
    )
}
