import { LandingHeader } from '@/components/landing/landing-header'
import { LandingHero } from '@/components/landing/landing-hero'
import {
  AboutSection,
  FeaturesSection,
  StatsSection,
  UpcomingSection,
  StoriesSection,
  NewsSection,
  ContactSection,
} from '@/components/landing/landing-sections'
import { LandingFooter } from '@/components/landing/landing-footer'
import { AssistantWidget } from '@/components/assistant/assistant-widget'

export default function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <LandingHeader />
      <main className="flex-1">
        <LandingHero />
        <AboutSection />
        <FeaturesSection />
        <StatsSection />
        <UpcomingSection />
        <StoriesSection />
        <NewsSection />
        <ContactSection />
      </main>
      <LandingFooter />
      <AssistantWidget />
    </div>
  )
}
