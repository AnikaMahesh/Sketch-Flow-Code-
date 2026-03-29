'use client';

import { useCallback } from 'react';
import { useAppStore } from '@/stores/useAppStore';
import FlowchartRenderer from '@/components/flowchart/FlowchartRenderer';

export default function FlowchartPanel() {
  const {
    flowchartData,
    isGenerating,
    generatedCode,
    setGenerating,
    setGeneratedCode,
    setGenerationError,
  } = useAppStore();

  const generateApp = useCallback(async () => {
    if (!flowchartData) return;
    setGenerating(true);
    setGenerationError(null);
    try {
      const res = await fetch('/api/generate-app', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ flowchartData }),
      });
      const data = await res.json();
      if (!res.ok) {
        setGenerationError(data.error || 'Failed to generate app');
        return;
      }
      setGeneratedCode(data.code);
    } catch {
      setGenerationError('Network error. Please try again.');
    } finally {
      setGenerating(false);
    }
  }, [flowchartData, setGenerating, setGenerationError, setGeneratedCode]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <h2 className="text-lg font-bold text-gray-800">Flowchart</h2>
        {flowchartData && (
          <button
            onClick={generateApp}
            disabled={isGenerating}
            className="py-2 px-4 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
          >
            {isGenerating ? (
              <>
                <svg
                  className="animate-spin h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                Generating...
              </>
            ) : generatedCode ? (
              'Regenerate App'
            ) : (
              'Generate App'
            )}
          </button>
        )}
      </div>

      <div className="flex-1">
        {flowchartData ? (
          <FlowchartRenderer data={flowchartData} />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            <div className="text-center">
              <svg
                className="mx-auto h-16 w-16 mb-3"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1}
                  d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                />
              </svg>
              <p className="text-sm">Upload and analyze a sketch to see the flowchart</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
