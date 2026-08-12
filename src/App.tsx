import React, { useState } from 'react';
import { Activity, Sparkles, LayoutGrid, Layers, Terminal } from 'lucide-react';
import { SweepGenerator } from './components/SweepGenerator';
import { PythonRunner } from './components/PythonRunner';

export default function App() {
  const [viewMode, setViewMode] = useState<'tabs' | 'split'>('tabs');
  const [activeTab, setActiveTab] = useState<'python' | 'generator'>('python');

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 font-sans pb-16">
      {/* Top Header & Navigation Bar */}
      <header className="border-b border-neutral-800 bg-neutral-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col md:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-tr from-emerald-600 via-teal-600 to-blue-600 rounded-xl text-white shadow-lg shadow-emerald-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                Kiwi Web Python Suite
              </h1>
              <p className="text-xs text-neutral-400">Web Python Runner + Audio Sweep Generator</p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
            
            {/* Tab Navigation */}
            {viewMode === 'tabs' && (
              <div className="flex items-center bg-neutral-950 p-1 rounded-xl border border-neutral-800 w-full md:w-auto overflow-x-auto">
                <button
                  onClick={() => setActiveTab('python')}
                  className={`flex-1 md:flex-initial flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                    activeTab === 'python'
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                      : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
                  }`}
                >
                  <Terminal className="w-3.5 h-3.5" />
                  <span>Web Python Runner</span>
                </button>

                <button
                  onClick={() => setActiveTab('generator')}
                  className={`flex-1 md:flex-initial flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                    activeTab === 'generator'
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                      : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
                  }`}
                >
                  <Activity className="w-3.5 h-3.5" />
                  <span>Sweep Generator</span>
                </button>
              </div>
            )}

            {/* View Mode Toggle Button */}
            <button
              onClick={() => setViewMode(viewMode === 'tabs' ? 'split' : 'tabs')}
              className="text-xs font-bold bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-800 px-3 py-2 rounded-xl transition-all flex items-center gap-2 shrink-0"
              title="Ganti Mode Tampilan"
            >
              {viewMode === 'tabs' ? (
                <>
                  <LayoutGrid className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="hidden sm:inline">Mode Sandingkan (Split)</span>
                </>
              ) : (
                <>
                  <Layers className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="hidden sm:inline">Mode Tab</span>
                </>
              )}
            </button>

          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto px-4 mt-8">
        {viewMode === 'tabs' ? (
          activeTab === 'python' ? (
            <PythonRunner />
          ) : (
            <div className="py-4">
              <SweepGenerator />
            </div>
          )
        ) : (
          /* Split View Layout */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7">
              <PythonRunner />
            </div>
            <div className="lg:col-span-5 sticky top-20 space-y-6">
              <SweepGenerator />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
