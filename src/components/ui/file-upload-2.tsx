"use client";

import React, { useRef, useState, useCallback } from "react";
import {
  FaCloudUploadAlt,
  FaFileAlt,
  FaFileImage,
  FaFilePdf,
  FaTrashAlt,
  FaCheckCircle,
  FaExclamationCircle,
  FaFileVideo,
  FaFileArchive,
  FaFileWord,
} from "react-icons/fa";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type FileStatus = "idle" | "uploading" | "success" | "error";

export interface FileItem {
  id: string;
  file: File;
  progress: number;
  status: FileStatus;
  errorMessage?: string;
  previewUrl?: string;
}

export interface FileUploadProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onDrop"> {
  onFilesAdded?: (files: File[]) => void;
  onFileRemove?: (id: string) => void;
  maxFiles?: number;
  maxSizeMB?: number;
  accept?: string;
  files?: FileItem[];
  title?: string;
  subtitle?: string;
  helperText?: string;
  isCompact?: boolean;
}

export function FileUpload({
  onFilesAdded,
  onFileRemove,
  maxFiles = 5,
  maxSizeMB = 10,
  accept,
  files = [],
  title = "Upload Documents",
  subtitle = "Securely upload your files, assets and documentation.",
  helperText,
  isCompact = false,
  className,
  ...props
}: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        const droppedFiles = Array.from(e.dataTransfer.files);
        if (onFilesAdded) {
          onFilesAdded(droppedFiles);
        }
      }
    },
    [onFilesAdded]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        const selectedFiles = Array.from(e.target.files);
        if (onFilesAdded) {
          onFilesAdded(selectedFiles);
        }
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    },
    [onFilesAdded]
  );

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const getFileIcon = (fileType: string, fileName?: string) => {
    const ext = fileName?.split(".").pop()?.toLowerCase();
    if (fileType.includes("image/") || ext === "png" || ext === "jpg" || ext === "jpeg" || ext === "webp" || ext === "svg") {
      return <FaFileImage className="text-neutral-300 h-5 w-5" />;
    }
    if (fileType.includes("pdf") || ext === "pdf") {
      return <FaFilePdf className="text-neutral-200 h-5 w-5" />;
    }
    if (ext === "doc" || ext === "docx") {
      return <FaFileWord className="text-neutral-300 h-5 w-5" />;
    }
    if (fileType.includes("video/")) {
      return <FaFileVideo className="text-neutral-400 h-5 w-5" />;
    }
    if (fileType.includes("zip") || fileType.includes("archive")) {
      return <FaFileArchive className="text-neutral-400 h-5 w-5" />;
    }
    return <FaFileAlt className="text-neutral-300 h-5 w-5" />;
  };

  return (
    <div
      className={cn("mx-auto w-full max-w-xl space-y-4", className)}
      {...props}
    >
      <Card
        className={cn(
          "group relative h-auto w-full cursor-pointer overflow-hidden rounded-xl border border-[#292929] bg-[#141414] p-3 sm:p-4 shadow-xl transition-all duration-200 ease-in-out hover:border-[#525252]"
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        {/* Architectural Corner Accents to match Instant Demo Profiles */}
        <div className="absolute top-0 left-0 w-2.5 h-2.5 border-t border-l border-white/40 pointer-events-none" />
        <div className="absolute top-0 right-0 w-2.5 h-2.5 border-t border-r border-white/40 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b border-l border-white/40 pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b border-r border-white/40 pointer-events-none" />

        {(title || subtitle) && (
          <CardHeader className="relative z-10 px-2 py-2 text-center sm:text-left">
            <div className="space-y-1">
              {title && (
                <h3 className="text-base sm:text-lg font-bold tracking-tight text-[#FAFAFA]">
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="text-xs text-[#A1A1AA]">
                  {subtitle}
                </p>
              )}
            </div>
          </CardHeader>
        )}

        <CardContent
          className={cn(
            "relative z-10 flex flex-col items-center justify-center rounded-lg border border-dashed border-[#292929] text-center transition-all duration-200",
            isCompact ? "min-h-[140px] p-4" : "min-h-[200px] sm:min-h-[220px] p-6",
            isDragging
              ? "scale-[1.01] border-[#FAFAFA] bg-[#1A1A1A]"
              : "bg-[#0A0A0A] hover:border-[#525252] hover:bg-[#141414]"
          )}
        >
          {/* Subtle repeating diagonal texture */}
          <div className="pointer-events-none absolute inset-0 rounded-lg bg-[repeating-linear-gradient(-45deg,rgba(255,255,255,0.02)_0px,rgba(255,255,255,0.02)_1px,transparent_1px,transparent_10px)]" />

          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            multiple={maxFiles > 1}
            accept={accept}
            onChange={handleFileSelect}
          />

          {/* Minimal monochrome upload icon */}
          <div className="relative mt-2 mb-3 flex h-12 w-12 items-center justify-center rounded-lg bg-[#1A1A1A] border border-[#292929] text-[#FAFAFA] shadow-sm group-hover:scale-105 group-hover:border-[#525252] transition-all">
            <FaCloudUploadAlt className="h-6 w-6 text-white" />
          </div>

          <h4 className="relative mb-1 text-sm font-semibold text-[#FAFAFA]">
            Click to upload{" "}
            <span className="font-normal text-[#A1A1AA]">
              or drag & drop
            </span>
          </h4>

          <p className="relative mb-3 text-xs text-[#71717A] font-mono">
            {helperText || `PDF, DOCX, TXT or Images (max. ${maxSizeMB}MB)`}
          </p>

          <Button
            type="button"
            variant="secondary"
            className="pointer-events-none mb-1 bg-[#1A1A1A] hover:bg-[#242424] text-xs font-mono tracking-wider text-[#FAFAFA] border border-[#292929] shadow-sm px-4 py-1.5 h-8"
          >
            BROWSE FILES
          </Button>
        </CardContent>

        {/* Uploaded Files Section */}
        {files.length > 0 && (
          <div className="px-1 pt-3 pb-1 space-y-2">
            <div className="flex items-center justify-between px-1">
              <span className="text-[11px] font-semibold text-[#FAFAFA] tracking-wide uppercase font-mono">
                Selected File{files.length > 1 ? "s" : ""}
              </span>
              <span className="text-[11px] font-medium text-[#71717A] font-mono">
                {files.length} / {maxFiles}
              </span>
            </div>

            <div className="grid gap-2">
              {files.map((fileItem) => (
                <div
                  key={fileItem.id}
                  className="group relative flex items-center gap-3 overflow-hidden rounded-lg border border-[#292929] bg-[#0A0A0A] p-2.5 transition hover:border-[#525252]"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Progress bar if uploading */}
                  {fileItem.status === "uploading" && (
                    <div className="absolute bottom-0 left-0 h-0.5 w-full bg-[#1A1A1A]">
                      <div
                        className="h-full bg-white transition-all duration-300 ease-in-out"
                        style={{ width: `${Math.max(fileItem.progress, 5)}%` }}
                      />
                    </div>
                  )}

                  {/* Thumbnail / File Icon */}
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md bg-[#1A1A1A] border border-[#292929] overflow-hidden">
                    {fileItem.previewUrl ? (
                      <img
                        src={fileItem.previewUrl}
                        alt={fileItem.file.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      getFileIcon(fileItem.file.type, fileItem.file.name)
                    )}
                  </div>

                  {/* File Metadata */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs sm:text-sm font-medium text-[#FAFAFA]">
                        {fileItem.file.name}
                      </p>

                      <div className="flex flex-shrink-0 items-center gap-2">
                        {fileItem.status === "success" && (
                          <Badge
                            variant="secondary"
                            className="bg-emerald-500/15 text-emerald-300 gap-1 border-emerald-500/30 text-[10px] font-mono"
                          >
                            <FaCheckCircle className="h-2.5 w-2.5" /> DONE
                          </Badge>
                        )}

                        {fileItem.status === "error" && (
                          <Badge variant="destructive" className="gap-1 text-[10px] font-mono">
                            <FaExclamationCircle className="h-2.5 w-2.5" /> FAILED
                          </Badge>
                        )}

                        {fileItem.status === "uploading" && (
                          <span className="text-xs font-mono font-medium text-neutral-300">
                            {Math.round(fileItem.progress)}%
                          </span>
                        )}

                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onFileRemove) onFileRemove(fileItem.id);
                          }}
                          className="text-[#71717A] hover:bg-red-500/15 hover:text-red-400 h-7 w-7 rounded-md transition"
                          title="Remove file"
                        >
                          <FaTrashAlt className="h-3 w-3" />
                          <span className="sr-only">Remove file</span>
                        </Button>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-[10px] text-[#71717A] font-mono mt-0.5">
                      <span>{formatFileSize(fileItem.file.size)}</span>
                      {fileItem.errorMessage && (
                        <>
                          <span>•</span>
                          <span className="text-red-400 truncate">
                            {fileItem.errorMessage}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
