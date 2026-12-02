'use client';

import React, { useState, useRef, useEffect } from 'react';

type Props = {
  onClose: (e: React.MouseEvent) => void;
  onFocus: () => void;
  zIndexClass: string;
  titleBarClass: string;
  onMinimize?: (e: React.MouseEvent) => void;
};

// ↓ Codespaces のポート 8000 の転送アドレス + "/api/tts" に書き換えてください
const API_ENDPOINT = 'http://127.0.0.1:8000/api/tts';

export default function VoiceTtsWindow({
  onClose,
  onFocus,
  zIndexClass,
  titleBarClass,
  onMinimize,
}: Props) {
  const [text, setText] = useState('こんにちは。音声合成のテストです。');
  const [speed, setSpeed] = useState<number>(1.0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string>('待機中');

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const handleSynthesize = async () => {
    if (!text.trim() || isLoading) return;

    setIsLoading(true);
    setStatusMsg('音声を生成しています...');

    try {
      const res = await fetch(API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, speed }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || `HTTP ${res.status}`);
      }

      const blob = await res.blob();
      if (audioUrl) URL.revokeObjectURL(audioUrl);

      const nextUrl = URL.createObjectURL(blob);
      setAudioUrl(nextUrl);
      setStatusMsg('生成完了');

      setTimeout(() => {
        if (audioRef.current) {
          audioRef.current.src = nextUrl;
          audioRef.current.play().catch(() => {
            setStatusMsg('生成完了（再生ボタンを押してください）');
          });
        }
      }, 50);
    } catch (err) {
      const message = err instanceof Error ? err.message : '通信エラー';
      setStatusMsg(`エラー: ${message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadWav = () => {
    if (!audioUrl) return;
    const link = document.createElement('a');
    link.href = audioUrl;
    link.download = `tts_${Date.now()}.wav`;
    link.click();
  };

  return (
    <div
      onClick={onFocus}
      className={`w-[420px] win98-border p-[2px] flex flex-col bg-[#c0c0c0] shadow-md select-none ${zIndexClass}`}
    >
      <div className={`flex justify-between items-center px-1 py-[2px] handle cursor-move ${titleBarClass}`}>
        <div className="flex items-center gap-1.5">
          <img
            src="https://win98icons.alexmeub.com/icons/png/loudspeaker_rays-0.png"
            className="w-4 h-4"
            alt="icon"
          />
          <span className="font-bold text-xs tracking-wider">音声合成スタジオ 98</span>
        </div>
        <div className="flex gap-[2px]" onMouseDown={(e) => e.stopPropagation()}>
          {onMinimize && (
            <button
              onClick={onMinimize}
              title="最小化"
              className="w-[16px] h-[14px] win98-border text-black flex items-center justify-center font-bold pb-1"
              style={{ fontSize: '10px' }}
            >
              _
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

      <div className="p-2.5 space-y-2.5 text-xs text-black">
        <div className="space-y-1">
          <div className="font-bold">読み上げテキスト:</div>
          <textarea
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="ここに喋らせたい文章を入力してください..."
            className="w-full win98-inset bg-white p-1.5 text-xs resize-none outline-none select-text"
          />
        </div>

        <div className="win98-inset bg-[#efefef] p-2 text-[11px] flex items-center justify-between">
          <span>話速倍率: {speed.toFixed(1)}x</span>
          <input
            type="range"
            min={0.6}
            max={1.5}
            step={0.1}
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="w-40 accent-[#000080] cursor-pointer"
          />
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleSynthesize}
            disabled={isLoading || !text.trim()}
            className={`flex-1 win98-border py-1.5 font-bold ${
              isLoading || !text.trim() ? 'text-gray-500' : 'text-black cursor-pointer'
            }`}
          >
            {isLoading ? '音声を生成中...' : '▶ 読み上げ生成'}
          </button>

          <button
            type="button"
            onClick={handleDownloadWav}
            disabled={!audioUrl}
            className={`win98-border px-3 py-1.5 ${
              audioUrl ? 'text-black cursor-pointer' : 'text-gray-500'
            }`}
          >
            WAV保存
          </button>
        </div>

        <audio ref={audioRef} controls className="w-full h-8" />
      </div>

      <div className="h-5 px-2 flex items-center text-[11px] text-black border-t border-white">
        <span className="truncate">{statusMsg}</span>
      </div>
    </div>
  );
}