'use client';

import React, { useState } from 'react';
import { ArrowLeft, Sparkles, Loader2, AlertCircle } from 'lucide-react';
import { extractDocumentFromFile, parseResumeText } from '../utils/resumeParser';
import { PortfolioData } from '../types/portfolio';
import { SAMPLE_RESUMES } from '../data/sampleResumes';
import { FileUpload, FileItem } from './ui/file-upload-2';

interface Props {
  onParsed: (data: Partial<PortfolioData>, filename: string) => void;
  onCancel: () => void;
}

export const ResumeUploader: React.FC<Props> = ({ onParsed, onCancel }) => {
  const [fileItems, setFileItems] = useState<FileItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentStep, setCurrentStep] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleFilesAdded = async (newFiles: File[]) => {
    if (newFiles.length === 0) return;
    const selectedFile = newFiles[0];
    const fileId = `${selectedFile.name}_${Date.now()}`;

    const ext = selectedFile.name.split('.').pop()?.toLowerCase();
    const isValidType = ext === 'pdf' || ext === 'docx' || ext === 'txt' || ext === 'md';

    if (!isValidType) {
      const failedItem: FileItem = {
        id: fileId,
        file: selectedFile,
        progress: 0,
        status: 'error',
        errorMessage: 'Unsupported file type. Please upload a PDF (.pdf), Word document (.docx), or Text file (.txt).'
      };
      setFileItems([failedItem]);
      setError('Please upload a PDF (.pdf), Word document (.docx), or Text file (.txt).');
      return;
    }

    if (selectedFile.size > 15 * 1024 * 1024) {
      const failedItem: FileItem = {
        id: fileId,
        file: selectedFile,
        progress: 0,
        status: 'error',
        errorMessage: 'File size exceeds 15MB limit.'
      };
      setFileItems([failedItem]);
      setError('File size exceeds the 15MB limit.');
      return;
    }

    setError(null);
    setIsProcessing(true);

    const initialItem: FileItem = {
      id: fileId,
      file: selectedFile,
      progress: 20,
      status: 'uploading'
    };
    setFileItems([initialItem]);

    try {
      setCurrentStep('Reading resume file...');
      setFileItems([{ ...initialItem, progress: 35 }]);
      await new Promise(r => setTimeout(r, 200));

      setCurrentStep('Extracting document contents...');
      setFileItems([{ ...initialItem, progress: 60 }]);
      const doc = await extractDocumentFromFile(selectedFile);

      if (!doc.text || doc.text.trim().length < 10) {
        throw new Error('Could not extract readable text from this document. It might be an image scan or password-protected.');
      }

      setCurrentStep('Analyzing professional details & work history...');
      setFileItems([{ ...initialItem, progress: 85 }]);
      await new Promise(r => setTimeout(r, 250));

      setCurrentStep('Structuring portfolio sections...');
      const parsedData = parseResumeText(doc.text, doc.profileImage);
      setFileItems([{ ...initialItem, progress: 100, status: 'success' }]);
      await new Promise(r => setTimeout(r, 300));

      setIsProcessing(false);
      onParsed(parsedData, selectedFile.name);
    } catch (err: any) {
      console.error('Extraction error:', err);
      setIsProcessing(false);
      const errMsg = err?.message || 'Failed to process the document. Please try another file.';
      setError(errMsg);
      setFileItems([{
        ...initialItem,
        progress: 100,
        status: 'error',
        errorMessage: errMsg
      }]);
    }
  };

  const handleFileRemove = (id: string) => {
    setFileItems(prev => prev.filter(f => f.id !== id));
    setError(null);
    setIsProcessing(false);
    setCurrentStep('');
  };

  const handleLoadSample = (sampleKey: keyof typeof SAMPLE_RESUMES) => {
    const sample = SAMPLE_RESUMES[sampleKey];
    setIsProcessing(true);
    setCurrentStep(`Loading ${sample.label} demo resume...`);
    setTimeout(() => {
      setIsProcessing(false);
      onParsed(sample, `${sample.label.replace(/\s+/g, '_')}_Resume.pdf`);
    }, 400);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6 animate-fade-in font-sans">
      {/* Header */}
      <div className="text-center space-y-2">
        <button
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA] hover:text-white transition font-mono mb-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>BACK TO OVERVIEW</span>
        </button>
        <h2 className="text-2xl sm:text-3xl font-bold text-[#FAFAFA] tracking-tight">
          Upload Your Resume
        </h2>
        <p className="text-xs sm:text-sm text-[#A1A1AA] max-w-md mx-auto">
          Upload your PDF or DOCX file. Our automated extractor will analyze your experience and create your portfolio in seconds.
        </p>
      </div>

      {/* Watermelon UI File Upload 2 Component */}
      <div className="relative">
        <FileUpload
          files={fileItems}
          onFilesAdded={handleFilesAdded}
          onFileRemove={handleFileRemove}
          maxFiles={1}
          maxSizeMB={15}
          accept=".pdf,.docx,.txt,.md"
          title="Resume / CV Document"
          subtitle="Drag & drop your PDF, DOCX, or TXT file"
          helperText="PDF, DOCX, TXT or Markdown (max. 15MB)"
        />

        {/* Processing step banner */}
        {isProcessing && currentStep && (
          <div className="mt-3 p-3 rounded-lg bg-white/[0.04] border border-white/15 flex items-center justify-center gap-2.5 text-xs text-neutral-200 font-mono">
            <Loader2 className="w-4 h-4 animate-spin text-white shrink-0" />
            <span>{currentStep}</span>
          </div>
        )}

        {/* Extraction Error Notice */}
        {error && !isProcessing && (
          <div className="mt-3 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-2.5 text-xs text-red-200">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-red-300">Extraction Notice</p>
              <p className="text-red-400/90 mt-0.5">{error}</p>
            </div>
          </div>
        )}
      </div>

      {/* One-click Demo Sample Resumes */}
      <div className="relative p-5 sm:p-6 rounded-xl bg-[#141414] border border-[#292929] space-y-4 shadow-xl">
        <div className="absolute top-0 left-0 w-2.5 h-2.5 border-t border-l border-white/40 pointer-events-none" />
        <div className="absolute top-0 right-0 w-2.5 h-2.5 border-t border-r border-white/40 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b border-l border-white/40 pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b border-r border-white/40 pointer-events-none" />

        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
          <span>// INSTANT DEMO PROFILES</span>
        </div>

        <p className="text-xs text-[#71717A]">
          No resume document on hand? Test Artistic immediately with pre-structured portfolios:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={() => handleLoadSample('softwareEngineer')}
            disabled={isProcessing}
            className="p-3.5 rounded-lg bg-[#0A0A0A] border border-[#292929] hover:border-[#525252] hover:bg-[#1A1A1A] text-left transition group"
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-white text-xs group-hover:text-white transition">
                Mohamed Rafeek
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-[#292929] bg-[#1A1A1A] text-[#FAFAFA]">
                TECH / DEV
              </span>
            </div>
            <p className="text-[11px] text-[#A1A1AA] mt-1">
              Senior Full Stack & AI Engineer (React, Go, Microservices)
            </p>
          </button>

          <button
            onClick={() => handleLoadSample('productDesigner')}
            disabled={isProcessing}
            className="p-3.5 rounded-lg bg-[#0A0A0A] border border-[#292929] hover:border-[#525252] hover:bg-[#1A1A1A] text-left transition group"
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-white text-xs group-hover:text-white transition">
                Elena Rostova
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-[#292929] bg-[#1A1A1A] text-[#FAFAFA]">
                DESIGN / UX
              </span>
            </div>
            <p className="text-[11px] text-[#A1A1AA] mt-1">
              Principal Product & UX Designer (Design Systems, Strategy)
            </p>
          </button>
        </div>
      </div>
    </div>
  );
};
