'use client';

import React, { useState, useEffect } from 'react';

export type OsEdition = 'win98' | 'zorin';

// Zorin OS 風幾何学オーロラ壁紙スタイル
export const getZorinWallpaperStyle = (): React.CSSProperties => ({
  backgroundColor: '#0b192c',
  backgroundImage: `
    radial-gradient(circle at 18% 22%, rgba(21, 166, 240, 0.55) 0%, transparent 45%),
    radial-gradient(circle at 82% 28%, rgba(99, 102, 241, 0.45) 0%, transparent 50%),
    radial-gradient(circle at 55% 85%, rgba(14, 165, 233, 0.45) 0%, transparent 52%),
    linear-gradient(135deg, #071120 0%, #0f294a 48%, #163b6d 100%)
  `,
});

// Zorin OS ロゴ（ヘキサゴン Z）
export function ZorinLogo({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className}>
      <defs>
        <linearGradient id="zorinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#2563eb" />
        </linearGradient>
      </defs>
      <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="url(#zorinGrad)" />
      <path
        d="M10.5 11H21.5L12.5 21H21.5"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// 全18アプリ対応：Zorin OS 風モダンベクターアイコン
export function ModernAppIcon({
  appId,
  className = 'w-10 h-10',
}: {
  appId: string;
  className?: string;
}) {
  const renderIconBody = () => {
    switch (appId) {
      case 'explorer': // マイ コンピュータ（ファイルマネージャー）
        return (
          <>
            <defs>
              <linearGradient id="ico-exp" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#0284c7" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="40" height="40" rx="11" fill="url(#ico-exp)" />
            <path d="M12 17C12 15.3 13.3 14 15 14H21L24 17H33C34.7 17 36 18.3 36 20V31C36 32.7 34.7 34 33 34H15C13.3 34 12 32.7 12 31V17Z" fill="#ffffff" fillOpacity="0.95" />
            <rect x="12" y="21" width="24" height="13" rx="3" fill="#bae6fd" />
          </>
        );

      case 'notepad': // メモ帳（テキストエディタ）
        return (
          <>
            <defs>
              <linearGradient id="ico-note" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#60a5fa" />
                <stop offset="100%" stopColor="#3b82f6" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="40" height="40" rx="11" fill="url(#ico-note)" />
            <rect x="13" y="10" width="22" height="28" rx="4" fill="#ffffff" />
            <line x1="17" y1="17" x2="31" y2="17" stroke="#3b82f6" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="17" y1="23" x2="31" y2="23" stroke="#93c5fd" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="17" y1="29" x2="25" y2="29" stroke="#93c5fd" strokeWidth="2.2" strokeLinecap="round" />
          </>
        );

      case 'clock': // クロック
        return (
          <>
            <defs>
              <linearGradient id="ico-clk" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="40" height="40" rx="11" fill="url(#ico-clk)" />
            <circle cx="24" cy="24" r="13" fill="#ffffff" />
            <line x1="24" y1="24" x2="24" y2="16" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="24" y1="24" x2="30" y2="27" stroke="#38bdf8" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="24" cy="24" r="2" fill="#ef4444" />
          </>
        );

      case 'calc': // 電卓
        return (
          <>
            <defs>
              <linearGradient id="ico-calc" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#2dd4bf" />
                <stop offset="100%" stopColor="#0d9488" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="40" height="40" rx="11" fill="url(#ico-calc)" />
            <rect x="13" y="11" width="22" height="8" rx="2.5" fill="#ffffff" />
            <circle cx="16.5" cy="24.5" r="2.2" fill="#ffffff" />
            <circle cx="24" cy="24.5" r="2.2" fill="#ffffff" />
            <circle cx="31.5" cy="24.5" r="2.2" fill="#fde047" />
            <circle cx="16.5" cy="31.5" r="2.2" fill="#ffffff" />
            <circle cx="24" cy="31.5" r="2.2" fill="#ffffff" />
            <circle cx="31.5" cy="31.5" r="2.2" fill="#fde047" />
          </>
        );

      case 'paint': // ペイント
        return (
          <>
            <defs>
              <linearGradient id="ico-paint" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f472b6" />
                <stop offset="100%" stopColor="#db2777" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="40" height="40" rx="11" fill="url(#ico-paint)" />
            <path d="M24 12C17.4 12 12 16.9 12 23C12 29.1 17.4 34 24 34C25.7 34 27 32.7 27 31C27 30.2 26.7 29.5 26.2 29C25.7 28.5 25.4 27.8 25.4 27C25.4 25.3 26.7 24 28.4 24H30.5C33.5 24 36 21.5 36 18.5C36 14.9 30.6 12 24 12Z" fill="#ffffff" />
            <circle cx="18" cy="20" r="2" fill="#ef4444" />
            <circle cx="24" cy="17" r="2" fill="#facc15" />
            <circle cx="30" cy="19" r="2" fill="#38bdf8" />
          </>
        );

      case 'media': // Media Player
        return (
          <>
            <defs>
              <linearGradient id="ico-media" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fb923c" />
                <stop offset="100%" stopColor="#ea580c" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="40" height="40" rx="11" fill="url(#ico-media)" />
            <circle cx="24" cy="24" r="13" fill="#ffffff" fillOpacity="0.22" />
            <polygon points="20,16 33,24 20,32" fill="#ffffff" />
          </>
        );

      case 'ie': // Internet Browser
        return (
          <>
            <defs>
              <linearGradient id="ico-ie" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#0ea5e9" />
                <stop offset="100%" stopColor="#1d4ed8" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="40" height="40" rx="11" fill="url(#ico-ie)" />
            <circle cx="24" cy="24" r="12" fill="none" stroke="#ffffff" strokeWidth="2.4" />
            <ellipse cx="24" cy="24" rx="5.5" ry="12" fill="none" stroke="#bae6fd" strokeWidth="1.8" />
            <line x1="12" y1="24" x2="36" y2="24" stroke="#bae6fd" strokeWidth="1.8" />
          </>
        );

      case 'pomodoro': // 集中タイマー
        return (
          <>
            <defs>
              <linearGradient id="ico-pomo" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f87171" />
                <stop offset="100%" stopColor="#dc2626" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="40" height="40" rx="11" fill="url(#ico-pomo)" />
            <circle cx="24" cy="25" r="11" fill="#ffffff" />
            <path d="M24 25 L24 18 A7 7 0 0 1 30.5 27 Z" fill="#ef4444" />
            <rect x="21" y="10" width="6" height="3" rx="1.5" fill="#fde047" />
          </>
        );

      case 'sticky': // ToDo・付箋メモ
        return (
          <>
            <defs>
              <linearGradient id="ico-sticky" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#facc15" />
                <stop offset="100%" stopColor="#eab308" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="40" height="40" rx="11" fill="url(#ico-sticky)" />
            <rect x="13" y="13" width="22" height="22" rx="4" fill="#ffffff" />
            <path d="M17 21L21 25L31 16" fill="none" stroke="#ca8a04" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="17" y1="30" x2="29" y2="30" stroke="#fde047" strokeWidth="2.4" strokeLinecap="round" />
          </>
        );

      case 'powertoys': // PowerToys 98
        return (
          <>
            <defs>
              <linearGradient id="ico-pt" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#a78bfa" />
                <stop offset="100%" stopColor="#6d28d9" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="40" height="40" rx="11" fill="url(#ico-pt)" />
            <circle cx="24" cy="24" r="6" fill="none" stroke="#ffffff" strokeWidth="3" />
            <path d="M24 11V15M24 33V37M11 24H15M33 24H37M14.8 14.8L17.6 17.6M30.4 30.4L33.2 33.2M33.2 14.8L30.4 17.6M17.6 30.4L14.8 33.2" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" />
          </>
        );

      case 'calendar': // カレンダー
        return (
          <>
            <defs>
              <linearGradient id="ico-cal" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fb7185" />
                <stop offset="100%" stopColor="#e11d48" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="40" height="40" rx="11" fill="url(#ico-cal)" />
            <rect x="12" y="13" width="24" height="23" rx="4" fill="#ffffff" />
            <path d="M12 17C12 14.8 13.8 13 16 13H32C34.2 13 36 14.8 36 17V20H12V17Z" fill="#fecdd3" />
            <text x="24" y="32" textAnchor="middle" fill="#e11d48" fontSize="12" fontWeight="bold" fontFamily="sans-serif">
              29
            </text>
          </>
        );

      case 'msdos': // MS-DOS プロンプト（ターミナル）
        return (
          <>
            <defs>
              <linearGradient id="ico-dos" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#020617" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="40" height="40" rx="11" fill="url(#ico-dos)" />
            <polyline points="14,18 21,24 14,30" fill="none" stroke="#4ade80" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="23" y1="30" x2="33" y2="30" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" />
          </>
        );

      case 'minesweeper': // マインスイーパー
        return (
          <>
            <defs>
              <linearGradient id="ico-mine" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#4ade80" />
                <stop offset="100%" stopColor="#15803d" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="40" height="40" rx="11" fill="url(#ico-mine)" />
            <polygon points="22,12 34,18 22,24" fill="#ef4444" />
            <rect x="20" y="12" width="2.8" height="22" rx="1" fill="#ffffff" />
            <rect x="15" y="33" width="14" height="3" rx="1.5" fill="#ffffff" />
          </>
        );

      case 'display': // 画面のプロパティ（外観設定）
        return (
          <>
            <defs>
              <linearGradient id="ico-disp" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#22d3ee" />
                <stop offset="100%" stopColor="#2563eb" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="40" height="40" rx="11" fill="url(#ico-disp)" />
            <rect x="11" y="12" width="26" height="18" rx="3" fill="#ffffff" />
            <rect x="14" y="15" width="20" height="12" rx="1.5" fill="#38bdf8" />
            <rect x="20" y="31" width="8" height="3" fill="#ffffff" />
            <rect x="16" y="34" width="16" height="2.5" rx="1" fill="#ffffff" />
          </>
        );

      case 'defrag': // ディスク デフラグ
        return (
          <>
            <defs>
              <linearGradient id="ico-def" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#818cf8" />
                <stop offset="100%" stopColor="#4338ca" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="40" height="40" rx="11" fill="url(#ico-def)" />
            <rect x="13" y="14" width="6" height="6" rx="1.5" fill="#38bdf8" />
            <rect x="21" y="14" width="6" height="6" rx="1.5" fill="#38bdf8" />
            <rect x="29" y="14" width="6" height="6" rx="1.5" fill="#fb7185" />
            <rect x="13" y="22" width="6" height="6" rx="1.5" fill="#4ade80" />
            <rect x="21" y="22" width="6" height="6" rx="1.5" fill="#facc15" />
            <rect x="29" y="22" width="6" height="6" rx="1.5" fill="#ffffff" fillOpacity="0.4" />
            <rect x="13" y="30" width="22" height="4" rx="2" fill="#ffffff" />
          </>
        );

      case 'imaging': // イメージング
        return (
          <>
            <defs>
              <linearGradient id="ico-img" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#c084fc" />
                <stop offset="100%" stopColor="#9333ea" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="40" height="40" rx="11" fill="url(#ico-img)" />
            <rect x="12" y="13" width="24" height="22" rx="4" fill="#ffffff" />
            <circle cx="19" cy="20" r="2.5" fill="#f59e0b" />
            <polygon points="14,32 22,23 28,29 31,26 35,32" fill="#9333ea" />
          </>
        );

      case 'retrocam': // 平成レトロカメラ 98
        return (
          <>
            <defs>
              <linearGradient id="ico-cam" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#b45309" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="40" height="40" rx="11" fill="url(#ico-cam)" />
            <rect x="11" y="16" width="26" height="18" rx="4" fill="#ffffff" />
            <rect x="18" y="12" width="12" height="4" rx="1.5" fill="#fef3c7" />
            <circle cx="24" cy="25" r="5.5" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
            <circle cx="32" cy="20" r="1.5" fill="#ef4444" />
          </>
        );

      case 'sysmon': // システム モニタ
      default:
        return (
          <>
            <defs>
              <linearGradient id="ico-sys" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="100%" stopColor="#047857" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="40" height="40" rx="11" fill="url(#ico-sys)" />
            <rect x="11" y="13" width="26" height="22" rx="4" fill="#064e3b" />
            <polyline
              points="13,26 18,26 21,18 25,30 28,22 31,24 35,24"
              fill="none"
              stroke="#34d399"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        );
    }
  };

  return (
    <svg viewBox="0 0 48 48" className={`${className} drop-shadow-md flex-shrink-0`}>
      {renderIconBody()}
    </svg>
  );
}

// OS 進化・復元アニメーションオーバーレイ
export function OsUpgradeOverlay({
  targetEdition,
  onComplete,
}: {
  targetEdition: OsEdition;
  onComplete: () => void;
}) {
  const [progress, setProgress] = useState(0);
  const [stepText, setStepText] = useState('');

  useEffect(() => {
    const isToZorin = targetEdition === 'zorin';
    const steps = isToZorin
      ? [
          { p: 15, text: 'Windows 98 カーネルコンポーネントを退避中...' },
          { p: 38, text: 'Zorin OS 17 Pro デスクトップ環境を展開中...' },
          { p: 65, text: 'グラスモーフィズム ＆ モダンアイコンパックを適用中...' },
          { p: 88, text: '全18アプリケーションの互換レイヤーを接続中...' },
          { p: 100, text: '進化完了！新しいデスクトップへようこそ' },
        ]
      : [
          { p: 25, text: 'モダン UI シェルをアンロード中...' },
          { p: 60, text: 'Windows 98 クラシックテーマとビットマップを復元中...' },
          { p: 100, text: 'Windows 98 クラシック環境へ戻りました' },
        ];

    setProgress(5);
    setStepText(steps[0].text);

    const start = performance.now();
    const duration = isToZorin ? 2600 : 1400;

    const timer = setInterval(() => {
      const elapsed = performance.now() - start;
      const ratio = Math.min(1, elapsed / duration);
      const currentP = Math.round(ratio * 100);
      setProgress(currentP);

      const activeStep = [...steps].reverse().find((s) => currentP >= s.p - 15) || steps[0];
      setStepText(activeStep.text);

      if (ratio >= 1) {
        clearInterval(timer);
        setTimeout(() => {
          onComplete();
        }, 320);
      }
    }, 40);

    return () => clearInterval(timer);
  }, [targetEdition, onComplete]);

  const isToZorin = targetEdition === 'zorin';

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-[#060d18]/95 backdrop-blur-xl text-white select-none transition-opacity duration-300">
      <div className="w-[380px] max-w-[90vw] flex flex-col items-center text-center p-6 rounded-2xl bg-white/10 border border-white/20 shadow-2xl">
        <div className="mb-4 animate-pulse">
          {isToZorin ? (
            <ZorinLogo className="w-16 h-16" />
          ) : (
            <img
              src="https://win98icons.alexmeub.com/icons/png/windows-0.png"
              className="w-14 h-14"
              alt="Win98"
            />
          )}
        </div>

        <h2 className="text-base font-bold tracking-wide mb-1">
          {isToZorin ? 'Zorin OS モダンエディションへ進化中' : 'Windows 98 クラシックへ復元中'}
        </h2>
        <p className="text-xs text-sky-200 mb-5 min-h-[18px]">{stepText}</p>

        {/* モダンプログレスバー */}
        <div className="w-full h-2.5 bg-white/15 rounded-full overflow-hidden mb-2">
          <div
            style={{ width: `${progress}%` }}
            className="h-full bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-400 rounded-full transition-all duration-100"
          />
        </div>
        <div className="text-[11px] font-mono text-white/75">{progress}%</div>
      </div>
    </div>
  );
}