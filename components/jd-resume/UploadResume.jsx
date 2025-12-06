'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Button from '../ui/Button';
import Card from '../ui/Card';
import FileUpload from '../ui/FileUpload';
import Alert from '../ui/Alert';
import LoadingSpinner from '../ui/LoadingSpinner';

export default function UploadResume({ mode = 'page', onClose, onSuccess }) {
  const router = useRouter();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const isImageFile = (file) => {
    const imageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/bmp', 'image/webp', 'image/svg+xml'];
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.svg'];
    const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
    return imageTypes.includes(file.type) || imageExtensions.includes(fileExtension);
  };

  const handleFileSelect = (selectedFiles) => {
    const fileArray = Array.isArray(selectedFiles) ? selectedFiles : [selectedFiles];
    
    // Check for image files
    const imageFiles = fileArray.filter(file => isImageFile(file));
    if (imageFiles.length > 0) {
      setError(`Image files are not supported. Please upload PDF, DOC, DOCX, or TXT files only. ${imageFiles.length} image file(s) were rejected.`);
      // Only add non-image files
      const validFiles = fileArray.filter(file => !isImageFile(file));
      if (validFiles.length > 0) {
        setFiles(prev => [...prev, ...validFiles]);
      }
      return;
    }
    
    setFiles(prev => [...prev, ...fileArray]);
    setError('');
    setSuccess(false);
  };

  const handleRemoveFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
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
    if (files.length === 0) {
      setError('Please select at least one resume file to upload.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      // Convert all files to base64
      const resumePromises = files.map(async (file) => {
        const base64Data = await convertFileToBase64(file);
        return {
          id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, // Generate unique ID
          filename: file.name,
          base64: base64Data,
          uploadedAt: new Date().toISOString(),
          size: file.size,
          type: file.type,
        };
      });

      const resumeData = await Promise.all(resumePromises);

      // Get existing resumes from localStorage
      const existingResumes = JSON.parse(localStorage.getItem('resumes') || '[]');
      
      // Add new resumes
      existingResumes.push(...resumeData);
      
      // Save back to localStorage
      localStorage.setItem('resumes', JSON.stringify(existingResumes));

      // Dispatch custom event to notify other components
      window.dispatchEvent(new Event('localStorageUpdate'));

      setSuccess(true);
      if (mode === 'dialog' && onSuccess) {
        setTimeout(() => {
          onSuccess();
          if (onClose) onClose();
        }, 800);
      } else {
        setTimeout(() => {
          router.push('/select-jd-resumes');
        }, 1500);
      }
    } catch (err) {
      console.error('Upload error:', err);
      setError('An error occurred during upload. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const content = (
    <>
      {error && (
        <Alert type="error" message={error} onClose={() => setError('')} className="mb-6" />
      )}

      {success && (
        <Alert type="success" message="Resumes uploaded successfully!" className="mb-6" />
      )}

      <div className="space-y-6">
        <FileUpload
          label="Resume Files"
          accept=".pdf,.doc,.docx,.txt"
          multiple={true}
          onFileSelect={handleFileSelect}
          maxSize={10 * 1024 * 1024} // 10MB
          error={error && files.length === 0 ? error : ''}
        />

        {files.length > 0 && (
          <div className="space-y-2">
            <h3 className={`text-sm font-medium ${mode === 'dialog' ? 'text-slate-300' : 'text-gray-700'}`}>
              Selected Files ({files.length})
            </h3>
            <div className="space-y-2">
              {files.map((file, index) => (
                <div key={index} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <svg className={`w-8 h-8 flex-shrink-0 ${mode === 'dialog' ? 'text-cyan-400' : 'text-sky-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                    onClick={() => handleRemoveFile(index)}
                    className="text-red-600 hover:text-red-700 cursor-pointer flex-shrink-0 ml-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-4">
          <Button
            variant="primary"
            onClick={handleUpload}
            disabled={files.length === 0 || loading}
            className="flex-1"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <LoadingSpinner size="sm" />
                Uploading...
              </span>
            ) : (
              `Upload ${files.length} Resume${files.length !== 1 ? 's' : ''}`
            )}
          </Button>
        </div>
      </div>
    </>
  );

  if (mode === 'dialog') {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-sky-300 via-cyan-300 to-emerald-300 bg-clip-text text-transparent">
            Upload Resumes
          </h2>
          <p className="mt-2 text-slate-300">Upload multiple resume files to match against the job description</p>
        </div>
        {content}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <Card 
          title="Upload Resumes" 
          subtitle="Upload multiple resume files to match against the job description"
        >
          {content}
        </Card>
      </div>
    </div>
  );
}

