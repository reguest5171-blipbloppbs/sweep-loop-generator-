import React, { useState, useEffect, useRef } from 'react';
import { Play, Square, Activity, Volume2, Settings, Waves } from 'lucide-react';

export default function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [minHz, setMinHz] = useState<number>(20);
  const [maxHz, setMaxHz] = useState<number>(20000);
  const [duration, setDuration] = useState<number>(5);
  const [waveform, setWaveform] = useState<OscillatorType>('sine');
  const [volume, setVolume] = useState<number>(50);
  const [currentHz, setCurrentHz] = useState<number>(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const animationRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  const startSweep = () => {
    // Basic validation
    if (minHz >= maxHz) {
      alert("Minimum frequency must be less than maximum frequency.");
      return;
    }

    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const ctx = audioCtxRef.current;
    
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = waveform;
    gain.gain.value = volume / 100;

    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start();
    oscRef.current = osc;
    gainRef.current = gain;
    
    startTimeRef.current = performance.now();
    setIsPlaying(true);
    
    const loop = (time: number) => {
      const elapsed = time - startTimeRef.current;
      const durationMs = duration * 1000;
      const cycleProgress = (elapsed % durationMs) / durationMs;
      
      let p = 0;
      if (cycleProgress < 0.5) {
         p = cycleProgress * 2; // 0 to 1
      } else {
         p = (1 - cycleProgress) * 2; // 1 to 0
      }
      
      // Logarithmic sweep for natural audio scaling
      const freq = minHz * Math.pow(maxHz / minHz, p);
      
      if (oscRef.current && audioCtxRef.current) {
         oscRef.current.frequency.setValueAtTime(freq, audioCtxRef.current.currentTime);
      }
      
      setCurrentHz(freq);
      animationRef.current = requestAnimationFrame(loop);
    };
    
    animationRef.current = requestAnimationFrame(loop);
  };

  const stopSweep = () => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    if (oscRef.current) {
      try {
        oscRef.current.stop();
        oscRef.current.disconnect();
      } catch (e) {}
    }
    if (gainRef.current) {
      gainRef.current.disconnect();
    }
    setIsPlaying(false);
    setCurrentHz(0);
  };

  useEffect(() => {
    if (gainRef.current && audioCtxRef.current) {
       gainRef.current.gain.setTargetAtTime(volume / 100, audioCtxRef.current.currentTime, 0.1);
    }
  }, [volume]);
  
  useEffect(() => {
    if (oscRef.current && isPlaying) {
       oscRef.current.type = waveform;
    }
  }, [waveform, isPlaying]);

  useEffect(() => {
    return () => stopSweep();
  }, []);

  return (
    <div className="min-h-screen bg-neutral-100 flex items-center justify-center p-4 font-sans text-neutral-900">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl overflow-hidden border border-neutral-200">
        
        {/* Header */}
        <div className="bg-neutral-900 text-white p-6 text-center">
          <div className="flex justify-center mb-3">
            <Activity className="w-10 h-10 text-blue-400" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Audio Sweep Gen</h1>
          <p className="text-neutral-400 text-sm mt-1">Loop Turun Naik (Logarithmic)</p>
        </div>

        {/* Display */}
        <div className="p-8 text-center bg-neutral-50 border-b border-neutral-200">
          <div className="text-6xl font-black tracking-tighter text-neutral-800 tabular-nums">
            {currentHz === 0 ? "---" : Math.round(currentHz)}
            <span className="text-2xl text-neutral-400 font-medium ml-1">Hz</span>
          </div>
          <div className="mt-6 flex justify-center gap-4">
            <button
              onClick={isPlaying ? stopSweep : startSweep}
              className={`flex items-center gap-2 px-8 py-4 rounded-full font-bold text-lg transition-all ${
                isPlaying 
                  ? 'bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/30' 
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/30'
              }`}
            >
              {isPlaying ? <Square className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
              {isPlaying ? 'Stop' : 'Start'}
            </button>
          </div>
        </div>

        {/* Controls */}
        <div className="p-6 space-y-6">
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-neutral-500 uppercase tracking-wider flex justify-between">
                <span>Min Freq</span>
                <span className="tabular-nums">{minHz} Hz</span>
              </label>
              <input
                type="range"
                min="20"
                max="5000"
                step="10"
                value={minHz}
                onChange={(e) => setMinHz(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
                disabled={isPlaying}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-neutral-500 uppercase tracking-wider flex justify-between">
                <span>Max Freq</span>
                <span className="tabular-nums">{maxHz} Hz</span>
              </label>
              <input
                type="range"
                min="100"
                max="20000"
                step="100"
                value={maxHz}
                onChange={(e) => setMaxHz(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
                disabled={isPlaying}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-neutral-500 uppercase tracking-wider flex justify-between">
              <span className="flex items-center gap-1"><Settings className="w-3 h-3" /> Cycle Duration</span>
              <span className="tabular-nums">{duration}s</span>
            </label>
            <input
              type="range"
              min="0.5"
              max="20"
              step="0.5"
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
              disabled={isPlaying}
            />
            <p className="text-xs text-neutral-400 text-center">Time to complete one full up-and-down sweep</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-neutral-500 uppercase tracking-wider flex items-center gap-1">
                <Waves className="w-3 h-3" /> Waveform
              </label>
              <select
                value={waveform}
                onChange={(e) => setWaveform(e.target.value as OscillatorType)}
                className="w-full bg-neutral-100 border-none rounded-xl px-4 py-2 text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer"
              >
                <option value="sine">Sine</option>
                <option value="square">Square</option>
                <option value="sawtooth">Sawtooth</option>
                <option value="triangle">Triangle</option>
              </select>
            </div>
            
            <div className="space-y-2">
              <label className="text-xs font-semibold text-neutral-500 uppercase tracking-wider flex justify-between">
                <span className="flex items-center gap-1"><Volume2 className="w-3 h-3" /> Volume</span>
                <span className="tabular-nums">{volume}%</span>
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="w-full accent-blue-600 py-2 cursor-pointer"
              />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
