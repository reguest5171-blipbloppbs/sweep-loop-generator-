import React, { useState, useEffect, useRef } from 'react';
import { Play, Square, Activity, Volume2, Settings, Waves } from 'lucide-react';

export function SweepGenerator() {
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
    <div className="max-w-md mx-auto bg-neutral-900 rounded-3xl shadow-2xl overflow-hidden border border-neutral-800">
      {/* Header */}
      <div className="bg-neutral-950 text-white p-6 text-center border-b border-neutral-800">
        <div className="flex justify-center mb-3">
          <div className="p-3 bg-blue-500/10 rounded-2xl border border-blue-500/20 text-blue-400">
            <Activity className="w-8 h-8" />
          </div>
        </div>
        <h2 className="text-xl font-bold tracking-tight">Audio Sweep Generator</h2>
        <p className="text-neutral-400 text-xs mt-1">Loop Frekuensi Turun Naik (Logarithmic Sweep)</p>
      </div>

      {/* Display */}
      <div className="p-8 text-center bg-neutral-950/50 border-b border-neutral-800">
        <div className="text-6xl font-black tracking-tighter text-white tabular-nums">
          {currentHz === 0 ? "---" : Math.round(currentHz)}
          <span className="text-xl text-neutral-500 font-medium ml-1">Hz</span>
        </div>
        <div className="mt-6 flex justify-center gap-4">
          <button
            onClick={isPlaying ? stopSweep : startSweep}
            className={`flex items-center gap-2 px-8 py-3.5 rounded-full font-bold text-base transition-all ${
              isPlaying 
                ? 'bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/30' 
                : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/30'
            }`}
          >
            {isPlaying ? <Square className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
            {isPlaying ? 'Stop' : 'Mulai Sweep'}
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="p-6 space-y-5 bg-neutral-900">
        
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider flex justify-between">
              <span>Min Freq</span>
              <span className="tabular-nums text-blue-400">{minHz} Hz</span>
            </label>
            <input
              type="range"
              min="20"
              max="5000"
              step="10"
              value={minHz}
              onChange={(e) => setMinHz(Number(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
              disabled={isPlaying}
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider flex justify-between">
              <span>Max Freq</span>
              <span className="tabular-nums text-blue-400">{maxHz} Hz</span>
            </label>
            <input
              type="range"
              min="100"
              max="20000"
              step="100"
              value={maxHz}
              onChange={(e) => setMaxHz(Number(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
              disabled={isPlaying}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider flex justify-between">
            <span className="flex items-center gap-1"><Settings className="w-3.5 h-3.5" /> Durasi Siklus</span>
            <span className="tabular-nums text-blue-400">{duration}s</span>
          </label>
          <input
            type="range"
            min="0.5"
            max="20"
            step="0.5"
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            className="w-full accent-blue-500 cursor-pointer"
            disabled={isPlaying}
          />
          <p className="text-[11px] text-neutral-500 text-center">Waktu untuk 1 kali siklus naik-turun frekuensi penuh</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider flex items-center gap-1">
              <Waves className="w-3.5 h-3.5" /> Gelombang
            </label>
            <select
              value={waveform}
              onChange={(e) => setWaveform(e.target.value as OscillatorType)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs font-medium text-neutral-200 focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer"
            >
              <option value="sine">Sine (Sinus)</option>
              <option value="square">Square (Kotak)</option>
              <option value="sawtooth">Sawtooth (Gergaji)</option>
              <option value="triangle">Triangle (Segitiga)</option>
            </select>
          </div>
          
          <div className="space-y-2">
            <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider flex justify-between">
              <span className="flex items-center gap-1"><Volume2 className="w-3.5 h-3.5" /> Volume</span>
              <span className="tabular-nums text-blue-400">{volume}%</span>
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-full accent-blue-500 py-1 cursor-pointer"
            />
          </div>
        </div>

      </div>
    </div>
  );
}
