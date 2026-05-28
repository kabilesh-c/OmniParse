'use client';

import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Cloud, X, AlertCircle } from 'lucide-react';
import { DashboardLayout } from '@/components/layout';
import Link from 'next/link';

export default function UploadPage() {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string>('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      validateAndSetFile(files[0]);
    }
  };

  const validateAndSetFile = (f: File) => {
    setError('');

    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/webp',
    ];

    if (!allowedTypes.includes(f.type)) {
      setError(`File type not supported. Allowed: PDF, JPG, PNG, WebP`);
      return;
    }

    const maxSize = 10 * 1024 * 1024; // 10MB
    if (f.size > maxSize) {
      setError(`File too large. Maximum size: 10MB`);
      return;
    }

    setFile(f);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleAnalyze = () => {
    if (file) {
      // TODO: Upload file and redirect to pipeline page
      console.log('Analyzing:', file);
    }
  };

  return (
    <DashboardLayout
      title="Upload Document"
      breadcrumb={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Upload' },
      ]}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-2xl mx-auto"
      >
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Upload Document</h1>
          <p className="text-gray-600">Analyze any PDF or image with AI-powered OCR</p>
        </div>

        {/* Drop Zone */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="rounded-2xl p-10 mb-6"
          style={{
            background: 'rgba(255, 255, 255, 0.65)',
            backdropFilter: 'blur(16px)',
            border: dragActive ? '2px solid #7C3AED' : '2px dashed rgba(124, 58, 237, 0.30)',
            boxShadow: '0 4px 24px rgba(124, 58, 237, 0.07)',
            backgroundColor: dragActive ? 'rgba(124, 58, 237, 0.06)' : 'rgba(255, 255, 255, 0.65)',
            transition: 'all 250ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
        >
          {!file ? (
            <div className="text-center">
              <motion.div
                className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                style={{ background: 'rgba(124, 58, 237, 0.08)' }}
                animate={dragActive ? { scale: 1.1 } : { scale: 1 }}
              >
                <Cloud className="w-8 h-8 text-violet-600" />
              </motion.div>

              <h2 className="text-xl font-semibold text-gray-900 mb-1">
                Drop your document here
              </h2>
              <p className="text-gray-600 mb-2">or click to browse your files</p>
              <p className="text-sm text-gray-500 mb-6">
                Supported: PDF, JPG, JPEG, PNG · Max size: 10MB
              </p>

              <button
                className="px-7 py-2.5 bg-violet-600 text-white rounded-lg font-semibold text-sm hover:bg-violet-700 transition-all hover:shadow-lg hover:-translate-y-0.5 active:scale-95"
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
                onChange={handleChange}
              />
            </div>
          ) : (
            <div>
              <div
                className="p-5 rounded-2xl mb-4 flex items-center gap-4"
                style={{
                  background: 'rgba(124, 58, 237, 0.05)',
                  border: '1px solid rgba(124, 58, 237, 0.20)',
                }}
              >
                <div
                  className="w-16 h-16 rounded-lg flex-shrink-0 flex items-center justify-center"
                  style={{
                    background:
                      file.type === 'application/pdf'
                        ? 'rgba(249, 115, 22, 0.10)'
                        : 'rgba(124, 58, 237, 0.10)',
                  }}
                >
                  <span
                    className="text-xs font-bold"
                    style={{
                      color:
                        file.type === 'application/pdf'
                          ? '#EA580C'
                          : '#7C3AED',
                    }}
                  >
                    {file.type === 'application/pdf'
                      ? 'PDF'
                      : 'IMG'}
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 truncate">{file.name}</p>
                  <p className="text-sm text-gray-600">
                    {(file.size / 1024).toFixed(2)} KB
                  </p>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setFile(null);
                    setError('');
                  }}
                  className="p-2 hover:bg-gray-200 rounded-lg transition-colors flex-shrink-0"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              <button
                onClick={handleAnalyze}
                className="w-full py-3 bg-gradient-to-r from-violet-600 to-cyan-600 text-white rounded-2xl font-bold text-base hover:shadow-lg hover:-translate-y-0.5 transition-all active:scale-95"
              >
                Analyze Document →
              </button>

              <input
                ref={inputRef}
                type="file"
                className="hidden"
                accept="application/pdf,image/jpeg,image/png,image/webp"
                onChange={handleChange}
              />
            </div>
          )}
        </motion.div>

        {/* Error Message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-lg mb-6 flex items-center gap-3"
            style={{
              background: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.20)',
            }}
          >
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
          </motion.div>
        )}

        {/* Info Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-center text-sm text-gray-600"
        >
          <p>
            ✨ Supports Aadhaar, Marksheets, Degrees, PAN, Passports, and more
          </p>
          <p className="mt-2">
            Processing typically takes <strong>4-7 seconds</strong>
          </p>
        </motion.div>
      </motion.div>
    </DashboardLayout>
  );
}
