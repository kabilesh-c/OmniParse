'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, Download, RotateCw, Eye, EyeOff, FileText } from 'lucide-react';
import { DashboardLayout } from '@/components/layout';
import Link from 'next/link';

const sampleResult = {
  docId: 'doc_123456',
  fileName: 'Marksheet_2024.pdf',
  docType: 'Marksheet',
  uploadedAt: new Date(Date.now() - 3600000).toLocaleString(),
  processingTime: '5.2s',
  averageConfidence: 89,
  fields: {
    Identity: [
      { key: 'name', label: 'Full Name', value: 'Rahul Kumar Singh', confidence: 95 },
      {
        key: 'rollNo',
        label: 'Roll Number',
        value: 'BT21J025',
        confidence: 98,
      },
      { key: 'dob', label: 'Date of Birth', value: '15/06/1998', confidence: 92 },
    ],
    Academic: [
      {
        key: 'institution',
        label: 'Institution',
        value: 'Indian Institute of Technology',
        confidence: 87,
      },
      {
        key: 'semester',
        label: 'Semester',
        value: '8',
        confidence: 99,
      },
      { key: 'cgpa', label: 'CGPA', value: '8.76', confidence: 94 },
    ],
    Marks: [
      { key: 'totalMarks', label: 'Total Marks', value: '540/600', confidence: 91 },
      { key: 'percentage', label: 'Percentage', value: '90%', confidence: 88 },
      {
        key: 'division',
        label: 'Division',
        value: 'Distinction',
        confidence: 85,
      },
    ],
  },
};

function ConfidenceGauge({ value }: { value: number }) {
  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (value / 100) * circumference;

  const getColor = (val: number) => {
    if (val >= 85) return '#22C55E';
    if (val >= 65) return '#F59E0B';
    return '#EF4444';
  };

  return (
    <svg width="120" height="120" viewBox="0 0 120 120">
      {/* Background circle */}
      <circle
        cx="60"
        cy="60"
        r="45"
        fill="none"
        stroke="rgba(255, 255, 255, 0.08)"
        strokeWidth="3"
      />
      {/* Progress circle */}
      <motion.circle
        cx="60"
        cy="60"
        r="45"
        fill="none"
        stroke={getColor(value)}
        strokeWidth="3"
        strokeDasharray={circumference}
        strokeDashoffset={circumference}
        strokeLinecap="round"
        transform="rotate(-90 60 60)"
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1, delay: 0.3 }}
      />
      {/* Text */}
      <text
        x="60"
        y="60"
        textAnchor="middle"
        dominantBaseline="middle"
        fill="white"
        fontSize="28"
        fontWeight="bold"
        fontFamily="monospace"
      >
        {value}%
      </text>
    </svg>
  );
}

export default function ResultsPage() {
  const [expandedSections, setExpandedSections] = useState<
    Record<string, boolean>
  >({
    Identity: true,
    Academic: true,
    Marks: false,
  });
  const [showRawOCR, setShowRawOCR] = useState(false);

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  return (
    <DashboardLayout
      title="Extraction Results"
      breadcrumb={[
        { label: 'Documents', href: '/dashboard/documents' },
        { label: 'Results' },
      ]}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Left: Document Info */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-2"
          >
            <div className="flex items-start gap-4 mb-6">
              <div
                className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(124, 58, 237, 0.10)' }}
              >
                <FileText className="w-6 h-6 text-violet-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-1">
                  {sampleResult.fileName}
                </h1>
                <div className="flex flex-wrap gap-2 items-center">
                  <span
                    className="px-3 py-1 rounded-full text-xs font-semibold text-white"
                    style={{ background: '#7C3AED' }}
                  >
                    {sampleResult.docType}
                  </span>
                  <span className="text-sm text-gray-600">
                    Uploaded {sampleResult.uploadedAt}
                  </span>
                  <span className="text-sm text-gray-500">
                    • {sampleResult.processingTime}
                  </span>
                </div>
              </div>
            </div>

            {/* Fields Overview */}
            <div className="space-y-2">
              {Object.entries(sampleResult.fields).map(([section, fields]) => (
                <motion.div
                  key={section}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="rounded-2xl overflow-hidden"
                  style={{
                    background: 'rgba(255, 255, 255, 0.65)',
                    backdropFilter: 'blur(16px)',
                    border: '1px solid rgba(255, 255, 255, 0.80)',
                    boxShadow: '0 4px 24px rgba(124, 58, 237, 0.07)',
                  }}
                >
                  {/* Section Header */}
                  <button
                    onClick={() => toggleSection(section)}
                    className="w-full px-6 py-4 flex items-center justify-between hover:bg-white/30 transition-colors"
                  >
                    <h3 className="font-semibold text-gray-900">{section}</h3>
                    <motion.div
                      animate={{
                        rotate: expandedSections[section] ? 180 : 0,
                      }}
                      transition={{ duration: 0.2 }}
                    >
                      <ChevronDown className="w-5 h-5 text-gray-600" />
                    </motion.div>
                  </button>

                  {/* Section Content */}
                  <motion.div
                    initial={false}
                    animate={{
                      height: expandedSections[section] ? 'auto' : 0,
                      opacity: expandedSections[section] ? 1 : 0,
                    }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden border-t border-white/20"
                  >
                    <div className="px-6 py-4 space-y-3">
                      {fields.map((field) => (
                        <div key={field.key} className="flex items-center gap-4">
                          <div className="flex-1">
                            <p className="text-xs uppercase text-gray-500 mb-0.5">
                              {field.label}
                            </p>
                            <p className="text-sm font-semibold text-gray-900">
                              {field.value}
                            </p>
                          </div>
                          <div className="px-2.5 py-1 rounded-full text-xs font-semibold flex-shrink-0" style={{
                            background: field.confidence >= 85 ? 'rgba(34, 197, 94, 0.15)' : field.confidence >= 65 ? 'rgba(245, 158, 11, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                            color: field.confidence >= 85 ? '#22C55E' : field.confidence >= 65 ? '#F59E0B' : '#EF4444',
                          }}>
                            {field.confidence}%
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Right: Confidence Gauge & Actions */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="space-y-6"
          >
            {/* Confidence Gauge */}
            <div
              className="rounded-2xl p-8 flex flex-col items-center"
              style={{
                background: 'rgba(15, 15, 30, 0.70)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                boxShadow: '0 4px 24px rgba(0, 0, 0, 0.20)',
              }}
            >
              <p className="text-xs uppercase text-white/40 mb-4 tracking-wider">
                Overall Confidence
              </p>
              <ConfidenceGauge value={sampleResult.averageConfidence} />
              <p className="text-xs text-white/50 mt-4">High Confidence Score</p>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <button
                className="w-full px-6 py-3 bg-violet-600 text-white rounded-lg font-semibold text-sm hover:bg-violet-700 transition-all hover:shadow-lg active:scale-95 flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                Export JSON
              </button>
              <button
                className="w-full px-6 py-3 border border-gray-300 rounded-lg font-semibold text-sm text-gray-700 hover:bg-gray-50 transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                <RotateCw className="w-4 h-4" />
                Re-analyze
              </button>
            </div>

            {/* Metadata */}
            <div
              className="rounded-lg p-4 space-y-2"
              style={{
                background: 'rgba(124, 58, 237, 0.05)',
                border: '1px solid rgba(124, 58, 237, 0.15)',
              }}
            >
              <div className="text-xs">
                <p className="text-gray-600">Doc ID</p>
                <p className="text-gray-900 font-mono text-xs">
                  {sampleResult.docId}
                </p>
              </div>
              <div className="text-xs">
                <p className="text-gray-600">Average Confidence</p>
                <p className="text-gray-900 font-semibold">
                  {sampleResult.averageConfidence}%
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Raw OCR Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="rounded-2xl overflow-hidden"
          style={{
            background: 'rgba(255, 255, 255, 0.65)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(255, 255, 255, 0.80)',
            boxShadow: '0 4px 24px rgba(124, 58, 237, 0.07)',
          }}
        >
          <button
            onClick={() => setShowRawOCR(!showRawOCR)}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-white/30 transition-colors"
          >
            <h3 className="font-semibold text-gray-900">Raw OCR Text</h3>
            <motion.div
              animate={{
                rotate: showRawOCR ? 180 : 0,
              }}
              transition={{ duration: 0.2 }}
            >
              <ChevronDown className="w-5 h-5 text-gray-600" />
            </motion.div>
          </button>

          <motion.div
            initial={false}
            animate={{
              height: showRawOCR ? 'auto' : 0,
              opacity: showRawOCR ? 1 : 0,
            }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden border-t border-white/20"
          >
            <div
              className="px-6 py-4 text-xs font-mono text-gray-600 whitespace-pre-wrap break-words max-h-64 overflow-y-auto"
              style={{
                color: 'rgba(0, 0, 0, 0.50)',
                background: 'rgba(0, 0, 0, 0.02)',
              }}
            >
              {`MARKSHEET - FINAL SEMESTER
Student Name: Rahul Kumar Singh
Roll Number: BT21J025
Institution: Indian Institute of Technology
Semester: 8 (Final)

ACADEMIC PERFORMANCE:
CGPA: 8.76/10.00
Total Marks Obtained: 540/600
Percentage: 90%
Division: DISTINCTION

...`}
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </DashboardLayout>
  );
}
