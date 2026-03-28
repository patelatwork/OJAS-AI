import { NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import connectToDatabase from '@/lib/mongodb'
import { User } from '@/models/User'

export async function GET() {
    try {
        const clerkUser = await currentUser()
        if (!clerkUser) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        await connectToDatabase()
        const user = await User.findOne({ clerkId: clerkUser.id }).select('credits -_id')

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 })
        }

        return NextResponse.json({ credits: user.credits }, { status: 200 })
    } catch (error) {
        console.error('Error fetching user credits:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
