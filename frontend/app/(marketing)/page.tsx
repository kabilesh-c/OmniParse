import { Hero } from '@/components/marketing/Hero'
import { StatsStrip } from '@/components/marketing/StatsStrip'
import { HowItWorks } from '@/components/marketing/HowItWorks'
import { FeaturesGrid } from '@/components/marketing/FeaturesGrid'
import { DemoPreview } from '@/components/marketing/DemoPreview'
import { Pricing } from '@/components/marketing/Pricing'

export default function Home() {
  return (
    <>
      <Hero />
      <StatsStrip />
      <HowItWorks />
      <FeaturesGrid />
      <DemoPreview />
      <Pricing />
    </>
  )
}
