import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { LottiePlayer } from '@/components/lottie/lottie-player'
import { ArrowRight, Leaf, Activity, Clock, MessageSquare, Globe, Sparkles } from 'lucide-react'
import { auth } from '@clerk/nextjs/server'
import { ThemeToggle } from '../components/layout/theme-toggle'
import { HomeDashboard } from '../components/home/home-dashboard'
import connectToDatabase from '@/lib/mongodb'
import { User } from '@/models/User'
import { Chat } from '@/models/Chat'
import { redirect } from 'next/navigation'

export default async function Page() {
    const { userId } = await auth()

    if (userId) {
        await connectToDatabase()
        const user = await User.findOne({ clerkId: userId }).lean()

        if (user && !user.hasCompletedOnboarding) {
            redirect('/onboarding')
        }

        let prakritiData = null
        let pittaPct = 33,
            vataPct = 33,
            kaphaPct = 34 // default roughly equal

        if (user?.prakriti?.scores) {
            const { vata, pitta, kapha } = user.prakriti.scores
            const total = vata + pitta + kapha
            if (total > 0) {
                vataPct = Math.round((vata / total) * 100)
                pittaPct = Math.round((pitta / total) * 100)
                kaphaPct = Math.round((kapha / total) * 100)
            }
            prakritiData = {
                dominantDosha: user.prakriti.dominantDosha || 'Vata-Pitta-Kapha',
                vata: vataPct,
                pitta: pittaPct,
                kapha: kaphaPct
            }
        }

        const rawChats = await Chat.find({ userId }, { _id: 0, chatId: 1, title: 1, updatedAt: 1, messages: 1 })
            .sort({ updatedAt: -1 })
            .limit(3)
            .lean()

        const recentChats = rawChats.map((chat) => ({
            id: chat.chatId,
            title: chat.title || 'New Conversation',
            updatedAt: chat.updatedAt ? new Date(chat.updatedAt).toISOString() : new Date().toISOString()
        }))

        return (
            <HomeDashboard firstName={user?.firstName || 'Seeker'} prakriti={prakritiData} recentChats={recentChats} />
        )
    }

    return <LandingPageUI />
}

function LandingPageUI() {
    return (
        <div className="min-h-dvh bg-[#FCF9F4] text-[#1b1d0e] dark:bg-[#161711] dark:text-[#fbfbe2] selection:bg-[#E27A08]/30">
            {/* Navbar */}
            <header className="sticky top-0 z-50 flex h-20 w-full items-center justify-between bg-[#FCF9F4]/80 px-6 backdrop-blur-md dark:bg-[#161711]/80 lg:px-12">
                <div className="flex items-center gap-2">
                    <span className="font-serif text-2xl font-bold text-[#924C00] dark:text-[#E27A08]">Ojas.Ai</span>
                </div>
                <nav className="hidden items-center gap-8 text-sm font-medium text-stone-600 dark:text-stone-300 md:flex">
                    <Link href="#wisdom" className="hover:text-[#924C00] dark:hover:text-[#E27A08] transition-colors">
                        Wisdom
                    </Link>
                    <Link href="#rituals" className="hover:text-[#924C00] dark:hover:text-[#E27A08] transition-colors">
                        Rituals
                    </Link>
                    <Link href="#science" className="hover:text-[#924C00] dark:hover:text-[#E27A08] transition-colors">
                        Science
                    </Link>
                    <Link href="#pricing" className="hover:text-[#924C00] dark:hover:text-[#E27A08] transition-colors">
                        Pricing
                    </Link>
                </nav>
                <div className="flex items-center gap-2 sm:gap-4">
                    <ThemeToggle />
                    <Link
                        href="/sign-in"
                        className="hidden text-sm font-medium text-stone-600 hover:text-[#924C00] dark:text-stone-300 dark:hover:text-[#E27A08] sm:block">
                        Login
                    </Link>
                    <Button
                        asChild
                        className="rounded-full bg-linear-to-br from-[#E27A08] to-[#924C00] px-6 text-white hover:opacity-95 shadow-md">
                        <Link href="/sign-up">Get Started</Link>
                    </Button>
                </div>
            </header>

            {/* Hero Section */}
            <section className="relative mx-auto flex min-h-[calc(100vh-5rem)] max-w-7xl flex-col items-center justify-center overflow-hidden px-6 py-12 lg:flex-row lg:justify-between lg:px-12 lg:py-0">
                <div className="z-10 flex max-w-2xl flex-col items-start text-left">
                    <h1 className="font-serif text-5xl font-bold leading-tight text-[#1b1d0e] dark:text-[#fbfbe2] md:text-6xl lg:text-7xl">
                        Harmonizing <br />
                        <span className="text-[#924C00] dark:text-[#E27A08] italic pr-2">Ancient Wisdom</span> <br />
                        with Modern <br />
                        Intelligence.
                    </h1>
                    <p className="mt-6 max-w-lg text-lg text-stone-600 dark:text-stone-300">
                        Discover your unique constitution and personalized wellness paths through the lens of Vedic
                        Science, powered by our sophisticated Ayurvedic AI.
                    </p>
                    <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
                        <Button
                            asChild
                            className="h-14 rounded-full bg-linear-to-br from-[#E27A08] to-[#924C00] px-8 text-lg text-white hover:opacity-95 shadow-lg transition-transform hover:scale-105">
                            <Link href="/sign-up">Begin Your Journey</Link>
                        </Button>
                        <Button
                            asChild
                            variant="secondary"
                            className="h-14 rounded-full bg-[#E5E2DD] px-8 text-lg font-medium text-[#924C00] hover:bg-[#d8d4cd] dark:bg-[#2d3023] dark:text-[#E27A08] dark:hover:bg-[#3a3d2f] transition-transform hover:scale-105">
                            <Link href="#science">Explore the Science</Link>
                        </Button>
                    </div>
                </div>

                {/* Hero Illustration / Lottie */}
                <div className="relative mt-16 flex w-full max-w-lg items-center justify-center lg:mt-0 lg:w-1/2">
                    <div className="absolute inset-0 right-0 -z-10 m-auto h-100 w-100 rounded-full bg-linear-to-tr from-[#E1C2AB]/40 to-[#924C00]/10 blur-3xl dark:from-[#E27A08]/20 dark:to-[#924C00]/5"></div>
                    <div className="relative flex h-87.5 w-87.5 items-center justify-center rounded-full bg-[#6a8775]/10 p-8 shadow-2xl backdrop-blur-sm sm:h-112.5 sm:w-112.5 lg:h-137.5 lg:w-137.5">
                        <Image
                            src="/tree.png"
                            alt="Wellness Tree Illustration"
                            fill
                            className="object-contain p-8 drop-shadow-2xl opacity-90 scale-125"
                        />
                        <div className="absolute -right-4 top-1/2 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#924C00] shadow-xl dark:bg-[#2d3023] dark:text-[#E27A08]">
                            <Leaf className="h-6 w-6" />
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="science" className="bg-[#F8F6F0] py-24 dark:bg-[#1a1c14]">
                <div className="mx-auto max-w-7xl px-6 lg:px-12">
                    <div className="mb-16 text-center">
                        <h2 className="font-serif text-4xl font-bold text-[#1b1d0e] dark:text-[#fbfbe2] md:text-5xl">
                            A Digital Sanctuary for Self-Care
                        </h2>
                        <p className="mx-auto mt-4 max-w-2xl text-stone-600 dark:text-stone-400">
                            Bridging the gap between 5,000 years of tradition and the precision of generative artificial
                            intelligence.
                        </p>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {/* Feature 1 */}
                        <div className="group relative overflow-hidden rounded-[2rem] bg-white p-8 shadow-sm transition-all hover:shadow-md dark:bg-[#23251a]">
                            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-[#F6F3EE] text-[#924C00] dark:bg-[#2d3023] dark:text-[#E27A08]">
                                <Activity className="h-6 w-6" />
                            </div>
                            <h3 className="mb-3 font-serif text-2xl font-bold">AI-Powered Dosha Analysis</h3>
                            <p className="mb-8 text-stone-600 dark:text-stone-400">
                                Our neural networks analyze your physical and mental markers to determine your Vata,
                                Pitta, and Kapha balance with unprecedented accuracy.
                            </p>
                            <div className="mt-auto flex items-end gap-2 h-32 opacity-80 group-hover:scale-105 transition-transform duration-500">
                                <div className="w-1/3 rounded-t-xl bg-[#E5E2DD] h-[40%] dark:bg-[#3a3d2f]"></div>
                                <div className="w-1/3 rounded-t-xl bg-[#924C00] h-[90%] dark:bg-[#E27A08]"></div>
                                <div className="w-1/3 rounded-t-xl bg-[#6a8775] h-[60%]"></div>
                            </div>
                        </div>

                        {/* Feature 2 */}
                        <div className="group relative overflow-hidden rounded-[2rem] bg-[#536B59] p-8 text-white shadow-sm transition-all hover:shadow-md lg:col-span-1">
                            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 text-white backdrop-blur-sm">
                                <Leaf className="h-6 w-6" />
                            </div>
                            <h3 className="mb-3 font-serif text-2xl font-bold">Botanical Intelligence</h3>
                            <p className="mb-8 text-white/80">
                                Scan any herb or plant to receive instant Ayurvedic properties, potential benefits, and
                                contraindications.
                            </p>
                            <div className="absolute -bottom-10 -right-10 h-64 w-64 opacity-50 group-hover:scale-110 group-hover:opacity-100 transition-all duration-700">
                                <LottiePlayer
                                    src="https://assets9.lottiefiles.com/packages/lf20_ikvz7qhc.json"
                                    className="h-full w-full"
                                />
                            </div>
                        </div>

                        {/* Feature 3 */}
                        <div className="group relative flex flex-col overflow-hidden rounded-[2rem] bg-[#EBE7DF] p-8 shadow-sm transition-all hover:shadow-md dark:bg-[#2a2c1f]">
                            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-[#cfc5b6] text-[#755750] dark:bg-[#3d4229] dark:text-[#E27A08]">
                                <Clock className="h-6 w-6" />
                            </div>
                            <h3 className="mb-3 font-serif text-2xl font-bold text-[#1b1d0e] dark:text-[#fbfbe2]">
                                Personalized Rituals
                            </h3>
                            <p className="mb-8 text-[#755750] dark:text-[#dcc1b0]">
                                Daily Dinacharya schedules tailored precisely to your circadian rhythm and
                                constitutional needs.
                            </p>
                            <div className="mt-auto flex flex-col gap-3">
                                <div className="flex items-center gap-4 rounded-xl bg-white/60 p-4 shadow-[0_4px_10px_rgba(0,0,0,0.03)] backdrop-blur-sm dark:bg-[#161711]/40">
                                    <span className="font-semibold text-[#924C00] dark:text-[#E27A08]">06:00</span>
                                    <span className="text-sm font-medium">Brahma Muhurta Awakening</span>
                                </div>
                                <div className="flex items-center gap-4 rounded-xl bg-white/40 p-4 dark:bg-[#161711]/20">
                                    <span className="font-semibold text-[#755750] dark:text-[#dcc1b0]">07:30</span>
                                    <span className="text-sm font-medium">Abhyanga Oil Massage</span>
                                </div>
                            </div>
                        </div>

                        {/* Feature 4 */}
                        <div className="group relative overflow-hidden rounded-[2rem] bg-white p-8 shadow-sm transition-all hover:shadow-md dark:bg-[#23251a] md:col-span-2 lg:col-span-3">
                            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-8">
                                <div className="max-w-xl">
                                    <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-[#F6F3EE] text-[#924C00] dark:bg-[#2d3023] dark:text-[#E27A08]">
                                        <MessageSquare className="h-6 w-6" />
                                    </div>
                                    <h3 className="mb-3 font-serif text-3xl font-bold">Real-time Consultations</h3>
                                    <p className="mb-6 text-lg text-stone-600 dark:text-stone-400">
                                        Chat with our Ojas AI, trained on classical texts like Charaka Samhita, for
                                        instant wellness guidance whenever you need it.
                                    </p>
                                    <div className="inline-flex items-center gap-2 rounded-full bg-[#E5E2DD] px-4 py-2 text-sm font-semibold text-[#755750] dark:bg-[#2d3023] dark:text-[#dcc1b0]">
                                        <div className="h-2 w-2 rounded-full bg-[#6a8775]"></div>
                                        AI Assistant Online
                                    </div>
                                </div>
                                <div className="relative flex-1 w-full max-w-md ml-auto">
                                    <div className="absolute inset-0 bg-linear-to-r from-[#FCF9F4] to-transparent z-10 dark:from-[#23251a]"></div>
                                    <div className="flex flex-col gap-4 pl-10 opacity-70 group-hover:opacity-100 transition-opacity duration-500">
                                        <div className="self-end rounded-2xl rounded-tr-sm bg-[#924C00] p-4 text-white dark:bg-[#E27A08]">
                                            My digestion feels sluggish today.
                                        </div>
                                        <div className="self-start rounded-2xl rounded-tl-sm bg-[#F6F3EE] p-4 text-stone-700 dark:bg-[#2d3023] dark:text-stone-300">
                                            I recommend ginger tea and a light kitchari for dinner to rekindle your
                                            Agni.
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* AI Experience Preview Section */}
            <section className="py-24 px-6 lg:px-12">
                <div className="mx-auto max-w-4xl text-center">
                    <h2 className="font-serif text-4xl font-bold italic text-[#924C00] dark:text-[#E27A08]">
                        Experience the Wisdom
                    </h2>
                    <p className="mt-4 text-stone-600 dark:text-stone-400">Ask Ojas anything about your wellbeing.</p>

                    <div className="mt-12 rounded-[2rem] bg-white p-6 shadow-[0_20px_40px_rgba(0,0,0,0.04)] dark:bg-[#23251a] md:p-10 border border-[#E5E2DD]/50 dark:border-[#3a3d2f]/50">
                        <div className="flex flex-col gap-6 text-left">
                            <div className="self-start max-w-[80%] rounded-2xl rounded-bl-sm bg-[#6a8775]/20 p-5 text-[#3a4f42] dark:bg-[#6a8775]/30 dark:text-[#e2ece5]">
                                Namaste. Based on your current energy markers, I recommend a grounding Ashwagandha tonic
                                today. Would you like the recipe?
                            </div>
                            <div className="self-end max-w-[80%] rounded-2xl rounded-br-sm bg-[#E5E2DD] p-5 text-stone-700 dark:bg-[#2d3023] dark:text-[#dcc1b0]">
                                Yes, please. Also, why am I feeling restless today?
                            </div>

                            <div className="mt-4 relative flex items-center w-full">
                                <div className="absolute left-4 text-stone-400">
                                    <Sparkles className="h-5 w-5" />
                                </div>
                                <input
                                    type="text"
                                    placeholder="Ask your wellness partner..."
                                    className="h-14 w-full rounded-full bg-[#FCF9F4] pl-12 pr-14 outline-none focus:ring-2 focus:ring-[#E27A08]/30 dark:bg-[#161711] dark:placeholder-stone-500"
                                    readOnly
                                />
                                <button className="absolute right-2 flex h-10 w-10 items-center justify-center rounded-full bg-[#924C00] text-white hover:bg-[#E27A08] transition-colors">
                                    <ArrowRight className="h-5 w-5" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="px-6 pb-24 lg:px-12">
                <div className="mx-auto max-w-7xl overflow-hidden rounded-[3rem] bg-linear-to-br from-[#A05700] to-[#6b3500] px-6 py-20 text-center text-white relative shadow-xl">
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
                    <div className="relative z-10">
                        <h2 className="font-serif text-4xl font-bold md:text-5xl lg:text-6xl">
                            Ready to awaken your inner light?
                        </h2>
                        <p className="mx-auto mt-6 max-w-2xl text-lg text-white/90">
                            Join thousands of others journeying toward holistic balance with the world&lsquo;s most
                            advanced Ayurvedic AI.
                        </p>
                        <Button
                            asChild
                            className="mt-10 h-14 rounded-full bg-white px-10 text-lg font-bold text-[#924C00] hover:bg-stone-50 transition-transform hover:scale-105 shadow-[0_10px_30px_rgba(255,255,255,0.15)]">
                            <Link href="/sign-up">Start Your Free Assessment</Link>
                        </Button>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-[#E5E2DD] bg-[#FCF9F4] py-12 dark:border-[#2d3023] dark:bg-[#161711]">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 md:flex-row lg:px-12">
                    <div className="flex flex-col gap-2 text-center md:text-left">
                        <span className="font-serif text-xl font-bold text-[#924C00] dark:text-[#E27A08]">Ojas.Ai</span>
                        <p className="text-sm text-stone-500">© 2024 Ojas.Ai. Harmonizing Science & Soul.</p>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-6 text-sm font-medium text-stone-600 dark:text-stone-400">
                        <Link href="#" className="hover:text-[#924C00] dark:hover:text-[#E27A08]">
                            Privacy Policy
                        </Link>
                        <Link href="#" className="hover:text-[#924C00] dark:hover:text-[#E27A08]">
                            Terms of Service
                        </Link>
                        <Link href="#" className="hover:text-[#924C00] dark:hover:text-[#E27A08]">
                            Ayurvedic Principles
                        </Link>
                        <Link href="#" className="hover:text-[#924C00] dark:hover:text-[#E27A08]">
                            Contact Us
                        </Link>
                    </div>

                    <div className="flex items-center gap-4 text-[#924C00] dark:text-[#E27A08]">
                        <button className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E5E2DD] hover:bg-[#d8d4cd] dark:bg-[#2d3023] dark:hover:bg-[#3a3d2f] transition-colors">
                            <Globe className="h-5 w-5" />
                        </button>
                        <button className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E5E2DD] hover:bg-[#d8d4cd] dark:bg-[#2d3023] dark:hover:bg-[#3a3d2f] transition-colors">
                            <Leaf className="h-5 w-5" />
                        </button>
                    </div>
                </div>
            </footer>
        </div>
    )
}
