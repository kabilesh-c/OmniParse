'use client';

import { useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, ChevronDown, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import { DashboardLayout } from '@/components/layout';
import Link from 'next/link';

const sampleDocuments = [
  {
    id: '1',
    name: 'Marksheet_2024.pdf',
    type: 'Marksheet',
    uploadedAt: '2 hours ago',
    confidence: 89,
    status: 'done',
  },
  {
    id: '2',
    name: 'Aadhaar_Scan.jpg',
    type: 'Aadhaar',
    uploadedAt: '5 hours ago',
    confidence: 95,
    status: 'done',
  },
  {
    id: '3',
    name: 'Degree_Certificate.pdf',
    type: 'Degree',
    uploadedAt: '1 day ago',
    confidence: 92,
    status: 'done',
  },
  {
    id: '4',
    name: 'PAN_Card_2024.jpg',
    type: 'PAN',
    uploadedAt: '2 days ago',
    confidence: 88,
    status: 'done',
  },
  {
    id: '5',
    name: 'Passport_Scan.pdf',
    type: 'Passport',
    uploadedAt: '3 days ago',
    confidence: 91,
    status: 'done',
  },
  {
    id: '6',
    name: 'Invoice_2024.pdf',
    type: 'Other',
    uploadedAt: '3 days ago',
    confidence: 0,
    status: 'failed',
  },
];

const docTypes = ['All', 'Aadhaar', 'Marksheet', 'Degree', 'PAN', 'Passport', 'Other'];
const sortOptions = ['Newest', 'Oldest', 'Highest Confidence', 'Lowest Confidence'];

export default function DocumentsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [sortBy, setSortBy] = useState('Newest');
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);
  const [showSortDropdown, setShowSortDropdown] = useState(false);

  const filteredDocs = sampleDocuments
    .filter((doc) => selectedType === 'All' || doc.type === selectedType)
    .filter((doc) =>
      searchTerm === ''
        ? true
        : doc.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'Newest') return -1;
      if (sortBy === 'Oldest') return 1;
      if (sortBy === 'Highest Confidence') return b.confidence - a.confidence;
      return a.confidence - b.confidence;
    });

  return (
    <DashboardLayout
      title="Documents"
      breadcrumb={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Documents' }]}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Your Documents</h1>

          {/* Search & Filters */}
          <div className="space-y-4">
            {/* Search Bar */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="relative"
            >
              <Search className="absolute left-4 top-3.5 w-5 h-5 text-gray-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search documents..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-lg border border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
              />
            </motion.div>

            {/* Type Filter & Sort */}
            <div className="flex flex-wrap gap-2">
              {/* Type Filter */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.05 }}
                className="relative"
              >
                <button
                  onClick={() => setShowTypeDropdown(!showTypeDropdown)}
                  className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 font-medium text-sm hover:bg-gray-50 flex items-center gap-2 transition-all"
                >
                  <Filter className="w-4 h-4" />
                  {selectedType}
                  <ChevronDown className="w-4 h-4" />
                </button>

                {showTypeDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute top-full mt-2 left-0 bg-white border border-gray-200 rounded-lg shadow-lg z-10"
                  >
                    {docTypes.map((type) => (
                      <button
                        key={type}
                        onClick={() => {
                          setSelectedType(type);
                          setShowTypeDropdown(false);
                        }}
                        className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-50 first:rounded-t-lg last:rounded-b-lg transition-colors ${
                          selectedType === type
                            ? 'bg-violet-50 text-violet-600 font-medium'
                            : 'text-gray-700'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </motion.div>
                )}
              </motion.div>

              {/* Sort Dropdown */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
                className="relative"
              >
                <button
                  onClick={() => setShowSortDropdown(!showSortDropdown)}
                  className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 font-medium text-sm hover:bg-gray-50 flex items-center gap-2 transition-all"
                >
                  Sort: {sortBy}
                  <ChevronDown className="w-4 h-4" />
                </button>

                {showSortDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute top-full mt-2 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-10"
                  >
                    {sortOptions.map((option) => (
                      <button
                        key={option}
                        onClick={() => {
                          setSortBy(option);
                          setShowSortDropdown(false);
                        }}
                        className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-50 first:rounded-t-lg last:rounded-b-lg transition-colors ${
                          sortBy === option
                            ? 'bg-violet-50 text-violet-600 font-medium'
                            : 'text-gray-700'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </motion.div>
                )}
              </motion.div>
            </div>
          </div>
        </div>

        {/* Documents Grid */}
        <div className="space-y-3">
          {filteredDocs.length > 0 ? (
            filteredDocs.map((doc, idx) => (
              <motion.div
                key={doc.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
              >
                <Link href={`/dashboard/documents/${doc.id}`}>
                  <div
                    className="rounded-2xl p-5 flex items-center gap-4 group cursor-pointer hover:shadow-md transition-all"
                    style={{
                      background: 'rgba(255, 255, 255, 0.65)',
                      backdropFilter: 'blur(16px)',
                      border: '1px solid rgba(255, 255, 255, 0.80)',
                      boxShadow: '0 4px 24px rgba(124, 58, 237, 0.07)',
                    }}
                  >
                    {/* Icon */}
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{
                        background:
                          doc.status === 'done'
                            ? 'rgba(124, 58, 237, 0.10)'
                            : 'rgba(239, 68, 68, 0.10)',
                      }}
                    >
                      {doc.status === 'done' ? (
                        <FileText
                          className="w-6 h-6"
                          style={{ color: '#7C3AED' }}
                        />
                      ) : (
                        <AlertCircle
                          className="w-6 h-6"
                          style={{ color: '#EF4444' }}
                        />
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 truncate">
                        {doc.name}
                      </p>
                      <p className="text-sm text-gray-600">
                        {doc.type} • {doc.uploadedAt}
                      </p>
                    </div>

                    {/* Confidence Score */}
                    {doc.confidence > 0 && (
                      <div
                        className="px-3 py-1.5 rounded-full text-xs font-semibold flex-shrink-0"
                        style={{
                          background:
                            doc.confidence >= 85
                              ? 'rgba(34, 197, 94, 0.15)'
                              : doc.confidence >= 65
                                ? 'rgba(245, 158, 11, 0.15)'
                                : 'rgba(239, 68, 68, 0.15)',
                          color:
                            doc.confidence >= 85
                              ? '#22C55E'
                              : doc.confidence >= 65
                                ? '#F59E0B'
                                : '#EF4444',
                        }}
                      >
                        {doc.confidence}%
                      </div>
                    )}

                    {/* Status */}
                    <div
                      className="px-3 py-1.5 rounded-full text-xs font-semibold flex-shrink-0 flex items-center gap-1"
                      style={{
                        background:
                          doc.status === 'done'
                            ? 'rgba(34, 197, 94, 0.10)'
                            : 'rgba(239, 68, 68, 0.10)',
                        color:
                          doc.status === 'done'
                            ? '#22C55E'
                            : '#EF4444',
                      }}
                    >
                      {doc.status === 'done' ? (
                        <CheckCircle className="w-3 h-3" />
                      ) : (
                        <AlertCircle className="w-3 h-3" />
                      )}
                      {doc.status === 'done' ? 'Extracted' : 'Failed'}
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-1">
                No documents found
              </h3>
              <p className="text-gray-600 mb-6">Try adjusting your filters or search term</p>
              <Link
                href="/dashboard/upload"
                className="inline-block px-6 py-2 bg-violet-600 text-white rounded-lg font-semibold hover:bg-violet-700 transition-all"
              >
                Upload Document
              </Link>
            </div>
          )}
        </div>
      </motion.div>
    </DashboardLayout>
  );
}
