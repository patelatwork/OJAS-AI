import { NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'

import connectToDatabase from '@/lib/mongodb'
import { Chat } from '@/models/Chat'

export async function GET() {
    try {
        const { userId } = await auth()
        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        await connectToDatabase()

        const chats = await Chat.find({ userId }, { _id: 0, chatId: 1, title: 1, updatedAt: 1, createdAt: 1 })
            .sort({ updatedAt: -1 })
            .lean()

        return NextResponse.json({ chats })
    } catch (error) {
        console.error('Failed to fetch chats:', error)
        return NextResponse.json({ error: 'Failed to fetch chats' }, { status: 500 })
    }
}

export async function DELETE() {
    try {
        const { userId } = await auth()
        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        await connectToDatabase()
        await Chat.deleteMany({ userId })
        return NextResponse.json({ ok: true })
    } catch (error) {
        console.error('Failed to clear chats:', error)
        return NextResponse.json({ error: 'Failed to clear chats' }, { status: 500 })
    }
}
