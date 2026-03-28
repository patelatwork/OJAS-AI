import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'

import connectToDatabase from '@/lib/mongodb'
import { Chat } from '@/models/Chat'

export async function GET(_: NextRequest, context: { params: Promise<{ chatId: string }> }) {
    try {
        const { userId } = await auth()
        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        await connectToDatabase()
        const { chatId } = await context.params

        const chat = await Chat.findOne({ chatId, userId }).lean()
        if (!chat) {
            return NextResponse.json({ error: 'Chat not found' }, { status: 404 })
        }

        return NextResponse.json({ chat })
    } catch (error) {
        console.error('Failed to fetch chat:', error)
        return NextResponse.json({ error: 'Failed to fetch chat' }, { status: 500 })
    }
}

export async function DELETE(_: NextRequest, context: { params: Promise<{ chatId: string }> }) {
    try {
        const { userId } = await auth()
        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        await connectToDatabase()
        const { chatId } = await context.params

        await Chat.deleteOne({ chatId, userId })
        return NextResponse.json({ ok: true })
    } catch (error) {
        console.error('Failed to delete chat:', error)
        return NextResponse.json({ error: 'Failed to delete chat' }, { status: 500 })
    }
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ chatId: string }> }) {
    try {
        await connectToDatabase()
        const { chatId } = await context.params
        const payload = (await req.json()) as { title?: string }
        const title = (payload.title || '').trim().slice(0, 80)

        if (!title) {
            return NextResponse.json({ error: 'Title is required' }, { status: 400 })
        }

        const updatedChat = await Chat.findOneAndUpdate(
            { chatId },
            {
                $set: {
                    title
                }
            },
            {
                new: true
            }
        ).lean()

        if (!updatedChat) {
            return NextResponse.json({ error: 'Chat not found' }, { status: 404 })
        }

        return NextResponse.json({ ok: true, chat: updatedChat })
    } catch (error) {
        console.error('Failed to update chat title:', error)
        return NextResponse.json({ error: 'Failed to update chat title' }, { status: 500 })
    }
}
