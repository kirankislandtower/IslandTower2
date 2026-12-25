'use client';

import { useState } from 'react';
import { Introduction, ServiceCollection, Fieldwork, Leadership, EraSite } from '@/components/era/Collection';
import EraNav from '@/components/era/EraNav';
import EraHero from '@/components/era/CoolingHero';
import { EraEngineering } from '@/components/era/EraStory';
import { EraProjects } from '@/components/era/EraWork';
import { EraClosing } from '@/components/era/EraClose';
import EvClients from '@/components/home/EvClients';
import EvInsights from '@/components/home/EvInsights';
import QuoteModal from '@/components/QuoteModal';

export default function Home() {
  const [quoteOpen, setQuoteOpen] = useState(false);
  const openQuote = () => setQuoteOpen(true);

  return (
    <main className="era-home bg-background text-foreground">
      <EraNav onQuote={openQuote} />
      <EraHero />
      <Introduction />
      <ServiceCollection />
      <Fieldwork />
      <EraEngineering />
      <EraProjects />
      <EraSite />
      <Leadership />
      <EvClients />
      <EvInsights />
      <EraClosing onQuote={openQuote} />
      <QuoteModal open={quoteOpen} onClose={() => setQuoteOpen(false)} />
    </main>
  );
}
