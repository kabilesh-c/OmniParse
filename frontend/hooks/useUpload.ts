import { useState, useCallback } from 'react';

interface UploadError {
  type: 'validation' | 'upload' | 'network';
  message: string;
}

export function useUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<UploadError | null>(null);

  const validateFile = useCallback((f: File): UploadError | null => {
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];

    if (!allowedTypes.includes(f.type)) {
      return {
        type: 'validation',
        message: 'File type not supported. Allowed: PDF, JPG, PNG, WebP',
      };
    }

    const maxSize = 10 * 1024 * 1024; // 10MB
    if (f.size > maxSize) {
      return {
        type: 'validation',
        message: 'File too large. Maximum size: 10MB',
      };
    }

    return null;
  }, []);

  const handleFileSelect = useCallback((f: File) => {
    const validationError = validateFile(f);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setFile(f);

    // Create preview for images
    if (f.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreview(e.target?.result as string);
      };
      reader.readAsDataURL(f);
    }
  }, [validateFile]);

  const upload = useCallback(async () => {
    if (!file) return null;

    setIsLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/documents/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const data = await response.json();
      return data.job_id;
    } catch (err) {
      setError({
        type: 'upload',
        message: err instanceof Error ? err.message : 'Upload failed',
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [file]);

  return {
    file,
    preview,
    isLoading,
    error,
    handleFileSelect,
    upload,
    clearFile: () => {
      setFile(null);
      setPreview('');
      setError(null);
    },
  };
}
