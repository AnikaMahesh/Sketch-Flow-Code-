'use client';

import UploadPanel from '@/components/panels/UploadPanel';
import FlowchartPanel from '@/components/panels/FlowchartPanel';
import AppPanel from '@/components/panels/AppPanel';
import { useAppStore } from '@/stores/useAppStore';

export default function Home() {
  const reset = useAppStore((s) => s.reset);

  return (
    <div className="flex flex-col h-screen font-[family-name:var(--font-geist-sans)]">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-3 bg-white border-b border-gray-200 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-gray-900">Sketch Flow Code</h1>
        </div>
        <button
          onClick={reset}
          className="py-1.5 px-4 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Reset All
        </button>
      </header>

      {/* Three-panel layout */}
      <main className="flex flex-1 overflow-hidden">
        {/* Left panel - Upload */}
        <div className="w-[280px] min-w-[280px] bg-white border-r border-gray-200">
          <UploadPanel />
        </div>

        {/* Center panel - Flowchart */}
        <div className="flex-1 bg-slate-50 border-r border-gray-200">
          <FlowchartPanel />
        </div>

        {/* Right panel - Generated App */}
        <div className="w-[400px] min-w-[350px] bg-white">
          <AppPanel />
        </div>
      </main>
    </div>
  );
}
