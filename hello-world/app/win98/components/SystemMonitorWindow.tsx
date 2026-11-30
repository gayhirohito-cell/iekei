'use client';

import React, { useState, useEffect, useRef } from 'react';

export type RunningAppItem = {
  id: string;
  title: string;
  isMinimized: boolean;
};

type Props = {
  onClose: (e: React.MouseEvent) => void;
  onFocus: () => void;
  zIndexClass: string;
  titleBarClass: string;
  runningApps: RunningAppItem[];
  onFocusApp: (id: string) => void;
  onCloseApp: (id: string) => void;
  onMinimizeAll: () => void;
  onTriggerBsod: () => void;
  onMinimize?: (e: React.MouseEvent) => void;
  onMaximize?: (e: React.MouseEvent) => void;
  isMaximized?: boolean;
};

type MonitorTab = 'graphs' | 'tasks' | 'sysinfo';
type UpdateSpeed = 500 | 1000 | 2000;

const MAX_HISTORY = 48;

// システムモニタ風SVGアイコン
function SysMonIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className}>
      <rect x="1" y="2" width="14" height="12" fill="#000000" stroke="#808080" strokeWidth="1" />
      <line x1="2" y1="6" x2="14" y2="6" stroke="#004400" strokeWidth="0.6" />
      <line x1="2" y1="10" x2="14" y2="10" stroke="#004400" strokeWidth="0.6" />
      <polyline
        points="2,11 5,11 6.5,4 8.5,12 10.5,7 12.5,9 14,9"
        fill="none"
        stroke="#00ff00"
        strokeWidth="1.3"
      />
    </svg>
  );
}

// 折れ線グラフ描画コンポーネント（SVG）
function TelemetryChart({
  title,
  valueLabel,
  data,
  maxVal,
  strokeColor,
  fillColor,
}: {
  title: string;
  valueLabel: string;
  data: number[];
  maxVal: number;
  strokeColor: string;
  fillColor: string;
}) {
  const width = 260;
  const height = 74;

  const points = data.map((val, idx) => {
    const x = (idx / Math.max(1, MAX_HISTORY - 1)) * width;
    const ratio = Math.min(1, Math.max(0, val / Math.max(1, maxVal)));
    const y = height - ratio * (height - 6) - 3;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const polylinePoints = points.join(' ');
  const polygonPoints = `0,${height} ${polylinePoints} ${width},${height}`;

  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between items-center text-[11px]">
        <span className="font-bold flex items-center gap-1.5">
          <span style={{ backgroundColor: strokeColor }} className="w-2.5 h-2.5 inline-block border border-black" />
          {title}
        </span>
        <span className="font-mono font-bold text-[#000080]">{valueLabel}</span>
      </div>

      <div className="win98-inset bg-black p-[1px] overflow-hidden">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-[68px] block">
          {/* 背景グリッド線 */}
          {[0.25, 0.5, 0.75].map((r) => (
            <line
              key={r}
              x1={0}
              y1={height * r}
              x2={width}
              y2={height * r}
              stroke="#003b00"
              strokeWidth="1"
            />
          ))}
          {[0.2, 0.4, 0.6, 0.8].map((r) => (
            <line
              key={r}
              x1={width * r}
              y1={0}
              x2={width * r}
              y2={height}
              stroke="#003b00"
              strokeWidth="1"
            />
          ))}

          {/* 塗りつぶしエリア＆折れ線 */}
          {data.length > 1 && (
            <>
              <polygon points={polygonPoints} fill={fillColor} />
              <polyline points={polylinePoints} fill="none" stroke={strokeColor} strokeWidth="1.6" />
            </>
          )}
        </svg>
      </div>
    </div>
  );
}

export default function SystemMonitorWindow({
  onClose,
  onFocus,
  zIndexClass,
  titleBarClass,
  runningApps,
  onFocusApp,
  onCloseApp,
  onMinimizeAll,
  onTriggerBsod,
  onMinimize,
  onMaximize,
  isMaximized = false,
}: Props) {
  const [activeTab, setActiveTab] = useState<MonitorTab>('graphs');
  const [updateInterval, setUpdateInterval] = useState<UpdateSpeed>(1000);
  const [selectedTaskId, setSelectedTaskId] = useState<string>('');

  // テレメトリ履歴配列
  const [cpuHistory, setCpuHistory] = useState<number[]>(() => new Array(MAX_HISTORY).fill(8));
  const [fpsHistory, setFpsHistory] = useState<number[]>(() => new Array(MAX_HISTORY).fill(60));
  const [memHistory, setMemHistory] = useState<number[]>(() => new Array(MAX_HISTORY).fill(24));

  const [currentMetrics, setCurrentMetrics] = useState({
    cpu: 8,
    fps: 60,
    memUsedMb: 24,
    memTotalMb: 64,
    isRealMemory: false,
  });

  // システム情報（ブラウザ実測値）
  const [envInfo, setEnvInfo] = useState({
    resolution: '1024 x 768',
    colorDepth: '24-bit',
    cores: 4,
    online: true,
    storageKb: '0.0',
    platform: 'Win32',
  });

  // 実測FPS計測用カウンター
  const fpsCounterRef = useRef({ frames: 0, lastCheck: performance.now(), measuredFps: 60 });
  const appCountRef = useRef(runningApps.length);

  useEffect(() => {
    appCountRef.current = runningApps.length;
    if (runningApps.length > 0 && !runningApps.some((a) => a.id === selectedTaskId)) {
      setSelectedTaskId(runningApps[0].id);
    }
  }, [runningApps, selectedTaskId]);

  // FPS連続測定ループ
  useEffect(() => {
    let animId = 0;
    const tick = (now: number) => {
      fpsCounterRef.current.frames += 1;
      const elapsed = now - fpsCounterRef.current.lastCheck;
      if (elapsed >= 500) {
        fpsCounterRef.current.measuredFps = Math.min(
          144,
          Math.round((fpsCounterRef.current.frames * 1000) / elapsed)
        );
        fpsCounterRef.current.frames = 0;
        fpsCounterRef.current.lastCheck = now;
      }
      animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, []);

  // 環境スペック・localStorage容量取得
  const refreshEnvironmentInfo = () => {
    if (typeof window === 'undefined') return;
    let totalBytes = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i) || '';
        const v = localStorage.getItem(k) || '';
        totalBytes += (k.length + v.length) * 2;
      }
    } catch {
      // 無視
    }

    setEnvInfo({
      resolution: `${window.screen.width} x ${window.screen.height}`,
      colorDepth: `${window.screen.colorDepth}-bit`,
      cores: navigator.hardwareConcurrency || 4,
      online: navigator.onLine,
      storageKb: (totalBytes / 1024).toFixed(1),
      platform: navigator.platform || 'Win32',
    });
  };

  useEffect(() => {
    refreshEnvironmentInfo();
  }, [activeTab]);

  // 定期グラフサンプリング
  useEffect(() => {
    const sample = () => {
      const activeApps = appCountRef.current;
      const fps = fpsCounterRef.current.measuredFps;

      // CPU使用率（開いているアプリ数とランダム揺らぎを反映）
      const baseLoad = Math.min(72, activeApps * 6 + 4);
      const jitter = Math.round((Math.random() - 0.35) * 14);
      const cpu = Math.min(100, Math.max(2, baseLoad + jitter));

      // メモリ使用量（Chrome等の performance.memory 対応時は実測値、非対応時は仮想64MBベース）
      const perfMem = (
        performance as unknown as {
          memory?: { usedJSHeapSize: number; jsHeapSizeLimit: number };
        }
      ).memory;

      let memUsedMb = Math.min(62, 14 + activeApps * 4 + Math.round(Math.random() * 2));
      let memTotalMb = 64;
      let isRealMemory = false;

      if (perfMem && perfMem.usedJSHeapSize > 0) {
        memUsedMb = Math.round(perfMem.usedJSHeapSize / (1024 * 1024));
        memTotalMb = Math.max(memUsedMb + 32, Math.round(perfMem.jsHeapSizeLimit / (1024 * 1024)));
        isRealMemory = true;
      }

      setCurrentMetrics({ cpu, fps, memUsedMb, memTotalMb, isRealMemory });
      setCpuHistory((prev) => [...prev.slice(1), cpu]);
      setFpsHistory((prev) => [...prev.slice(1), fps]);
      setMemHistory((prev) => [...prev.slice(1), memUsedMb]);
    };

    sample();
    const timer = setInterval(sample, updateInterval);
    return () => clearInterval(timer);
  }, [updateInterval]);

  const handleEndSelectedTask = () => {
    if (!selectedTaskId) return;
    onCloseApp(selectedTaskId);
  };

  const handleSwitchSelectedTask = () => {
    if (!selectedTaskId) return;
    onFocusApp(selectedTaskId);
  };

  return (
    <div
      onClick={onFocus}
      className={`${
        isMaximized ? 'w-full h-full' : 'w-[460px] h-[440px]'
      } win98-border p-[2px] flex flex-col bg-[#c0c0c0] shadow-md select-none ${zIndexClass}`}
    >
      {/* タイトルバー */}
      <div
        onDoubleClick={onMaximize}
        className={`flex justify-between items-center px-1 py-[2px] handle cursor-move flex-shrink-0 ${titleBarClass}`}
      >
        <div className="flex items-center gap-1.5">
          <SysMonIcon className="w-4 h-4" />
          <span className="font-bold text-xs tracking-wider">システム モニタ ＆ タスク マネージャー</span>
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

      {/* タブ切り替えバー */}
      <div className="flex px-2 pt-2 gap-1 text-xs font-bold border-b border-[#808080] flex-shrink-0">
        <button
          type="button"
          onClick={() => setActiveTab('graphs')}
          className={`px-3 py-1 text-black cursor-pointer ${
            activeTab === 'graphs' ? 'win98-border-active bg-[#dfdfdf]' : 'win98-border'
          }`}
        >
          パフォーマンス
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('tasks')}
          className={`px-3 py-1 text-black cursor-pointer ${
            activeTab === 'tasks' ? 'win98-border-active bg-[#dfdfdf]' : 'win98-border'
          }`}
        >
          タスク一覧 ({runningApps.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('sysinfo')}
          className={`px-3 py-1 text-black cursor-pointer ${
            activeTab === 'sysinfo' ? 'win98-border-active bg-[#dfdfdf]' : 'win98-border'
          }`}
        >
          システム情報
        </button>
      </div>

      {/* === タブ1：パフォーマンス（折れ線グラフ） === */}
      {activeTab === 'graphs' && (
        <div className="flex-1 flex flex-col p-2.5 gap-2 overflow-y-auto text-black">
          <div className="flex justify-between items-center text-[11px]">
            <span>更新間隔:</span>
            <div className="flex gap-1">
              {(
                [
                  { ms: 500, label: '高速 (0.5秒)' },
                  { ms: 1000, label: '標準 (1秒)' },
                  { ms: 2000, label: '低速 (2秒)' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.ms}
                  type="button"
                  onClick={() => setUpdateInterval(opt.ms)}
                  className={`px-2 py-0.5 text-[10px] cursor-pointer ${
                    updateInterval === opt.ms ? 'win98-border-active bg-[#dfdfdf] font-bold' : 'win98-border'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <TelemetryChart
            title="カーネル: プロセッサ使用率"
            valueLabel={`${currentMetrics.cpu} %`}
            data={cpuHistory}
            maxVal={100}
            strokeColor="#00ff00"
            fillColor="rgba(0, 255, 0, 0.22)"
          />

          <TelemetryChart
            title="描画エンジン: フレームレート (実測 FPS)"
            valueLabel={`${currentMetrics.fps} FPS`}
            data={fpsHistory}
            maxVal={120}
            strokeColor="#00ffff"
            fillColor="rgba(0, 255, 255, 0.2)"
          />

          <TelemetryChart
            title={currentMetrics.isRealMemory ? 'メモリ: JS ヒープ使用量' : 'メモリ: 割り当て済み RAM'}
            valueLabel={`${currentMetrics.memUsedMb} MB / ${currentMetrics.memTotalMb} MB`}
            data={memHistory}
            maxVal={currentMetrics.memTotalMb}
            strokeColor="#ffff00"
            fillColor="rgba(255, 255, 0, 0.2)"
          />
        </div>
      )}

      {/* === タブ2：タスク一覧（プログラムの強制終了ダイアログ風） === */}
      {activeTab === 'tasks' && (
        <div className="flex-1 flex flex-col p-2.5 gap-2 overflow-hidden text-black text-xs">
          <div className="text-[11px] text-gray-800">
            現在デスクトップで起動中のプログラム一覧です。選択して切り替えや強制終了が行えます。
          </div>

          {/* タスクテーブル */}
          <div className="flex-1 win98-inset bg-white overflow-y-auto flex flex-col">
            <div className="grid grid-cols-12 bg-[#c0c0c0] border-b border-[#808080] px-2 py-1 text-[11px] font-bold sticky top-0">
              <div className="col-span-8">タスク名</div>
              <div className="col-span-4">状態</div>
            </div>

            {runningApps.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-gray-500 text-xs">
                実行中のタスクはありません
              </div>
            ) : (
              <div className="divide-y divide-dotted divide-gray-300">
                {runningApps.map((app) => {
                  const isSelected = app.id === selectedTaskId;
                  return (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => setSelectedTaskId(app.id)}
                      onDoubleClick={() => onFocusApp(app.id)}
                      className={`w-full grid grid-cols-12 px-2 py-1.5 text-left text-xs cursor-pointer ${
                        isSelected ? 'bg-[#000080] text-white font-bold' : 'hover:bg-[#efefef] text-black'
                      }`}
                    >
                      <div className="col-span-8 truncate">{app.title}</div>
                      <div className="col-span-4 text-[11px]">
                        {app.isMinimized ? '最小化中' : '実行中'}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 操作ボタン群 */}
          <div className="flex flex-wrap justify-between gap-1.5 pt-1">
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={handleSwitchSelectedTask}
                disabled={!selectedTaskId}
                className={`win98-border px-3 py-1 font-bold ${
                  selectedTaskId ? 'text-black cursor-pointer' : 'text-gray-500'
                }`}
              >
                切り替え(S)
              </button>
              <button
                type="button"
                onClick={handleEndSelectedTask}
                disabled={!selectedTaskId}
                className={`win98-border px-3 py-1 ${
                  selectedTaskId ? 'text-black cursor-pointer' : 'text-gray-500'
                }`}
              >
                タスクの終了(E)
              </button>
            </div>

            <button
              type="button"
              onClick={onMinimizeAll}
              className="win98-border px-2.5 py-1 text-[11px] cursor-pointer"
            >
              すべて最小化
            </button>
          </div>
        </div>
      )}

      {/* === タブ3：システム情報 === */}
      {activeTab === 'sysinfo' && (
        <div className="flex-1 flex flex-col justify-between p-2.5 overflow-y-auto text-black text-xs gap-2">
          <div className="win98-inset bg-[#efefef] p-2.5 space-y-1.5 text-[11px]">
            <div className="font-bold border-b border-gray-400 pb-1 text-xs">
              Microsoft Windows 98 Second Edition (4.10.2222 A)
            </div>
            <div className="grid grid-cols-2 gap-y-1.5 pt-1">
              <span className="text-gray-700">プロセッサ構成:</span>
              <span className="font-mono font-bold">Pentium(R) II ({envInfo.cores} 論理コア)</span>

              <span className="text-gray-700">画面解像度 / 色数:</span>
              <span className="font-mono font-bold">
                {envInfo.resolution} ({envInfo.colorDepth})
              </span>

              <span className="text-gray-700">ネットワーク状態:</span>
              <span className={`font-bold ${envInfo.online ? 'text-green-700' : 'text-red-700'}`}>
                {envInfo.online ? 'オンライン (TCP/IP 接続済み)' : 'オフライン'}
              </span>

              <span className="text-gray-700">ローカル保存データ容量:</span>
              <span className="font-mono font-bold">{envInfo.storageKb} KB (LocalStorage)</span>

              <span className="text-gray-700">プラットフォーム:</span>
              <span className="font-mono">{envInfo.platform}</span>
            </div>
          </div>

          <div className="win98-inset bg-white p-2 flex items-center justify-between text-[11px]">
            <div>
              <div className="font-bold text-red-800">システム緊急テスト</div>
              <div className="text-[10px] text-gray-600">カーネル例外（ブルースクリーン）の動作テストを行います。</div>
            </div>
            <button
              type="button"
              onClick={onTriggerBsod}
              className="win98-border px-2.5 py-1 text-[11px] font-bold text-red-800 cursor-pointer flex-shrink-0"
            >
              BSOD テスト
            </button>
          </div>
        </div>
      )}

      {/* ステータスバー */}
      <div className="h-5 px-2 flex items-center justify-between text-[11px] text-black border-t border-white flex-shrink-0">
        <span>プロセス数: {runningApps.length}</span>
        <span className="font-mono">
          CPU: {currentMetrics.cpu}% | {currentMetrics.fps} FPS
        </span>
      </div>
    </div>
  );
}