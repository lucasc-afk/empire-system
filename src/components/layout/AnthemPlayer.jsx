import React, { useEffect, useRef, useState } from 'react';
import { Music, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useEmpire } from '../../contexts/EmpireContext';
import { playAnthemSynth, stopAnthemSynth } from '../../utils/sound';

export default function AnthemPlayer({ compact = false, targetEmpire = null }) {
  const { activeEmpire } = useAuth();
  const { config } = useEmpire();
  const empireCode = targetEmpire || activeEmpire || 'CE';
  const emp = config?.empires?.[empireCode] || config?.empires?.CE;
  const anthemUrl = emp?.anthemUrl || '';

  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.55);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    // Stop when switching empire or unmounting
    setPlaying(false);
    stopAnthemSynth();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    return () => {
      stopAnthemSynth();
      if (audioRef.current) audioRef.current.pause();
    };
  }, [empireCode, anthemUrl]);

  useEffect(() => {
    const effectiveVol = muted ? 0 : volume;
    if (audioRef.current) {
      audioRef.current.volume = effectiveVol;
    }
  }, [volume, muted]);

  const togglePlay = async () => {
    if (playing) {
      setPlaying(false);
      stopAnthemSynth();
      if (audioRef.current) audioRef.current.pause();
      return;
    }

    setPlaying(true);
    if (anthemUrl && audioRef.current) {
      try {
        audioRef.current.volume = muted ? 0 : volume;
        await audioRef.current.play();
      } catch {
        // Fallback to synth if audio fails
        playAnthemSynth(empireCode, muted ? 0 : volume);
      }
    } else {
      playAnthemSynth(empireCode, muted ? 0 : volume);
    }
  };

  return (
    <div className="inline-flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-2.5 py-1.5">
      {anthemUrl && (
        <audio
          ref={audioRef}
          src={anthemUrl}
          loop
          onEnded={() => setPlaying(false)}
          className="hidden"
        />
      )}
      <button
        type="button"
        onClick={togglePlay}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-100 hover:text-amber-300 transition"
        title={`播放${emp?.nameZh || ''}國歌`}
      >
        {playing ? (
          <Pause className="w-3.5 h-3.5 text-amber-400" />
        ) : (
          <Play className="w-3.5 h-3.5 text-amber-400" />
        )}
        <Music className="w-3.5 h-3.5 text-slate-400 hidden sm:inline" />
        <span className="whitespace-nowrap">
          {compact ? '國歌' : `${emp?.nameZh || empireCode} 國歌`}
        </span>
      </button>

      {!compact && (
        <div className="hidden md:flex items-center gap-1.5 pl-1 border-l border-white/10">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="text-slate-400 hover:text-white"
            title="靜音切換"
          >
            {muted || volume === 0 ? (
              <VolumeX className="w-3.5 h-3.5" />
            ) : (
              <Volume2 className="w-3.5 h-3.5" />
            )}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={muted ? 0 : volume}
            onChange={(e) => {
              setMuted(false);
              setVolume(parseFloat(e.target.value));
            }}
            className="w-16 accent-amber-400 cursor-pointer"
          />
        </div>
      )}
    </div>
  );
}
