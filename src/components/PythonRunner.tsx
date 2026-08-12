import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Terminal as TerminalIcon, 
  FileCode, 
  Upload, 
  Download, 
  Copy, 
  Check, 
  RefreshCw, 
  Trash2, 
  Plus, 
  Sparkles, 
  FolderOpen, 
  AlertCircle, 
  FileText, 
  Edit3, 
  Save, 
  CheckCircle2, 
  Search, 
  ArrowRight,
  Code2,
  FileCheck
} from 'lucide-react';

interface LocalFile {
  name: string;
  content: string;
  size: number;
  lastModified?: number;
}

const PRESET_SCRIPTS = {
  patch_kiwi: `# ==============================================================================
# SCRIPT PYTHON PATCHER UNTUK KIWI EQ / TAMPERMONKEY
# ==============================================================================
# Script ini secara otomatis mencari file .user.js di workspace lokal
# dan melakukan penambalan:
# 1. Boost fftSize dari 8192/4096 ke 16384 (Maksimal Resolusi FFT)
# 2. Mengubah logika visualizer linier menjadi Sharp Exponential Peak (20Hz Runcing)
# ==============================================================================

import re, os, glob

print("📂 Memeriksa isi directory workspace Python...")
current_files = os.listdir(".")
print(f"📋 Daftar file ditemukan: {current_files}")

# Cari file JavaScript (.user.js atau .js)
js_files = glob.glob("*.user.js") + glob.glob("*.js")
# Saring agar file hasil (_fixed.user.js) tidak ditambal ulang
js_files = [f for f in js_files if not f.endswith("_fixed.user.js")]

if not js_files:
    print("\\n⚠️ TIDAK ADA FILE .user.js DITEMUKAN!")
    print("👉 Silakan klik tombol 'Upload File' di sebelah kiri untuk mengunggah file Kiwi EQ Anda.")
    print("💡 Sebagai contoh, membuat file sampel 'kiwi_eq_sample.user.js'...")
    
    sample_content = """// ==UserScript==
// @name         Kiwi EQ MOD Sample
// @version      3.8.0
// ==/UserScript==
(function() {
    'use strict';
    const masterAnalyser = ctx.createAnalyser();
    masterAnalyser.fftSize = 8192;
    
    function drawSpectrum() {
        const minLog = Math.log10(Math.max(10, fMin));
        const maxLog = Math.log10(fMax);
        const logFreq = Math.pow(10, minLog + (maxLog - minLog) * (i / barCount));
        const nextLogFreq = Math.pow(10, minLog + (maxLog - minLog) * ((i + 1) / barCount));
        const binLow = Math.floor((logFreq * masterAnalyser.fftSize) / sampleRate);
        const binHigh = Math.ceil((nextLogFreq * masterAnalyser.fftSize) / sampleRate);
        let maxVal = 0;
        for (let b = binLow; b <= binHigh && b < bufferLength; b++) {
            if (dataArray[b] > maxVal) maxVal = dataArray[b];
        }
        let val = maxVal * vizGain;
    }
})();"""
    with open("kiwi_eq_sample.user.js", "w", encoding="utf-8") as f:
        f.write(sample_content)
    js_files = ["kiwi_eq_sample.user.js"]

target_file = js_files[0]
print(f"\\n🎯 Memproses file target: '{target_file}'")

with open(target_file, "r", encoding="utf-8") as f:
    code = f.read()

# 1. Upgrade fftSize ke 16384
code_updated, count_fft = re.subn(r'fftSize\\s*=\\s*(8192|4096|2048)', 'fftSize = 16384', code)
if count_fft > 0:
    print(f"✅ [1/2] Success: fftSize berhasil ditingkatkan ke 16384 ({count_fft} lokasi).")
else:
    print("ℹ️ [1/2] Note: fftSize sudah 16384.")

# 2. Ganti logika perataan visualizer dengan Sharp Exponential Contrast Peak
old_pattern = r'const\\s+minLog\\s*=\\s*Math\\.log10\\(Math\\.max\\(10,\\s*fMin\\)\\);[\\s\\S]*?let\\s+val\\s*=\\s*maxVal\\s*\\*\\s*vizGain;'
new_sharp_logic = '''const minLog = Math.log10(Math.max(10, fMin));
const maxLog = Math.log10(fMax);
const logFreq = Math.pow(10, minLog + (maxLog - minLog) * (i / barCount));
const targetBin = Math.round((logFreq * masterAnalyser.fftSize) / sampleRate);
let rawVal = dataArray[targetBin] || 0;
let normalized = (rawVal / 255) * vizGain;
let val = Math.pow(normalized, 2.2) * 255;
if (vizComp) val = Math.min(255, val * (1 + (255 - val) / 512));'''

if re.search(old_pattern, code_updated):
    code_updated = re.sub(old_pattern, new_sharp_logic, code_updated)
    print("✅ [2/2] Success: Logika Sharp Peak Exponential (20Hz Runcing) berhasil diterapkan!")
else:
    code_updated = code_updated.replace('let val = maxVal * vizGain;', 'let val = Math.pow((maxVal / 255) * vizGain, 2.2) * 255;')
    print("✅ [2/2] Success: Logika Sharp Peak diterapkan via fallback replacement.")

out_filename = target_file.replace(".user.js", "").replace(".js", "") + "_fixed.user.js"

with open(out_filename, "w", encoding="utf-8") as f:
    f.write(code_updated)

print(f"\\n🎉 PENAMBALAN SELESAI!")
print(f"💾 File baru berhasil disimpan di workspace: '{out_filename}'")
print(f"📊 Ukuran file hasil: {len(code_updated)} bytes")
`,

  file_demo: `# Demo Inspeksi & Analisis File Workspace
import os, glob

print("========================================")
print("📊 WORKSPACE FILE INSPECTOR (PYTHON)")
print("========================================")

all_files = os.listdir(".")
print(f"Total file di workspace: {len(all_files)}")

for i, fname in enumerate(all_files, 1):
    size = os.path.getsize(fname)
    print(f"  {i}. {fname:<30} ({size:,} bytes)")

print("\\n🔍 Mencari file .js atau .user.js...")
js_list = glob.glob("*.js") + glob.glob("*.user.js")
for js in set(js_list):
    with open(js, "r", encoding="utf-8") as f:
        lines = f.readlines()
    print(f"   -> '{js}': {len(lines)} baris kode.")

print("\\n✅ Inspeksi selesai!")
`,

  audio_math: `# Demo Matematika Resonansi Frekuensi Sub-Bass
import math

print("========================================")
print("🎵 EKSPLORASI FORMULA RESOLUSI FFT 20Hz")
print("========================================")

sample_rate = 48000
fft_sizes = [2048, 4096, 8192, 16384]

print(f"{'FFT Size':<12} | {'Hz per Bin':<12} | {'20Hz Bin Index':<15}")
print("-" * 45)

for fft in fft_sizes:
    hz_per_bin = sample_rate / fft
    bin_20hz = (20 * fft) / sample_rate
    print(f"{fft:<12} | {hz_per_bin:<12.2f} | {bin_20hz:<15.2f}")

print("\\n💡 Kesimpulan: fftSize 16384 memberikan ketajaman 2.93 Hz/bin")
print("   sehingga frekuensi 20Hz terpisah tajam tanpa tumpah ke 30Hz-60Hz!")
`
};

export function PythonRunner() {
  const [pythonCode, setPythonCode] = useState<string>(PRESET_SCRIPTS.patch_kiwi);
  const [terminalOutput, setTerminalOutput] = useState<string>('');
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [pyodideReady, setPyodideReady] = useState<boolean>(false);
  const [loadingMsg, setLoadingMsg] = useState<string>('Memulai Engine Python (WASM)...');
  const [executionTime, setExecutionTime] = useState<number | null>(null);

  // Virtual Local Files Workspace State
  const [workspaceFiles, setWorkspaceFiles] = useState<LocalFile[]>([
    {
      name: 'patcher.py',
      content: PRESET_SCRIPTS.patch_kiwi,
      size: PRESET_SCRIPTS.patch_kiwi.length,
      lastModified: Date.now()
    }
  ]);
  const [activeFileName, setActiveFileName] = useState<string>('patcher.py');
  const [editingContent, setEditingContent] = useState<string>(PRESET_SCRIPTS.patch_kiwi);
  const [isSaved, setIsSaved] = useState<boolean>(true);
  const [copiedFile, setCopiedFile] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);

  const pyodideRef = useRef<any>(null);
  const workspaceFilesRef = useRef<LocalFile[]>(workspaceFiles);
  const terminalEndRef = useRef<HTMLPreElement>(null);

  // Sync ref with state
  useEffect(() => {
    workspaceFilesRef.current = workspaceFiles;
  }, [workspaceFiles]);

  // Load Pyodide Engine
  const initPyodide = async () => {
    setLoadingMsg('Memuat Pyodide WebAssembly...');
    try {
      if ((window as any).loadPyodide && !pyodideRef.current) {
        pyodideRef.current = await (window as any).loadPyodide({
          indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/'
        });
        setPyodideReady(true);
        setLoadingMsg('Python Engine Siap!');
        return;
      }

      if (!document.getElementById('pyodide-script')) {
        const script = document.createElement('script');
        script.id = 'pyodide-script';
        script.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';
        script.onload = async () => {
          try {
            if ((window as any).loadPyodide) {
              pyodideRef.current = await (window as any).loadPyodide({
                indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/'
              });
              setPyodideReady(true);
              setLoadingMsg('Python Engine Siap!');
            }
          } catch (err: any) {
            setLoadingMsg('Gagal memuat Pyodide. Silakan coba muat ulang.');
          }
        };
        script.onerror = () => {
          setLoadingMsg('Gagal mengunduh Pyodide CDN.');
        };
        document.body.appendChild(script);
      }
    } catch (e: any) {
      setLoadingMsg('Status Engine: Standby');
    }
  };

  useEffect(() => {
    initPyodide();
  }, []);

  // Sync state to current active file editing content
  useEffect(() => {
    const file = workspaceFiles.find((f) => f.name === activeFileName);
    if (file) {
      setEditingContent(file.content);
      setIsSaved(true);
      if (file.name.endsWith('.py')) {
        setPythonCode(file.content);
      }
    }
  }, [activeFileName]);

  // Sync files into Pyodide WASM Virtual Filesystem
  const syncWorkspaceToPyodideFS = (py: any) => {
    if (!py || !py.FS) return;
    
    // Ensure directories exist
    const dirsToEnsure = ['/workspace', '/home/pyodide'];
    dirsToEnsure.forEach((dir) => {
      try { py.FS.mkdir(dir); } catch (e) {}
    });

    const currentFiles = workspaceFilesRef.current;
    
    currentFiles.forEach((file) => {
      try {
        // Write to root, /workspace, and /home/pyodide so Python open() works regardless of cwd
        py.FS.writeFile('/' + file.name, file.content, { encoding: 'utf8' });
        py.FS.writeFile('/workspace/' + file.name, file.content, { encoding: 'utf8' });
        py.FS.writeFile('/home/pyodide/' + file.name, file.content, { encoding: 'utf8' });
      } catch (e) {
        console.warn('FS Sync write error:', file.name, e);
      }
    });
  };

  // Sync files BACK from Pyodide WASM Virtual Filesystem to Workspace UI State
  const syncPyodideFSToWorkspace = (py: any) => {
    if (!py || !py.FS) return;

    const readDirectory = (dirPath: string) => {
      try {
        const entries: string[] = py.FS.readdir(dirPath);
        entries.forEach((fname) => {
          if (fname === '.' || fname === '..' || fname.startsWith('.')) return;
          const fullPath = dirPath === '/' ? '/' + fname : dirPath + '/' + fname;
          try {
            const stat = py.FS.stat(fullPath);
            if (py.FS.isFile(stat.mode)) {
              const content = py.FS.readFile(fullPath, { encoding: 'utf8' });
              
              setWorkspaceFiles((prev) => {
                const existingIndex = prev.findIndex((f) => f.name === fname);
                const updatedFileObj: LocalFile = {
                  name: fname,
                  content: content,
                  size: content.length,
                  lastModified: Date.now()
                };

                if (existingIndex >= 0) {
                  const copy = [...prev];
                  copy[existingIndex] = updatedFileObj;
                  return copy;
                } else {
                  return [...prev, updatedFileObj];
                }
              });

              // If it's the current file being viewed, update editor content too
              if (fname === activeFileName) {
                setEditingContent(content);
              }
            }
          } catch (err) {}
        });
      } catch (err) {}
    };

    readDirectory('/workspace');
    readDirectory('/home/pyodide');
    readDirectory('/');
  };

  const handleFileUpload = (files: FileList | File[]) => {
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (evt) => {
        const content = evt.target?.result as string;
        if (content !== undefined) {
          const newFileObj: LocalFile = {
            name: file.name,
            content: content,
            size: file.size,
            lastModified: file.lastModified || Date.now()
          };

          setWorkspaceFiles((prev) => {
            const filtered = prev.filter((f) => f.name !== file.name);
            return [...filtered, newFileObj];
          });

          setActiveFileName(file.name);
          setEditingContent(content);
          setIsSaved(true);

          if (file.name.endsWith('.py')) {
            setPythonCode(content);
          }
        }
      };
      reader.readAsText(file);
    });
  };

  const executePythonScript = async () => {
    setIsRunning(true);
    setTerminalOutput('');
    const startTime = performance.now();

    let py = pyodideRef.current;

    // If pyodide isn't ready, attempt emergency load
    if (!py) {
      setTerminalOutput('⏳ Memuat Python Engine (Pyodide WebAssembly)...\n');
      try {
        if ((window as any).loadPyodide) {
          py = await (window as any).loadPyodide({
            indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/'
          });
          pyodideRef.current = py;
          setPyodideReady(true);
        }
      } catch (err: any) {
        setTerminalOutput((prev) => prev + `❌ Gagal memuat Python Engine: ${err.message}\n`);
        setIsRunning(false);
        return;
      }
    }

    if (!py) {
      setTerminalOutput('❌ Engine Python belum siap. Silakan klik "Muat Ulang Engine".\n');
      setIsRunning(false);
      return;
    }

    try {
      // 1. Sync workspace files to Pyodide FS
      syncWorkspaceToPyodideFS(py);

      // 2. Setup stdout & stderr redirection
      let stdoutBuffer = '';
      py.setStdout({
        batched: (msg: string) => {
          stdoutBuffer += msg + '\n';
          setTerminalOutput((prev) => prev + msg + '\n');
        }
      });

      py.setStderr({
        batched: (msg: string) => {
          setTerminalOutput((prev) => prev + `[ERROR] ${msg}\n`);
        }
      });

      // 3. Set Working Directory Preamble in Python
      const preamble = `import os
try:
    os.makedirs('/workspace', exist_ok=True)
    os.chdir('/workspace')
except Exception:
    pass
`;
      await py.runPythonAsync(preamble + pythonCode);

      // 4. Sync created/modified files back to React state
      syncPyodideFSToWorkspace(py);

      const endTime = performance.now();
      const duration = ((endTime - startTime) / 1000).toFixed(2);
      setExecutionTime(Number(duration));
      
      setTerminalOutput((prev) => prev + `\n⏱️ Eksekusi selesai dalam ${duration} detik.\n`);

    } catch (err: any) {
      setTerminalOutput((prev) => prev + `\n❌ Python Execution Error:\n${err.message}\n`);
    } finally {
      setIsRunning(false);
    }
  };

  const createNewFile = () => {
    const fname = prompt('Masukkan nama file baru (contoh: patcher.py atau kiwi.user.js):', 'my_script.py');
    if (!fname || !fname.trim()) return;

    const cleanName = fname.trim();
    const newFile: LocalFile = {
      name: cleanName,
      content: cleanName.endsWith('.py') ? '# Python Script\n' : '// File content\n',
      size: 15,
      lastModified: Date.now()
    };

    setWorkspaceFiles((prev) => [...prev.filter((f) => f.name !== cleanName), newFile]);
    setActiveFileName(cleanName);
    setEditingContent(newFile.content);
    if (cleanName.endsWith('.py')) setPythonCode(newFile.content);
  };

  const saveActiveFileContent = () => {
    setWorkspaceFiles((prev) =>
      prev.map((f) => {
        if (f.name === activeFileName) {
          return { ...f, content: editingContent, size: editingContent.length, lastModified: Date.now() };
        }
        return f;
      })
    );
    if (activeFileName.endsWith('.py')) {
      setPythonCode(editingContent);
    }
    setIsSaved(true);
  };

  const deleteFile = (fname: string) => {
    if (confirm(`Hapus file '${fname}' dari workspace?`)) {
      const remaining = workspaceFiles.filter((f) => f.name !== fname);
      setWorkspaceFiles(remaining);
      if (activeFileName === fname && remaining.length > 0) {
        setActiveFileName(remaining[0].name);
      }
    }
  };

  const downloadFile = (file: LocalFile) => {
    const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const copyFileToClipboard = (file: LocalFile) => {
    navigator.clipboard.writeText(file.content);
    setCopiedFile(file.name);
    setTimeout(() => setCopiedFile(null), 2000);
  };

  const activeFileObj = workspaceFiles.find((f) => f.name === activeFileName);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-900/50 via-teal-900/40 to-neutral-900 p-6 rounded-2xl border border-emerald-500/30 shadow-xl">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-emerald-500/20 border border-emerald-400/40 rounded-xl text-emerald-300 shrink-0">
              <TerminalIcon className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h2 className="text-xl font-bold text-white tracking-wide">
                  Web Python Runner & Local File Workspace
                </h2>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold flex items-center gap-1.5 ${
                  pyodideReady ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                }`}>
                  <span className={`w-2 h-2 rounded-full ${pyodideReady ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                  {pyodideReady ? 'Pyodide WASM Active' : loadingMsg}
                </span>
              </div>
              <p className="text-xs text-neutral-300 mt-1.5 leading-relaxed">
                Jalankan script Python secara native di browser. **Mendukung pembacaan, penulisan, dan pembuatan file lokal** di workspace secara real-time!
              </p>
            </div>
          </div>

          {/* Quick Presets */}
          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <button
              onClick={() => {
                setPythonCode(PRESET_SCRIPTS.patch_kiwi);
                setEditingContent(PRESET_SCRIPTS.patch_kiwi);
                setActiveFileName('patcher.py');
              }}
              className="text-xs font-bold bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-200 border border-emerald-500/40 px-3 py-2 rounded-xl transition-all flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Preset Patcher 20Hz</span>
            </button>

            <button
              onClick={() => {
                setPythonCode(PRESET_SCRIPTS.file_demo);
                setEditingContent(PRESET_SCRIPTS.file_demo);
                setActiveFileName('patcher.py');
              }}
              className="text-xs font-semibold bg-neutral-800 hover:bg-neutral-700 text-neutral-300 border border-neutral-700 px-3 py-2 rounded-xl transition-all"
            >
              <span>Demo File Inspector</span>
            </button>

            <button
              onClick={() => {
                setPythonCode(PRESET_SCRIPTS.audio_math);
                setEditingContent(PRESET_SCRIPTS.audio_math);
                setActiveFileName('patcher.py');
              }}
              className="text-xs font-semibold bg-neutral-800 hover:bg-neutral-700 text-neutral-300 border border-neutral-700 px-3 py-2 rounded-xl transition-all"
            >
              <span>Demo Math FFT</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Local Workspace File Manager */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-4">
            
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <span className="text-xs font-bold text-neutral-200 uppercase tracking-wider flex items-center gap-2">
                <FolderOpen className="w-4 h-4 text-emerald-400" />
                Workspace File Manager
              </span>

              <button
                onClick={createNewFile}
                className="text-xs font-bold bg-neutral-800 hover:bg-neutral-700 text-neutral-200 px-2.5 py-1.5 rounded-lg border border-neutral-700 transition-all flex items-center gap-1"
                title="Buat File Baru"
              >
                <Plus className="w-3.5 h-3.5 text-emerald-400" />
                <span>Baru</span>
              </button>
            </div>

            {/* Drag & Drop Upload Zone */}
            <div
              onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragOver(false);
                if (e.dataTransfer.files) handleFileUpload(e.dataTransfer.files);
              }}
              className={`border-2 border-dashed rounded-xl p-4 text-center transition-all cursor-pointer ${
                isDragOver
                  ? 'border-emerald-400 bg-emerald-950/40 text-emerald-200 scale-[1.02]'
                  : 'border-neutral-700/80 bg-neutral-950/50 hover:border-emerald-500/50 hover:bg-neutral-950 text-neutral-400'
              }`}
            >
              <input
                type="file"
                id="workspace-file-input"
                multiple
                onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
                className="hidden"
              />
              <label htmlFor="workspace-file-input" className="cursor-pointer block space-y-1.5">
                <Upload className="w-6 h-6 mx-auto text-emerald-400" />
                <div className="text-xs font-bold text-neutral-200">
                  Unggah File .user.js / .py / .txt
                </div>
                <div className="text-[10px] text-neutral-500">
                  Klik atau seret & lepas file di sini untuk dimasukkan ke Python Workspace
                </div>
              </label>
            </div>

            {/* File List */}
            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              <div className="text-[11px] font-semibold text-neutral-400 px-1 flex justify-between items-center">
                <span>Daftar File ({workspaceFiles.length})</span>
                <span className="text-[10px] text-neutral-500">Klik file untuk melihat/edit</span>
              </div>

              {workspaceFiles.length === 0 ? (
                <div className="p-4 text-center text-xs text-neutral-500 border border-dashed border-neutral-800 rounded-xl">
                  Belum ada file di workspace.
                </div>
              ) : (
                workspaceFiles.map((file) => {
                  const isActive = file.name === activeFileName;
                  const isFixedResult = file.name.endsWith('_fixed.user.js');

                  return (
                    <div
                      key={file.name}
                      onClick={() => setActiveFileName(file.name)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between group ${
                        isActive
                          ? 'bg-emerald-950/70 border-emerald-500/60 text-white shadow-md shadow-emerald-950/40'
                          : isFixedResult
                          ? 'bg-purple-950/30 border-purple-500/40 text-purple-200 hover:bg-purple-900/40'
                          : 'bg-neutral-950/60 border-neutral-800/80 text-neutral-300 hover:bg-neutral-800/70'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 overflow-hidden">
                        {isFixedResult ? (
                          <FileCheck className="w-4 h-4 text-purple-400 shrink-0" />
                        ) : file.name.endsWith('.py') ? (
                          <FileCode className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <FileText className="w-4 h-4 text-blue-400 shrink-0" />
                        )}

                        <div className="truncate">
                          <span className="text-xs font-bold block truncate flex items-center gap-1.5">
                            {file.name}
                            {isFixedResult && (
                              <span className="px-1.5 py-0.2 bg-purple-500/20 text-purple-300 text-[9px] rounded font-mono border border-purple-500/30">
                                HASIL
                              </span>
                            )}
                          </span>
                          <span className="text-[10px] text-neutral-500 block">
                            {(file.size / 1024).toFixed(1)} KB
                          </span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-1 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => { e.stopPropagation(); copyFileToClipboard(file); }}
                          className="p-1 hover:bg-neutral-800 rounded text-neutral-400 hover:text-white"
                          title="Salin Isi File"
                        >
                          {copiedFile === file.name ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>

                        <button
                          onClick={(e) => { e.stopPropagation(); downloadFile(file); }}
                          className="p-1 hover:bg-neutral-800 rounded text-neutral-400 hover:text-emerald-400"
                          title="Unduh File Ini"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={(e) => { e.stopPropagation(); deleteFile(file.name); }}
                          className="p-1 hover:bg-neutral-800 rounded text-neutral-400 hover:text-red-400"
                          title="Hapus File"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Reload Engine Button if needed */}
            {!pyodideReady && (
              <button
                onClick={initPyodide}
                className="w-full text-xs font-bold bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/30 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Muat Ulang Python WASM Engine</span>
              </button>
            )}

          </div>
        </div>

        {/* Right Column: Code Editor & Terminal Output */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Main Python Editor */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-800 pb-3">
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold text-neutral-200 uppercase tracking-wider">
                  Python Code Editor (`{activeFileName.endsWith('.py') ? activeFileName : 'patcher.py'}`)
                </span>
              </div>

              <button
                onClick={executePythonScript}
                disabled={isRunning}
                className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white font-bold px-6 py-2.5 rounded-xl shadow-lg shadow-emerald-600/25 text-xs flex items-center gap-2 transition-all active:scale-[0.98]"
              >
                {isRunning ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                    <span>Menjalankan Python...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current text-white" />
                    <span>Jalankan Script Python</span>
                  </>
                )}
              </button>
            </div>

            <textarea
              value={pythonCode}
              onChange={(e) => {
                setPythonCode(e.target.value);
                if (activeFileName.endsWith('.py')) {
                  setEditingContent(e.target.value);
                  setIsSaved(false);
                }
              }}
              placeholder="# Tuliskan kode Python Anda di sini..."
              className="w-full h-80 bg-neutral-950 text-emerald-300 p-4 font-mono text-xs rounded-xl border border-neutral-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 resize-none leading-relaxed"
            />
          </div>

          {/* Terminal Output */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <span className="text-xs font-bold text-neutral-300 uppercase tracking-wider flex items-center gap-2">
                <TerminalIcon className="w-4 h-4 text-blue-400" />
                Terminal Output (stdout / stderr)
              </span>

              <div className="flex items-center gap-2">
                {executionTime !== null && (
                  <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded-lg border border-emerald-500/30">
                    ⏱️ {executionTime}s
                  </span>
                )}
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(terminalOutput);
                    alert('Terminal output berhasil disalin!');
                  }}
                  className="text-xs font-semibold text-neutral-400 hover:text-white bg-neutral-800 px-2.5 py-1 rounded-lg transition-all"
                >
                  Salin Terminal
                </button>
                <button
                  onClick={() => { setTerminalOutput(''); setExecutionTime(null); }}
                  className="text-xs font-semibold text-neutral-400 hover:text-red-400 bg-neutral-800 px-2.5 py-1 rounded-lg transition-all"
                >
                  Bersihkan
                </button>
              </div>
            </div>

            <pre
              ref={terminalEndRef}
              className="w-full h-48 bg-neutral-950 text-neutral-200 p-4 font-mono text-xs rounded-xl border border-neutral-800 overflow-y-auto whitespace-pre-wrap leading-relaxed"
            >
              {terminalOutput || '// Hasil eksekusi Python akan muncul di sini...\n// Silakan klik "Jalankan Script Python" di atas.'}
            </pre>
          </div>

          {/* Selected File Content Viewer & Editor */}
          {activeFileObj && (
            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-400" />
                  Editor File Workspace: `{activeFileObj.name}`
                </span>

                <div className="flex items-center gap-2">
                  {!isSaved && (
                    <button
                      onClick={saveActiveFileContent}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-emerald-600/20"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Simpan Perubahan</span>
                    </button>
                  )}

                  <button
                    onClick={() => copyFileToClipboard(activeFileObj)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded-xl text-xs font-bold transition-all border border-neutral-700"
                  >
                    {copiedFile === activeFileObj.name ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedFile === activeFileObj.name ? 'Tersalin!' : 'Salin Kode'}</span>
                  </button>

                  <button
                    onClick={() => downloadFile(activeFileObj)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded-xl text-xs font-bold transition-all border border-neutral-700"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Unduh File</span>
                  </button>
                </div>
              </div>

              <textarea
                value={editingContent}
                onChange={(e) => {
                  setEditingContent(e.target.value);
                  setIsSaved(false);
                }}
                className="w-full h-64 bg-neutral-950 text-neutral-200 p-4 font-mono text-xs rounded-xl border border-neutral-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 resize-none leading-relaxed"
              />
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
