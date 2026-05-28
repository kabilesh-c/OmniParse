'use client';

import { Cloud, Paperclip } from 'lucide-react';
import { useRef } from 'react';

export function UploadZone() {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.style.borderColor = '#7C3AED';
    e.currentTarget.style.borderStyle = 'solid';
    e.currentTarget.style.background = 'rgba(124, 58, 237, 0.06)';
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.currentTarget.style.borderColor = 'rgba(124, 58, 237, 0.30)';
    e.currentTarget.style.borderStyle = 'dashed';
    e.currentTarget.style.background = 'rgba(124, 58, 237, 0.025)';
  };

  return (
    <div
      className="rounded-2xl p-8 h-full flex flex-col items-center justify-center cursor-pointer transition-all duration-250"
      style={{
        background: 'rgba(255, 255, 255, 0.65)',
        backdropFilter: 'blur(16px)',
        border: '2px dashed rgba(124, 58, 237, 0.30)',
        boxShadow: '0 4px 24px rgba(124, 58, 237, 0.07)',
      }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={() => inputRef.current?.click()}
    >
      <div
        className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 animate-[float_3s_ease-in-out_infinite]"
        style={{ background: 'rgba(124, 58, 237, 0.08)' }}
      >
        <Cloud className="w-8 h-8 text-violet-600" />
      </div>

      <h3 className="text-base font-semibold text-gray-900 mb-1">Upload Document</h3>
      <p className="text-sm text-gray-600 mb-4">Drop a document to analyze</p>
      <p className="text-xs text-gray-500 mb-6">PDF, JPG, PNG up to 10MB</p>

      <button
        className="px-5 py-2 bg-violet-600 text-white rounded-lg text-sm font-semibold hover:bg-violet-700 transition-all hover:shadow-lg hover:-translate-y-0.5 active:scale-95"
        onClick={(e) => {
          e.stopPropagation();
          inputRef.current?.click();
        }}
      >
        Browse Files
      </button>

      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept="application/pdf,image/jpeg,image/png,image/webp"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            // Handle file upload
            window.location.href = '/dashboard/upload';
          }
        }}
      />
    </div>
  );
}
