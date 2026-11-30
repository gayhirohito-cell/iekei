'use client';

import React, { useState, useEffect, useRef } from 'react';

type Props = {
  onClose: (e: React.MouseEvent) => void;
  onFocus: () => void;
  zIndexClass: string;
  titleBarClass: string;
  onMinimize?: (e: React.MouseEvent) => void;
  onMaximize?: (e: React.MouseEvent) => void;
  isMaximized?: boolean;
};

type DemoTrack = {
  title: string;
  artist: string;
  duration: number;
  notes: number[];
  tempoMs: number;
};

const DEMO_TRACKS: DemoTrack[] = [
  {
    title: 'sample_movie.mp4 (Windows 98 デモ映像)',
    artist: 'Microsoft Sound System',
    duration: 30,
    notes: [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 349.23, 440.0, 587.33, 440.0, 349.23],
    tempoMs: 260,
  },
  {
    title: 'canyon.mid (キャニオン・レトロBGM)',
    artist: 'MIDI Sequencer 98',
    duration: 45,
    notes: [329.63, 392.0, 493.88, 659.25, 587.33, 493.88, 392.0, 440.0, 523.25, 659.25, 587.33, 493.88],
    tempoMs: 220,
  },
  {
    title: 'passport.mid (パスポート・シンセ)',
    artist: 'FM Synthesizer',
    duration: 36,
    notes: [220.0, 261.63, 329.63, 440.0, 392.0, 329.63, 293.66, 329.63, 392.0, 493.88, 392.0, 329.63],
    tempoMs: 300,
  },
];

export default function MediaPlayerWindow({
  onClose,
  onFocus,
  zIndexClass,
  titleBarClass,
  onMinimize,
  onMaximize,
  isMaximized = false,
}: Props) {
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(50);
  const [isMuted, setIsMuted] = useState(false);
  const [localMediaUrl, setLocalMediaUrl] = useState<string | null>(null);
  const [localMediaName, setLocalMediaName] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const noteStepRef = useRef(0);

  const currentTrack = DEMO_TRACKS[trackIndex];

  // レトロ電子音の再生
  const playSynthTone = (freq: number) => {
    if (isMuted || volume === 0 || typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    try {
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      const gainVal = (volume / 100) * 0.08;
      gain.gain.setValueAtTime(gainVal, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.22);
    } catch {
      // AudioContext制限時は無視
    }
  };

  // デモトラック再生タイマー＆シンセ音
  useEffect(() => {
    if (!isPlaying || localMediaUrl) return;

    const timeTimer = setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + 1 >= currentTrack.duration) {
          setIsPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);

    const soundTimer = setInterval(() => {
      const notes = currentTrack.notes;
      const freq = notes[noteStepRef.current % notes.length];
      playSynthTone(freq);
      noteStepRef.current += 1;
    }, currentTrack.tempoMs);

    return () => {
      clearInterval(timeTimer);
      clearInterval(soundTimer);
    };
  }, [isPlaying, trackIndex, localMediaUrl, volume, isMuted]);

  // ビジュアライザー描画（90年代Media Player風スペクトラム＆幾何学模様）
  useEffect(() => {
    if (localMediaUrl) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let tick = 0;

    const renderFrame = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, h);

      if (!isPlaying) {
        // 停止中のWindows Media Player風ロゴ画面
        ctx.strokeStyle = '#008080';
        ctx.lineWidth = 2;
        ctx.strokeRect(12, 12, w - 24, h - 24);

        ctx.fillStyle = '#00ffff';
        ctx.font = 'bold 14px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('Windows Media Player', w / 2, h / 2 - 8);

        ctx.fillStyle = '#c0c0c0';
        ctx.font = '11px monospace';
        ctx.fillText('[>] 再生ボタンを押すとデモ映像とBGMを再生します', w / 2, h / 2 + 14);
        return;
      }

      tick += 0.08;

      // レトロなグリッド線
      ctx.strokeStyle = '#003333';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 24) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 24) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // スペクトラムバー
      const barCount = 24;
      const barWidth = (w - 40) / barCount;
      for (let i = 0; i < barCount; i++) {
        const val = Math.abs(Math.sin(tick * 1.8 + i * 0.45) * Math.cos(tick * 0.9 - i * 0.2));
        const barHeight = Math.max(6, val * (h - 55));
        const x = 20 + i * barWidth;
        const y = h - 18 - barHeight;

        ctx.fillStyle = val > 0.7 ? '#ffff00' : val > 0.4 ? '#00ff00' : '#00aaaa';
        ctx.fillRect(x, y, barWidth - 3, barHeight);
      }

      // 浮遊するワイヤーフレーム風の円
      const cx = w / 2 + Math.cos(tick) * 65;
      const cy = h / 3 + Math.sin(tick * 1.4) * 18;
      ctx.strokeStyle = '#ff00ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 16 + Math.sin(tick * 3) * 4, 0, Math.PI * 2);
      ctx.stroke();

      animId = requestAnimationFrame(renderFrame);
    };

    renderFrame();
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, localMediaUrl]);

  // ローカルファイル選択時の読み込み
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (localMediaUrl) {
      URL.revokeObjectURL(localMediaUrl);
    }
    const url = URL.createObjectURL(file);
    setLocalMediaUrl(url);
    setLocalMediaName(file.name);
    setCurrentTime(0);
    setIsPlaying(true);
  };

  const handlePlay = () => {
    setIsPlaying(true);
    if (localMediaUrl && videoRef.current) {
      videoRef.current.play();
    }
  };

  const handlePause = () => {
    setIsPlaying(false);
    if (localMediaUrl && videoRef.current) {
      videoRef.current.pause();
    }
  };

  const handleStop = () => {
    setIsPlaying(false);
    setCurrentTime(0);
    noteStepRef.current = 0;
    if (localMediaUrl && videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  const handlePrevTrack = () => {
    handleStop();
    setLocalMediaUrl(null);
    setLocalMediaName(null);
    setTrackIndex((prev) => (prev - 1 + DEMO_TRACKS.length) % DEMO_TRACKS.length);
  };

  const handleNextTrack = () => {
    handleStop();
    setLocalMediaUrl(null);
    setLocalMediaName(null);
    setTrackIndex((prev) => (prev + 1) % DEMO_TRACKS.length);
  };

  const formatSec = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div
      onClick={onFocus}
      className={`${
        isMaximized ? 'w-full h-full' : 'w-[430px] h-[350px]'
      } win98-border p-[2px] flex flex-col bg-[#c0c0c0] shadow-md ${zIndexClass}`}
    >
      {/* タイトルバー */}
      <div
        onDoubleClick={onMaximize}
        className={`flex justify-between items-center px-1 py-[2px] handle cursor-move ${titleBarClass}`}
      >
        <div className="flex items-center gap-1">
          <img src="https://win98icons.alexmeub.com/icons/png/media_player-1.png" className="w-4 h-4" alt="icon" />
          <span className="font-bold text-xs tracking-wider">Windows Media Player</span>
        </div>
        <div className="flex gap-[2px]" onMouseDown={(e) => e.stopPropagation()}>
          {onMinimize && (
            <button
              onClick={onMinimize}
              title="最小化（非表示）"
              className="w-[16px] h-[14px] win98-border text-black flex items-center justify-center font-bold pb-1"
              style={{ fontSize: '10px' }}
            >
              _
            </button>
          )}
          {onMaximize && (
            <button
              onClick={onMaximize}
              title={isMaximized ? '元のサイズに戻す' : '最大化（全画面）'}
              className="w-[16px] h-[14px] win98-border text-black flex items-center justify-center font-bold pb-0.5"
              style={{ fontSize: '10px' }}
            >
              {isMaximized ? '❐' : '□'}
            </button>
          )}
          <button
            onClick={onClose}
            title="閉じる"
            className="w-[16px] h-[14px] win98-border text-black flex items-center justify-center font-bold pb-1"
            style={{ fontSize: '10px' }}
          >
            ×
          </button>
        </div>
      </div>

      {/* メニューバー */}
      <div className="flex items-center justify-between text-[11px] text-black px-2 py-[2px] border-b border-[#808080] shadow-[0_1px_0_#fff]">
        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="hover:bg-[#000080] hover:text-white px-1 cursor-pointer"
          >
            <span className="underline">F</span>ile（ファイルを開く）
          </button>
          <span className="cursor-default">
            <span className="underline">V</span>iew
          </span>
          <span className="cursor-default">
            <span className="underline">P</span>lay
          </span>
          <span className="cursor-default">
            <span className="underline">H</span>elp
          </span>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="video/*,audio/*"
          onChange={handleFileUpload}
          className="hidden"
        />
      </div>

      {/* 映像・ビジュアライザー表示エリア */}
      <div className="flex-1 bg-black win98-inset m-1 flex items-center justify-center overflow-hidden relative">
        {localMediaUrl ? (
          <video
            ref={videoRef}
            src={localMediaUrl}
            className="w-full h-full object-contain bg-black"
            onTimeUpdate={(e) => setCurrentTime(Math.floor(e.currentTarget.currentTime))}
            onEnded={() => setIsPlaying(false)}
          />
        ) : (
          <canvas ref={canvasRef} width={400} height={190} className="w-full h-full block" />
        )}
      </div>

      {/* トラック情報ディスプレイ */}
      <div className="mx-1 px-2 py-1 bg-black text-[#00ff00] font-mono text-[11px] win98-inset flex justify-between items-center">
        <span className="truncate pr-2">
          {localMediaName ? `ファイル: ${localMediaName}` : `トラック ${trackIndex + 1}: ${currentTrack.title}`}
        </span>
        <span className="flex-shrink-0">
          {formatSec(currentTime)} / {formatSec(localMediaUrl && videoRef.current?.duration ? videoRef.current.duration : currentTrack.duration)}
        </span>
      </div>

      {/* シークバー */}
      <div className="px-2 pt-1.5 pb-1">
        <input
          type="range"
          min={0}
          max={localMediaUrl && videoRef.current?.duration ? Math.floor(videoRef.current.duration) : currentTrack.duration}
          value={currentTime}
          onChange={(e) => {
            const next = Number(e.target.value);
            setCurrentTime(next);
            if (localMediaUrl && videoRef.current) {
              videoRef.current.currentTime = next;
            }
          }}
          className="w-full h-2 cursor-pointer accent-[#000080]"
        />
      </div>

      {/* 操作ボタン＆音量バー */}
      <div className="px-2 pb-1.5 flex items-center justify-between text-black text-xs">
        <div className="flex items-center gap-1">
          <button
            onClick={handlePlay}
            title="再生"
            className={`win98-border px-2.5 py-0.5 font-mono font-bold ${isPlaying ? 'win98-border-active' : ''}`}
          >
            ▶
          </button>
          <button
            onClick={handlePause}
            title="一時停止"
            className="win98-border px-2 py-0.5 font-mono font-bold"
          >
            ❚❚
          </button>
          <button
            onClick={handleStop}
            title="停止"
            className="win98-border px-2 py-0.5 font-mono font-bold"
          >
            ■
          </button>

          <div className="w-[1px] h-4 bg-[#808080] border-r border-white mx-1"></div>

          <button
            onClick={handlePrevTrack}
            title="前のトラック"
            className="win98-border px-2 py-0.5 font-mono text-[11px]"
          >
            |&lt;&lt;
          </button>
          <button
            onClick={handleNextTrack}
            title="次のトラック"
            className="win98-border px-2 py-0.5 font-mono text-[11px]"
          >
            &gt;&gt;|
          </button>
        </div>

        {/* 音量コントロール */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setIsMuted((prev) => !prev)}
            className={`win98-border px-1.5 py-0.5 text-[10px] font-bold ${isMuted ? 'text-red-700' : 'text-black'}`}
          >
            {isMuted ? 'MUTE' : 'VOL'}
          </button>
          <input
            type="range"
            min={0}
            max={100}
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              const v = Number(e.target.value);
              setVolume(v);
              setIsMuted(v === 0);
              if (videoRef.current) {
                videoRef.current.volume = v / 100;
              }
            }}
            className="w-16 h-2 cursor-pointer accent-[#000080]"
          />
        </div>
      </div>

      {/* ステータスバー */}
      <div className="h-5 px-2 flex items-center justify-between text-[11px] text-black border-t border-white">
        <span>{isPlaying ? '再生中...' : '停止'}</span>
        <span>{localMediaName ? 'ローカルメディア' : currentTrack.artist}</span>
      </div>
    </div>
  );
}