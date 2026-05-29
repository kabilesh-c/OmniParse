import { useState, useEffect, useCallback, useRef } from 'react';

export type ProcessingStatus =
  | 'QUEUED'
  | 'PREPROCESSING'
  | 'OCR'
  | 'EXTRACTING'
  | 'SCORING'
  | 'DONE'
  | 'FAILED';

export type PipelineStage = 
  | 'preprocessing'
  | 'ocr'
  | 'classification'
  | 'extracting'
  | 'scoring';

interface StageInfo {
  status: 'pending' | 'active' | 'complete';
  duration?: number;
}

interface JobState {
  job_id: string;
  status: ProcessingStatus;
  stages: Record<PipelineStage, StageInfo>;
  current_stage: PipelineStage | null;
  error?: string;
}

interface ExtractionResult {
  fields: Record<string, {
    value: string;
    confidence: number;
    source?: string;
  }>;
  raw_ocr?: Record<string, any>;
  doc_type?: string;
  confidence_score?: number;
}

export function useJobStatus(jobId: string | null) {
  const [jobState, setJobState] = useState<JobState | null>(null);
  const [streamingText, setStreamingText] = useState<string>('');
  const [result, setResult] = useState<ExtractionResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);

  // References for cleanup
  const eventSourceRef = useRef<EventSource | null>(null);
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const pollingAttemptsRef = useRef(0);
  const pollingDelayRef = useRef(500); // Start with 500ms

  // Cleanup function
  const cleanup = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
  }, []);

  // Fetch status via polling
  const fetchStatus = useCallback(async () => {
    if (!jobId) return;

    try {
      const response = await fetch(`/api/documents/${jobId}/status`);
      if (!response.ok) {
        if (response.status === 404) {
          setError('Document not found');
          setIsLoading(false);
          return;
        }
        throw new Error(`Status code: ${response.status}`);
      }

      const data = await response.json();
      setJobState(data);
      setError(null);

      // Check if done
      if (data.status === 'DONE') {
        setIsLoading(false);
        setIsCompleted(true);
        cleanup();
        return;
      }

      if (data.status === 'FAILED') {
        setError(data.error || 'Processing failed');
        setIsLoading(false);
        cleanup();
        return;
      }

      // Exponential backoff: 500ms -> 1s -> 2s -> 4s -> 8s (max)
      pollingAttemptsRef.current += 1;
      pollingDelayRef.current = Math.min(500 * Math.pow(2, pollingAttemptsRef.current - 1), 8000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      setIsLoading(false);
    }
  }, [jobId, cleanup]);

  // Start SSE stream
  const startSSEStream = useCallback(() => {
    if (!jobId) return;

    try {
      const eventSource = new EventSource(`/api/documents/${jobId}/stream`);

      eventSource.addEventListener('stage_update', (event: Event) => {
        try {
          const data = JSON.parse((event as MessageEvent).data);
          setJobState(data);
          pollingAttemptsRef.current = 0; // Reset exponential backoff on new data
          pollingDelayRef.current = 500;
        } catch (e) {
          console.error('Failed to parse stage_update:', e);
        }
      });

      eventSource.addEventListener('llm_chunk', (event: Event) => {
        try {
          const chunk = (event as MessageEvent).data;
          setStreamingText(prev => prev + chunk);
        } catch (e) {
          console.error('Failed to parse llm_chunk:', e);
        }
      });

      eventSource.addEventListener('complete', (event: Event) => {
        try {
          const data = JSON.parse((event as MessageEvent).data);
          setResult(data);
          setIsCompleted(true);
          setIsLoading(false);
          setError(null);
          eventSource.close();
          eventSourceRef.current = null;
        } catch (e) {
          console.error('Failed to parse complete:', e);
        }
      });

      eventSource.addEventListener('error', (event: Event) => {
        try {
          const data = JSON.parse((event as MessageEvent).data);
          setError(data.message || 'Stream error');
          setIsLoading(false);
          eventSource.close();
          eventSourceRef.current = null;
        } catch (e) {
          console.error('Failed to parse error event:', e);
        }
      });

      eventSource.addEventListener('timeout', (event: Event) => {
        try {
          setError('Processing timeout - exceeded 5 minutes');
          setIsLoading(false);
          eventSource.close();
          eventSourceRef.current = null;
        } catch (e) {
          console.error('Failed to parse timeout:', e);
        }
      });

      eventSource.onerror = () => {
        console.warn('SSE connection failed, falling back to polling');
        eventSource.close();
        eventSourceRef.current = null;
        // Start polling as fallback
        if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = setInterval(fetchStatus, pollingDelayRef.current);
      };

      eventSourceRef.current = eventSource;
    } catch (err) {
      console.error('Failed to start SSE stream:', err);
      // Fall back to polling
      if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = setInterval(fetchStatus, pollingDelayRef.current);
    }
  }, [jobId, fetchStatus]);

  // Main effect
  useEffect(() => {
    if (!jobId) return;

    setIsLoading(true);
    setStreamingText('');
    setResult(null);
    setError(null);
    setIsCompleted(false);
    pollingAttemptsRef.current = 0;
    pollingDelayRef.current = 500;

    // Try SSE first
    startSSEStream();

    // Cleanup on unmount
    return () => {
      cleanup();
    };
  }, [jobId, startSSEStream, cleanup]);

  return {
    jobState,
    streamingText,
    result,
    isLoading,
    error,
    isCompleted,
    refetch: fetchStatus,
  };
}
