import mongoose, { Document, Schema } from 'mongoose'

export interface MessageSource {
    document: string
    page: number
    paragraph?: string
}

export interface ChatMessage {
    id: string
    role: 'user' | 'assistant'
    content: string
    createdAt: Date
    sources?: MessageSource[]
}

export interface ChatDocument extends Document {
    chatId: string
    title: string
    userId?: string
    messages: ChatMessage[]
    createdAt: Date
    updatedAt: Date
}

const MessageSourceSchema = new Schema<MessageSource>(
    {
        document: { type: String, required: true },
        page: { type: Number, required: true },
        paragraph: { type: String, required: false }
    },
    { _id: false, strict: false }
)

const MessageSchema = new Schema<ChatMessage>(
    {
        id: { type: String, required: true },
        role: { type: String, enum: ['user', 'assistant'], required: true },
        content: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
        sources: { type: [MessageSourceSchema], default: [] }
    },
    { _id: false }
)

const ChatSchema = new Schema<ChatDocument>(
    {
        chatId: { type: String, required: true, unique: true, index: true },
        title: { type: String, required: true },
        userId: { type: String, required: false },
        messages: { type: [MessageSchema], default: [] }
    },
    {
        timestamps: true
    }
)

if (mongoose.models.Chat) {
    delete mongoose.models.Chat
}

export const Chat = mongoose.model<ChatDocument>('Chat', ChatSchema)
