import React from 'react';
import { PortfolioData, TemplateType } from '../types/portfolio';
import { TEMPLATE_REGISTRY, normalizeTemplateId } from './registry';
import { AlertCircle } from 'lucide-react';

interface Props {
  data: PortfolioData;
  templateOverride?: TemplateType;
}

export const TemplateRenderer: React.FC<Props> = ({ data, templateOverride }) => {
  const requestedId = templateOverride || data?.selectedTemplate;
  const normalizedId = normalizeTemplateId(requestedId);

  // Requirement 3: Never silently substitute a different template.
  // If a selected template cannot be found, display a proper error instead of publishing an unrelated design.
  if (!normalizedId || !TEMPLATE_REGISTRY[normalizedId]) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] text-[#FAFAFA] flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full p-6 sm:p-8 rounded-xl border border-red-500/30 bg-[#141414] text-center space-y-4 shadow-2xl">
          <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-lg font-bold text-white tracking-tight">Template Not Found</h2>
            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              The portfolio template &quot;<span className="font-mono text-red-400">{String(requestedId || 'undefined')}</span>&quot; could not be found or is not registered in the system.
            </p>
          </div>
          <p className="text-[11px] font-mono text-[#71717A] pt-2 border-t border-[#292929]">
            Artistic Registry Error • 404_TEMPLATE_MISMATCH
          </p>
        </div>
      </div>
    );
  }

  const { Component } = TEMPLATE_REGISTRY[normalizedId];
  return <Component data={data} />;
};
