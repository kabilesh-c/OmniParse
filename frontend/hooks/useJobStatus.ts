import { useState, useEffect, useCallback } from 'react';

export type ProcessingStatus =
  | 'QUEUED'
  | 'PREPROCESSING'
  | 'OCR'
  | 'EXTRACTING'
  | 'SCORING'
  | 'DONE'
  | 'FAILED';

interface JobStatus {
  job_id: string;
  status: ProcessingStatus;
  current_stage: number;
  total_stages: number;
  progress: number;
  error?: string;
}

export function useJobStatus(jobId: string | null) {
  const [status, setStatus] = useState<JobStatus | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStatus = useCallback(async () => {
    if (!jobId) return;

    try {
      const response = await fetch(`/api/documents/${jobId}/status`);
      if (!response.ok) throw new Error('Failed to fetch status');

      const data = await response.json();
      setStatus(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    }
  }, [jobId]);

  useEffect(() => {
    if (!jobId) return;

    setIsLoading(true);
    fetchStatus();

    // Poll every 500ms while processing
    const interval = setInterval(() => {
      fetchStatus();
    }, 500);

    return () => clearInterval(interval);
  }, [jobId, fetchStatus]);

  return {
    status,
    isLoading,
    error,
    refetch: fetchStatus,
  };
}
