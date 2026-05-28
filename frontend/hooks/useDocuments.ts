import { useState, useCallback, useEffect } from 'react';

export interface Document {
  id: string;
  file_name: string;
  doc_type: string;
  uploaded_at: string;
  status: 'processing' | 'done' | 'failed';
  confidence_score?: number;
}

interface DocumentsResponse {
  documents: Document[];
  total: number;
  page: number;
  limit: number;
}

export function useDocuments(page: number = 1, limit: number = 20) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDocuments = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/documents?page=${page}&limit=${limit}`);

      if (!response.ok) {
        throw new Error('Failed to fetch documents');
      }

      const data: DocumentsResponse = await response.json();
      setDocuments(data.documents);
      setTotal(data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  }, [page, limit]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  return {
    documents,
    total,
    isLoading,
    error,
    refetch: fetchDocuments,
  };
}
