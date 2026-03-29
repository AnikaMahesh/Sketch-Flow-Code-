'use client';

import { useState } from 'react';
import { useAppStore } from '@/stores/useAppStore';

export default function AppPanel() {
  const { generatedCode, isGenerating, generationError } = useAppStore();
  const [showCode, setShowCode] = useState(false);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <h2 className="text-lg font-bold text-gray-800">Generated App</h2>
        {generatedCode && (
          <button
            onClick={() => setShowCode(!showCode)}
            className="py-1.5 px-3 text-xs font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            {showCode ? 'Show App' : 'View Code'}
          </button>
        )}
      </div>

      <div className="flex-1 relative overflow-hidden">
        {isGenerating ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <svg
                className="animate-spin h-10 w-10 mx-auto mb-3 text-emerald-600"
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
              <p className="text-sm text-gray-500">Generating your app...</p>
              <p className="text-xs text-gray-400 mt-1">
                This may take a moment
              </p>
            </div>
          </div>
        ) : generationError ? (
          <div className="flex items-center justify-center h-full p-4">
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg max-w-sm">
              {generationError}
            </div>
          </div>
        ) : generatedCode ? (
          showCode ? (
            <pre className="h-full overflow-auto p-4 bg-gray-900 text-gray-100 text-xs font-mono leading-relaxed">
              <code>{generatedCode}</code>
            </pre>
          ) : (
            <iframe
              srcDoc={generatedCode}
              sandbox="allow-scripts allow-forms allow-modals"
              className="w-full h-full border-0"
              title="Generated App"
            />
          )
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
                  d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
                />
              </svg>
              <p className="text-sm">
                Generate an app from the flowchart
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
