import connectToDatabase from '@/lib/mongodb'
import { User } from '@/models/User'

/**
 * Deducts a specified amount of credits from a user's account.
 * Throws an error if the user has insufficient credits or cannot be found.
 *
 * @param clerkId The Clerk user ID
 * @param amount The number of credits to deduct
 * @returns The updated user object
 */
export async function deductCredits(clerkId: string, amount: number) {
    if (amount <= 0) return true // Free APIs or zero cost

    await connectToDatabase()

    const user = await User.findOne({ clerkId })

    if (!user) {
        throw new Error('User not found')
    }

    if (user.credits < amount) {
        throw new Error('Insufficient credits')
    }

    user.credits -= amount
    await user.save()

    return user
}

/**
 * Checks if a user has enough credits without deducting them.
 *
 * @param clerkId The Clerk user ID
 * @param amount The number of credits required
 * @returns boolean
 */
export async function checkCredits(clerkId: string, amount: number) {
    if (amount <= 0) return true

    await connectToDatabase()

    const user = await User.findOne({ clerkId })

    if (!user) {
        return false
    }

    return user.credits >= amount
}
