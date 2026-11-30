'use client';

import React from 'react';
import { TemplateType, PortfolioData } from '../types/portfolio';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import TemplateCardStack, { PortfolioTemplateCard } from './TemplateCardStack';
import { REGISTERED_TEMPLATES } from '../templates/registry';

interface Props {
  selectedTemplate: TemplateType;
  portfolioData: PortfolioData;
  onSelectTemplate: (tmpl: TemplateType) => void;
  onContinueToPreview: () => void;
  onBackToEdit: () => void;
}

export const TEMPLATE_CARDS_DATA: PortfolioTemplateCard[] = REGISTERED_TEMPLATES.map(t => ({
  id: t.id,
  title: t.name,
  badge: t.badge,
  description: t.description,
  designStyle: t.designStyle,
  supportedSections: t.supportedSections,
  responsiveInfo: t.responsiveInfo,
  idealFor: t.idealFor,
  accent: t.accent
}));

export const TemplateGallery: React.FC<Props> = ({
  selectedTemplate,
  portfolioData,
  onSelectTemplate,
  onContinueToPreview,
  onBackToEdit
}) => {
  return (
    <div className="h-screen h-[100dvh] max-h-[100dvh] w-full overflow-hidden bg-[#0A0A0A] text-[#FAFAFA] flex flex-col font-sans selection:bg-white/20 selection:text-white">
      {/* Full-width Top Navigation Bar with 24-32px padding */}
      <header className="relative z-10 shrink-0 w-full border-b border-[#292929] bg-[#0A0A0A]/90 backdrop-blur-md px-6 sm:px-8 py-2.5 sm:py-3">
        <div className="w-full flex items-center justify-between gap-3">
          <button
            onClick={onBackToEdit}
            className="inline-flex items-center gap-1.5 text-xs font-mono text-[#A1A1AA] hover:text-[#FAFAFA] bg-[#141414] hover:bg-[#1A1A1A] px-3.5 py-1.5 rounded-md border border-[#292929] transition"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#71717A]" />
            <span>BACK TO EDITOR</span>
          </button>

          <div className="flex items-center gap-3 sm:gap-4">
            <span className="hidden sm:inline-block text-xs text-[#71717A] font-mono">
              SELECTED: <span className="text-[#FAFAFA] font-semibold uppercase">{selectedTemplate}</span>
            </span>

            <button
              onClick={onContinueToPreview}
              className="px-4 py-1.5 sm:px-5 sm:py-2 rounded-md bg-[#FAFAFA] hover:bg-neutral-200 text-[#0A0A0A] text-xs sm:text-sm font-semibold tracking-wide transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md hover:shadow-white/10 active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A] flex items-center gap-2"
            >
              <span>Preview with My Data</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Single-Screen Content Area — overflow-visible so card animations are never clipped */}
      <main className="relative z-20 flex-1 min-h-0 w-full px-4 sm:px-6 md:px-8 pt-4 sm:pt-6 md:pt-7 pb-2 sm:pb-3 flex flex-col items-center justify-between overflow-visible">
        {/* Upper Heading & Description: enlarged 15-20% and positioned ~30-40px upward */}
        <div className="w-full shrink-0 flex flex-col items-center justify-center text-center space-y-2 sm:space-y-2.5 max-w-2xl mx-auto pointer-events-none select-none overflow-visible">
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-[2.5rem] font-bold text-white tracking-tight leading-tight">
            Find your signature style.
          </h1>

          <p className="text-sm sm:text-base text-[#A1A1AA] max-w-lg mx-auto leading-relaxed">
            Choose a design that represents who you are.
          </p>

          <p className="text-xs sm:text-[13px] text-[#A1A1AA] font-mono tracking-wide">
            Drag, swipe or use the arrows to explore templates.
          </p>
        </div>

        {/* Center/Lower: Enlarged Card Stack (15-20% larger, moved 60-80px upward) */}
        <div className="flex-1 min-h-0 w-full flex flex-col items-center justify-center overflow-visible relative pt-1 sm:pt-2">
          <TemplateCardStack
            templates={TEMPLATE_CARDS_DATA}
            selectedTemplateId={selectedTemplate}
            portfolioData={portfolioData}
            onSelectTemplate={onSelectTemplate}
            onUseTemplate={(tmplId) => {
              onSelectTemplate(tmplId);
              onContinueToPreview();
            }}
          />
        </div>
      </main>
    </div>
  );
};
