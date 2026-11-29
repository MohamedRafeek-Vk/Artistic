import React from 'react';
import { PortfolioData, TemplateType } from '../types/portfolio';
import { MinimalTemplate } from './MinimalTemplate';
import { ModernTemplate } from './ModernTemplate';
import { DeveloperTemplate } from './DeveloperTemplate';
import { CreativeTemplate } from './CreativeTemplate';
import { ProfessionalTemplate } from './ProfessionalTemplate';
import { TemplateArtPreview } from '../components/TemplateArtPreviews';

export interface RegisteredTemplate {
  id: TemplateType;
  name: string;
  badge: string;
  description: string;
  designStyle: string;
  accent: string;
  idealFor: string;
  supportedSections: string[];
  responsiveInfo: string;
  Component: React.FC<{ data: PortfolioData }>;
  PreviewComponent: React.FC<{ isExpanded?: boolean }>;
}

export const TEMPLATE_REGISTRY: Record<TemplateType, RegisteredTemplate> = {
  minimal: {
    id: 'minimal',
    name: 'Minimal',
    badge: 'Clean & Editorial',
    description:
      'A clean, uncluttered layout emphasizing elegant typography, thoughtful whitespace, and distraction-free presentation.',
    designStyle: 'Swiss Editorial Typography',
    accent: '#71717a',
    idealFor:
      'Software developers, writers, product managers, and consultants who appreciate simplicity.',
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
    Component: MinimalTemplate,
    PreviewComponent: ({ isExpanded }) => (
      <TemplateArtPreview templateId="minimal" isExpanded={isExpanded} />
    )
  },
  modern: {
    id: 'modern',
    name: 'Modern',
    badge: 'Contemporary SaaS',
    description:
      'Dynamic dark SaaS layout featuring ambient glow gradients, glassmorphism cards, glowing status pills, and sleek badge accents.',
    designStyle: 'Dark Neumorphism & Ambient Glow',
    accent: '#6366f1',
    idealFor:
      'Full-stack engineers, AI developers, startup builders, and tech professionals.',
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
    Component: ModernTemplate,
    PreviewComponent: ({ isExpanded }) => (
      <TemplateArtPreview templateId="modern" isExpanded={isExpanded} />
    )
  },
  developer: {
    id: 'developer',
    name: 'Developer',
    badge: 'Terminal & GitHub',
    description:
      'Technical terminal aesthetic with interactive CLI banners, commit-history career timelines, and repository-style project cards.',
    designStyle: 'CLI Console & Git Commit Tree',
    accent: '#238636',
    idealFor:
      'Backend devs, open-source contributors, DevOps engineers, and system architects.',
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
    Component: DeveloperTemplate,
    PreviewComponent: ({ isExpanded }) => (
      <TemplateArtPreview templateId="developer" isExpanded={isExpanded} />
    )
  },
  creative: {
    id: 'creative',
    name: 'Creative',
    badge: 'Visual & Bold',
    description:
      'Expressive layout with warm artistic lighting, bold editorial serif accents, large showcase cards, and playful typography.',
    designStyle: 'Bold Editorial & Warm Lighting',
    accent: '#f59e0b',
    idealFor:
      'UI/UX designers, product designers, creative technologists, and art directors.',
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
    Component: CreativeTemplate,
    PreviewComponent: ({ isExpanded }) => (
      <TemplateArtPreview templateId="creative" isExpanded={isExpanded} />
    )
  },
  professional: {
    id: 'professional',
    name: 'Professional',
    badge: 'Executive & Corporate',
    description:
      'Structured corporate style portfolio highlighting verified leadership credentials, quantitative impact, and career milestones.',
    designStyle: 'Executive Corporate & KPI Metrics',
    accent: '#1d4ed8',
    idealFor:
      'Senior executives, engineering leaders, consultants, and traditional industry job seekers.',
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
    Component: ProfessionalTemplate,
    PreviewComponent: ({ isExpanded }) => (
      <TemplateArtPreview templateId="professional" isExpanded={isExpanded} />
    )
  }
};

export const REGISTERED_TEMPLATES: RegisteredTemplate[] = [
  TEMPLATE_REGISTRY.minimal,
  TEMPLATE_REGISTRY.modern,
  TEMPLATE_REGISTRY.developer,
  TEMPLATE_REGISTRY.creative,
  TEMPLATE_REGISTRY.professional
];

/**
 * Validates and normalizes any input template string to a canonical TemplateType.
 * Returns null if the template is not recognized.
 */
export function normalizeTemplateId(id?: any): TemplateType | null {
  if (!id || typeof id !== 'string') return null;
  const clean = id.trim().toLowerCase() as TemplateType;
  if (clean in TEMPLATE_REGISTRY) {
    return clean;
  }
  return null;
}

export function isValidTemplateId(id?: any): id is TemplateType {
  return normalizeTemplateId(id) !== null;
}

export function getTemplateById(id?: any): RegisteredTemplate | undefined {
  const normalized = normalizeTemplateId(id);
  return normalized ? TEMPLATE_REGISTRY[normalized] : undefined;
}
