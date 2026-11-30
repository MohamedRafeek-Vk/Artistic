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
      {/* Compact Top Navigation Bar */}
      <header className="relative z-10 shrink-0 border-b border-[#292929] bg-[#0A0A0A]/90 backdrop-blur-md px-4 sm:px-6 py-2 sm:py-2.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <button
            onClick={onBackToEdit}
            className="inline-flex items-center gap-1.5 text-xs font-mono text-[#A1A1AA] hover:text-[#FAFAFA] bg-[#141414] hover:bg-[#1A1A1A] px-3 py-1.5 rounded-md border border-[#292929] transition"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#71717A]" />
            <span>BACK TO EDITOR</span>
          </button>

          <div className="flex items-center gap-3">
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
      <main className="relative z-20 flex-1 min-h-0 w-full max-w-6xl mx-auto px-4 pb-2 sm:pb-3 flex flex-col items-center justify-between overflow-visible">
        {/* Upper Available Space: Vertically centres the entire heading and description group within the available space between navbar and card stack */}
        <div className="w-full flex-1 min-h-0 flex flex-col items-center justify-center overflow-visible m-0 p-0">
          <div className="text-center space-y-1 sm:space-y-1.5 max-w-xl mx-auto pointer-events-none">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-white tracking-tight leading-tight">
              Find your signature style.
            </h1>

            <p className="text-xs sm:text-sm text-[#A1A1AA] max-w-md mx-auto">
              Choose a design that represents who you are.
            </p>

            <p className="text-[11px] text-[#71717A] font-mono">
              Drag, swipe or use the arrows to explore templates.
            </p>
          </div>
        </div>

        {/* Lower Card Stack Section: resting naturally at the bottom */}
        <div className="w-full shrink-0 flex flex-col items-center justify-end overflow-visible relative">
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
