import React, { useEffect, useState } from 'react';
import { PortfolioData } from '../types/portfolio';
import { fetchPublishedPortfolio, getPublicPortfolioUrl } from '../utils/storage';
import { TemplateRenderer } from '../templates/TemplateRenderer';
import { NotFoundPage } from './NotFoundPage';
import { Edit3, Share2, Check } from 'lucide-react';
import { LogoIcon } from './Logo';

interface Props {
  slug: string;
  onEdit?: (data: PortfolioData) => void;
  onHomeClick: () => void;
}

export const PublishedPortfolio: React.FC<Props> = ({ slug, onEdit, onHomeClick }) => {
  const [data, setData] = useState<PortfolioData | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    async function load() {
      try {
        const found = await fetchPublishedPortfolio(slug);
        if (isMounted) {
          setData(found);
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setData(null);
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      isMounted = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center font-sans">
        <div className="space-y-3 text-center">
          <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-[#A1A1AA] font-mono tracking-widest uppercase">Loading /p/{slug}...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return <NotFoundPage requestedSlug={slug} onCreateNew={onHomeClick} />;
  }

  const handleShare = () => {
    const url = getPublicPortfolioUrl(slug);
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative">
      {/* Floating Visitor Banner / Control Pill */}
      <aside className="fixed bottom-5 right-5 z-50 flex items-center gap-2 p-1.5 rounded-full bg-[#0A0A0A]/90 backdrop-blur-md border border-[#292929] shadow-2xl text-xs font-sans animate-fade-in" aria-label="Portfolio actions">
        <button
          onClick={onHomeClick}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAFAFA] hover:bg-neutral-200 text-[#0A0A0A] font-semibold transition shadow-sm"
          title="Built with Artistic"
        >
          <LogoIcon size={14} className="text-black" />
          <span className="font-mono text-xs tracking-wider uppercase">Artistic</span>
        </button>

        {onEdit && (
          <button
            onClick={() => onEdit(data)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#1A1A1A] hover:bg-[#242424] text-[#FAFAFA] border border-[#292929] transition font-mono text-xs"
            title="Edit this portfolio data"
          >
            <Edit3 className="w-3 h-3 text-[#A1A1AA]" />
            <span>EDIT</span>
          </button>
        )}

        <button
          onClick={handleShare}
          className="p-1.5 rounded-full bg-[#1A1A1A] hover:bg-[#242424] text-[#FAFAFA] border border-[#292929] transition"
          title="Copy link"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
        </button>
      </aside>

      {/* Render the selected template */}
      <TemplateRenderer data={data} />
    </div>
  );
};
