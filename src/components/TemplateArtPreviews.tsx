'use client';

import React from 'react';
import { TemplateType } from '../types/portfolio';
import {
  Sparkles,
  Terminal,
  Layers,
  Briefcase,
  Code2,
  ExternalLink,
  Github,
  Star,
  GitBranch,
  ShieldCheck,
  Award,
  ArrowUpRight,
  TrendingUp,
  Cpu,
  Palette,
  CheckCircle2,
  MapPin,
  Mail,
  Linkedin
} from 'lucide-react';

interface TemplateArtProps {
  templateId: TemplateType;
  isExpanded?: boolean;
}

export const TemplateArtPreview: React.FC<TemplateArtProps> = ({ templateId, isExpanded = false }) => {
  switch (templateId) {
    case 'minimal':
      return <MinimalArtPreview isExpanded={isExpanded} />;
    case 'modern':
      return <ModernArtPreview isExpanded={isExpanded} />;
    case 'developer':
      return <DeveloperArtPreview isExpanded={isExpanded} />;
    case 'creative':
      return <CreativeArtPreview isExpanded={isExpanded} />;
    case 'professional':
      return <ProfessionalArtPreview isExpanded={isExpanded} />;
    default:
      return <ModernArtPreview isExpanded={isExpanded} />;
  }
};

/* -------------------------------------------------------------------------- */
/* 1. Minimal: Clean Swiss Editorial & Quiet Luxury (Authentic Light Theme)   */
/* -------------------------------------------------------------------------- */
function MinimalArtPreview({ isExpanded }: { isExpanded: boolean }) {
  return (
    <div className="relative w-full h-full bg-[#fafafa] text-zinc-900 flex flex-col justify-between p-3.5 sm:p-4 select-none overflow-hidden font-sans border border-zinc-200/90 rounded-xl shadow-inner">
      {/* Top clean Swiss header */}
      <div className="flex items-center justify-between border-b border-zinc-200/80 pb-2">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-zinc-900" />
          <span className="text-[11px] font-semibold tracking-tight text-zinc-900">
            Alex Turner
          </span>
        </div>
        <div className="flex items-center gap-2.5 text-[9px] text-zinc-600 font-medium">
          <span className="hidden sm:inline">About</span>
          <span>Projects</span>
          <span className="px-2.5 py-0.5 rounded-full bg-zinc-900 text-white text-[8px] font-semibold">
            Contact
          </span>
        </div>
      </div>

      {/* Main content body */}
      <div className="space-y-2.5 py-1 flex-1 flex flex-col justify-center">
        <div>
          <span className="text-[8px] font-mono uppercase tracking-widest text-zinc-400 font-semibold block">
            Personal Portfolio • Swiss Editorial
          </span>
          <h4 className="text-xs sm:text-sm font-bold tracking-tight text-zinc-950 mt-0.5">
            Staff Product Designer & Writer
          </h4>
          <p className="text-[10px] text-zinc-600 leading-snug line-clamp-2 mt-0.5">
            Crafting minimal, distraction-free digital interfaces and thoughtful design systems.
          </p>
        </div>

        {/* Skill tags — authentic rounded-full white pills with zinc borders */}
        <div className="space-y-1">
          <span className="text-[8px] font-mono uppercase tracking-wider text-zinc-400 block">Skills</span>
          <div className="flex flex-wrap gap-1">
            {['Design Systems', 'TypeScript', 'Typography', 'Swiss UI'].map((skill) => (
              <span
                key={skill}
                className="text-[8px] font-medium px-2 py-0.5 rounded-full bg-white text-zinc-800 border border-zinc-200 shadow-xs"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Project snippet row */}
        <div className="rounded-lg border border-zinc-200 bg-white p-2 space-y-0.5 shadow-xs">
          <div className="flex items-center justify-between text-[10px]">
            <span className="font-semibold text-zinc-900 truncate">
              01 / Monolith Interface System
            </span>
            <ArrowUpRight className="w-3 h-3 text-zinc-500 shrink-0" />
          </div>
          <p className="text-[9px] text-zinc-500 truncate">
            Zero-noise component library used across 30+ production apps.
          </p>
        </div>
      </div>

      {/* Footer subtle brand */}
      <div className="flex items-center justify-between text-[8px] text-zinc-400 pt-1 border-t border-zinc-200/80 font-mono">
        <span className="font-semibold text-zinc-600">MINIMAL • 01</span>
        <span>SWISS EDITORIAL</span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Modern: Dark SaaS, Ambient Glow, Glassmorphic Bento                     */
/* -------------------------------------------------------------------------- */
function ModernArtPreview({ isExpanded }: { isExpanded: boolean }) {
  return (
    <div className="relative w-full h-full bg-[#090d16] text-slate-100 flex flex-col justify-between p-3.5 sm:p-4 select-none overflow-hidden font-sans rounded-xl border border-indigo-500/20 shadow-inner">
      {/* Ambient background glow */}
      <div className="absolute -top-12 -right-12 w-36 h-36 bg-indigo-500/20 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-purple-500/15 rounded-full blur-2xl pointer-events-none" />

      {/* Header with glass pill */}
      <div className="relative z-10 flex items-center justify-between border-b border-white/[0.08] pb-2">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-md bg-gradient-to-tr from-indigo-500 to-purple-500 shadow-xs" />
          <span className="text-[11px] font-bold tracking-tight text-white">
            Mohamed Rafeek
          </span>
        </div>
        <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[8px] font-semibold">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>Available</span>
        </div>
      </div>

      {/* Main hero & bento */}
      <div className="relative z-10 space-y-2 py-1 flex-1 flex flex-col justify-center">
        <div>
          <span className="text-[8px] font-mono uppercase tracking-widest text-indigo-400 font-bold block">
            Contemporary SaaS • Ambient Glow
          </span>
          <h4 className="text-xs sm:text-sm font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-200 to-purple-300 mt-0.5">
            Full Stack & AI Engineer
          </h4>
          <p className="text-[10px] text-slate-400 line-clamp-2 mt-0.5">
            Architecting high-concurrency microservices, realtime apps, and LLM devtools.
          </p>
        </div>

        {/* Bento grid preview */}
        <div className="grid grid-cols-2 gap-1.5">
          <div className="p-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] backdrop-blur-xs space-y-1">
            <span className="text-[8px] text-indigo-300 font-mono block">Tech Stack</span>
            <div className="flex flex-wrap gap-1">
              <span className="text-[8px] font-semibold text-white bg-indigo-600/40 px-1.5 py-0.2 rounded">Next.js</span>
              <span className="text-[8px] font-semibold text-slate-300 bg-white/[0.06] px-1.5 py-0.2 rounded">Go</span>
              <span className="text-[8px] font-semibold text-slate-300 bg-white/[0.06] px-1.5 py-0.2 rounded">Python</span>
            </div>
          </div>

          <div className="p-1.5 rounded-lg bg-indigo-950/40 border border-indigo-500/30 backdrop-blur-xs space-y-0.5">
            <span className="text-[8px] text-purple-300 font-mono block">Featured Work</span>
            <span className="text-[9px] font-bold text-white block truncate">Veloce Cloud</span>
            <span className="text-[8px] text-indigo-200 block truncate">120k+ Developers</span>
          </div>
        </div>
      </div>

      {/* Bottom status */}
      <div className="relative z-10 flex items-center justify-between text-[8px] text-slate-500 pt-1 border-t border-white/[0.08] font-mono">
        <span className="text-indigo-400 font-semibold">MODERN • 02</span>
        <span>GLASSMORPHISM</span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Developer: Hacker CLI Terminal & GitHub Commits                         */
/* -------------------------------------------------------------------------- */
function DeveloperArtPreview({ isExpanded }: { isExpanded: boolean }) {
  return (
    <div className="relative w-full h-full bg-[#0d1117] text-[#c9d1d9] flex flex-col justify-between p-3.5 sm:p-4 select-none overflow-hidden font-mono rounded-xl border border-[#30363d] shadow-inner">
      {/* Terminal window header */}
      <div className="flex items-center justify-between border-b border-[#30363d] pb-2">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
          <span className="text-[9px] text-[#8b949e] ml-1.5 truncate">
            ~/portfolio/cli.sh
          </span>
        </div>
        <Code2 className="w-3.5 h-3.5 text-emerald-400" />
      </div>

      {/* Terminal content */}
      <div className="space-y-2 py-1 flex-1 flex flex-col justify-center text-[9px]">
        <div className="space-y-0.5 bg-[#161b22] p-2 rounded border border-[#30363d]/80 text-[#8b949e]">
          <p className="text-emerald-400 flex items-center gap-1 font-bold">
            <span className="text-slate-500">❯</span> whoami --details
          </p>
          <p className="text-white font-semibold text-[10px]">
            Systems Architect & Backend Lead
          </p>
          <p className="text-[8px] text-[#8b949e] truncate">
            Distributed Systems • Rust • Kubernetes • eBPF
          </p>
        </div>

        {/* GitHub Repository Card */}
        <div className="rounded border border-[#30363d] bg-[#0d1117] p-2 space-y-1">
          <div className="flex items-center justify-between text-[9px]">
            <span className="text-[#58a6ff] font-semibold flex items-center gap-1 truncate">
              <Github className="w-3 h-3 text-slate-400" />
              <span>kv-cache-engine</span>
            </span>
            <span className="text-[8px] text-[#8b949e] flex items-center gap-0.5">
              <Star className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />
              <span>540</span>
            </span>
          </div>
          <p className="text-[8px] text-[#8b949e] truncate">
            Ultra low-latency ring buffer store in Go.
          </p>
          <div className="flex items-center gap-2.5 pt-0.5 text-[8px] text-[#8b949e]">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#3178c6]" />
              <span>Go</span>
            </span>
            <span className="flex items-center gap-1">
              <GitBranch className="w-2.5 h-2.5 text-emerald-400" />
              <span>main • 98 commits</span>
            </span>
          </div>
        </div>
      </div>

      {/* Terminal footer */}
      <div className="flex items-center justify-between text-[8px] text-[#8b949e] pt-1 border-t border-[#30363d]">
        <span className="text-emerald-400 font-semibold">DEVELOPER • 03</span>
        <span>exit 0</span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Creative: Visual & Bold Editorial, Warm Amber Lighting                  */
/* -------------------------------------------------------------------------- */
function CreativeArtPreview({ isExpanded }: { isExpanded: boolean }) {
  return (
    <div className="relative w-full h-full bg-[#121118] text-[#f4efe6] flex flex-col justify-between p-3.5 sm:p-4 select-none overflow-hidden font-sans rounded-xl border border-amber-500/20 shadow-inner">
      {/* Warm ambient lighting */}
      <div className="absolute top-0 right-0 w-36 h-36 bg-amber-500/15 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-rose-600/10 rounded-full blur-2xl pointer-events-none" />

      {/* Editorial top header */}
      <div className="relative z-10 flex items-center justify-between border-b border-amber-500/20 pb-2">
        <span className="text-[11px] font-serif font-bold tracking-wider text-amber-200">
          ELENA VANCE
        </span>
        <span className="text-[8px] font-mono tracking-widest text-amber-400 uppercase px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/25">
          ATELIER
        </span>
      </div>

      {/* Editorial showcase body */}
      <div className="relative z-10 space-y-2 py-1 flex-1 flex flex-col justify-center">
        <div>
          <span className="text-[8px] font-mono uppercase tracking-widest text-amber-400 font-semibold block">
            Visual & Bold • Curated
          </span>
          <h4 className="text-xs sm:text-sm font-serif italic text-white font-bold leading-tight mt-0.5">
            Creative Technologist & Art Director
          </h4>
          <p className="text-[9px] text-amber-200/70 line-clamp-2 mt-0.5">
            Sculpting digital spaces through generative aesthetics, motion typography, and sensory UI.
          </p>
        </div>

        {/* Visual gallery card mockup */}
        <div className="relative overflow-hidden rounded-lg border border-amber-500/30 bg-gradient-to-tr from-amber-950/60 via-stone-900 to-orange-950/40 p-2 space-y-0.5">
          <div className="flex items-center justify-between text-[9px]">
            <span className="font-serif font-bold text-amber-200">
              Selected Works: Lumina
            </span>
            <Palette className="w-3 h-3 text-amber-400" />
          </div>
          <p className="text-[8px] text-amber-300/80 truncate">
            Interactive light installation featured in Milan Design Week.
          </p>
        </div>
      </div>

      {/* Bottom imprint */}
      <div className="relative z-10 flex items-center justify-between text-[8px] text-amber-400/60 pt-1 border-t border-amber-500/20 font-mono">
        <span className="text-amber-400 font-semibold">CREATIVE • 04</span>
        <span>EXPRESSIVE SERIF</span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Professional: Executive Corporate & KPI Metrics (Authentic Slate Theme)  */
/* -------------------------------------------------------------------------- */
function ProfessionalArtPreview({ isExpanded }: { isExpanded: boolean }) {
  return (
    <div className="relative w-full h-full bg-[#f8fafc] text-slate-800 flex flex-col justify-between p-3.5 sm:p-4 select-none overflow-hidden font-sans rounded-xl border border-slate-200/90 shadow-inner">
      {/* Header with Executive Brand & Connect button */}
      <div className="relative z-10 flex items-center justify-between border-b border-slate-200 pb-2">
        <div className="flex items-center gap-1.5">
          <Briefcase className="w-3.5 h-3.5 text-blue-700" />
          <span className="text-[11px] font-bold text-slate-900 tracking-tight">
            David Sterling
          </span>
        </div>
        <span className="px-2 py-0.5 rounded-md bg-slate-900 text-white text-[8px] font-semibold shadow-xs">
          Connect Directly
        </span>
      </div>

      {/* Main executive content container */}
      <div className="relative z-10 space-y-2 py-1 flex-1 flex flex-col justify-center">
        {/* Verified Profile Header */}
        <div className="space-y-0.5">
          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 border border-blue-200/60 text-blue-700 text-[8px] font-bold uppercase tracking-wider">
            <ShieldCheck className="w-2.5 h-2.5 text-blue-700" />
            <span>Verified Candidate Profile</span>
          </div>
          <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 tracking-tight mt-0.5">
            VP of Engineering & Strategy
          </h4>
          <p className="text-[9px] text-slate-600 line-clamp-2">
            Scaling enterprise cloud platforms, 120+ person divisions, and AI data systems.
          </p>
        </div>

        {/* Executive KPI metrics grid — matching real ProfessionalTemplate */}
        <div className="grid grid-cols-3 gap-1 text-center">
          <div className="p-1 rounded-lg bg-white border border-slate-200/80 shadow-xs">
            <span className="text-[11px] font-extrabold text-slate-900 block leading-tight">14+</span>
            <span className="text-[7px] text-slate-500 uppercase font-semibold">Yrs Exp</span>
          </div>
          <div className="p-1 rounded-lg bg-white border border-slate-200/80 shadow-xs">
            <span className="text-[11px] font-extrabold text-blue-700 block leading-tight">120+</span>
            <span className="text-[7px] text-slate-500 uppercase font-semibold">Engineers</span>
          </div>
          <div className="p-1 rounded-lg bg-white border border-slate-200/80 shadow-xs">
            <span className="text-[11px] font-extrabold text-slate-900 block leading-tight">$45M+</span>
            <span className="text-[7px] text-slate-500 uppercase font-semibold">Revenue</span>
          </div>
        </div>

        {/* Competencies / Experience Snippet */}
        <div className="rounded-lg bg-white border border-slate-200/80 p-1.5 space-y-1 shadow-xs">
          <div className="flex items-center justify-between text-[9px]">
            <span className="font-bold text-slate-900 truncate">Core Competencies</span>
            <span className="text-[8px] text-blue-700 font-semibold">Enterprise</span>
          </div>
          <div className="flex items-center gap-1.5 text-[8px] text-slate-600">
            <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600 shrink-0" />
            <span className="truncate">Cloud Architecture • Executive Leadership • Scaled Agile</span>
          </div>
        </div>
      </div>

      {/* Bottom imprint */}
      <div className="relative z-10 flex items-center justify-between text-[8px] text-slate-400 pt-1 border-t border-slate-200 font-mono">
        <span className="text-blue-700 font-bold">PROFESSIONAL • 05</span>
        <span className="text-slate-500">EXECUTIVE CORPORATE</span>
      </div>
    </div>
  );
}
