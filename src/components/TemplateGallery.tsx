'use client';

import React from 'react';
import { TemplateType, PortfolioData } from '../types/portfolio';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import TemplateCardStack, { PortfolioTemplateCard } from './TemplateCardStack';

interface Props {
  selectedTemplate: TemplateType;
  portfolioData: PortfolioData;
  onSelectTemplate: (tmpl: TemplateType) => void;
  onContinueToPreview: () => void;
  onBackToEdit: () => void;
}

export const TEMPLATE_CARDS_DATA: PortfolioTemplateCard[] = [
  {
    id: 'minimal',
    title: 'Minimal',
    badge: 'Clean & Editorial',
    description:
      'A clean, uncluttered layout emphasizing elegant typography, thoughtful whitespace, and distraction-free presentation.',
    designStyle: 'Swiss Editorial Typography',
    supportedSections: [
      'Hero Bio',
      'Editorial Summary',
      'Skills Matrix',
      'Experience Timeline',
      'Featured Projects',
      'Education',
      'Direct Contact'
    ],
    responsiveInfo:
      'Fluid reading hierarchy and crisp whitespace across desktop, tablet, and mobile.',
    idealFor:
      'Software developers, writers, product managers, and consultants who appreciate simplicity.',
    accent: '#71717a'
  },
  {
    id: 'modern',
    title: 'Modern',
    badge: 'Contemporary SaaS',
    description:
      'Dynamic dark SaaS layout featuring ambient glow gradients, glassmorphism cards, glowing status pills, and sleek badge accents.',
    designStyle: 'Dark Neumorphism & Ambient Glow',
    supportedSections: [
      'Interactive Hero',
      'Status Availability Pill',
      'Tech Stack Bento',
      'Career Timeline',
      'Project Grid',
      'Certifications',
      'Contact'
    ],
    responsiveInfo:
      'Adaptive multi-column SaaS grid with glowing cards and mobile-first navigation.',
    idealFor:
      'Full-stack engineers, AI developers, startup builders, and tech professionals.',
    accent: '#6366f1'
  },
  {
    id: 'developer',
    title: 'Developer',
    badge: 'Terminal & GitHub',
    description:
      'Technical terminal aesthetic with interactive CLI banners, commit-history career timelines, and repository-style project cards.',
    designStyle: 'CLI Console & Git Commit Tree',
    supportedSections: [
      'Terminal Header',
      'Interactive CLI Prompts',
      'Commit History Timeline',
      'GitHub Repositories Grid',
      'System Stats',
      'SSH/Terminal Contact'
    ],
    responsiveInfo:
      'Monospace responsive layout with touch-friendly mobile terminal command bar.',
    idealFor:
      'Backend devs, open-source contributors, DevOps engineers, and system architects.',
    accent: '#238636'
  },
  {
    id: 'creative',
    title: 'Creative',
    badge: 'Visual & Bold',
    description:
      'Expressive layout with warm artistic lighting, bold editorial serif accents, large showcase cards, and playful typography.',
    designStyle: 'Bold Editorial & Warm Lighting',
    supportedSections: [
      'Atelier Hero',
      'Serif Typography Showcase',
      'Visual Gallery Cards',
      'Curated Exhibitions',
      'Design Philosophy',
      'Direct Inquiry'
    ],
    responsiveInfo:
      'Magazine-style multi-column layout smoothly collapsing to fluid single-column on mobile.',
    idealFor:
      'UI/UX designers, product designers, creative technologists, and art directors.',
    accent: '#f59e0b'
  },
  {
    id: 'professional',
    title: 'Professional',
    badge: 'Executive & Corporate',
    description:
      'Structured corporate style portfolio highlighting verified leadership credentials, quantitative impact, and career milestones.',
    designStyle: 'Executive Corporate & KPI Metrics',
    supportedSections: [
      'Executive Profile',
      'Verified Credentials Badge',
      'Quantified Impact KPIs',
      'Executive Career Milestones',
      'Board Advisory',
      'Executive Contact'
    ],
    responsiveInfo:
      'High-density executive summary with responsive metrics cards and clean corporate borders.',
    idealFor:
      'Senior executives, engineering leaders, consultants, and traditional industry job seekers.',
    accent: '#1d4ed8'
  }
];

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
              className="px-4 py-1.5 sm:px-5 sm:py-2 rounded-md bg-[#FAFAFA] hover:bg-neutral-200 text-[#0A0A0A] text-xs sm:text-sm font-semibold tracking-wide shadow-sm transition flex items-center gap-2"
            >
              <span>Preview with My Data</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Single-Screen Content Area — overflow-visible so card animations are never clipped */}
      <main className="relative z-20 flex-1 min-h-0 w-full max-w-6xl mx-auto px-4 pt-1.5 pb-2 sm:pt-2 sm:pb-3 flex flex-col items-center justify-start overflow-visible">
        {/* Title, Subtitle & Instruction */}
        <div className="text-center space-y-1 shrink-0 max-w-xl mx-auto pointer-events-none mb-1 sm:mb-2">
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

        {/* Center: Interactive Throw Deck Card Stack with full overflow visibility */}
        <div className="flex-1 min-h-0 w-full flex flex-col items-center justify-center overflow-visible relative">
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
