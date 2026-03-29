'use client';

import { useCallback, useState } from 'react';
import { useAppStore } from '@/stores/useAppStore';
import DrawingCanvas from '@/components/DrawingCanvas';

type Mode = 'upload' | 'draw';

export default function UploadPanel() {
  const {
    uploadedImage,
    isAnalyzing,
    analysisError,
    flowchartData,
    setUploadedImage,
    setAnalyzing,
    setFlowchartData,
    setAnalysisError,
  } = useAppStore();

  const [isDragOver, setIsDragOver] = useState(false);
  const [mode, setMode] = useState<Mode>('upload');

  const toBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
    });

  const handleFile = useCallback(
    async (file: File) => {
      if (!file.type.startsWith('image/')) {
        setAnalysisError('Please upload an image file');
        return;
      }
      const base64 = await toBase64(file);
      setUploadedImage(base64);
    },
    [setUploadedImage, setAnalysisError]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragOver(false);
  }, []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleDrawingReady = useCallback(
    (base64: string) => {
      setUploadedImage(base64);
    },
    [setUploadedImage]
  );

  const analyzeSketch = useCallback(async () => {
    if (!uploadedImage) return;
    setAnalyzing(true);
    setAnalysisError(null);
    try {
      const res = await fetch('/api/analyze-sketch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: uploadedImage }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAnalysisError(data.error || 'Failed to analyze sketch');
        return;
      }
      setFlowchartData(data);
    } catch {
      setAnalysisError('Network error. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  }, [uploadedImage, setAnalyzing, setAnalysisError, setFlowchartData]);

  return (
    <div className="flex flex-col h-full p-4 gap-3">
      {/* Mode toggle tabs */}
      <div className="flex rounded-lg bg-gray-100 p-0.5">
        <button
          onClick={() => setMode('upload')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded-md transition-all ${
            mode === 'upload'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
          </svg>
          Upload
        </button>
        <button
          onClick={() => setMode('draw')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded-md transition-all ${
            mode === 'draw'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487z" />
          </svg>
          Draw
        </button>
      </div>

      {/* Upload mode */}
      {mode === 'upload' && (
        <>
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={`flex-1 border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all ${
              isDragOver
                ? 'border-indigo-500 bg-indigo-50'
                : 'border-gray-300 bg-gray-50 hover:border-gray-400'
            }`}
            onClick={() => document.getElementById('file-input')?.click()}
          >
            {uploadedImage ? (
              <img
                src={uploadedImage}
                alt="Uploaded sketch"
                className="max-w-full max-h-full object-contain rounded-lg p-2"
              />
            ) : (
              <div className="text-center p-4">
                <svg
                  className="mx-auto h-12 w-12 text-gray-400 mb-3"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                  />
                </svg>
                <p className="text-sm text-gray-600">
                  Drag & drop your sketch here
                </p>
                <p className="text-xs text-gray-400 mt-1">or click to browse</p>
              </div>
            )}
            <input
              id="file-input"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleInputChange}
            />
          </div>
        </>
      )}

      {/* Draw mode */}
      {mode === 'draw' && (
        <DrawingCanvas onImageReady={handleDrawingReady} />
      )}

      {/* Error message */}
      {analysisError && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2 rounded-lg">
          {analysisError}
        </div>
      )}

      {/* Success message */}
      {flowchartData && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-sm px-3 py-2 rounded-lg">
          Flowchart detected: {flowchartData.nodes.length} nodes,{' '}
          {flowchartData.edges.length} edges
        </div>
      )}

      {/* Analyze button */}
      <button
        onClick={analyzeSketch}
        disabled={!uploadedImage || isAnalyzing}
        className="w-full py-2.5 px-4 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
      >
        {isAnalyzing ? (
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
            Analyzing...
          </>
        ) : (
          'Analyze Sketch'
        )}
      </button>

      {uploadedImage && !isAnalyzing && (
        <button
          onClick={() => {
            setUploadedImage(null);
            setFlowchartData(null);
          }}
          className="w-full py-2 px-4 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Clear
        </button>
      )}
    </div>
  );
}
