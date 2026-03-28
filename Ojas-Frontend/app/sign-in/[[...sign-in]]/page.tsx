import { SignIn } from '@clerk/nextjs'
import { clerkAppearance } from '@/lib/clerk-appearance'

export default function SignInPage() {
    return (
        <div className="flex min-h-dvh flex-col bg-[#FCF9F4] dark:bg-[#161711] lg:flex-row">
            <div className="hidden flex-1 flex-col justify-between bg-linear-to-br from-[#debea7] to-[#b3764f] p-10 text-white lg:flex relative overflow-hidden">
                <div className="absolute inset-0 bg-white/10 mix-blend-overlay"></div>
                <div className="relative z-10 font-serif text-3xl font-bold opacity-90">Ojas.Ai</div>
                <div className="relative z-10">
                    <h1 className="font-serif text-5xl font-light leading-tight text-white/95 lg:text-6xl">
                        Ancient wisdom, <br />
                        <span className="font-bold">intelligently</span> refined.
                    </h1>
                    <div className="mt-8 h-0.5 w-16 bg-white/50" />
                </div>
            </div>

            <div className="relative flex flex-1 flex-col items-center justify-center p-6 lg:p-10 text-[#1b1d0e] dark:text-[#fbfbe2]">
                <div className="w-full max-w-sm">
                    <SignIn
                        appearance={clerkAppearance}
                        routing="path"
                        path="/sign-in"
                        fallbackRedirectUrl="/auth-sync"
                        forceRedirectUrl="/auth-sync"
                    />
                </div>
            </div>
        </div>
    )
}
