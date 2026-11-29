'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { PortfolioData } from '../../../types/portfolio';
import { fetchPublishedPortfolio, getPublicPortfolioUrl } from '../../../utils/storage';
import { TemplateRenderer } from '../../../templates/TemplateRenderer';
import { NotFoundPage } from '../../../components/NotFoundPage';
import { Edit3, Share2, Check } from 'lucide-react';
import { LogoIcon } from '../../../components/Logo';

function PublishedPortfolioContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const slug = (params?.slug as string) || '';
  const idParam = searchParams?.get('id') || undefined;

  const [data, setData] = useState<PortfolioData | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let isCancelled = false;
    setLoading(true);

    async function loadPortfolio() {
      try {
        const found = await fetchPublishedPortfolio(slug, idParam);
        if (!isCancelled) {
          setData(found);
          setLoading(false);
          if (found?.name) {
            document.title = `${found.name} - Artistic`;
          } else {
            document.title = 'Artistic - AI Portfolio Generator';
          }
        }
      } catch (err) {
        console.error('Error loading portfolio:', err);
        if (!isCancelled) {
          setData(null);
          setLoading(false);
        }
      }
    }

    loadPortfolio();

    return () => {
      isCancelled = true;
    };
  }, [slug, idParam]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center font-sans">
        <div className="space-y-3 text-center">
          <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-neutral-400 font-mono tracking-widest uppercase">Loading /p/{slug}...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <NotFoundPage
        requestedSlug={slug}
        onCreateNew={() => router.push('/')}
      />
    );
  }

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      const shareUrl = getPublicPortfolioUrl(slug);
      navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleEdit = () => {
    router.push(`/?edit=${encodeURIComponent(slug)}`);
  };

  const handleHomeClick = () => {
    router.push('/');
  };

  return (
    <div className="relative">
      {/* Floating Control Pill */}
      <aside
        className="fixed bottom-5 right-5 z-50 flex items-center gap-2 p-1.5 rounded-full bg-[#0A0A0A]/90 backdrop-blur-md border border-[#292929] shadow-2xl text-xs font-sans animate-fade-in"
        aria-label="Portfolio actions"
      >
        <button
          onClick={handleHomeClick}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAFAFA] hover:bg-neutral-200 text-[#0A0A0A] font-semibold transition shadow-sm"
          title="Built with Artistic"
        >
          <LogoIcon size={14} className="text-black" />
          <span className="font-mono text-xs tracking-wider uppercase">Artistic</span>
        </button>

        <button
          onClick={handleEdit}
          className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-neutral-200 transition font-mono text-xs"
          title="Edit this portfolio data"
        >
          <Edit3 className="w-3 h-3 text-neutral-400" />
          <span>EDIT</span>
        </button>

        <button
          onClick={handleShare}
          className="p-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-neutral-200 transition"
          title="Copy link"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
        </button>
      </aside>

      {/* Render the selected template */}
      <TemplateRenderer data={data} />
    </div>
  );
}

export default function PublishedPortfolioPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center font-sans">
          <div className="space-y-3 text-center">
            <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-neutral-400 font-mono tracking-widest uppercase">Loading portfolio...</p>
          </div>
        </div>
      }
    >
      <PublishedPortfolioContent />
    </Suspense>
  );
}
