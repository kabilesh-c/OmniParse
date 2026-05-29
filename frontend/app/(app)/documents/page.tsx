'use client';

import { useState, useRef, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, ChevronDown, FileText, CheckCircle, AlertCircle, Trash2 } from 'lucide-react';
import { DashboardLayout } from '@/components/layout';
import Link from 'next/link';
import { useDocuments } from '@/hooks/useDocuments';

// Skeleton Loading Component
function DocumentSkeleton() {
  return (
    <motion.div
      className="rounded-lg p-4 border border-gray-200 bg-white"
      animate={{ opacity: [0.5, 1] }}
      transition={{ duration: 2, repeat: Infinity }}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="h-5 bg-gray-200 rounded w-3/4 mb-2" />
          <div className="h-4 bg-gray-100 rounded w-1/2" />
        </div>
        <div className="h-8 w-16 bg-gray-200 rounded" />
      </div>
      <div className="flex gap-2">
        <div className="h-6 w-20 bg-gray-100 rounded" />
        <div className="h-6 w-16 bg-gray-100 rounded" />
      </div>
    </motion.div>
  );
}

// Empty State Component
function EmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center py-16 px-4"
    >
      <div className="inline-block p-4 bg-violet-100 rounded-full mb-4">
        <FileText className="w-8 h-8 text-violet-600" />
      </div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">No documents yet</h3>
      <p className="text-gray-600 mb-6">Start by uploading a document to begin extraction</p>
      <Link
        href="/dashboard/upload"
        className="inline-block px-6 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors"
      >
        Upload Document
      </Link>
    </motion.div>
  );
}

export default function DocumentsPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState<'created_at' | 'confidence_score'>('created_at');
  const [docTypeFilter, setDocTypeFilter] = useState('');
  const [searchInput, setSearchInput] = useState('');

  const {
    documents,
    total,
    totalPages,
    isLoading,
    error,
    searchQuery,
    handleSearch,
    deleteDocument,
    refetch,
  } = useDocuments({
    page: currentPage,
    limit: 20,
    docType: docTypeFilter,
    sortBy,
    search: searchInput,
  });

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchInput(value);
    handleSearch(value);
    setCurrentPage(1);
  };

  const handleDelete = async (docId: string) => {
    if (confirm('Are you sure you want to delete this document?')) {
      try {
        await deleteDocument(docId);
      } catch (err) {
        alert('Failed to delete document');
      }
    }
  };

  const getConfidenceColor = (confidence: number | undefined) => {
    if (!confidence) return 'bg-gray-100 text-gray-800';
    if (confidence >= 85) return 'bg-green-100 text-green-800';
    if (confidence >= 65) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getStatusIcon = (status: string) => {
    if (status === 'DONE') return <CheckCircle className="w-4 h-4 text-green-600" />;
    if (status === 'FAILED') return <AlertCircle className="w-4 h-4 text-red-600" />;
    return <div className="w-4 h-4 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />;
  };

  const getStatusText = (status: string) => {
    const statusMap: Record<string, string> = {
      QUEUED: 'Queued',
      PREPROCESSING: 'Preprocessing',
      OCR: 'OCR Scanning',
      EXTRACTING: 'Extracting',
      SCORING: 'Scoring',
      DONE: 'Complete',
      FAILED: 'Failed',
    };
    return statusMap[status] || status;
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto py-8 px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Document History</h1>
          <p className="text-gray-600">View and manage all your extracted documents</p>
        </div>

        {/* Controls */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {/* Search */}
          <div className="relative col-span-1 md:col-span-2">
            <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search documents..."
              value={searchInput}
              onChange={handleSearchChange}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-violet-600 focus:border-transparent outline-none"
            />
          </div>

          {/* Sort */}
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as 'created_at' | 'confidence_score');
                setCurrentPage(1);
              }}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-violet-600 focus:border-transparent outline-none appearance-none cursor-pointer"
            >
              <option value="created_at">Recently Added</option>
              <option value="confidence_score">Highest Confidence</option>
            </select>
          </div>

          {/* Filter */}
          <div className="relative">
            <select
              value={docTypeFilter}
              onChange={(e) => {
                setDocTypeFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-violet-600 focus:border-transparent outline-none appearance-none cursor-pointer"
            >
              <option value="">All Types</option>
              <option value="aadhaar">Aadhaar</option>
              <option value="marksheet">Marksheet</option>
              <option value="degree">Degree</option>
              <option value="pan">PAN</option>
              <option value="passport">Passport</option>
              <option value="invoice">Invoice</option>
            </select>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-4 bg-red-50 text-red-800 rounded-lg border border-red-200 mb-6"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              <p>{error}</p>
            </div>
          </motion.div>
        )}

        {/* Loading State */}
        {isLoading && documents.length === 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {[...Array(5)].map((_, i) => (
              <DocumentSkeleton key={i} />
            ))}
          </div>
        ) : documents.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            {/* Documents List */}
            <div className="space-y-3 mb-6">
              {documents.map((doc) => (
                <motion.div
                  key={doc.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-lg p-4 border border-gray-200 bg-white hover:shadow-md transition-shadow"
                >
                  <Link href={`/documents/${doc.id}`}>
                    <div className="flex items-start justify-between cursor-pointer hover:bg-gray-50 p-2 -m-2 rounded">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <FileText className="w-5 h-5 text-violet-600 flex-shrink-0" />
                          <h3 className="font-semibold text-gray-900 truncate">
                            {doc.original_filename}
                          </h3>
                        </div>
                        <div className="flex flex-wrap gap-2 items-center">
                          <span className="text-xs bg-violet-100 text-violet-800 px-2 py-1 rounded-full">
                            {doc.doc_type || 'Unknown'}
                          </span>
                          <span className="text-xs text-gray-500">
                            {new Date(doc.created_at).toLocaleString()}
                          </span>
                          <span className="text-xs text-gray-500">
                            {(doc.file_size_bytes / 1024 / 1024).toFixed(1)} MB
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 ml-4 flex-shrink-0">
                        {/* Status */}
                        <div className="flex items-center gap-1">
                          {getStatusIcon(doc.status)}
                          <span className="text-xs font-medium text-gray-600">
                            {getStatusText(doc.status)}
                          </span>
                        </div>

                        {/* Confidence Score */}
                        {doc.status === 'DONE' && doc.confidence_score !== undefined && (
                          <span
                            className={`text-xs font-semibold px-2 py-1 rounded ${getConfidenceColor(
                              doc.confidence_score
                            )}`}
                          >
                            {Math.round(doc.confidence_score)}%
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>

                  {/* Delete Button */}
                  <button
                    onClick={() => handleDelete(doc.id)}
                    className="mt-2 text-xs text-red-600 hover:text-red-700 flex items-center gap-1 transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                    Delete
                  </button>
                </motion.div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  Showing {(currentPage - 1) * 20 + 1} to {Math.min(currentPage * 20, total)} of{' '}
                  {total} documents
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-2 rounded-lg border border-gray-300 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-2 rounded-lg border border-gray-300 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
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
