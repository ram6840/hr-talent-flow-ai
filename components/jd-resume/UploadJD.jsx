'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Button from '../ui/Button';
import Card from '../ui/Card';
import FileUpload from '../ui/FileUpload';
import Alert from '../ui/Alert';
import LoadingSpinner from '../ui/LoadingSpinner';

export default function UploadJD({ mode = 'page', onClose }) {
  const router = useRouter();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const isImageFile = (file) => {
    const imageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/bmp', 'image/webp', 'image/svg+xml'];
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.svg'];
    const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
    return imageTypes.includes(file.type) || imageExtensions.includes(fileExtension);
  };

  const handleFileSelect = (selectedFile) => {
    if (isImageFile(selectedFile)) {
      setError('Image files are not supported. Please upload PDF, DOC, DOCX, or TXT files only.');
      setFile(null);
      return;
    }
    setFile(selectedFile);
    setError('');
    setSuccess(false);
  };

  const convertFileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64String = reader.result.split(',')[1]; // Remove data:type;base64, prefix
        resolve(base64String);
      };
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file to upload.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      // Convert file to base64
      const base64Data = await convertFileToBase64(file);

      // Create JD object
      const jdData = {
        id: Date.now().toString(), // Generate unique ID
        filename: file.name,
        title: file.name.replace(/\.[^/.]+$/, ''), // Remove extension for title
        base64: base64Data,
        uploadedAt: new Date().toISOString(),
        size: file.size,
        type: file.type,
      };

      // Get existing JDs from localStorage
      const existingJDs = JSON.parse(localStorage.getItem('jds') || '[]');
      
      // Add new JD
      existingJDs.push(jdData);
      
      // Save back to localStorage
      localStorage.setItem('jds', JSON.stringify(existingJDs));

      // Dispatch custom event to notify other components
      window.dispatchEvent(new Event('localStorageUpdate'));

      setSuccess(true);

      // In dialog mode, just close and let parent refresh the list
      if (mode === 'dialog') {
        setTimeout(() => {
          if (onClose) onClose(true);
        }, 800);
      } else {
        setTimeout(() => {
          router.push('/upload-resume');
        }, 1500);
      }
    } catch (err) {
      console.error('Upload error:', err);
      setError('An error occurred during upload. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (mode === 'dialog' && onClose) {
      onClose(false);
    } else {
      router.push('/dashboard');
    }
  };

  const containerClasses =
    mode === 'dialog'
      ? ''
      : 'min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8';

  const innerClasses = mode === 'dialog' ? 'w-full' : 'max-w-3xl mx-auto';

  const content = (
    <>
      {error && (
        <Alert type="error" message={error} onClose={() => setError('')} className="mb-6" />
      )}

      {success && (
        <Alert type="success" message="JD uploaded successfully! Redirecting..." className="mb-6" />
      )}

      <div className="space-y-6">
        <FileUpload
          label="Job Description File"
          accept=".pdf,.doc,.docx,.txt"
          onFileSelect={handleFileSelect}
          maxSize={10 * 1024 * 1024} // 10MB
          error={error && !file ? error : ''}
        />

        {file && (
          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <svg className={`w-8 h-8 flex-shrink-0 ${mode === 'dialog' ? 'text-sky-400' : 'text-sky-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <div className="flex-1 min-w-0">
                <p className={`font-medium truncate ${mode === 'dialog' ? 'text-slate-50' : 'text-gray-900'}`}>{file.name}</p>
                <p className={`text-sm ${mode === 'dialog' ? 'text-slate-400' : 'text-gray-500'}`}>
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            </div>
            <button
              onClick={() => setFile(null)}
              className="text-red-500 hover:text-red-400 cursor-pointer flex-shrink-0 ml-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        <div className="flex">
          <Button
            variant="primary"
            onClick={handleUpload}
            disabled={!file || loading}
            className="flex-1"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <LoadingSpinner size="sm" />
                Uploading...
              </span>
            ) : (
              'Upload JD'
            )}
          </Button>
        </div>
      </div>
    </>
  );

  return (
    <div className={containerClasses}>
      <div className={innerClasses}>
        {mode === 'dialog' ? (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold text-slate-50">
                Upload Job Description
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Upload a job description file to get started
              </p>
            </div>
            {content}
          </div>
        ) : (
          <Card title="Upload Job Description" subtitle="Upload a job description file to get started">
            {content}
          </Card>
        )}
      </div>
    </div>
  );
}

