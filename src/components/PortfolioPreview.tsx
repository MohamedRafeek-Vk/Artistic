import React, { useState } from 'react';
import { PortfolioData, TemplateType } from '../types/portfolio';
import { TemplateRenderer } from '../templates/TemplateRenderer';
import { TEMPLATES_LIST } from '../templates/templatesData';
import { ArrowLeft, Monitor, Tablet, Smartphone, Send, Edit3 } from 'lucide-react';

interface Props {
  data: PortfolioData;
  onBackToEdit: () => void;
  onBackToTemplates: () => void;
  onPublishClick: () => void;
  onTemplateChange: (tmpl: TemplateType) => void;
}

export const PortfolioPreview: React.FC<Props> = ({
  data,
  onBackToEdit,
  onBackToTemplates,
  onPublishClick,
  onTemplateChange
}) => {
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex flex-col font-sans text-[#FAFAFA]">
      {/* Top Architectural Floating Control Bar */}
      <header className="sticky top-0 z-50 border-b border-[#292929] bg-[#0A0A0A]/90 backdrop-blur-md px-4 sm:px-6 py-2.5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
          {/* Back & Info */}
          <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
            <button
              onClick={onBackToEdit}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-mono text-[#A1A1AA] bg-[#141414] border border-[#292929] hover:bg-[#1A1A1A] hover:text-[#FAFAFA] transition"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>EDIT DATA</span>
            </button>

            <button
              onClick={onBackToTemplates}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-mono text-[#A1A1AA] bg-[#141414] border border-[#292929] hover:bg-[#1A1A1A] hover:text-[#FAFAFA] transition"
            >
              <span>TEMPLATES</span>
            </button>

            <span className="hidden lg:inline-block text-xs font-mono text-[#71717A]">
              PREVIEWING: <span className="text-[#FAFAFA] font-semibold uppercase">{data.selectedTemplate}</span>
            </span>
          </div>

          {/* Quick Template Switcher Pills */}
          <div className="flex items-center gap-1 bg-[#141414] p-1 rounded-md border border-[#292929] overflow-x-auto max-w-full">
            {TEMPLATES_LIST.map(tmpl => {
              const active = data.selectedTemplate === tmpl.id;
              return (
                <button
                  key={tmpl.id}
                  onClick={() => onTemplateChange(tmpl.id)}
                  className={`px-2.5 py-1 rounded text-xs font-mono tracking-wider whitespace-nowrap transition ${
                    active
                      ? 'bg-[#FAFAFA] text-[#0A0A0A] font-semibold shadow-sm'
                      : 'text-[#71717A] hover:text-[#FAFAFA] hover:bg-[#1A1A1A]'
                  }`}
                >
                  {tmpl.name.toUpperCase()}
                </button>
              );
            })}
          </div>

          {/* Device Toggles & Publish CTA */}
          <div className="flex items-center gap-3 w-full md:w-auto justify-end">
            <div className="hidden sm:flex items-center bg-[#141414] p-1 rounded-md border border-[#292929]">
              <button
                onClick={() => setDevice('desktop')}
                className={`p-1.5 rounded text-xs transition ${
                  device === 'desktop' ? 'bg-[#FAFAFA] text-[#0A0A0A] shadow-sm' : 'text-[#71717A] hover:text-white'
                }`}
                title="Desktop View"
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setDevice('tablet')}
                className={`p-1.5 rounded text-xs transition ${
                  device === 'tablet' ? 'bg-[#FAFAFA] text-[#0A0A0A] shadow-sm' : 'text-[#71717A] hover:text-white'
                }`}
                title="Tablet View"
              >
                <Tablet className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setDevice('mobile')}
                className={`p-1.5 rounded text-xs transition ${
                  device === 'mobile' ? 'bg-[#FAFAFA] text-[#0A0A0A] shadow-sm' : 'text-[#71717A] hover:text-white'
                }`}
                title="Mobile View"
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              onClick={onPublishClick}
              className="px-4 py-2 rounded-md bg-[#FAFAFA] hover:bg-neutral-200 text-[#0A0A0A] text-xs font-semibold tracking-wide flex items-center gap-2 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md hover:shadow-white/10 active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A]"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Publish Portfolio</span>
            </button>
          </div>
        </div>
      </header>

      {/* Frame Container */}
      <div className="flex-1 overflow-auto p-4 sm:p-6 flex items-start justify-center bg-[#0A0A0A]">
        <div
          className={`transition-all duration-300 w-full overflow-hidden shadow-2xl ${
            device === 'desktop'
              ? 'max-w-7xl rounded-xl border border-[#292929]'
              : device === 'tablet'
              ? 'max-w-[768px] rounded-2xl border-4 border-[#292929] my-4'
              : 'max-w-[390px] rounded-3xl border-8 border-[#292929] my-4'
          }`}
        >
          <TemplateRenderer data={data} />
        </div>
      </div>
    </div>
  );
};
