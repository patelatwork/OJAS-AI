'use client'

import { motion } from 'framer-motion'
import { Sparkles, Leaf, Wind, Droplets } from 'lucide-react'
import { Pie, PieChart, Cell } from 'recharts'
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { Streamdown } from 'streamdown'
import { cjk } from '@streamdown/cjk'
import { code } from '@streamdown/code'
import { math } from '@streamdown/math'
import { mermaid } from '@streamdown/mermaid'

const streamdownPlugins = { cjk, code, math, mermaid }

const getPrakritiDesc = (prakriti: string) => {
    const desc: Record<string, string> = {
        Vata: 'You are creative, energetic in bursts, and quick thinking. Your key focus should be warmth, routine, and grounding practices.',
        Pitta: 'You are driven, sharp, and goal-oriented. Your key focus should be cooling foods, avoiding overheating, and managing intensity.',
        Kapha: 'You are calm, steady, and nurturing. Your key focus should be stimulation, movement, and light, warm foods.',
        'Vata-Pitta':
            'You combine creativity with drive. You excel in dynamic environments but need to balance anxiety with intensity.',
        'Pitta-Vata':
            'You combine drive with creativity. You are sharp and swift but need cooling, grounding environments to stay anchored.',
        'Pitta-Kapha':
            'You combine determination with endurance. You are strong and focused but should watch for stubbornness and weight gain.',
        'Kapha-Pitta':
            'You combine stability with motivation. You are resilient and steady, but should focus on remaining active and engaged.',
        'Vata-Kapha':
            'You combine creativity with steadiness. You can be both energetic and calm but may struggle with consistency.',
        'Kapha-Vata':
            'You combine groundedness with bursts of energy. Stay engaged playfully but establish anchors for consistency.',
        Tridoshic:
            'You are rare — all three doshas are balanced. Maintain this balance through seasonal adjustments and mindful living.',
        'Vata-Pitta-Kapha':
            'You are rare — all three doshas are beautifully harmonized. Maintain balance through seasonal adjustments.'
    }
    return (
        desc[prakriti] ||
        'Your unique combination of doshas requires personalized guidance. Balance the elements carefully.'
    )
}

const getHeroHerbs = (dominant: string) => {
    const herbs = {
        Vata: [
            {
                name: 'Ashwagandha',
                benefit: 'Grounds nervous energy and builds endurance',
                icon: <Leaf className="w-5 h-5 text-[#924C00]" />
            },
            {
                name: 'Ginger',
                benefit: 'Warms digestion and promotes soothing circulation',
                icon: <Sparkles className="w-5 h-5 text-[#E27A08]" />
            },
            {
                name: 'Tulsi',
                benefit: 'Calms the mind and centers scattered thoughts',
                icon: <Leaf className="w-5 h-5 text-[#6a8775]" />
            }
        ],
        Pitta: [
            {
                name: 'Amla',
                benefit: 'Cools the system and replenishes vital fluids',
                icon: <Droplets className="w-5 h-5 text-blue-500" />
            },
            {
                name: 'Brahmi',
                benefit: 'Calms mental intensity and cools the mind',
                icon: <Leaf className="w-5 h-5 text-[#6a8775]" />
            },
            {
                name: 'Shatavari',
                benefit: 'Nourishes and reduces internal inflammation',
                icon: <Sparkles className="w-5 h-5 text-[#E27A08]" />
            }
        ],
        Kapha: [
            {
                name: 'Turmeric',
                benefit: 'Invigorates the system and clears stagnation',
                icon: <Sparkles className="w-5 h-5 text-[#E27A08]" />
            },
            {
                name: 'Triphala',
                benefit: 'Gently cleanses and tones the digestive tract',
                icon: <Leaf className="w-5 h-5 text-[#6a8775]" />
            },
            {
                name: 'Black Pepper',
                benefit: 'Heats and mobilizes sluggish energy',
                icon: <Wind className="w-5 h-5 text-[#924C00]" />
            }
        ]
    }

    if (dominant.includes('Pitta')) return herbs.Pitta
    if (dominant.includes('Kapha') && !dominant.includes('Pitta')) return herbs.Kapha
    return herbs.Vata
}

interface AnalysisDashboardProps {
    firstName: string
    prakriti: {
        dominantDosha: string
        secondaryDosha: string | null
        vata: number
        pitta: number
        kapha: number
        recommendations?: string | null
    } | null
}

export function AnalysisDashboard({ prakriti }: AnalysisDashboardProps) {
    // Determine the title to show. Ex: "Pitta-Vata" or just "Pitta"
    const displayPrakriti = prakriti
        ? prakriti.secondaryDosha
            ? `${prakriti.dominantDosha}-${prakriti.secondaryDosha}`
            : prakriti.dominantDosha
        : 'Vata'

    const vataVal = prakriti?.vata ?? 33
    const pittaVal = prakriti?.pitta ?? 33
    const kaphaVal = prakriti?.kapha ?? 34

    const description = getPrakritiDesc(displayPrakriti)
    const recommendedHerbs = getHeroHerbs(displayPrakriti)

    const chartData = [
        { name: 'Pitta', value: pittaVal, fill: 'hsl(var(--pitta-color, 35, 100%, 45%))' },
        { name: 'Vata', value: vataVal, fill: 'hsl(var(--vata-color, 30, 93%, 45%))' },
        { name: 'Kapha', value: kaphaVal, fill: 'hsl(var(--kapha-color, 143, 12%, 47%))' }
    ]

    const chartConfig = {
        pitta: {
            label: 'Pitta',
            color: 'hsl(var(--pitta-color, 0, 0%, 11%))' // Fallback colors replaced in UI
        },
        vata: {
            label: 'Vata',
            color: 'hsl(var(--vata-color, 30, 93%, 45%))'
        },
        kapha: {
            label: 'Kapha',
            color: 'hsl(var(--kapha-color, 143, 12%, 47%))'
        }
    } satisfies ChartConfig

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    }
    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    }

    return (
        <motion.div initial="hidden" animate="visible" variants={containerVariants} className="flex flex-col gap-10">
            <motion.div variants={itemVariants} className="text-center sm:text-left mb-4">
                <h1 className="text-4xl sm:text-5xl font-serif font-bold text-[#1b1d0e] dark:text-[#fbfbe2] mb-3">
                    Your True Constitution
                </h1>
                <p className="text-lg text-stone-600 dark:text-stone-400 max-w-2xl">
                    Discover your authentic <span className="italic text-[#924C00] dark:text-[#E27A08]">Prakriti</span>.
                    A profound map mapping the energetic blueprint you were born with.
                </p>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left Column - Donut Chart */}
                <motion.div
                    variants={itemVariants}
                    className="lg:col-span-5 bg-white dark:bg-[#23251a] rounded-[2rem] p-8 shadow-sm flex flex-col items-center justify-center relative overflow-hidden border border-[#EBE4D5] dark:border-[#2C2E22]">
                    <h2 className="text-center font-serif text-3xl font-bold mb-4 text-[#924C00] dark:text-[#E27A08] z-10 w-full">
                        {displayPrakriti}
                    </h2>

                    <div className="flex h-80 w-full relative items-center justify-center mb-8 z-10 [--pitta-color:35_100%_45%] [--vata-color:30_93%_45%] [--kapha-color:143_12%_47%] dark:[--pitta-color:52_84%_88%]">
                        <ChartContainer config={chartConfig} className="mx-auto aspect-square h-75 w-full">
                            <PieChart>
                                <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                                <Pie
                                    data={chartData}
                                    dataKey="value"
                                    nameKey="name"
                                    innerRadius={90}
                                    outerRadius={125}
                                    strokeWidth={2}
                                    stroke="var(--background)">
                                    {chartData.map((entry, index) => (
                                        <Cell
                                            key={`cell-${index}`}
                                            fill={
                                                entry.name === 'Pitta'
                                                    ? 'var(--pitta, #1b1d0e)'
                                                    : entry.name === 'Vata'
                                                      ? '#E27A08'
                                                      : '#6a8775'
                                            }
                                            className={
                                                entry.name === 'Pitta'
                                                    ? 'fill-[#1b1d0e] dark:fill-[#E5E2DD] hover:opacity-80'
                                                    : 'hover:opacity-80'
                                            }
                                        />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ChartContainer>

                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pb-8">
                            <span className="font-serif text-3xl font-bold text-[#1b1d0e] dark:text-[#E27A08]">
                                {prakriti ? `${Math.max(vataVal, pittaVal, kaphaVal)}%` : '--'}
                            </span>
                            <span className="text-[10px] font-bold tracking-[0.2em] text-[#755750]">DOMINANT</span>
                        </div>
                    </div>

                    <div className="flex gap-6 w-full justify-center text-sm font-medium z-10 px-4">
                        <div className="flex flex-col items-center gap-2">
                            <span className="h-4 w-4 rounded-full bg-[#E27A08] shadow-sm"></span>
                            <span className="text-stone-500">Vata {vataVal}%</span>
                        </div>
                        <div className="flex flex-col items-center gap-2">
                            <span className="h-4 w-4 rounded-full bg-[#1b1d0e] dark:bg-[#E5E2DD] shadow-sm"></span>
                            <span className="text-stone-500">Pitta {pittaVal}%</span>
                        </div>
                        <div className="flex flex-col items-center gap-2">
                            <span className="h-4 w-4 rounded-full bg-[#6a8775] shadow-sm"></span>
                            <span className="text-stone-500">Kapha {kaphaVal}%</span>
                        </div>
                    </div>
                </motion.div>

                {/* Right Column - Analysis & Herbs */}
                <div className="lg:col-span-7 flex flex-col gap-8">
                    {/* Insights Box */}
                    <motion.div
                        variants={itemVariants}
                        className="bg-[#FAF8F5] dark:bg-[#1C1E15] rounded-[2rem] p-8 shadow-sm border border-[#EBE4D5] dark:border-[#2C2E22]">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-[#F6F3EE] dark:bg-[#2d3023] rounded-xl text-[#924C00] dark:text-[#E27A08]">
                                <Sparkles className="w-5 h-5" />
                            </div>
                            <h3 className="font-serif text-2xl font-bold">Your Ayurvedic Compass</h3>
                        </div>
                        <p className="text-stone-700 dark:text-stone-300 text-lg leading-relaxed mb-6">{description}</p>
                        <div className="flex gap-4 p-4 bg-orange-50 dark:bg-orange-950/20 rounded-xl border border-orange-100 dark:border-orange-900/30 text-orange-800 dark:text-orange-200">
                            The secret to your vitality isn&lsquo;t fighting your energetic nature, but optimizing your
                            environment, rhythm, and diet to complement it.
                        </div>
                    </motion.div>

                    {/* Herb Recommendations */}
                    <motion.div
                        variants={itemVariants}
                        className="bg-white dark:bg-[#23251a] rounded-[2rem] p-8 shadow-sm border border-[#EBE4D5] dark:border-[#2C2E22]">
                        <h3 className="font-serif text-2xl font-bold mb-6">
                            Botanical Allies for {displayPrakriti.split('-')[0]}
                        </h3>
                        <div className="grid gap-4">
                            {recommendedHerbs.map((herb, i) => (
                                <div
                                    key={i}
                                    className="flex items-start gap-4 p-4 rounded-xl hover:bg-[#F8F6F0] dark:hover:bg-[#2d3023] transition-colors border border-transparent hover:border-[#EBE4D5] dark:hover:border-[#3C3E32]">
                                    <div className="p-3 bg-[#FCF9F4] dark:bg-[#1A1C14] rounded-full shadow-sm shrink-0">
                                        {herb.icon}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-lg text-[#1b1d0e] dark:text-[#fbfbe2]">
                                            {herb.name}
                                        </h4>
                                        <p className="text-stone-500 mt-1">{herb.benefit}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Bottom Row - Detailed AI Recommendations */}
            {prakriti?.recommendations && (
                <motion.div
                    variants={itemVariants}
                    className="w-full bg-white dark:bg-[#23251a] rounded-[2rem] p-8 md:p-12 shadow-sm border border-[#EBE4D5] dark:border-[#2C2E22]">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="p-2 bg-[#F6F3EE] dark:bg-[#2d3023] rounded-xl text-[#924C00] dark:text-[#E27A08]">
                            <Sparkles className="w-6 h-6" />
                        </div>
                        <h3 className="font-serif text-3xl font-bold text-[#1b1d0e] dark:text-[#fbfbe2]">
                            Detailed AI Recommendations
                        </h3>
                    </div>
                    <div className="prose prose-lg prose-stone dark:prose-invert max-w-none prose-p:leading-relaxed text-stone-700 dark:text-stone-300 prose-headings:font-serif prose-headings:text-[#924C00] dark:prose-headings:text-[#E27A08]">
                        <Streamdown plugins={streamdownPlugins}>{prakriti.recommendations}</Streamdown>
                    </div>
                </motion.div>
            )}
        </motion.div>
    )
}
