import { CategoriesSection } from '@/features/home/components/CategoriesSection';
import { FinalCtaSection } from '@/features/home/components/FinalCtaSection';
import { HeroSection } from '@/features/home/components/HeroSection';
import { HowItWorksSection } from '@/features/home/components/HowItWorksSection';
import { ProfessionalsSection } from '@/features/home/components/ProfessionalsSection';
import { RecentListingsSection } from '@/features/home/components/RecentListingsSection';
import { ServicesSection } from '@/features/home/components/ServicesSection';

export function HomePage() {
  return (
    <>
      <HeroSection />
      <ServicesSection />
      <CategoriesSection />
      <RecentListingsSection />
      <ProfessionalsSection />
      <HowItWorksSection />
      <FinalCtaSection />
    </>
  );
}

