'use client';

import React, { useState, useEffect, useCallback } from 'react';

type Props = {
  onClose: (e: React.MouseEvent) => void;
  onFocus: () => void;
  zIndexClass: string;
  titleBarClass: string;
  onMinimize?: (e: React.MouseEvent) => void;
};

type TimerMode = 'work' | 'shortBreak' | 'longBreak';

const MODE_LABELS: Record<TimerMode, string> = {
  work: '作業時間',
  shortBreak: '小休憩',
  longBreak: '長休憩',
};

export default function PomodoroWindow({ onClose, onFocus, zIndexClass, titleBarClass, onMinimize }: Props) {
  // 各モードの分数設定
  const [durations, setDurations] = useState<Record<TimerMode, number>>({
    work: 25,
    shortBreak: 5,
    longBreak: 15,
  });

  const [mode, setMode] = useState<TimerMode>('work');
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [completedSets, setCompletedSets] = useState<number>(0);
  const [isSoundEnabled, setIsSoundEnabled] = useState<boolean>(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);

  // 完了数の読み込み（当日分を保存）
  useEffect(() => {
    try {
      const todayKey = new Date().toISOString().slice(0, 10);
      const saved = localStorage.getItem(`win98_pomodoro_${todayKey}`);
      if (saved) {
        setCompletedSets(Number(saved) || 0);
      }
    } catch {
      // 読み込み失敗時は0のまま
    }
  }, []);

  // レトロ電子音アラーム
  const playAlarmSound = useCallback(() => {
    if (!isSoundEnabled || typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const notes = [880, 1108.73, 1318.51, 880, 1318.51];
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        try {
          const ctx = new AudioCtx();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(freq, ctx.currentTime);
          gain.gain.setValueAtTime(0.08, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.18);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.18);
        } catch {
          // 無視
        }
      }, idx * 160);
    });
  }, [isSoundEnabled]);

  // モード切り替え
  const switchMode = useCallback(
    (nextMode: TimerMode) => {
      setIsRunning(false);
      setMode(nextMode);
      setSecondsLeft(durations[nextMode] * 60);
      setAlertMessage(null);
    },
    [durations]
  );

  // タイマー完了時の処理
  const handleTimerComplete = useCallback(() => {
    playAlarmSound();

    if (mode === 'work') {
      const nextCount = completedSets + 1;
      setCompletedSets(nextCount);
      try {
        const todayKey = new Date().toISOString().slice(0, 10);
        localStorage.setItem(`win98_pomodoro_${todayKey}`, String(nextCount));
      } catch {
        // 無視
      }

      const nextMode: TimerMode = nextCount % 4 === 0 ? 'longBreak' : 'shortBreak';
      setAlertMessage(
        nextMode === 'longBreak'
          ? '4セット達成しました！長休憩に入ってください。'
          : '作業時間が終了しました！小休憩に入りましょう。'
      );
      setMode(nextMode);
      setSecondsLeft(durations[nextMode] * 60);
    } else {
      setAlertMessage('休憩時間が終了しました！次の作業を開始しましょう。');
      setMode('work');
      setSecondsLeft(durations.work * 60);
    }
  }, [mode, completedSets, durations, playAlarmSound]);

  // カウントダウン処理
  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [isRunning]);

  // 0秒到達検知
  useEffect(() => {
    if (isRunning && secondsLeft === 0) {
      setIsRunning(false);
      handleTimerComplete();
    }
  }, [secondsLeft, isRunning, handleTimerComplete]);

  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(durations[mode] * 60);
    setAlertMessage(null);
  };

  const handleDurationChange = (targetMode: TimerMode, rawVal: string) => {
    const num = Math.max(1, Math.min(90, parseInt(rawVal, 10) || 1));
    const nextDurations = { ...durations, [targetMode]: num };
    setDurations(nextDurations);
    if (mode === targetMode && !isRunning) {
      setSecondsLeft(num * 60);
    }
  };

  const totalSeconds = durations[mode] * 60;
  const elapsedSeconds = Math.max(0, totalSeconds - secondsLeft);
  const progressPercent = totalSeconds > 0 ? Math.min(100, Math.round((elapsedSeconds / totalSeconds) * 100)) : 0;

  const minutesStr = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secondsStr = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div
      onClick={onFocus}
      className={`w-[320px] win98-border p-[2px] flex flex-col bg-[#c0c0c0] shadow-md relative ${zIndexClass}`}
    >
      {/* タイトルバー */}
      <div className={`flex justify-between items-center px-1 py-[2px] handle cursor-move ${titleBarClass}`}>
        <div className="flex items-center gap-1">
          <img src="https://win98icons.alexmeub.com/icons/png/time_and_date-1.png" className="w-4 h-4" alt="icon" />
          <span className="font-bold text-xs tracking-wider">集中タイマー 98</span>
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
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setIsSettingsOpen((prev) => !prev)}
            className={`px-1 cursor-pointer ${
              isSettingsOpen ? 'bg-[#000080] text-white' : 'hover:bg-[#000080] hover:text-white'
            }`}
          >
            時間設定(<span className="underline">S</span>)
          </button>
          <button
            type="button"
            onClick={() => setIsSoundEnabled((prev) => !prev)}
            className="px-1 hover:bg-[#000080] hover:text-white cursor-pointer"
          >
            通知音: {isSoundEnabled ? 'ON' : 'OFF'}
          </button>
        </div>
        <span className="text-[10px] text-gray-700">本日: {completedSets} セット</span>
      </div>

      {/* 時間設定パネル（開閉式） */}
      {isSettingsOpen && (
        <div className="mx-2 mt-2 p-2 win98-inset bg-[#efefef] text-black text-xs space-y-1.5">
          <div className="font-bold text-[11px] border-b border-gray-400 pb-0.5">タイマー時間設定（分）</div>
          <div className="grid grid-cols-3 gap-2 pt-0.5">
            <label className="flex flex-col text-[11px]">
              <span>作業</span>
              <input
                type="number"
                min={1}
                max={90}
                value={durations.work}
                onChange={(e) => handleDurationChange('work', e.target.value)}
                className="border border-gray-600 bg-white px-1 py-0.5 font-mono text-xs mt-0.5"
              />
            </label>
            <label className="flex flex-col text-[11px]">
              <span>小休憩</span>
              <input
                type="number"
                min={1}
                max={90}
                value={durations.shortBreak}
                onChange={(e) => handleDurationChange('shortBreak', e.target.value)}
                className="border border-gray-600 bg-white px-1 py-0.5 font-mono text-xs mt-0.5"
              />
            </label>
            <label className="flex flex-col text-[11px]">
              <span>長休憩</span>
              <input
                type="number"
                min={1}
                max={90}
                value={durations.longBreak}
                onChange={(e) => handleDurationChange('longBreak', e.target.value)}
                className="border border-gray-600 bg-white px-1 py-0.5 font-mono text-xs mt-0.5"
              />
            </label>
          </div>
          <div className="text-right pt-1">
            <button
              type="button"
              onClick={() => setIsSettingsOpen(false)}
              className="win98-border px-3 py-0.5 text-[11px] font-bold"
            >
              OK
            </button>
          </div>
        </div>
      )}

      {/* モード選択タブ */}
      <div className="px-2 pt-2 grid grid-cols-3 gap-1 text-xs">
        {(['work', 'shortBreak', 'longBreak'] as TimerMode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => switchMode(m)}
            className={`py-1 font-bold text-black cursor-pointer ${
              mode === m ? 'win98-border-active bg-[#dfdfdf]' : 'win98-border'
            }`}
          >
            {MODE_LABELS[m]}
          </button>
        ))}
      </div>

      {/* デジタルタイマー液晶ディスプレイ */}
      <div className="p-2">
        <div className="win98-inset bg-black py-3 px-2 flex flex-col items-center justify-center">
          <div
            className={`text-[10px] font-mono tracking-widest mb-1 ${
              mode === 'work' ? 'text-[#00ff00]' : 'text-[#00ffff]'
            }`}
          >
            [ {MODE_LABELS[mode]} {isRunning ? 'COUNTDOWN' : 'STANDBY'} ]
          </div>
          <div
            className={`font-mono text-4xl font-extrabold tracking-widest ${
              mode === 'work' ? 'text-[#00ff00]' : 'text-[#00ffff]'
            }`}
          >
            {minutesStr}:{secondsStr}
          </div>
        </div>
      </div>

      {/* Win98風ブロック進捗バー */}
      <div className="px-2 pb-2">
        <div className="h-4 win98-inset bg-white p-[2px] overflow-hidden">
          <div
            style={{
              width: `${progressPercent}%`,
              backgroundImage:
                'repeating-linear-gradient(90deg, #000080 0px, #000080 8px, transparent 8px, transparent 10px)',
            }}
            className="h-full transition-all duration-300"
          />
        </div>
      </div>

      {/* 操作ボタン */}
      <div className="px-2 pb-2 grid grid-cols-3 gap-1.5 text-xs text-black font-bold">
        {!isRunning ? (
          <button
            type="button"
            onClick={() => {
              setAlertMessage(null);
              setIsRunning(true);
            }}
            className="win98-border py-1.5 cursor-pointer"
          >
            ▶ 開始
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setIsRunning(false)}
            className="win98-border-active py-1.5 cursor-pointer"
          >
            ❚❚ 一時停止
          </button>
        )}
        <button type="button" onClick={handleReset} className="win98-border py-1.5 cursor-pointer">
          ■ リセット
        </button>
        <button
          type="button"
          onClick={() => {
            setIsRunning(false);
            handleTimerComplete();
          }}
          className="win98-border py-1.5 cursor-pointer"
        >
          &gt;&gt;| 完了
        </button>
      </div>

      {/* ステータスバー */}
      <div className="h-5 px-2 flex items-center justify-between text-[11px] text-black border-t border-white">
        <span>{isRunning ? '計測中...' : '待機中'}</span>
        <span>進行度: {progressPercent}%</span>
      </div>

      {/* 完了時ポップアップダイアログ */}
      {alertMessage && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute inset-0 bg-black/30 flex items-center justify-center p-3 z-50"
        >
          <div className="w-full win98-border bg-[#c0c0c0] p-[2px] shadow-lg">
            <div className="bg-gradient-to-r from-[#000080] to-[#1084d0] text-white px-1.5 py-0.5 text-xs font-bold flex justify-between items-center">
              <span>集中タイマー 98 - 通知</span>
              <button
                type="button"
                onClick={() => setAlertMessage(null)}
                className="w-[14px] h-[14px] win98-border text-black flex items-center justify-center text-[10px]"
              >
                ×
              </button>
            </div>
            <div className="p-3 text-center text-xs text-black space-y-3">
              <p className="font-bold leading-relaxed">{alertMessage}</p>
              <button
                type="button"
                onClick={() => setAlertMessage(null)}
                className="win98-border px-5 py-1 font-bold cursor-pointer"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}