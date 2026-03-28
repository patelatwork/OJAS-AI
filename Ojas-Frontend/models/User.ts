import mongoose, { Document, Schema } from 'mongoose'

export interface IPrakritiScores {
    vata: number
    pitta: number
    kapha: number
}

export interface IPrakriti {
    scores: IPrakritiScores
    dominantDosha: string | null
    secondaryDosha: string | null
    recommendations: string | null
}

export interface IUser extends Document {
    clerkId: string
    email: string
    firstName?: string
    lastName?: string
    hasCompletedOnboarding: boolean
    credits: number
    prakriti: IPrakriti
    createdAt: Date
    updatedAt: Date
}

const PrakritiScoresSchema = new Schema<IPrakritiScores>(
    {
        vata: { type: Number, default: 0 },
        pitta: { type: Number, default: 0 },
        kapha: { type: Number, default: 0 }
    },
    { _id: false }
)

const PrakritiSchema = new Schema<IPrakriti>(
    {
        scores: {
            type: PrakritiScoresSchema,
            default: () => ({ vata: 0, pitta: 0, kapha: 0 })
        },
        dominantDosha: { type: String, default: null },
        secondaryDosha: { type: String, default: null },
        recommendations: { type: String, default: null }
    },
    { _id: false }
)

const UserSchema = new Schema<IUser>(
    {
        clerkId: { type: String, required: true, unique: true, index: true },
        email: { type: String, required: true },
        firstName: { type: String },
        lastName: { type: String },
        hasCompletedOnboarding: { type: Boolean, default: false },
        credits: { type: Number, default: 60 },
        prakriti: { type: PrakritiSchema, default: () => ({}) }
    },
    { timestamps: true }
)

if (mongoose.models.User) {
    delete mongoose.models.User
}

export const User = mongoose.model<IUser>('User', UserSchema)
