import React from 'react';
import { ArrowRight, AlertCircle, Home, Globe } from 'lucide-react';
import { getAllPortfolios } from '../utils/storage';
import { LogoIcon } from './Logo';
import { CornerAccents } from './ui/corner-accents';

interface Props {
  requestedSlug?: string;
  onCreateNew: () => void;
}

export const NotFoundPage: React.FC<Props> = ({ requestedSlug, onCreateNew }) => {
  const all = getAllPortfolios();
  const existingSlugs = Object.keys(all);

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#FAFAFA] flex flex-col items-center justify-center p-6 font-sans selection:bg-white/20">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="w-16 h-16 rounded-xl bg-[#141414] border border-[#292929] text-[#FAFAFA] flex items-center justify-center mx-auto shadow-xl">
          <AlertCircle className="w-7 h-7 text-neutral-400" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-mono uppercase tracking-widest text-[#71717A]">// 404 NOT FOUND</span>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Portfolio Not Found
          </h1>
          <p className="text-sm text-[#A1A1AA] leading-relaxed">
            {requestedSlug ? (
              <>
                No published portfolio was found at <code className="text-[#FAFAFA] font-mono bg-white/10 px-1.5 py-0.5 rounded">/p/{requestedSlug}</code>.
              </>
            ) : (
              'The requested page or portfolio does not exist.'
            )}
          </p>
        </div>

        {/* Existing portfolios if any */}
        {existingSlugs.length > 0 && (
          <div className="relative p-4 rounded-xl bg-[#141414] border border-[#292929] text-left space-y-2 overflow-hidden shadow-lg">
            <CornerAccents />
            <p className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA] flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-neutral-400" />
              <span>Recently Created Portfolios:</span>
            </p>
            <div className="flex flex-wrap gap-1.5">
              {existingSlugs.map(slug => (
                <a
                  key={slug}
                  href={`/p/${slug}`}
                  className="text-xs font-mono px-2.5 py-1 rounded-md bg-[#1A1A1A] border border-[#292929] text-[#FAFAFA] hover:border-[#525252] transition"
                >
                  /p/{slug}
                </a>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={onCreateNew}
            className="w-full sm:w-auto px-6 py-2.5 rounded-md bg-[#FAFAFA] hover:bg-neutral-200 text-[#0A0A0A] font-semibold text-xs sm:text-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md hover:shadow-white/10 active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A] flex items-center justify-center gap-2"
          >
            <span>Create Portfolio</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <a
            href="/"
            className="w-full sm:w-auto px-5 py-2.5 rounded-md bg-[#141414] hover:bg-[#1A1A1A] border border-[#292929] text-[#FAFAFA] font-medium text-xs sm:text-sm flex items-center justify-center gap-2 transition"
          >
            <Home className="w-4 h-4" />
            <span>Go to Home</span>
          </a>
        </div>
      </div>
    </div>
  );
};
