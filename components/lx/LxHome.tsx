'use client';

// The studio-style home (lusion.co reference). Kept so the home page can
// switch back by rendering <LxHome /> in app/[locale]/page.tsx.

import { useState } from 'react';
import LxNav from '@/components/lx/LxNav';
import LxCursor from '@/components/lx/LxCursor';
import LxHero from '@/components/lx/LxHero';
import LxIntro from '@/components/lx/LxIntro';
import LxWork from '@/components/lx/LxWork';
import LxServices from '@/components/lx/LxServices';
import LxClients from '@/components/lx/LxClients';
import LxClosing from '@/components/lx/LxClosing';
import QuoteModal from '@/components/QuoteModal';

// Home page, told the way a studio site tells it: a live first screen made
// of the network's own parts, who we are and the reel, the featured work,
// what we do on the dark field with the figures, who trusts us, then the
// statement, the one action and the way on to the next page.
export default function LxHome() {
  const [quoteOpen, setQuoteOpen] = useState(false);
  const openQuote = () => setQuoteOpen(true);

  return (
    <main className="bg-[#eceef0] text-[#0e0f11]">
      <LxNav onTalk={openQuote} />
      <LxHero />
      <LxIntro />
      <LxWork />
      <div className="px-2 md:px-3">
        <LxServices />
      </div>
      <LxClients />
      <LxClosing onQuote={openQuote} />
      <LxCursor />
      <QuoteModal open={quoteOpen} onClose={() => setQuoteOpen(false)} />
    </main>
  );
}
