'use client';

import { useState } from 'react';
import EraNav from '@/components/era/EraNav';
import Opening from '@/components/era/Opening';
import EraHero from '@/components/era/EraHero';
import { EraEngineering, EraIntro } from '@/components/era/EraStory';
import { EraProjects, EraSite } from '@/components/era/EraWork';
import { EraClosing, EraEntry } from '@/components/era/EraClose';
import EvClients from '@/components/home/EvClients';
import EvApproach from '@/components/home/EvApproach';
import EvDeliver from '@/components/home/EvDeliver';
import EvSafety from '@/components/home/EvSafety';
import EvInsights from '@/components/home/EvInsights';
import QuoteModal from '@/components/QuoteModal';
import Stack from '@/components/era/Stack';

export default function Home() {
  const [quoteOpen, setQuoteOpen] = useState(false);
  const openQuote = () => setQuoteOpen(true);

  return (
    <main className="era-home bg-background text-foreground">
      <Opening />
      <EraNav onQuote={openQuote} />
      <EraHero />
      {/* A few moments where a section pins and the next slides over it */}
      <EraIntro />
      <EvClients />
      <EvApproach />
      <Stack>
        <EraEngineering />
        {/* Limit the delivery panel's sticky scroll to its safety handoff. */}
        <div className="relative bg-background">
          <EvDeliver />
          <EvSafety />
        </div>
      </Stack>
      <EraProjects />
      <EraSite />
      <EraEntry />
      <Stack>
        <EvInsights />
        <EraClosing onQuote={openQuote} />
      </Stack>
      <QuoteModal open={quoteOpen} onClose={() => setQuoteOpen(false)} />
    </main>
  );
}
