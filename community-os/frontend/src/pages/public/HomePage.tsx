import Hero from "@/components/landing/Hero"
import DashboardPreview from "@/components/landing/DashboardPreview"
import Cohorts from "@/components/landing/Cohorts"
import Platforms from "@/components/landing/Platforms"
import Features from "@/components/landing/Features"

export default function HomePage() {
  return (
    <main>
      <Hero />
      <DashboardPreview />
      <Cohorts />
      <Platforms />
      <Features />
    </main>
  )
}