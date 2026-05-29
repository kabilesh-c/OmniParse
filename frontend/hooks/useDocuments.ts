import { useState, useCallback, useEffect, useRef } from 'react';

export interface Document {
  id: string;
  original_filename: string;
  file_type: string;
  file_size_bytes: number;
  doc_type: string;
  status: 'QUEUED' | 'PREPROCESSING' | 'OCR' | 'EXTRACTING' | 'SCORING' | 'DONE' | 'FAILED';
  created_at: string;
  processing_time_ms?: number;
  confidence_score?: number;
}

interface DocumentsResponse {
  documents: Document[];
  total: number;
}

interface UseDocumentsOptions {
  page?: number;
  limit?: number;
  docType?: string;
  sortBy?: 'created_at' | 'confidence_score';
  search?: string;
}

export function useDocuments(options: UseDocumentsOptions = {}) {
  const {
    page = 1,
    limit = 20,
    docType = '',
    sortBy = 'created_at',
    search = '',
  } = options;

  const [documents, setDocuments] = useState<Document[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState(search);
  
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const fetchDocuments = useCallback(async (
    currentPage: number = page,
    currentSearch: string = searchQuery,
    currentDocType: string = docType,
    currentSortBy: string = sortBy,
  ) => {
    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      params.append('page', Math.max(1, currentPage).toString());
      params.append('limit', limit.toString());
      
      if (currentSearch) {
        params.append('search', currentSearch);
      }
      if (currentDocType) {
        params.append('doc_type', currentDocType);
      }
      params.append('sort_by', currentSortBy);

      const response = await fetch(`/api/documents?${params.toString()}`);

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Unauthorized - please login');
        }
        throw new Error(`HTTP ${response.status}`);
      }

      const data: DocumentsResponse = await response.json();
      setDocuments(data.documents);
      setTotal(data.total);
      setTotalPages(Math.ceil(data.total / limit));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch documents');
      setDocuments([]);
    } finally {
      setIsLoading(false);
    }
  }, [limit, sortBy]);

  // Handle search with debounce (300ms)
  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      fetchDocuments(1, query, docType, sortBy);
    }, 300);
  }, [docType, sortBy, fetchDocuments]);

  // Initial fetch and dependency updates
  useEffect(() => {
    fetchDocuments(page, searchQuery, docType, sortBy);
  }, [page, docType, sortBy]); // Don't include searchQuery here to avoid loop

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  const deleteDocument = useCallback(async (docId: string) => {
    try {
      const response = await fetch(`/api/documents/documents/${docId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Document not found');
        }
        if (response.status === 401) {
          throw new Error('Unauthorized');
        }
        throw new Error(`HTTP ${response.status}`);
      }

      // Remove from local state
      setDocuments(prev => prev.filter(doc => doc.id !== docId));
      setTotal(prev => Math.max(0, prev - 1));
      setTotalPages(prev => Math.ceil(Math.max(0, total - 1) / limit));
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to delete document';
      setError(errorMsg);
      throw err;
    }
  }, [total, limit]);

  return {
    documents,
    total,
    totalPages,
    currentPage: page,
    isLoading,
    error,
    searchQuery,
    handleSearch,
    deleteDocument,
    refetch: () => fetchDocuments(page, searchQuery, docType, sortBy),
  };
}
