'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  FileText,
  Layers,
  ShieldCheck,
  Globe,
  Eye,
  Trash2,
  ExternalLink,
  Copy,
  Check,
  Sparkles,
  Terminal,
  Palette,
  Briefcase,
  Monitor,
  Smartphone,
  ChevronRight,
  Sliders,
  Cpu
} from 'lucide-react';
import { TEMPLATES_LIST } from '../templates/templatesData';
import { TemplateType, PortfolioData } from '../types/portfolio';
import { getAllPortfolios, deletePortfolio, getPublicPortfolioUrl } from '../utils/storage';
import Logo, { LogoIcon } from './Logo';
import { TemplateArtPreview } from './TemplateArtPreviews';
import { CornerAccents } from './ui/corner-accents';

export { CornerAccents };

interface Props {
  onStartCreating: () => void;
  onPreviewSample: (template: TemplateType) => void;
  onViewPublished: (slug: string) => void;
  onEditPortfolio?: (data: PortfolioData) => void;
}

/* -------------------------------------------------------------------------- */
/* Watermelon UI Architectural Elements & Crosshairs                          */
/* -------------------------------------------------------------------------- */
function Crosshair({ position }: { position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' }) {
  const isTop = position.startsWith('top');
  const isLeft = position.endsWith('left');

  return (
    <div
      className={`pointer-events-none absolute h-8 w-8 z-10 ${
        isTop ? 'top-0' : 'bottom-0'
      } ${isLeft ? 'left-0' : 'right-0'}`}
    >
      <div
        className={`absolute h-full w-px bg-white/20 ${
          isTop ? 'top-0' : 'bottom-0'
        } ${isLeft ? 'left-4' : 'right-4'}`}
      />
      <div
        className={`absolute h-px w-full bg-white/20 ${
          isTop ? 'top-4' : 'bottom-4'
        } ${isLeft ? 'left-0' : 'right-0'}`}
      />
    </div>
  );
}

export const LandingPage: React.FC<Props> = ({
  onStartCreating,
  onPreviewSample,
  onViewPublished,
  onEditPortfolio
}) => {
  const [selectedShowcaseTemplate, setSelectedShowcaseTemplate] = useState<TemplateType>('modern');
  const [publishedPortfolios, setPublishedPortfolios] = useState<Record<string, PortfolioData>>(() =>
    getAllPortfolios()
  );
  const [showMySitesModal, setShowMySitesModal] = useState(false);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const refreshPublished = () => {
    setPublishedPortfolios(getAllPortfolios());
  };

  const handleDelete = (slug: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`Are you sure you want to delete portfolio /p/${slug}?`)) {
      deletePortfolio(slug);
      refreshPublished();
    }
  };

  const handleCopySlug = (slug: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const url = getPublicPortfolioUrl(slug);
    navigator.clipboard.writeText(url);
    setCopiedSlug(slug);
    setTimeout(() => setCopiedSlug(null), 2000);
  };

  const publishedList = Object.values(publishedPortfolios);

  const scrollToTemplates = () => {
    const el = document.getElementById('templates-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#FAFAFA] flex flex-col font-sans selection:bg-white/20 selection:text-white relative overflow-x-hidden">
      {/* Precision Background Grid Texture */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.4] bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:32px_32px]" />

      {/* -------------------------------------------------------------------- */}
      {/* Top Architectural Navigation Bar                                     */}
      {/* -------------------------------------------------------------------- */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0A0A0A]/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo & Tagline */}
          <div className="flex items-center gap-4">
            <Logo size={26} />
            <span className="hidden md:inline-block text-[11px] font-mono uppercase tracking-widest text-neutral-400 pl-4 border-l border-white/10">
              Your identity. Your creativity. Your portfolio.
            </span>
          </div>

          {/* Navigation Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={scrollToTemplates}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-mono tracking-wider text-neutral-300 hover:text-white hover:bg-white/[0.04] transition"
            >
              <span>TEMPLATES</span>
            </button>

            {publishedList.length > 0 && (
              <button
                onClick={() => {
                  refreshPublished();
                  setShowMySitesModal(true);
                }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-mono text-neutral-200 bg-white/[0.04] border border-white/10 hover:bg-white/[0.08] hover:border-white/20 transition"
              >
                <Globe className="w-3.5 h-3.5 text-neutral-300" />
                <span>MY PORTFOLIOS ({publishedList.length})</span>
              </button>
            )}

            <button
              onClick={onStartCreating}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#FAFAFA] hover:bg-neutral-200 text-[#0A0A0A] text-xs font-semibold tracking-wide transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md hover:shadow-white/10 active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A]"
            >
              <span>Create Your Portfolio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* -------------------------------------------------------------------- */}
      {/* Hero Section                                                         */}
      {/* -------------------------------------------------------------------- */}
      <section className="relative pt-20 pb-20 md:pt-28 md:pb-28 px-4 sm:px-6 lg:px-8 border-b border-white/10 overflow-hidden">
        <div className="max-w-6xl mx-auto space-y-10 text-center relative z-10">
          {/* Status Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/15 bg-white/[0.02] text-neutral-300 text-xs font-mono tracking-wide">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>AI PORTFOLIO GENERATOR &bull; ZERO CODING &bull; PRIVATE</span>
          </div>

          {/* Core Headline */}
          <div className="space-y-4 max-w-4xl mx-auto">
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[1.08]">
              Your work deserves a masterpiece.
            </h1>
            <p className="text-base sm:text-xl text-neutral-400 max-w-2xl mx-auto leading-relaxed">
              Create, customise and publish a professional portfolio that reflects who you are.
            </p>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <button
              onClick={onStartCreating}
              className="w-full sm:w-auto px-7 py-3.5 rounded-md bg-[#FAFAFA] hover:bg-neutral-200 text-[#0A0A0A] text-sm font-semibold tracking-wide transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg hover:shadow-white/10 active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A] flex items-center justify-center gap-2"
            >
              <span>Create Your Portfolio</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={scrollToTemplates}
              className="w-full sm:w-auto px-6 py-3.5 rounded-md bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-neutral-200 hover:text-white text-sm font-mono tracking-wider transition flex items-center justify-center gap-2"
            >
              <span>Explore Templates</span>
              <ArrowUpRight className="w-4 h-4 text-neutral-400" />
            </button>
          </div>

          {/* ------------------------------------------------------------------ */}
          {/* Hero Interface Showcase (Watermelon UI Tech Frame)                 */}
          {/* ------------------------------------------------------------------ */}
          <div className="pt-10 max-w-5xl mx-auto">
            <div className="relative border border-white/15 bg-black/60 rounded-xl overflow-hidden shadow-2xl backdrop-blur-md">
              <CornerAccents />

              {/* Technical Browser Header Bar */}
              <div className="h-11 border-b border-white/10 bg-white/[0.02] flex items-center px-4 md:px-6 justify-between">
                {/* Traffic dots */}
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-white/20" />
                  <div className="w-2.5 h-2.5 rounded-full bg-white/20" />
                  <div className="w-2.5 h-2.5 rounded-full bg-white/20" />
                </div>

                {/* Monospace Tech URL Bar */}
                <div className="px-4 py-1 rounded border border-white/10 bg-white/[0.02] text-neutral-400 text-[11px] font-mono tracking-widest uppercase max-w-xs md:max-w-md w-full text-center truncate">
                  artistic.design/p/mohamed-rafeek
                </div>

                {/* Status indicator */}
                <div className="text-[10px] font-mono text-emerald-400 flex items-center gap-1.5 uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span className="hidden sm:inline">LIVE</span>
                </div>
              </div>

              {/* Real Portfolio Workspace Snapshot */}
              <div className="p-4 sm:p-8 bg-[#0A0A0A]/90 text-left grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                {/* Left: Extracted Profile Information Snapshot */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg bg-neutral-800 border border-white/10 flex items-center justify-center font-mono font-bold text-base text-white">
                      MR
                    </div>
                    <div>
                      <h4 className="font-semibold text-white text-base">Mohamed Rafeek</h4>
                      <p className="text-xs text-neutral-400 font-mono">Senior Full Stack & AI Engineer</p>
                    </div>
                  </div>

                  <p className="text-xs text-neutral-400 leading-relaxed">
                    Automated resume parsing extracts title, executive bio, work history, and skills directly into a responsive, live portfolio layout.
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {['React', 'TypeScript', 'Node.js', 'Go', 'Microservices', 'GraphQL'].map(tag => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded border border-white/10 bg-white/[0.03] text-[10px] font-mono text-neutral-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="pt-2 flex items-center gap-3 text-xs font-mono text-neutral-400">
                    <span className="text-emerald-400">&bull; 100% Client-Side</span>
                    <span>&bull; Zero Server Retention</span>
                  </div>
                </div>

                {/* Right: Live Miniature Template Artwork Frame */}
                <div className="lg:col-span-7 h-64 sm:h-72 rounded-lg border border-white/10 bg-black/40 overflow-hidden relative p-1">
                  <TemplateArtPreview templateId="modern" isExpanded={false} />
                  <div className="absolute bottom-3 right-3 z-20">
                    <button
                      onClick={() => onPreviewSample('modern')}
                      className="px-3 py-1.5 rounded bg-black/80 hover:bg-black border border-white/20 text-white text-[11px] font-mono tracking-wider flex items-center gap-1.5 shadow-md backdrop-blur-md transition"
                    >
                      <Eye className="w-3 h-3 text-neutral-300" />
                      <span>LIVE PREVIEW</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------------- */}
      {/* Bento Grid Feature Showcase                                          */}
      {/* -------------------------------------------------------------------- */}
      <section className="py-20 md:py-28 px-4 sm:px-6 lg:px-8 border-b border-white/10 relative">
        <div className="max-w-6xl mx-auto space-y-12">
          {/* Section Header */}
          <div className="space-y-3">
            <div className="text-xs font-mono uppercase tracking-widest text-neutral-400">
              {'//'} 01 ARCHITECTURE & CAPABILITIES
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white">
              Engineered for creative autonomy.
            </h2>
            <p className="text-sm text-neutral-400 max-w-xl">
              From raw resume files to high-performance web portfolios with zero backend tracking or complex setups.
            </p>
          </div>

          {/* Bento Grid (Watermelon UI Inspired Technical Cards) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Bento Card 1: Resume Parser (Spans 2 columns on md) */}
            <div className="md:col-span-2 relative p-6 sm:p-8 rounded-xl border border-white/10 bg-black/40 backdrop-blur-md group hover:bg-white/[0.02] transition-colors duration-300 overflow-hidden flex flex-col justify-between">
              <CornerAccents />
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="p-2 rounded border border-white/10 bg-white/[0.03]">
                    <FileText className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-[10px] font-mono tracking-widest uppercase text-neutral-400">
                    PARSING_ENGINE
                  </span>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white tracking-tight">
                    Intelligent Document Ingestion
                  </h3>
                  <p className="text-xs sm:text-sm text-neutral-400 mt-1 max-w-lg leading-relaxed">
                    Drop your PDF, DOCX, or TXT resume. Our client-side parser extracts experience, projects, skills, education, and credentials into structured editable fields automatically.
                  </p>
                </div>
              </div>

              {/* Technical Code Representation */}
              <div className="mt-6 p-4 rounded border border-white/10 bg-white/[0.01] font-mono text-[11px] text-neutral-400 space-y-1.5">
                <div className="text-neutral-400">{'// Automatic extraction schema'}</div>
                <div className="text-neutral-200">
                  <span className="text-neutral-400">const</span> portfolio = extractDocument(file) &rarr;{' '}
                  <span className="text-emerald-400">200 OK</span>
                </div>
                <div className="text-[10px] text-neutral-400">
                  {'{ name, title, experience[], projects[], skills[], education[] }'}
                </div>
              </div>
            </div>

            {/* Bento Card 2: 100% Client-Side Privacy */}
            <div className="relative p-6 sm:p-8 rounded-xl border border-white/10 bg-black/40 backdrop-blur-md group hover:bg-white/[0.02] transition-colors duration-300 overflow-hidden flex flex-col justify-between">
              <CornerAccents />
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="p-2 rounded border border-white/10 bg-white/[0.03]">
                    <ShieldCheck className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-[10px] font-mono tracking-widest uppercase text-neutral-400">
                    PRIVACY_FIRST
                  </span>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white tracking-tight">
                    100% Client-Side Privacy
                  </h3>
                  <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                    Zero database tracking. Your resumes and documents are parsed directly inside your browser without uploading to external corporate databases.
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs font-mono text-neutral-400">
                <span>LOCAL_STORAGE</span>
                <span className="text-emerald-400">ENCRYPTED/PRIVATE</span>
              </div>
            </div>

            {/* Bento Card 3: 5 Curated Archetypes */}
            <div className="relative p-6 sm:p-8 rounded-xl border border-white/10 bg-black/40 backdrop-blur-md group hover:bg-white/[0.02] transition-colors duration-300 overflow-hidden flex flex-col justify-between">
              <CornerAccents />
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="p-2 rounded border border-white/10 bg-white/[0.03]">
                    <Layers className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-[10px] font-mono tracking-widest uppercase text-neutral-400">
                    5 ARCHETYPES
                  </span>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white tracking-tight">
                    Curated Aesthetics
                  </h3>
                  <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                    Switch freely between Minimal, Modern, Developer, Creative, and Professional layouts with instantaneous data remapping.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-1">
                {['Minimal', 'Modern', 'Developer', 'Creative', 'Professional'].map(t => (
                  <span
                    key={t}
                    className="px-2 py-0.5 rounded border border-white/10 bg-white/[0.03] text-[10px] font-mono text-neutral-300"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Bento Card 4: Instant Custom Vanity URLs (Spans 2 columns on md) */}
            <div className="md:col-span-2 relative p-6 sm:p-8 rounded-xl border border-white/10 bg-black/40 backdrop-blur-md group hover:bg-white/[0.02] transition-colors duration-300 overflow-hidden flex flex-col justify-between">
              <CornerAccents />
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="p-2 rounded border border-white/10 bg-white/[0.03]">
                    <Globe className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-[10px] font-mono tracking-widest uppercase text-neutral-400">
                    VANITY_URLS
                  </span>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white tracking-tight">
                    Instant Custom Vanity Publishing
                  </h3>
                  <p className="text-xs sm:text-sm text-neutral-400 mt-1 max-w-lg leading-relaxed">
                    Claim your personalized URL slug like <code className="text-white font-mono bg-white/10 px-1.5 py-0.5 rounded">/p/alex-chen</code>. Share your portfolio anywhere with zero account creation friction.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between p-3 rounded border border-white/10 bg-white/[0.02]">
                <span className="text-xs font-mono text-neutral-300">
                  https://artistic.design/p/<span className="text-white font-bold">your-name</span>
                </span>
                <span className="text-[10px] font-mono uppercase text-emerald-400">READY</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------------- */}
      {/* Curated Template Showcase Section                                    */}
      {/* -------------------------------------------------------------------- */}
      <section id="templates-section" className="py-20 md:py-28 px-4 sm:px-6 lg:px-8 border-b border-white/10">
        <div className="max-w-6xl mx-auto space-y-12">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-3">
              <div className="text-xs font-mono uppercase tracking-widest text-neutral-400">
                {'//'} 02 TEMPLATE SHOWCASE
              </div>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white">
                Bespoke Design Templates
              </h2>
              <p className="text-sm text-neutral-400 max-w-lg">
                Crafted for distinct professions, aesthetics, and career stages.
              </p>
            </div>

            <button
              onClick={onStartCreating}
              className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-neutral-300 hover:text-white transition"
            >
              <span>BUILD YOUR PORTFOLIO NOW</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Template Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {TEMPLATES_LIST.map((tmpl, idx) => {
              return (
                <div
                  key={tmpl.id}
                  className="relative p-5 rounded-xl border border-white/10 hover:border-white/20 bg-black/40 backdrop-blur-md transition-all duration-300 flex flex-col justify-between overflow-hidden shadow-lg"
                >
                  <CornerAccents />

                  <div className="space-y-4">
                    {/* Header line with template code and badge */}
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono tracking-widest uppercase text-neutral-400">
                        TMPL_0{idx + 1}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-white/10 bg-white/[0.03] text-neutral-300">
                        {tmpl.badge}
                      </span>
                    </div>

                    {/* Miniature Artwork Thumbnail */}
                    <div className="h-44 rounded border border-white/10 bg-black/60 overflow-hidden relative p-1">
                      <TemplateArtPreview templateId={tmpl.id} isExpanded={false} />
                    </div>

                    {/* Template details */}
                    <div>
                      <h3 className="text-lg font-bold text-white tracking-tight">{tmpl.name}</h3>
                      <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                        {tmpl.description}
                      </p>
                    </div>

                    <div className="p-2.5 rounded border border-white/5 bg-white/[0.02] text-[11px] text-neutral-400">
                      <span className="text-neutral-300 font-semibold">Ideal for: </span>
                      {tmpl.idealFor}
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="pt-4 flex items-center gap-2">
                    <button
                      onClick={() => onPreviewSample(tmpl.id)}
                      className="w-full py-2 rounded border border-white/15 bg-white/[0.04] hover:bg-white hover:text-black text-neutral-200 text-xs font-mono tracking-wider transition flex items-center justify-center gap-1.5"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>LIVE PREVIEW</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------------- */}
      {/* How It Works (4-Step Workflow Sequence)                              */}
      {/* -------------------------------------------------------------------- */}
      <section className="py-20 md:py-28 px-4 sm:px-6 lg:px-8 border-b border-white/10">
        <div className="max-w-6xl mx-auto space-y-12">
          {/* Section Header */}
          <div className="space-y-3">
            <div className="text-xs font-mono uppercase tracking-widest text-neutral-400">
              {'//'} 03 STREAMLINED WORKFLOW
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white">
              How It Works
            </h2>
            <p className="text-sm text-neutral-400 max-w-xl">
              From raw resume to a published web portfolio in four simple steps.
            </p>
          </div>

          {/* 4 Steps Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Step 1 */}
            <div className="relative p-6 rounded-xl border border-white/10 bg-black/40 backdrop-blur-md space-y-4">
              <CornerAccents />
              <div className="text-xs font-mono text-neutral-400 uppercase tracking-widest">
                // STEP_01
              </div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Upload Resume / Enter Details
              </h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Drag and drop your PDF or DOCX file, or test immediately with our pre-built sample profiles.
              </p>
            </div>

            {/* Step 2 */}
            <div className="relative p-6 rounded-xl border border-white/10 bg-black/40 backdrop-blur-md space-y-4">
              <CornerAccents />
              <div className="text-xs font-mono text-neutral-400 uppercase tracking-widest">
                // STEP_02
              </div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Choose Preferred Template
              </h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Browse our interactive Throw Deck card stack and select an aesthetic that aligns with your identity.
              </p>
            </div>

            {/* Step 3 */}
            <div className="relative p-6 rounded-xl border border-white/10 bg-black/40 backdrop-blur-md space-y-4">
              <CornerAccents />
              <div className="text-xs font-mono text-neutral-400 uppercase tracking-widest">
                // STEP_03
              </div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Customise Portfolio
              </h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Refine parsed biography, career history, highlighted skills, custom links, and upload your portrait.
              </p>
            </div>

            {/* Step 4 */}
            <div className="relative p-6 rounded-xl border border-white/10 bg-black/40 backdrop-blur-md space-y-4">
              <CornerAccents />
              <div className="text-xs font-mono text-neutral-400 uppercase tracking-widest">
                // STEP_04
              </div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Preview and Publish
              </h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Verify across desktop, tablet, and mobile viewports, then publish directly to your custom vanity link.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------------- */}
      {/* Bottom Call to Action                                                */}
      {/* -------------------------------------------------------------------- */}
      <section className="py-20 md:py-28 px-4 sm:px-6 lg:px-8 border-b border-white/10 bg-white/[0.01]">
        <div className="max-w-4xl mx-auto p-8 sm:p-14 rounded-xl border border-white/15 bg-black/60 backdrop-blur-md text-center space-y-6 relative overflow-hidden">
          <CornerAccents />
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-white">
            Ready to build your signature portfolio?
          </h2>
          <p className="text-sm sm:text-base text-neutral-400 max-w-lg mx-auto">
            Zero account sign-up. 100% private in-browser generation. Live in 60 seconds.
          </p>
          <div className="pt-2">
            <button
              onClick={onStartCreating}
              className="px-8 py-3.5 rounded-md bg-[#FAFAFA] hover:bg-neutral-200 text-[#0A0A0A] text-sm font-semibold tracking-wide transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg hover:shadow-white/10 active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A] inline-flex items-center gap-2"
            >
              <span>Create Your Portfolio</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------------- */}
      {/* Technical Multi-Column Minimal Footer (Watermelon UI Inspired)       */}
      {/* -------------------------------------------------------------------- */}
      <footer className="relative bg-[#0A0A0A] text-neutral-400 font-mono text-xs border-t border-white/10 mt-auto overflow-hidden">
        <Crosshair position="top-left" />
        <Crosshair position="top-right" />
        <Crosshair position="bottom-left" />
        <Crosshair position="bottom-right" />

        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-16 space-y-12">
          {/* Top Row: Brand & Columns */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
            {/* Brand Column (2 cols) */}
            <div className="md:col-span-2 space-y-4">
              <Logo size={28} />
              <p className="text-neutral-400 text-xs font-sans max-w-sm leading-relaxed">
                Artistic is an automated portfolio-building platform for creators, engineers, and visionaries. Transform structured resume data into responsive web portfolios.
              </p>
              <div className="text-[11px] text-neutral-400 pt-1">
                Your identity. Your creativity. Your portfolio.
              </div>
            </div>

            {/* Navigation Column */}
            <div className="space-y-3">
              <div className="text-white text-xs font-semibold tracking-wider">
                {'//'} NAVIGATION
              </div>
              <ul className="space-y-2 text-neutral-400 text-xs">
                <li>
                  <button onClick={onStartCreating} className="hover:text-white transition">
                    Create Portfolio
                  </button>
                </li>
                <li>
                  <button onClick={scrollToTemplates} className="hover:text-white transition">
                    Template Gallery
                  </button>
                </li>
                {publishedList.length > 0 && (
                  <li>
                    <button
                      onClick={() => {
                        refreshPublished();
                        setShowMySitesModal(true);
                      }}
                      className="hover:text-white transition"
                    >
                      My Portfolios
                    </button>
                  </li>
                )}
              </ul>
            </div>

            {/* Templates Column */}
            <div className="space-y-3">
              <div className="text-white text-xs font-semibold tracking-wider">
                {'//'} TEMPLATES
              </div>
              <ul className="space-y-2 text-neutral-400 text-xs">
                <li>
                  <button onClick={() => onPreviewSample('minimal')} className="hover:text-white transition">
                    Minimal Editorial
                  </button>
                </li>
                <li>
                  <button onClick={() => onPreviewSample('modern')} className="hover:text-white transition">
                    Modern SaaS
                  </button>
                </li>
                <li>
                  <button onClick={() => onPreviewSample('developer')} className="hover:text-white transition">
                    Developer Terminal
                  </button>
                </li>
                <li>
                  <button onClick={() => onPreviewSample('creative')} className="hover:text-white transition">
                    Creative Atelier
                  </button>
                </li>
                <li>
                  <button onClick={() => onPreviewSample('professional')} className="hover:text-white transition">
                    Professional KPI
                  </button>
                </li>
              </ul>
            </div>

            {/* Architecture Column */}
            <div className="space-y-3">
              <div className="text-white text-xs font-semibold tracking-wider">
                {'//'} ARCHITECTURE
              </div>
              <ul className="space-y-2 text-neutral-400 text-xs font-mono">
                <li>Zero-Retention Parser</li>
                <li>Local In-Memory Engine</li>
                <li>Kokonut UI Physics</li>
                <li>Watermelon UI Foundation</li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar: Copyright & System Status */}
          <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-neutral-400">
            <div>
              &copy; {new Date().getFullYear()} Artistic. All rights reserved.
            </div>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                SYSTEM OPERATIONAL
              </span>
              <span>&bull;</span>
              <span>VERSION 2.4.0</span>
            </div>
          </div>
        </div>
      </footer>

      {/* -------------------------------------------------------------------- */}
      {/* Dashboard Modal: My Published Portfolios Workspace Manager          */}
      {/* -------------------------------------------------------------------- */}
      {showMySitesModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in font-sans">
          <div className="relative bg-[#141414] border border-white/15 rounded-xl max-w-lg w-full p-6 sm:p-7 space-y-6 shadow-2xl overflow-hidden">
            <CornerAccents />

            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5">
                <LogoIcon size={20} />
                <div>
                  <h3 className="text-white font-bold text-base tracking-tight">
                    My Portfolios
                  </h3>
                  <p className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider">
                    LOCAL REPOSITORY ({publishedList.length})
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowMySitesModal(false)}
                className="w-7 h-7 rounded border border-white/10 flex items-center justify-center text-neutral-400 hover:text-white hover:bg-white/[0.05] text-xs font-mono transition"
                aria-label="Close"
              >
                &times;
              </button>
            </div>

            {/* Content List */}
            {publishedList.length === 0 ? (
              <div className="text-center py-10 space-y-2">
                <p className="text-xs text-neutral-400 font-mono">
                  No portfolios generated yet.
                </p>
                <button
                  onClick={() => {
                    setShowMySitesModal(false);
                    onStartCreating();
                  }}
                  className="text-xs text-white font-semibold underline underline-offset-4 hover:text-neutral-300"
                >
                  Create your first portfolio
                </button>
              </div>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {publishedList.map(item => (
                  <div
                    key={item.slug}
                    onClick={() => {
                      setShowMySitesModal(false);
                      onViewPublished(item.slug);
                    }}
                    className="relative p-3.5 rounded-lg border border-white/10 bg-white/[0.02] hover:border-white/25 hover:bg-white/[0.05] transition flex items-center justify-between cursor-pointer group overflow-hidden"
                  >
                    <CornerAccents />
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-white text-xs group-hover:text-white transition">
                          {item.name || 'Untitled Portfolio'}
                        </h4>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-white/10 bg-white/[0.03] text-neutral-300 uppercase">
                          {item.selectedTemplate}
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-400 font-mono">
                        /p/{item.slug}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {/* Copy Link Button */}
                      <button
                        onClick={e => handleCopySlug(item.slug, e)}
                        className="p-1.5 rounded border border-white/10 bg-white/[0.02] hover:bg-white/[0.08] text-neutral-300 hover:text-white transition"
                        title="Copy vanity link"
                      >
                        {copiedSlug === item.slug ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>

                      {/* Edit Button */}
                      {onEditPortfolio && (
                        <button
                          onClick={e => {
                            e.stopPropagation();
                            setShowMySitesModal(false);
                            onEditPortfolio(item);
                          }}
                          className="px-2.5 py-1.5 rounded border border-white/10 bg-white/[0.04] hover:bg-white/[0.1] text-xs font-mono text-neutral-200 transition"
                        >
                          EDIT
                        </button>
                      )}

                      {/* Delete Button */}
                      <button
                        onClick={e => handleDelete(item.slug, e)}
                        className="p-1.5 rounded border border-red-500/20 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 transition"
                        title="Delete portfolio"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Footer */}
            <div className="pt-2 flex items-center justify-between border-t border-white/10">
              <button
                onClick={() => {
                  setShowMySitesModal(false);
                  onStartCreating();
                }}
                className="text-xs font-mono text-neutral-300 hover:text-white transition flex items-center gap-1"
              >
                <span>+ NEW PORTFOLIO</span>
              </button>

              <button
                onClick={() => setShowMySitesModal(false)}
                className="px-4 py-1.5 rounded border border-white/10 bg-white/[0.05] hover:bg-white/[0.1] text-xs font-mono text-neutral-300 transition"
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
