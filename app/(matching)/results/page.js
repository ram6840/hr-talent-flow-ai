import { Suspense } from 'react';
import ResultsDisplay from '@/components/matching/ResultsDisplay';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

function ResultsFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <LoadingSpinner size="lg" />
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense fallback={<ResultsFallback />}>
      <ResultsDisplay />
    </Suspense>
  );
}

