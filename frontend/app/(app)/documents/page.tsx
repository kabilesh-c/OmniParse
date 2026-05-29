'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Search,
  Filter,
  ChevronDown,
  FileText,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout';
import { useDocuments } from '@/hooks/useDocuments';

// Skeleton Loader Component
function DocumentSkeleton() {
  return (
    <div className="rounded-2xl p-5 animate-pulse">
      <div
        className="h-12 rounded-lg bg-gray-200"
        style={{
          background: 'rgba(200, 200, 200, 0.3)',
        }}
      />
    </div>
  );
}

// Empty State Component
function EmptyState() {
  return (
    <div className="text-center py-12">
      <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
      <h3 className="text-lg font-semibold text-gray-900 mb-1">
        No documents found
      </h3>
      <p className="text-gray-600 mb-6">
        Start by uploading a document to get started
      </p>
      <Link
        href="/dashboard/upload"
        className="inline-block px-6 py-2 bg-violet-600 text-white rounded-lg font-semibold hover:bg-violet-700 transition-all"
      >
        Upload Your First Document
      </Link>
    </div>
  );
}

export default function DocumentsPage() {
  const {
    documents,
    isLoading,
    error,
    searchQuery,
    handleSearch,
    deleteDocument,
    currentPage,
    totalPages,
  } = useDocuments();

  const [sortBy, setSortBy] = useState<'created_at' | 'confidence_score'>('created_at');
  const [selectedType, setSelectedType] = useState('All');
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);
  const [showSortDropdown, setShowSortDropdown] = useState(false);

  const docTypes = ['All', 'Aadhaar', 'Marksheet', 'Degree', 'PAN', 'Passport', 'Invoice'];
  const sortOptions = ['Recently Added', 'Highest Confidence'];

  // Filter documents by type
  const filteredDocs = documents.filter((doc) => {
    if (selectedType === 'All') return true;
    return doc.doc_type?.toLowerCase() === selectedType.toLowerCase();
  });

  // Sort documents
  const sortedDocs = [...filteredDocs].sort((a, b) => {
    if (sortBy === 'created_at') {
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    } else {
      return (b.confidence_score || 0) - (a.confidence_score || 0);
    }
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    if (diffHours > 0) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffMins > 0) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    return 'Just now';
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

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

          {/* Error Alert */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <span className="text-red-700">{error}</span>
            </div>
          )}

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
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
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
                  Sort by:{' '}
                  {sortBy === 'created_at' ? 'Recently Added' : 'Highest Confidence'}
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
                          setSortBy(option === 'Recently Added' ? 'created_at' : 'confidence_score');
                          setShowSortDropdown(false);
                        }}
                        className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-50 first:rounded-t-lg last:rounded-b-lg transition-colors ${
                          (sortBy === 'created_at' && option === 'Recently Added') ||
                          (sortBy === 'confidence_score' && option === 'Highest Confidence')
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
          {isLoading ? (
            <>
              {[1, 2, 3, 4, 5].map((i) => (
                <DocumentSkeleton key={i} />
              ))}
            </>
          ) : sortedDocs.length > 0 ? (
            <>
              {sortedDocs.map((doc, idx) => (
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
                            doc.status === 'DONE'
                              ? 'rgba(124, 58, 237, 0.10)'
                              : 'rgba(239, 68, 68, 0.10)',
                        }}
                      >
                        {doc.status === 'DONE' ? (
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
                          {doc.original_filename}
                        </p>
                        <p className="text-sm text-gray-600">
                          {doc.doc_type} • {formatDate(doc.created_at)}
                        </p>
                      </div>

                      {/* File Size */}
                      <div className="text-sm text-gray-500 flex-shrink-0">
                        {formatFileSize(doc.file_size_bytes)}
                      </div>

                      {/* Confidence Score */}
                      {(doc.confidence_score ?? 0) > 0 && (
                        <div
                          className="px-3 py-1.5 rounded-full text-xs font-semibold flex-shrink-0"
                          style={{
                            background:
                              (doc.confidence_score ?? 0) >= 85
                                ? 'rgba(34, 197, 94, 0.15)'
                                : (doc.confidence_score ?? 0) >= 65
                                  ? 'rgba(245, 158, 11, 0.15)'
                                  : 'rgba(239, 68, 68, 0.15)',
                            color:
                              (doc.confidence_score ?? 0) >= 85
                                ? '#22C55E'
                                : (doc.confidence_score ?? 0) >= 65
                                  ? '#F59E0B'
                                  : '#EF4444',
                          }}
                        >
                          {Math.round(doc.confidence_score ?? 0)}%
                        </div>
                      )}

                      {/* Status */}
                      <div
                        className="px-3 py-1.5 rounded-full text-xs font-semibold flex-shrink-0 flex items-center gap-1"
                        style={{
                          background:
                            doc.status === 'DONE'
                              ? 'rgba(34, 197, 94, 0.10)'
                              : 'rgba(239, 68, 68, 0.10)',
                          color:
                            doc.status === 'DONE'
                              ? '#22C55E'
                              : '#EF4444',
                        }}
                      >
                        {doc.status === 'DONE' ? (
                          <CheckCircle className="w-3 h-3" />
                        ) : (
                          <AlertCircle className="w-3 h-3" />
                        )}
                        {doc.status === 'DONE' ? 'Extracted' : 'Processing'}
                      </div>

                      {/* Delete Button */}
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          if (window.confirm('Are you sure you want to delete this document?')) {
                            deleteDocument(doc.id);
                          }
                        }}
                        className="p-2 hover:bg-red-50 rounded-lg transition-colors flex-shrink-0"
                      >
                        <AlertCircle className="w-4 h-4 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </button>
                    </div>
                  </Link>
                </motion.div>
              ))}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-between">
                  <button
                    disabled={currentPage === 1}
                    className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 font-medium text-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    Previous
                  </button>
                  <span className="text-sm text-gray-600">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 font-medium text-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : (
            <EmptyState />
          )}
        </div>
      </motion.div>
    </DashboardLayout>
  );
}
