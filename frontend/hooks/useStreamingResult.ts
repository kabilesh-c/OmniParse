import { useState, useEffect, useCallback } from 'react';

interface StreamingChunk {
  type: 'chunk' | 'complete' | 'error';
  data?: string;
  error?: string;
}

export function useStreamingResult(jobId: string | null) {
  const [result, setResult] = useState<string>('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const connect = useCallback(async () => {
    if (!jobId) return;

    setIsStreaming(true);
    setError(null);
    setResult('');

    try {
      const response = await fetch(`/api/documents/${jobId}/stream`);

      if (!response.ok) {
        throw new Error('Failed to connect to stream');
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No reader available');

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          setIsStreaming(false);
          break;
        }

        buffer += decoder.decode(value, { stream: true });

        // Process complete lines
        const lines = buffer.split('\n');
        buffer = lines[lines.length - 1];

        for (let i = 0; i < lines.length - 1; i++) {
          const line = lines[i].trim();
          if (line.startsWith('data: ')) {
            try {
              const chunk = JSON.parse(line.slice(6));
              if (chunk.type === 'chunk') {
                setResult((prev) => prev + (chunk.data || ''));
              } else if (chunk.type === 'complete') {
                setIsStreaming(false);
              } else if (chunk.type === 'error') {
                throw new Error(chunk.error);
              }
            } catch (e) {
              // Skip invalid JSON
            }
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Streaming error');
      setIsStreaming(false);
    }
  }, [jobId]);

  useEffect(() => {
    if (jobId) {
      connect();
    }
  }, [jobId, connect]);

  return {
    result,
    isStreaming,
    error,
    retry: connect,
  };
}
