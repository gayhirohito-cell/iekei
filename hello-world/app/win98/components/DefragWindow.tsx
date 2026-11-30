'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

type Props = {
  onClose: (e: React.MouseEvent) => void;
  onFocus: () => void;
  zIndexClass: string;
  titleBarClass: string;
  onMinimize?: (e: React.MouseEvent) => void;
  onMaximize?: (e: React.MouseEvent) => void;
  isMaximized?: boolean;
};

type ClusterStatus =
  | 'free'        // 空き領域（白）
  | 'optimized'   // 最適化済みデータ（青）
  | 'fragmented'  // 断片化されたデータ（赤）
  | 'reading'     // 読み取り中（水色）
  | 'writing'     // 書き込み中（緑）
  | 'unmovable'   // 移動不可領域（黄）
  | 'bad';        // 不良セクタ（黒＋赤B）

type DriveId = 'C' | 'D' | 'A';

type DrivePreset = {
  id: DriveId;
  label: string;
  totalClusters: number;
  cols: number;
  fragmentRatio: number;
  freeRatio: number;
  hasBadSector: boolean;
  baseSpeedMs: number;
};

const DRIVE_PRESETS: Record<DriveId, DrivePreset> = {
  C: {
    id: 'C',
    label: 'ドライブ C: (Windows 98)',
    totalClusters: 392, // 28 x 14
    cols: 28,
    fragmentRatio: 0.36,
    freeRatio: 0.32,
    hasBadSector: true,
    baseSpeedMs: 45,
  },
  D: {
    id: 'D',
    label: 'ドライブ D: (Program & Data)',
    totalClusters: 448, // 28 x 16
    cols: 28,
    fragmentRatio: 0.58,
    freeRatio: 0.24,
    hasBadSector: false,
    baseSpeedMs: 40,
  },
  A: {
    id: 'A',
    label: 'ドライブ A: (3.5 インチ FD)',
    totalClusters: 140, // 20 x 7
    cols: 20,
    fragmentRatio: 0.28,
    freeRatio: 0.35,
    hasBadSector: false,
    baseSpeedMs: 95,
  },
};

type DefragPhase = 'idle' | 'scanning' | 'running' | 'paused' | 'completed';
type SpeedMode = 'normal' | 'fast' | 'turbo';

// ドット絵風デフラグアイコン（SVG）
function DefragIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className}>
      <rect x="1" y="2" width="14" height="12" fill="#c0c0c0" stroke="#000000" strokeWidth="1" />
      <rect x="3" y="4" width="2" height="2" fill="#0000ff" />
      <rect x="6" y="4" width="2" height="2" fill="#0000ff" />
      <rect x="9" y="4" width="2" height="2" fill="#ff0000" />
      <rect x="12" y="4" width="1" height="2" fill="#ffff00" />
      <rect x="3" y="7" width="2" height="2" fill="#00ffff" />
      <rect x="6" y="7" width="2" height="2" fill="#00ff00" />
      <rect x="9" y="7" width="2" height="2" fill="#ffffff" />
      <rect x="3" y="10" width="10" height="2" fill="#404040" />
      <rect x="11" y="10.5" width="1.5" height="1" fill="#00ff00" />
    </svg>
  );
}

// 初期クラスタ配列の生成
const generateClusters = (preset: DrivePreset): ClusterStatus[] => {
  const arr: ClusterStatus[] = new Array(preset.totalClusters).fill('free');

  // 先頭数ブロックはシステム領域（移動不可）
  const bootBlocks = preset.id === 'A' ? 2 : 5;
  for (let i = 0; i < bootBlocks; i++) {
    arr[i] = 'unmovable';
  }

  // 中間にも移動不可のシステムファイルを点在させる
  if (preset.id !== 'A') {
    const mid = Math.floor(preset.totalClusters * 0.42);
    arr[mid] = 'unmovable';
    arr[mid + 1] = 'unmovable';
  }

  // 不良セクタ（1箇所）
  if (preset.hasBadSector) {
    const badIdx = Math.floor(preset.totalClusters * 0.73);
    arr[badIdx] = 'bad';
  }

  // 残りの領域に連続データ・断片化データ・空き領域を配置
  for (let i = bootBlocks; i < preset.totalClusters; i++) {
    if (arr[i] !== 'free') continue;
    const r = Math.random();
    if (r < preset.freeRatio) {
      arr[i] = 'free';
    } else if (r < preset.freeRatio + preset.fragmentRatio) {
      arr[i] = 'fragmented';
    } else {
      arr[i] = 'optimized';
    }
  }

  return arr;
};

// 現在の断片化率（%）を計算
const calcFragmentationPercent = (clusters: ClusterStatus[]): number => {
  let fragmentedCount = 0;
  let usedCount = 0;
  for (const c of clusters) {
    if (c === 'fragmented' || c === 'reading') {
      fragmentedCount++;
      usedCount++;
    } else if (c === 'optimized' || c === 'writing') {
      usedCount++;
    }
  }
  if (usedCount === 0) return 0;
  return Math.round((fragmentedCount / usedCount) * 100);
};

// 進捗率（%）を計算
const calcProgressPercent = (clusters: ClusterStatus[]): number => {
  const movableIndices: number[] = [];
  let dataCount = 0;

  clusters.forEach((c, idx) => {
    if (c !== 'unmovable' && c !== 'bad') {
      movableIndices.push(idx);
      if (c === 'optimized' || c === 'fragmented' || c === 'reading' || c === 'writing') {
        dataCount++;
      }
    }
  });

  if (dataCount === 0) return 100;

  let packedOptimized = 0;
  for (let i = 0; i < dataCount; i++) {
    const cell = clusters[movableIndices[i]];
    if (cell === 'optimized' || cell === 'writing') {
      packedOptimized++;
    }
  }

  return Math.min(100, Math.round((packedOptimized / dataCount) * 100));
};

export default function DefragWindow({
  onClose,
  onFocus,
  zIndexClass,
  titleBarClass,
  onMinimize,
  onMaximize,
  isMaximized = false,
}: Props) {
  const [selectedDrive, setSelectedDrive] = useState<DriveId>('C');
  const [driveStore, setDriveStore] = useState<Record<DriveId, ClusterStatus[]>>(() => ({
    C: generateClusters(DRIVE_PRESETS.C),
    D: generateClusters(DRIVE_PRESETS.D),
    A: generateClusters(DRIVE_PRESETS.A),
  }));

  const [phase, setPhase] = useState<DefragPhase>('idle');
  const [speed, setSpeed] = useState<SpeedMode>('normal');
  const [showLegend, setShowLegend] = useState<boolean>(true);
  const [showCompleteDialog, setShowCompleteDialog] = useState<boolean>(false);
  const [scanIndex, setScanIndex] = useState<number>(-1);
  const [statusText, setStatusText] = useState<string>('「開始」を押すとドライブの最適化を開始します。');

  // アニメーションループ用の最新状態参照
  const clustersRef = useRef<ClusterStatus[]>(driveStore.C);
  const pendingMoveRef = useRef<{ from: number; to: number } | null>(null);

  useEffect(() => {
    clustersRef.current = driveStore[selectedDrive];
  }, [driveStore, selectedDrive]);

  const currentClusters = driveStore[selectedDrive];
  const preset = DRIVE_PRESETS[selectedDrive];
  const fragPercent = calcFragmentationPercent(currentClusters);
  const progressPercent = phase === 'completed' ? 100 : calcProgressPercent(currentClusters);

  // ドライブ変更
  const handleSelectDrive = (nextDrive: DriveId) => {
    setSelectedDrive(nextDrive);
    setPhase('idle');
    setScanIndex(-1);
    pendingMoveRef.current = null;
    setShowCompleteDialog(false);
    const nextFrag = calcFragmentationPercent(driveStore[nextDrive]);
    setStatusText(
      nextFrag === 0
        ? `ドライブ ${nextDrive}: はすでに最適化されています（断片化率 0%）。`
        : `ドライブ ${nextDrive}: の断片化率は ${nextFrag}% です。「開始」で最適化します。`
    );
  };

  // 再断片化（もう一度散らかして遊ぶボタン）
  const handleRefragment = () => {
    const fresh = generateClusters(DRIVE_PRESETS[selectedDrive]);
    setDriveStore((prev) => ({ ...prev, [selectedDrive]: fresh }));
    clustersRef.current = fresh;
    pendingMoveRef.current = null;
    setPhase('idle');
    setScanIndex(-1);
    setShowCompleteDialog(false);
    setStatusText(`ドライブ ${selectedDrive}: に新しいファイルが書き込まれ、断片化が発生しました。`);
  };

  // デフラグ開始
  const handleStart = () => {
    setShowCompleteDialog(false);
    if (phase === 'paused') {
      setPhase('running');
      setStatusText(`ドライブ ${selectedDrive}: の最適化を再開しました...`);
      return;
    }

    const current = clustersRef.current;
    if (calcProgressPercent(current) === 100 && calcFragmentationPercent(current) === 0) {
      setPhase('completed');
      setShowCompleteDialog(true);
      setStatusText(`ドライブ ${selectedDrive}: はすでに最適化されています。`);
      return;
    }

    pendingMoveRef.current = null;
    setScanIndex(0);
    setPhase('scanning');
    setStatusText(`ドライブ ${selectedDrive}: のエラーと断片化をスキャンしています...`);
  };

  // スキャンフェーズのアニメーション
  useEffect(() => {
    if (phase !== 'scanning') return;
    const stepSize = Math.max(8, Math.floor(preset.totalClusters / 18));
    const timer = setInterval(() => {
      setScanIndex((prev) => {
        const next = prev + stepSize;
        if (next >= preset.totalClusters) {
          clearInterval(timer);
          setPhase('running');
          setStatusText(`ドライブ ${selectedDrive}: のクラスタを再配置しています...`);
          return -1;
        }
        return next;
      });
    }, 35);
    return () => clearInterval(timer);
  }, [phase, preset.totalClusters, selectedDrive]);

  // 最適化ステップ実行ロジック
  const stepDefrag = useCallback(() => {
    const arr = [...clustersRef.current];

    // 1. 直前の「読み取り(水色)→書き込み(緑色)」移動を確定させる
    if (pendingMoveRef.current) {
      const { from, to } = pendingMoveRef.current;
      arr[from] = 'free';
      arr[to] = 'optimized';
      pendingMoveRef.current = null;
    }

    // 2. 先頭から走査して空き領域と移動すべきブロックを探す
    let firstFreeIdx = -1;
    for (let i = 0; i < arr.length; i++) {
      if (arr[i] === 'unmovable' || arr[i] === 'bad') continue;

      if (firstFreeIdx === -1) {
        if (arr[i] === 'fragmented') {
          // すでに先頭側にある断片化ブロックはその場で統合（青色化）
          arr[i] = 'optimized';
          clustersRef.current = arr;
          setDriveStore((prev) => ({ ...prev, [selectedDrive]: arr }));
          setStatusText(`クラスタ #${i} の断片化データを統合中...`);
          return;
        }
        if (arr[i] === 'free') {
          firstFreeIdx = i;
        }
      }
    }

    // 3. 空き領域より後ろにあるデータブロックを1つ見つけて移動開始（水色＆緑色表示）
    if (firstFreeIdx !== -1) {
      let sourceIdx = -1;
      // 断片化（赤）を優先して後ろから探し、なければ未整理の青ブロックを後ろから探す
      for (let j = arr.length - 1; j > firstFreeIdx; j--) {
        if (arr[j] === 'fragmented') {
          sourceIdx = j;
          break;
        }
      }
      if (sourceIdx === -1) {
        for (let j = arr.length - 1; j > firstFreeIdx; j--) {
          if (arr[j] === 'optimized') {
            sourceIdx = j;
            break;
          }
        }
      }

      if (sourceIdx !== -1) {
        arr[sourceIdx] = 'reading';
        arr[firstFreeIdx] = 'writing';
        pendingMoveRef.current = { from: sourceIdx, to: firstFreeIdx };
        clustersRef.current = arr;
        setDriveStore((prev) => ({ ...prev, [selectedDrive]: arr }));
        setStatusText(`クラスタ #${sourceIdx} を読み取り、#${firstFreeIdx} へ書き込み中...`);
        return;
      }
    }

    // 4. すべての移動が完了
    for (let i = 0; i < arr.length; i++) {
      if (arr[i] === 'fragmented' || arr[i] === 'reading' || arr[i] === 'writing') {
        arr[i] = 'optimized';
      }
    }
    clustersRef.current = arr;
    setDriveStore((prev) => ({ ...prev, [selectedDrive]: arr }));
    setPhase('completed');
    setShowCompleteDialog(true);
    setStatusText(`ドライブ ${selectedDrive}: の最適化が完了しました（断片化率 0%）。`);
  }, [selectedDrive]);

  // メイン最適化ループ
  useEffect(() => {
    if (phase !== 'running') return;
    const multiplier = speed === 'turbo' ? 0.25 : speed === 'fast' ? 0.55 : 1;
    const intervalMs = Math.max(12, Math.round(preset.baseSpeedMs * multiplier));

    const timer = setInterval(() => {
      stepDefrag();
    }, intervalMs);

    return () => clearInterval(timer);
  }, [phase, speed, preset.baseSpeedMs, stepDefrag]);

  const handlePause = () => {
    if (phase === 'running' || phase === 'scanning') {
      setPhase('paused');
      setStatusText('一時停止中。「開始」を押すと続行します。');
    }
  };

  const handleStop = () => {
    if (pendingMoveRef.current) {
      const arr = [...clustersRef.current];
      const { from, to } = pendingMoveRef.current;
      arr[from] = 'fragmented';
      arr[to] = 'free';
      pendingMoveRef.current = null;
      setDriveStore((prev) => ({ ...prev, [selectedDrive]: arr }));
    }
    setPhase('idle');
    setScanIndex(-1);
    setStatusText('ユーザーによって最適化が中止されました。');
  };

  return (
    <div
      onClick={onFocus}
      className={`${
        isMaximized ? 'w-full h-full' : 'w-[560px] h-[440px]'
      } win98-border p-[2px] flex flex-col bg-[#c0c0c0] shadow-md relative select-none ${zIndexClass}`}
    >
      {/* タイトルバー */}
      <div
        onDoubleClick={onMaximize}
        className={`flex justify-between items-center px-1 py-[2px] handle cursor-move ${titleBarClass}`}
      >
        <div className="flex items-center gap-1.5">
          <DefragIcon className="w-4 h-4" />
          <span className="font-bold text-xs tracking-wider">
            ディスク デフラグ - {preset.label}
          </span>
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

      {/* 上部コントロールバー（ドライブ選択・速度・操作ボタン） */}
      <div className="p-2 border-b border-[#808080] shadow-[0_1px_0_#fff] flex flex-wrap items-center justify-between gap-2 text-xs text-black">
        <div className="flex items-center gap-1.5">
          <span className="font-bold">対象ドライブ:</span>
          <select
            value={selectedDrive}
            disabled={phase === 'running' || phase === 'scanning'}
            onChange={(e) => handleSelectDrive(e.target.value as DriveId)}
            className="win98-inset bg-white px-1.5 py-0.5 text-xs font-bold outline-none"
          >
            <option value="C">{DRIVE_PRESETS.C.label}</option>
            <option value="D">{DRIVE_PRESETS.D.label}</option>
            <option value="A">{DRIVE_PRESETS.A.label}</option>
          </select>
        </div>

        <div className="flex items-center gap-1">
          <span className="text-[11px]">速度:</span>
          {(
            [
              { id: 'normal', label: '標準' },
              { id: 'fast', label: '高速' },
              { id: 'turbo', label: '超高速' },
            ] as const
          ).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSpeed(s.id)}
              className={`px-2 py-0.5 text-[11px] cursor-pointer ${
                speed === s.id ? 'win98-border-active bg-[#dfdfdf] font-bold' : 'win98-border'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* メイン作業領域（左：クラスタマップ / 右：操作ボタン群） */}
      <div className="flex-1 flex p-2 gap-2 overflow-hidden text-black">
        {/* 左ペイン：クラスタマップ表示枠 */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex justify-between items-center text-[11px] mb-1">
            <span>
              状態:{' '}
              <strong className="text-[#000080]">
                {phase === 'idle' && '待機中'}
                {phase === 'scanning' && 'ドライブをスキャン中...'}
                {phase === 'running' && 'デフラグ実行中...'}
                {phase === 'paused' && '一時停止中'}
                {phase === 'completed' && '最適化完了'}
              </strong>
            </span>
            <span>
              現在の断片化率: <strong className={fragPercent > 0 ? 'text-red-700' : 'text-green-700'}>{fragPercent}%</strong>
            </span>
          </div>

          {/* クラスタグリッド本体 */}
          <div className="flex-1 win98-inset bg-white p-2 overflow-y-auto flex items-start justify-center">
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${preset.cols}, minmax(0, 1fr))`,
                gap: '2px',
              }}
              className="w-full"
            >
              {currentClusters.map((cell, idx) => {
                const isScanningCursor =
                  phase === 'scanning' && scanIndex >= 0 && Math.abs(idx - scanIndex) < 6;

                let cellBg = 'bg-white border border-gray-300';
                if (isScanningCursor) {
                  cellBg = 'bg-[#00ffff] border border-[#008080]';
                } else {
                  switch (cell) {
                    case 'optimized':
                      cellBg = 'bg-[#0000ff] border border-[#000080]';
                      break;
                    case 'fragmented':
                      cellBg = 'bg-[#ff0000] border border-[#800000]';
                      break;
                    case 'reading':
                      cellBg = 'bg-[#00ffff] border border-[#008080]';
                      break;
                    case 'writing':
                      cellBg = 'bg-[#00ff00] border border-[#008000]';
                      break;
                    case 'unmovable':
                      cellBg = 'bg-[#ffff00] border border-[#808000]';
                      break;
                    case 'bad':
                      cellBg = 'bg-black text-[#ff0000] border border-black';
                      break;
                    case 'free':
                    default:
                      cellBg = 'bg-white border border-gray-300';
                      break;
                  }
                }

                return (
                  <div
                    key={idx}
                    title={`クラスタ #${idx}`}
                    className={`aspect-square flex items-center justify-center text-[7px] font-mono font-bold leading-none ${cellBg}`}
                  >
                    {cell === 'bad' ? 'B' : ''}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 進捗プログレスバー */}
          <div className="mt-2">
            <div className="flex justify-between text-[11px] mb-0.5">
              <span>最適化の進行状況:</span>
              <span className="font-mono font-bold">{progressPercent}% 完了</span>
            </div>
            <div className="h-4 win98-inset bg-white p-[2px] overflow-hidden">
              <div
                style={{
                  width: `${progressPercent}%`,
                  backgroundImage:
                    'repeating-linear-gradient(90deg, #000080 0px, #000080 8px, transparent 8px, transparent 10px)',
                }}
                className="h-full transition-all duration-150"
              />
            </div>
          </div>
        </div>

        {/* 右ペイン：Win98デフラグ風コマンドボタン */}
        <div className="w-[105px] flex flex-col gap-1.5 text-xs flex-shrink-0 pt-4">
          <button
            type="button"
            onClick={handleStart}
            disabled={phase === 'running' || phase === 'scanning'}
            className={`win98-border py-1.5 font-bold ${
              phase === 'running' || phase === 'scanning' ? 'text-gray-500' : 'text-black cursor-pointer'
            }`}
          >
            {phase === 'paused' ? '再開(R)' : '開始(S)'}
          </button>

          <button
            type="button"
            onClick={handlePause}
            disabled={phase !== 'running' && phase !== 'scanning'}
            className={`win98-border py-1.5 ${
              phase !== 'running' && phase !== 'scanning' ? 'text-gray-500' : 'text-black cursor-pointer'
            }`}
          >
            一時停止(P)
          </button>

          <button
            type="button"
            onClick={handleStop}
            disabled={phase === 'idle' || phase === 'completed'}
            className={`win98-border py-1.5 ${
              phase === 'idle' || phase === 'completed' ? 'text-gray-500' : 'text-black cursor-pointer'
            }`}
          >
            中止(T)
          </button>

          <div className="border-t border-[#808080] border-b border-b-white my-1" />

          <button
            type="button"
            onClick={() => setShowLegend((prev) => !prev)}
            className={`py-1.5 cursor-pointer ${
              showLegend ? 'win98-border-active bg-[#dfdfdf] font-bold' : 'win98-border'
            }`}
          >
            凡例(L)
          </button>

          <button
            type="button"
            onClick={handleRefragment}
            disabled={phase === 'running' || phase === 'scanning'}
            title="ファイルを再び断片化させてテストします"
            className={`win98-border py-1.5 text-[11px] ${
              phase === 'running' || phase === 'scanning' ? 'text-gray-500' : 'text-black cursor-pointer'
            }`}
          >
            再断片化(D)
          </button>

          <button
            type="button"
            onClick={onClose}
            className="win98-border py-1.5 mt-auto cursor-pointer"
          >
            終了(X)
          </button>
        </div>
      </div>

      {/* 凡例パネル（開閉式） */}
      {showLegend && (
        <div className="mx-2 mb-1.5 px-2 py-1.5 win98-inset bg-[#efefef] text-[10px] text-black grid grid-cols-3 sm:grid-cols-4 gap-x-2 gap-y-1">
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 bg-[#0000ff] border border-[#000080] inline-block flex-shrink-0" />
            <span>最適化済み領域</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 bg-[#ff0000] border border-[#800000] inline-block flex-shrink-0" />
            <span>断片化された領域</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 bg-[#00ffff] border border-[#008080] inline-block flex-shrink-0" />
            <span>読み取り中</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 bg-[#00ff00] border border-[#008000] inline-block flex-shrink-0" />
            <span>書き込み中</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 bg-white border border-gray-400 inline-block flex-shrink-0" />
            <span>空き領域</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 bg-[#ffff00] border border-[#808000] inline-block flex-shrink-0" />
            <span>移動不可領域</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 bg-black text-[#ff0000] text-[7px] font-bold flex items-center justify-center flex-shrink-0">
              B
            </span>
            <span>不良セクタ</span>
          </div>
        </div>
      )}

      {/* ステータスバー */}
      <div className="h-5 px-2 flex items-center justify-between text-[11px] text-black border-t border-white">
        <span className="truncate">{statusText}</span>
        <span className="font-mono flex-shrink-0 ml-2">{preset.totalClusters} クラスタ</span>
      </div>

      {/* 完了ダイアログ */}
      {showCompleteDialog && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute inset-0 bg-black/30 flex items-center justify-center p-4 z-50"
        >
          <div className="w-[290px] win98-border bg-[#c0c0c0] p-[2px] shadow-lg text-black">
            <div className="bg-gradient-to-r from-[#000080] to-[#1084d0] text-white px-1.5 py-0.5 text-xs font-bold flex justify-between items-center">
              <span>ディスク デフラグ</span>
              <button
                type="button"
                onClick={() => setShowCompleteDialog(false)}
                className="w-[14px] h-[14px] win98-border text-black flex items-center justify-center text-[10px]"
              >
                ×
              </button>
            </div>
            <div className="p-3 text-xs space-y-3">
              <div className="flex items-start gap-2.5">
                <DefragIcon className="w-8 h-8 flex-shrink-0" />
                <p className="leading-relaxed">
                  ドライブ {selectedDrive}: の最適化が完了しました。
                  <br />
                  ディスク デフラグを終了しますか？
                </p>
              </div>
              <div className="flex justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="win98-border px-4 py-1 font-bold cursor-pointer"
                >
                  はい(Y)
                </button>
                <button
                  type="button"
                  onClick={() => setShowCompleteDialog(false)}
                  className="win98-border px-4 py-1 cursor-pointer"
                >
                  いいえ(N)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}