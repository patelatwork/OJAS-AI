'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'

const questions = [
    {
        id: 'q1',
        weight: 2,
        question: 'What is your body frame?',
        options: [
            { id: 'q1_a', label: 'Thin, lean, difficulty gaining weight', dosha: 'vata' },
            { id: 'q1_b', label: 'Medium, muscular, well-proportioned', dosha: 'pitta' },
            { id: 'q1_c', label: 'Large, heavy, gains weight easily', dosha: 'kapha' }
        ]
    },
    {
        id: 'q2',
        weight: 2,
        question: 'How is your skin?',
        options: [
            { id: 'q2_a', label: 'Dry, rough, cool to touch, prone to cracking', dosha: 'vata' },
            { id: 'q2_b', label: 'Warm, oily in T-zone, sensitive, prone to redness or acne', dosha: 'pitta' },
            { id: 'q2_c', label: 'Thick, smooth, oily, soft, moist', dosha: 'kapha' }
        ]
    },
    {
        id: 'q3',
        weight: 2,
        question: 'How is your hair naturally?',
        options: [
            { id: 'q3_a', label: 'Dry, frizzy, thin, breaks easily', dosha: 'vata' },
            { id: 'q3_b', label: 'Fine, early greying or thinning, slightly oily', dosha: 'pitta' },
            { id: 'q3_c', label: 'Thick, lustrous, wavy, oily', dosha: 'kapha' }
        ]
    },
    {
        id: 'q4',
        weight: 2,
        question: 'How are your eyes?',
        options: [
            { id: 'q4_a', label: 'Small, active, dart around, dry', dosha: 'vata' },
            { id: 'q4_b', label: 'Sharp, piercing, medium size, sensitive to light', dosha: 'pitta' },
            { id: 'q4_c', label: 'Large, calm, attractive, white part very clear', dosha: 'kapha' }
        ]
    },
    {
        id: 'q5',
        weight: 2,
        question: 'How are your joints?',
        options: [
            { id: 'q5_a', label: 'Prominent, crack often, tendency for stiffness', dosha: 'vata' },
            { id: 'q5_b', label: 'Loose, flexible, warm to touch', dosha: 'pitta' },
            { id: 'q5_c', label: 'Large, well-padded, stable, rarely crack', dosha: 'kapha' }
        ]
    },
    {
        id: 'q6',
        weight: 3,
        question: 'How is your appetite?',
        options: [
            { id: 'q6_a', label: 'Irregular — sometimes very hungry, sometimes not at all', dosha: 'vata' },
            { id: 'q6_b', label: 'Strong and consistent — get irritable if meals are missed', dosha: 'pitta' },
            { id: 'q6_c', label: 'Slow but steady — can skip meals without much discomfort', dosha: 'kapha' }
        ]
    },
    {
        id: 'q7',
        weight: 3,
        question: 'How is your digestion?',
        options: [
            { id: 'q7_a', label: 'Variable — gas, bloating, constipation common', dosha: 'vata' },
            { id: 'q7_b', label: 'Strong — can digest almost anything, loose stools when stressed', dosha: 'pitta' },
            { id: 'q7_c', label: 'Slow — feel heavy after meals, tendency toward weight gain', dosha: 'kapha' }
        ]
    },
    {
        id: 'q8',
        weight: 3,
        question: 'How much water do you drink?',
        options: [
            { id: 'q8_a', label: 'Forget to drink often, low thirst', dosha: 'vata' },
            { id: 'q8_b', label: 'Drink a lot, always thirsty', dosha: 'pitta' },
            { id: 'q8_c', label: 'Moderate thirst, drink when reminded', dosha: 'kapha' }
        ]
    },
    {
        id: 'q9',
        weight: 3,
        question: 'How are your bowel movements?',
        options: [
            { id: 'q9_a', label: 'Irregular, dry, hard, tendency to constipation', dosha: 'vata' },
            { id: 'q9_b', label: 'Regular, loose, sometimes burning sensation', dosha: 'pitta' },
            { id: 'q9_c', label: 'Regular, heavy, slow, well-formed', dosha: 'kapha' }
        ]
    },
    {
        id: 'q10',
        weight: 3,
        question: 'How is your energy through the day?',
        options: [
            { id: 'q10_a', label: 'Comes in bursts — energetic then suddenly exhausted', dosha: 'vata' },
            { id: 'q10_b', label: 'Consistent and driven — intense focus for long periods', dosha: 'pitta' },
            { id: 'q10_c', label: 'Steady and sustained — slow to start but long-lasting', dosha: 'kapha' }
        ]
    },
    {
        id: 'q11',
        weight: 3,
        question: 'How do you sleep?',
        options: [
            { id: 'q11_a', label: 'Light sleeper, wake easily, difficulty falling asleep', dosha: 'vata' },
            { id: 'q11_b', label: 'Moderate sleep, fall asleep easily but wake if stressed', dosha: 'pitta' },
            { id: 'q11_c', label: 'Deep, heavy sleeper, hard to wake up, love sleeping', dosha: 'kapha' }
        ]
    },
    {
        id: 'q12',
        weight: 3,
        question: 'How is your mind when learning something new?',
        options: [
            { id: 'q12_a', label: 'Grasp quickly, forget quickly', dosha: 'vata' },
            { id: 'q12_b', label: 'Medium pace, remember well once understood', dosha: 'pitta' },
            { id: 'q12_c', label: 'Slow to grasp, but retain for a very long time', dosha: 'kapha' }
        ]
    },
    {
        id: 'q13',
        weight: 3,
        question: 'How do you handle stress?',
        options: [
            { id: 'q13_a', label: 'Anxiety, fear, overwhelm — tend to worry a lot', dosha: 'vata' },
            { id: 'q13_b', label: 'Irritation, anger, criticism — become controlling', dosha: 'pitta' },
            { id: 'q13_c', label: 'Withdrawal, avoidance, become quiet and withdrawn', dosha: 'kapha' }
        ]
    },
    {
        id: 'q14',
        weight: 3,
        question: 'How do you speak?',
        options: [
            { id: 'q14_a', label: 'Fast, talkative, jump between topics', dosha: 'vata' },
            { id: 'q14_b', label: 'Sharp, precise, to the point, sometimes argumentative', dosha: 'pitta' },
            { id: 'q14_c', label: 'Slow, measured, deliberate, not many words', dosha: 'kapha' }
        ]
    },
    {
        id: 'q15',
        weight: 2,
        question: 'Which weather do you dislike the most?',
        options: [
            { id: 'q15_a', label: 'Cold, dry, windy weather', dosha: 'vata' },
            { id: 'q15_b', label: 'Hot, humid, intense sun', dosha: 'pitta' },
            { id: 'q15_c', label: 'Cold, damp, cloudy weather', dosha: 'kapha' }
        ]
    },
    {
        id: 'q16',
        weight: 2,
        question: 'How is your body temperature?',
        options: [
            { id: 'q16_a', label: 'Feel cold easily, prefer warmth', dosha: 'vata' },
            { id: 'q16_b', label: 'Feel hot easily, prefer cool environments', dosha: 'pitta' },
            { id: 'q16_c', label: 'Moderate, adaptable to both', dosha: 'kapha' }
        ]
    },
    {
        id: 'q17',
        weight: 2,
        question: 'How is your physical activity preference?',
        options: [
            { id: 'q17_a', label: 'Love movement but tire quickly, light exercises preferred', dosha: 'vata' },
            { id: 'q17_b', label: 'Moderate, competitive, goal-oriented workouts', dosha: 'pitta' },
            { id: 'q17_c', label: 'Prefer low intensity, resist starting but feel good once going', dosha: 'kapha' }
        ]
    },
    {
        id: 'q18',
        weight: 2,
        question: 'How do you make decisions?',
        options: [
            { id: 'q18_a', label: 'Quickly but change your mind often', dosha: 'vata' },
            { id: 'q18_b', label: 'Decisively and confidently, stick to your decision', dosha: 'pitta' },
            { id: 'q18_c', label: 'Slowly and carefully, rarely change your mind', dosha: 'kapha' }
        ]
    }
]

export default function OnboardingPage() {
    const router = useRouter()
    const [currentStep, setCurrentStep] = useState(0)
    const [answers, setAnswers] = useState<Record<string, 'vata' | 'pitta' | 'kapha'>>({})
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const handleSelect = (questionId: string, dosha: 'vata' | 'pitta' | 'kapha') => {
        setAnswers((prev) => ({ ...prev, [questionId]: dosha }))
    }

    const handleNext = async () => {
        if (currentStep < questions.length - 1) {
            setCurrentStep((prev) => prev + 1)
        } else {
            await handleSubmit()
        }
    }

    const handleSubmit = async () => {
        setIsSubmitting(true)
        setError(null)
        try {
            // Tally the scores
            const scores = { vata: 0, pitta: 0, kapha: 0 }

            Object.entries(answers).forEach(([questionId, dosha]) => {
                const q = questions.find((q) => q.id === questionId)
                const weight = q?.weight || 1
                scores[dosha] += weight
            })

            const response = await fetch('/api/user/onboarding', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ scores })
            })

            if (response.ok) {
                // Success - redirect to chat or home
                router.push('/chat')
            } else {
                const errorData = await response.json().catch(() => ({}))
                console.error('Failed to complete onboarding', errorData)
                setError('Failed to save your profile. Please make sure you are signed in.')
            }
        } catch (error) {
            console.error('Error submitting onboarding:', error)
            setError('An unexpected error occurred. Please try again.')
        } finally {
            setIsSubmitting(false)
        }
    }

    const question = questions[currentStep]
    const progress = ((currentStep + 1) / questions.length) * 100
    const isAnswered = !!answers[question.id]

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-linear-to-br from-background to-secondary/30 dark:from-background dark:to-background/80">
            <Card className="w-full max-w-xl shadow-2xl border-border/50 bg-card/95 backdrop-blur-sm">
                <CardHeader className="space-y-6 pb-8 border-b border-border/50">
                    <div className="space-y-3">
                        <CardTitle className="text-4xl font-bold tracking-tight text-center text-(--clerk-primary) font-serif">
                            Discover Your Prakriti
                        </CardTitle>
                        <CardDescription className="text-center text-base">
                            Let&lsquo;s personalize your Ayurveda AI experience by understanding your unique mind-body
                            type.
                        </CardDescription>
                    </div>
                    <div className="space-y-2">
                        <Progress value={progress} className="w-full h-2.5 rounded-full bg-secondary" />
                        <p className="text-xs font-medium text-muted-foreground text-right uppercase tracking-wider">
                            Step {currentStep + 1} of {questions.length}
                        </p>
                    </div>
                </CardHeader>

                <CardContent className="pt-8">
                    <div className="space-y-6">
                        <h3 className="text-xl font-semibold leading-relaxed text-(--clerk-primary) font-serif mb-4">
                            {question.question}
                        </h3>

                        <div className="grid gap-3">
                            {question.options.map((option) => (
                                <button
                                    key={option.id}
                                    onClick={() =>
                                        handleSelect(question.id, option.dosha as 'vata' | 'pitta' | 'kapha')
                                    }
                                    className={`
                    flex items-center text-left p-4 rounded-xl border transition-all duration-200 shadow-sm
                    ${
                        answers[question.id] === option.dosha
                            ? 'border-(--clerk-primary) bg-(--clerk-primary) text-white hover:bg-(--theme-color) ring-2 ring-(--clerk-primary)/30 ring-offset-2 ring-offset-background'
                            : 'border-border bg-card text-card-foreground hover:border-(--clerk-primary)/50 hover:bg-accent/50'
                    }
                  `}>
                                    <span className="text-sm font-medium">{option.label}</span>
                                </button>
                            ))}
                        </div>
                        {error && <p className="text-sm text-destructive mt-4 text-center">{error}</p>}
                    </div>
                </CardContent>

                <CardFooter className="flex justify-between mt-6 pt-6 border-t border-border/50">
                    <Button
                        variant="outline"
                        size="lg"
                        className="w-24 text-muted-foreground hover:text-foreground"
                        onClick={() => setCurrentStep((p) => Math.max(0, p - 1))}
                        disabled={currentStep === 0 || isSubmitting}>
                        Back
                    </Button>
                    <Button
                        size="lg"
                        className="w-32 shadow-md transition-all hover:shadow-lg bg-(--clerk-primary) text-white hover:bg-(--theme-color)"
                        onClick={handleNext}
                        disabled={!isAnswered || isSubmitting}>
                        {isSubmitting ? 'Saving...' : currentStep === questions.length - 1 ? 'Complete' : 'Next'}
                    </Button>
                </CardFooter>
            </Card>
        </div>
    )
}
