import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

const features = [
  ['Blockchain milk traceability', 'Farm-to-consumer provenance with tamper-proof ledgers.'],
  ['IoT smart weighing scales', 'Auto-sync collection data from BMC units with zero manual entry.'],
  ['Predictive yield AI', 'Forecast per-animal milk yield and early disease detection.'],
  ['Carbon credit marketplace', 'Reward sustainable dairy practices with tradable green credits.'],
]

export default function FeaturesPage() {
  return (
    <main className="mx-auto min-h-dvh max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" />Back home</Link>
      <Badge variant="outline" className="mt-12">On the roadmap</Badge>
      <h1 className="mt-4 text-balance text-4xl font-bold tracking-tight sm:text-5xl">Upcoming features</h1>
      <p className="mt-4 max-w-2xl text-pretty leading-relaxed text-muted-foreground">Explore what&apos;s next for KsheeraLink 360.</p><Link href="/#features" className="mt-6 inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90">See More Features</Link>
      <div className="mt-12 grid gap-4 sm:grid-cols-2">
        {features.map(([title, description]) => <article key={title} className="rounded-2xl border border-border bg-card p-6"><h2 className="font-semibold">{title}</h2><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p></article>)}
      </div>
    </main>
  )
}
