'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Card from '../ui/Card';
import LoadingSpinner from '../ui/LoadingSpinner';
import Alert from '../ui/Alert';

export default function MatchingProcess() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [error, setError] = useState('');
  const [results, setResults] = useState(null);

  const steps = [
    { name: 'AI Analyzes JD', icon: '🤖' },
    { name: 'AI Analyzes Resumes', icon: '🤖' },
    { name: 'Generate Embeddings', icon: '📊' },
    { name: 'Calculate Similarity Scores', icon: '📈' },
    { name: 'Sort and Select Top N', icon: '🔍' },
  ];

  useEffect(() => {
    startMatchingProcess();
  }, []);

  const startMatchingProcess = async () => {
    try {
      const selectedJD = localStorage.getItem('selectedJD');
      const selectedResumes = JSON.parse(localStorage.getItem('selectedResumes') || '[]');

      if (!selectedJD || selectedResumes.length === 0) {
        setError('Missing selection data. Please go back and select JD and resumes.');
        return;
      }

      // Simulate matching process with steps
      for (let i = 0; i < steps.length; i++) {
        setCurrentStep(i);
        await new Promise(resolve => setTimeout(resolve, 1500));
      }

      // TODO: Replace with actual API call
      const response = await fetch('/api/matching/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jdId: selectedJD,
          resumeIds: selectedResumes,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setResults(data);
        setTimeout(() => {
          router.push(`/results?matchId=${data.matchId}`);
        }, 1000);
      } else {
        setError('Matching process failed. Please try again.');
      }
    } catch (err) {
      setError('An error occurred during matching. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <Card title="Processing Match" subtitle="AI is analyzing and matching your documents">
          {error && (
            <Alert type="error" message={error} className="mb-6" />
          )}

          <div className="space-y-6">
            {steps.map((step, index) => (
              <div
                key={index}
                className={`
                  flex items-center gap-4 p-4 rounded-lg border-2 transition-all
                  ${index < currentStep
                    ? 'border-emerald-500 bg-emerald-50'
                    : index === currentStep
                    ? 'border-sky-500 bg-sky-50'
                    : 'border-gray-200 bg-gray-50'
                  }
                `}
              >
                <div className="flex-shrink-0">
                  {index < currentStep ? (
                    <svg className="w-8 h-8 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  ) : index === currentStep ? (
                    <LoadingSpinner size="md" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center">
                      <span className="text-gray-600 text-lg">{step.icon}</span>
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <p className={`font-medium ${
                    index <= currentStep ? 'text-gray-900' : 'text-gray-500'
                  }`}>
                    {step.name}
                  </p>
                </div>
              </div>
            ))}

            {results && (
              <div className="mt-6 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
                <p className="text-emerald-800 font-medium">
                  Matching complete! Redirecting to results...
                </p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

