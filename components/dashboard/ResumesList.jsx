'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import mammoth from 'mammoth';
import Button from '../ui/Button';
import LoadingSpinner from '../ui/LoadingSpinner';
import UploadResume from '../jd-resume/UploadResume';
import { formatDate } from '../utils/dateFormatter';

// Lazy-load PDF preview on the client only to avoid DOMMatrix issues on the server
const PDFPreview = dynamic(() => import('./PDFPreview'), { ssr: false });

export default function ResumesList() {
  const router = useRouter();
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [previewFile, setPreviewFile] = useState(null);
  const [previewContent, setPreviewContent] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pdfUrl, setPdfUrl] = useState(null);
  const [pdfArrayBuffer, setPdfArrayBuffer] = useState(null);
  const [pdfError, setPdfError] = useState(null);

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    setLoading(true);
    try {
      // First try to get from localStorage
      const localResumes = JSON.parse(localStorage.getItem('resumes') || '[]');
      
      if (localResumes.length > 0) {
        // Use localStorage data
        setResumes(localResumes);
      } else {
        // Fallback to API if localStorage is empty
        const response = await fetch('/api/resume/list');
        if (response.ok) {
          const data = await response.json();
          setResumes(data);
        }
      }
    } catch (err) {
      console.error('Failed to fetch resumes:', err);
      // Fallback to localStorage on error
      try {
        const localResumes = JSON.parse(localStorage.getItem('resumes') || '[]');
        setResumes(localResumes);
      } catch (localErr) {
        console.error('Failed to read from localStorage:', localErr);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (resume) => {
    setDeleteConfirm(resume);
  };

  const confirmDelete = () => {
    if (!deleteConfirm) return;

    try {
      // Get existing resumes from localStorage
      const existingResumes = JSON.parse(localStorage.getItem('resumes') || '[]');
      
      // Remove the resume with matching ID
      const updatedResumes = existingResumes.filter((resume) => resume.id !== deleteConfirm.id);
      
      // Save back to localStorage
      localStorage.setItem('resumes', JSON.stringify(updatedResumes));
      
      // Dispatch custom event to notify other components
      window.dispatchEvent(new Event('localStorageUpdate'));
      
      // Update state
      setResumes(updatedResumes);
      
      // Close confirmation dialog
      setDeleteConfirm(null);
    } catch (err) {
      console.error('Failed to delete resume:', err);
    }
  };

  const handleFileClick = async (resume) => {
    setPreviewFile(resume);
    setPreviewContent(null);
    setPageNumber(1);
    setNumPages(null);
    setPdfError(null);
    
    // Clean up previous PDF URL
    if (pdfUrl) {
      URL.revokeObjectURL(pdfUrl);
      setPdfUrl(null);
    }
    setPdfArrayBuffer(null);

    const fileExtension = resume.filename.split('.').pop().toLowerCase();
    
    // For PDF files, convert base64 to ArrayBuffer and blob URL
    if (fileExtension === 'pdf') {
      setPreviewLoading(true);
      try {
        // Extract base64 data
        const base64Data = resume.base64.includes(',') ? resume.base64.split(',')[1] : resume.base64;
        
        // Convert base64 to ArrayBuffer
        const byteCharacters = atob(base64Data);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const arrayBuffer = byteArray.buffer;
        
        // Set ArrayBuffer for react-pdf
        setPdfArrayBuffer(arrayBuffer);
        
        // Also create blob URL as fallback
        const blob = new Blob([byteArray], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        setPdfUrl(url);
      } catch (err) {
        console.error('Failed to create PDF:', err);
        setPdfError('Failed to process PDF file. Please check if the file is valid.');
        setPreviewLoading(false);
      }
    }
    
    // For DOCX files, convert to HTML using mammoth
    if (fileExtension === 'docx') {
      setPreviewLoading(true);
      try {
        // Extract base64 data
        const base64Data = resume.base64.includes(',') ? resume.base64.split(',')[1] : resume.base64;
        
        // Convert base64 to ArrayBuffer
        const byteCharacters = atob(base64Data);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const arrayBuffer = byteArray.buffer;
        
        // Convert DOCX to HTML using mammoth
        const result = await mammoth.convertToHtml({ arrayBuffer });
        setPreviewContent(result.value);
      } catch (err) {
        console.error('Failed to convert DOCX:', err);
        setPreviewContent(null);
      } finally {
        setPreviewLoading(false);
      }
    }
  };

  // Cleanup blob URL on unmount
  useEffect(() => {
    return () => {
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
      }
    };
  }, [pdfUrl]);

  const onDocumentLoadSuccess = ({ numPages }) => {
    setNumPages(numPages);
    setPreviewLoading(false);
    setPdfError(null);
  };

  const onDocumentLoadError = (error) => {
    console.error('PDF load error:', error);
    console.error('Error details:', {
      message: error?.message,
      name: error?.name,
      stack: error?.stack,
      pdfUrl: pdfUrl,
      hasArrayBuffer: !!pdfArrayBuffer
    });
    setPreviewLoading(false);
    setPdfError(`Failed to load PDF file: ${error?.message || 'Unknown error'}. Please try downloading the file instead.`);
  };

  // Filter and paginate Resumes
  const filteredResumes = resumes.filter((resume) => {
    const searchLower = searchQuery.toLowerCase();
    const filename = (resume.filename || '').toLowerCase();
    return filename.includes(searchLower);
  });

  const totalPages = Math.ceil(filteredResumes.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedResumes = filteredResumes.slice(startIndex, endIndex);

  // Reset to page 1 when search query changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const getFilePreviewUrl = (file) => {
    if (!file || !file.base64) return null;
    
    const fileExtension = file.filename.split('.').pop().toLowerCase();
    const mimeType = file.type || getMimeTypeFromExtension(fileExtension);
    
    // Check if base64 already includes data URL prefix
    const base64Data = file.base64.includes(',') ? file.base64.split(',')[1] : file.base64;
    
    return `data:${mimeType};base64,${base64Data}`;
  };

  const getMimeTypeFromExtension = (ext) => {
    const mimeTypes = {
      'pdf': 'application/pdf',
      'txt': 'text/plain',
      'doc': 'application/msword',
      'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    };
    return mimeTypes[ext] || 'application/octet-stream';
  };

  const handleDownload = () => {
    if (!previewFile || !previewFile.base64) return;

    try {
      const fileExtension = previewFile.filename.split('.').pop().toLowerCase();
      const mimeType = previewFile.type || getMimeTypeFromExtension(fileExtension);
      
      // Extract base64 data if it includes data URL prefix
      const base64Data = previewFile.base64.includes(',') ? previewFile.base64.split(',')[1] : previewFile.base64;
      
      // Convert base64 to blob
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: mimeType });
      
      // Create download link
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = previewFile.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to download file:', err);
    }
  };

  const renderPreview = () => {
    if (!previewFile) return null;

    const fileExtension = previewFile.filename.split('.').pop().toLowerCase();

    if (fileExtension === 'pdf') {
      if (pdfError) {
        return (
          <div className="w-full h-full min-h-[600px] rounded-lg bg-slate-900 p-6 flex flex-col items-center justify-center">
            <svg className="w-16 h-16 text-slate-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-slate-300 mb-2">{pdfError}</p>
            <Button variant="primary" onClick={handleDownload} className="mt-4">
              <span className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download File
              </span>
            </Button>
          </div>
        );
      }

      if (!pdfArrayBuffer && !pdfUrl) {
        return (
          <div className="w-full h-full min-h-[600px] rounded-lg bg-slate-900 p-6 flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <LoadingSpinner size="md" />
              <p className="text-slate-400">Loading PDF...</p>
            </div>
          </div>
        );
      }

      return (
        <PDFPreview
          file={pdfArrayBuffer || pdfUrl}
          pageNumber={pageNumber}
          numPages={numPages}
          onPageChange={(page) => setPageNumber(page)}
          onDocumentLoadSuccess={onDocumentLoadSuccess}
          onDocumentLoadError={onDocumentLoadError}
        />
      );
    } else if (fileExtension === 'txt') {
      try {
        // Extract base64 data if it includes data URL prefix
        const base64Data = previewFile.base64.includes(',') ? previewFile.base64.split(',')[1] : previewFile.base64;
        const textContent = atob(base64Data);
        return (
          <div className="w-full h-full min-h-[600px] rounded-lg bg-slate-900 p-6 overflow-auto">
            <pre className="text-slate-200 whitespace-pre-wrap font-mono text-sm">{textContent}</pre>
          </div>
        );
      } catch (err) {
        return (
          <div className="w-full h-full min-h-[600px] rounded-lg bg-slate-900 p-6 flex items-center justify-center">
            <p className="text-slate-400">Unable to preview this file.</p>
          </div>
        );
      }
    } else if (fileExtension === 'docx') {
      if (previewLoading) {
        return (
          <div className="w-full h-full min-h-[600px] rounded-lg bg-slate-900 p-6 flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <LoadingSpinner size="md" />
              <p className="text-slate-400">Loading preview...</p>
            </div>
          </div>
        );
      }
      
      if (previewContent) {
        return (
          <div className="w-full h-full min-h-[600px] rounded-lg bg-white p-6 overflow-auto">
            <div 
              className="prose prose-slate max-w-none"
              dangerouslySetInnerHTML={{ __html: previewContent }}
              style={{
                color: '#1e293b',
                fontFamily: 'var(--font-poppins), sans-serif'
              }}
            />
          </div>
        );
      } else {
        return (
          <div className="w-full h-full min-h-[600px] rounded-lg bg-slate-900 p-6 flex flex-col items-center justify-center">
            <svg className="w-16 h-16 text-slate-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-slate-300 mb-2">Unable to preview this DOCX file</p>
            <p className="text-sm text-slate-400 mb-4">Please download the file to view its contents</p>
            <Button variant="primary" onClick={handleDownload}>
              <span className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download File
              </span>
            </Button>
          </div>
        );
      }
    } else {
      // For older DOC files (not DOCX)
      return (
        <div className="w-full h-full min-h-[600px] rounded-lg bg-slate-900 p-6 flex flex-col items-center justify-center">
          <svg className="w-16 h-16 text-slate-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="text-slate-300 mb-2">Preview not available for {fileExtension.toUpperCase()} files</p>
          <p className="text-sm text-slate-400 mb-2">DOC files (older format) require special software to view</p>
          <p className="text-sm text-slate-400 mb-4">Please download the file to view its contents</p>
          <Button variant="primary" onClick={handleDownload}>
            <span className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download File
            </span>
          </Button>
        </div>
      );
    }
  };

  return (
    <div className="space-y-6 flex-1 flex flex-col overflow-hidden">
      {/* Title left, Search + Upload button right */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-sky-300 via-cyan-300 to-emerald-300 bg-clip-text text-transparent">
          Resumes
        </h1>
        <div className="flex flex-1 sm:flex-none items-center gap-3 sm:justify-end">
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              placeholder="Search by filename..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 pl-10 rounded-lg border border-slate-700 bg-slate-900/60 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
            />
            <svg
              className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-200 p-1 rounded-full"
                title="Clear search"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
          <Button
            variant="primary"
            onClick={() => setShowUploadDialog(true)}
            className="w-full sm:w-auto whitespace-nowrap"
          >
            Upload Resumes
          </Button>
        </div>
      </div>

      {showUploadDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-700/70 bg-slate-900/95 backdrop-blur p-6 shadow-2xl">
            <button
              onClick={() => setShowUploadDialog(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <UploadResume
              mode="dialog"
              onClose={() => setShowUploadDialog(false)}
              onSuccess={() => {
                fetchResumes();
              }}
            />
          </div>
        </div>
      )}


      <div className="rounded-2xl border border-slate-700/70 bg-slate-900/60 backdrop-blur overflow-hidden flex flex-col flex-1 min-h-0">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner size="md" />
          </div>
        ) : (
          <>
            <div className="overflow-y-auto overflow-x-auto flex-1 min-h-0">
              <table className="min-w-full text-left text-sm text-slate-300">
                <thead className="bg-slate-900 border-b border-slate-800">
                  <tr>
                    <th className="px-6 py-3 font-semibold text-slate-200 sticky top-0 bg-slate-900 z-20">File name</th>
                    <th className="px-6 py-3 font-semibold text-slate-200 sticky top-0 bg-slate-900 z-20">Uploaded At</th>
                    <th className="px-6 py-3 font-semibold text-slate-200 text-right sticky top-0 bg-slate-900 z-20">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredResumes.length === 0 ? (
                      <tr>
                        <td
                          colSpan={3}
                          className="px-6 py-0 h-[360px] text-center text-slate-400"
                        >
                          <div className="h-full flex flex-col items-center justify-center gap-3">
                        <svg
                          className="w-12 h-12 text-slate-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                          />
                        </svg>
                        <span>No resumes found</span>
                      </div>
                        </td>
                      </tr>
                  ) : (
                    paginatedResumes.map((resume) => (
                    <tr
                      key={resume.id}
                      className="border-t border-slate-800 hover:bg-slate-800/40 transition-colors cursor-pointer"
                      onClick={() => handleFileClick(resume)}
                    >
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-3">
                          <svg
                            className="w-5 h-5 text-cyan-400 flex-shrink-0"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                            />
                          </svg>
                          <span className="font-medium text-slate-50">
                            {resume.filename}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-3 text-slate-400">
                        {formatDate(resume.uploadedAt)}
                      </td>
                      <td className="px-6 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => handleDelete(resume)}
                          className="text-red-400 hover:text-red-300 transition-colors cursor-pointer"
                          title="Delete"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
                </tbody>
              </table>
            </div>
            {/* Pagination */}
            {filteredResumes.length > 0 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800 bg-slate-900/80">
                <div className="text-sm text-slate-400">
                  Showing {startIndex + 1} to {Math.min(endIndex, filteredResumes.length)} of {filteredResumes.length} result{filteredResumes.length !== 1 ? 's' : ''}
                </div>
                {totalPages > 1 && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
                    >
                      Previous
                    </button>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-slate-300">Page</span>
                      <select
                        value={currentPage}
                        onChange={(e) => setCurrentPage(Number(e.target.value))}
                        className="bg-slate-900 border border-slate-700 text-slate-100 text-sm rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-sky-500"
                      >
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                          <option key={page} value={page}>
                            {page}
                          </option>
                        ))}
                      </select>
                      <span className="text-sm text-slate-300">of {totalPages}</span>
                    </div>
                    <button
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm">
          <div className="w-full max-w-md mx-4">
            <div className="relative rounded-2xl border border-slate-700 bg-slate-900/95 shadow-2xl p-6">
              <h3 className="text-lg font-semibold mb-2 bg-gradient-to-r from-sky-300 via-cyan-300 to-emerald-300 bg-clip-text text-transparent">
                Delete Resume
              </h3>
              <p className="text-slate-300 mb-6">
                Are you sure you want to delete <span className="font-medium text-slate-50">"{deleteConfirm.filename}"</span>?
              </p>
              <div className="flex gap-3 justify-end">
                <Button
                  variant="secondary"
                  onClick={() => setDeleteConfirm(null)}
                  className="bg-slate-700 text-slate-200 hover:bg-slate-600"
                >
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  onClick={confirmDelete}
                >
                  Delete
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {previewFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-5xl max-h-[90vh] rounded-2xl border border-slate-700 bg-slate-900/95 shadow-2xl flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-slate-700">
              <h3 className="text-sm font-medium truncate flex-1 mr-4 bg-gradient-to-r from-sky-300 via-cyan-300 to-emerald-300 bg-clip-text text-transparent">
                {previewFile.filename}
              </h3>
              <div className="flex items-center gap-3">
                <button
                  onClick={handleDownload}
                  className="text-slate-400 hover:text-sky-400 transition-colors cursor-pointer flex-shrink-0"
                  title="Download file"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </button>
                <button
                  onClick={() => setPreviewFile(null)}
                  className="text-slate-400 hover:text-slate-200 transition-colors cursor-pointer flex-shrink-0"
                  title="Close"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-4">
              {renderPreview()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

