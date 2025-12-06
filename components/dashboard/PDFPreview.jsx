'use client';

import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import LoadingSpinner from '../ui/LoadingSpinner';

// Configure PDF.js worker only in the browser
if (typeof window !== 'undefined') {
  if (!pdfjs.GlobalWorkerOptions.workerSrc) {
    pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
    // console.log('PDF.js worker set to:', pdfjs.GlobalWorkerOptions.workerSrc);
  }
}

export default function PDFPreview({
  file,
  pageNumber,
  numPages,
  onPageChange,
  onDocumentLoadSuccess,
  onDocumentLoadError,
}) {
  if (!file) {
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
    <div className="w-full h-full min-h-[600px] flex flex-col items-center bg-slate-900 rounded-lg overflow-auto">
      <div className="flex-1 flex flex-col items-center p-4 w-full">
        <Document
          file={file}
          onLoadSuccess={onDocumentLoadSuccess}
          onLoadError={onDocumentLoadError}
          loading={
            <div className="flex flex-col items-center justify-center py-12">
              <LoadingSpinner size="md" />
              <p className="text-slate-400 mt-3">Loading PDF...</p>
            </div>
          }
          className="flex flex-col items-center"
        >
          <div className="bg-white shadow-lg rounded">
            <Page
              pageNumber={pageNumber}
              renderTextLayer={true}
              renderAnnotationLayer={true}
              width={typeof window !== 'undefined' ? Math.min(800, window.innerWidth - 100) : 800}
              loading={
                <div className="flex items-center justify-center w-full h-[800px] bg-white">
                  <LoadingSpinner size="md" />
                </div>
              }
            />
          </div>
        </Document>
        {numPages && (
          <div className="flex items-center justify-center gap-4 mt-4 pb-4">
            <button
              onClick={() => onPageChange(Math.max(1, pageNumber - 1))}
              disabled={pageNumber <= 1}
              className="px-4 py-2 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>
            <span className="text-slate-300 px-4">
              Page {pageNumber} of {numPages}
            </span>
            <button
              onClick={() => onPageChange(Math.min(numPages, pageNumber + 1))}
              disabled={pageNumber >= numPages}
              className="px-4 py-2 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}


