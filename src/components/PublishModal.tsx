import React, { useState, useEffect } from 'react';
import { PortfolioData } from '../types/portfolio';
import { sanitizeSlug, savePortfolio, getPortfolioBySlug, getPublicPortfolioUrl } from '../utils/storage';
import { Globe, Copy, Check, ExternalLink, AlertTriangle, ArrowRight, Loader2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { LogoIcon } from './Logo';
import { CornerAccents } from './ui/corner-accents';

interface Props {
  portfolioData: PortfolioData;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (publishedSlug: string) => void;
}

export const PublishModal: React.FC<Props> = ({
  portfolioData,
  isOpen,
  onClose,
  onSuccess
}) => {
  // Generate initial recommended slug from user's name
  const defaultSlug = portfolioData.name
    ? sanitizeSlug(portfolioData.name.split(' ')[0] || 'portfolio')
    : 'portfolio';

  const [inputSlug, setInputSlug] = useState(portfolioData.slug || defaultSlug);
  const [cleanSlug, setCleanSlug] = useState(sanitizeSlug(portfolioData.slug || defaultSlug));
  const [alreadyExists, setAlreadyExists] = useState(false);
  const [published, setPublished] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  useEffect(() => {
    const sanitized = sanitizeSlug(inputSlug);
    setCleanSlug(sanitized);
    if (sanitized) {
      const existing = getPortfolioBySlug(sanitized);
      setAlreadyExists(!!existing);
    } else {
      setAlreadyExists(false);
    }
  }, [inputSlug]);

  if (!isOpen) return null;

  const fullUrl = getPublicPortfolioUrl(cleanSlug);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Automatically sanitize and lower-case
    const val = e.target.value.toLowerCase().replace(/\s+/g, '-');
    setInputSlug(val);
  };

  const handlePublish = async () => {
    if (!cleanSlug) return;
    setIsPublishing(true);

    const dataToSave: PortfolioData = {
      ...portfolioData,
      slug: cleanSlug,
      publishedAt: new Date().toISOString()
    };

    const result = await savePortfolio(dataToSave);
    setIsPublishing(false);

    if (result.success) {
      setPublished(true);
      // Fire confetti celebration
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (err) {
        // ignore if confetti fails
      }
    }
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A0A0A]/85 backdrop-blur-md animate-fade-in font-sans">
      <div className="relative bg-[#141414] border border-[#292929] rounded-xl max-w-md w-full p-6 sm:p-7 space-y-6 shadow-2xl overflow-hidden text-[#FAFAFA]">
        {/* Corner Accents */}
        <CornerAccents />

        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-7 h-7 rounded border border-[#292929] flex items-center justify-center text-[#71717A] hover:text-[#FAFAFA] hover:bg-[#1A1A1A] text-xs font-mono transition"
          aria-label="Close"
        >
          &times;
        </button>

        {!published ? (
          <div className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <LogoIcon size={20} />
                <span className="text-[11px] font-mono uppercase tracking-widest text-[#71717A]">
                  // VANITY PUBLISHING
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                Publish Your Portfolio
              </h3>
              <p className="text-xs text-[#A1A1AA] leading-relaxed">
                Choose a custom vanity name. Your portfolio will be accessible instantly with zero accounts or logins.
              </p>
            </div>

            {/* Input field */}
            <div className="space-y-2">
              <label className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                Custom Portfolio Vanity Slug *
              </label>
              <div className="flex items-center rounded-md bg-[#0A0A0A] border border-[#292929] px-3 py-2 focus-within:border-[#525252]">
                <span className="text-xs font-mono text-[#71717A] shrink-0">/p/</span>
                <input
                  type="text"
                  value={inputSlug}
                  onChange={handleInputChange}
                  placeholder="e.g. yourname"
                  className="w-full bg-transparent text-white text-sm font-mono focus:outline-none pl-1"
                  autoFocus
                />
              </div>

              {/* URL preview */}
              <div className="p-2.5 rounded-md bg-[#0A0A0A] border border-[#292929] flex items-center justify-between text-xs font-mono text-[#A1A1AA]">
                <span className="truncate max-w-[260px]">
                  {cleanSlug ? fullUrl : 'Please enter a name'}
                </span>
                <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono">
                  READY
                </span>
              </div>
            </div>

            {/* Overwrite note */}
            {alreadyExists && (
              <div className="relative p-3 rounded-md bg-amber-500/10 border border-amber-500/30 flex items-start gap-2.5 text-amber-200 text-xs overflow-hidden">
                <CornerAccents color="border-amber-400/40" />
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-amber-300">Notice: Existing Portfolio</span>
                  <p className="text-amber-400/90 text-[11px] mt-0.5 leading-relaxed">
                    A portfolio named "<span className="font-mono">{cleanSlug}</span>" already exists. Publishing now will overwrite it with your latest version.
                  </p>
                </div>
              </div>
            )}

            {/* Confirmation Buttons */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="w-1/3 py-2.5 rounded-md border border-[#292929] bg-[#1A1A1A] hover:bg-[#242424] text-xs font-mono text-[#A1A1AA] hover:text-[#FAFAFA] transition"
              >
                CANCEL
              </button>

              <button
                type="button"
                disabled={!cleanSlug || isPublishing}
                onClick={handlePublish}
                className="flex-1 py-2.5 rounded-md bg-[#FAFAFA] hover:bg-neutral-200 disabled:opacity-50 text-[#0A0A0A] font-semibold text-xs tracking-wide transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md hover:shadow-white/10 active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#141414] flex items-center justify-center gap-2"
              >
                {isPublishing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-black" />
                    <span>PUBLISHING...</span>
                  </>
                ) : (
                  <>
                    <span>{alreadyExists ? 'OVERWRITE & PUBLISH' : 'CONFIRM & PUBLISH'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          /* Success Screen */
          <div className="space-y-6 text-center py-2 animate-fade-in">
            <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
              <Check className="w-6 h-6 stroke-[2.5]" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-xl font-bold text-white tracking-tight">
                Portfolio Published
              </h3>
              <p className="text-xs text-[#A1A1AA] max-w-xs mx-auto">
                Your portfolio is now live at your custom vanity URL in this browser.
              </p>
            </div>

            {/* URL Copy Box */}
            <div className="relative p-3 rounded-md bg-[#0A0A0A] border border-[#292929] flex items-center justify-between gap-2 overflow-hidden">
              <CornerAccents />
              <span className="text-xs font-mono text-emerald-300 truncate text-left pl-1">
                {fullUrl}
              </span>
              <button
                onClick={handleCopyUrl}
                className="p-1.5 rounded border border-[#292929] bg-[#1A1A1A] hover:bg-[#242424] text-[#FAFAFA] transition shrink-0 relative z-20"
                title="Copy URL"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>

            <div className="space-y-2 pt-2">
              <button
                onClick={() => onSuccess(cleanSlug)}
                className="w-full py-3 rounded-md bg-[#FAFAFA] hover:bg-neutral-200 text-[#0A0A0A] font-semibold text-xs tracking-wide flex items-center justify-center gap-2 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md hover:shadow-white/10 active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#141414]"
              >
                <span>View Live Portfolio</span>
                <ExternalLink className="w-4 h-4" />
              </button>

              <button
                onClick={onClose}
                className="w-full py-2 rounded-md border border-[#292929] bg-[#1A1A1A] hover:bg-[#242424] text-xs font-mono text-[#A1A1AA] hover:text-[#FAFAFA] transition"
              >
                CLOSE
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
