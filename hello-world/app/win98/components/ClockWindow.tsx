'use client';

import React, { useState, useEffect } from 'react';

type Props = {
  onClose: (e: React.MouseEvent) => void;
  onFocus: () => void;
  zIndexClass: string;
  titleBarClass: string;
  onMinimize?: (e: React.MouseEvent) => void;
};

export default function ClockWindow({ onClose, onFocus, zIndexClass, titleBarClass, onMinimize }: Props) {
  const [now, setNow] = useState<Date | null>(null);
  const [isAnalog, setIsAnalog] = useState(true);
  const [showDate, setShowDate] = useState(true);
  const [showSeconds, setShowSeconds] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = now ? now.getHours() : 0;
  const minutes = now ? now.getMinutes() : 0;
  const seconds = now ? now.getSeconds() : 0;

  // アナログ時計の針の角度計算
  const secondDeg = seconds * 6;
  const minuteDeg = minutes * 6 + seconds * 0.1;
  const hourDeg = (hours % 12) * 30 + minutes * 0.5;

  const formattedDate = now
    ? `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')}`
    : '----/--/--';

  const formattedTime = now
    ? showSeconds
      ? `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
      : `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
    : '--:--:--';

  return (
    <div
      onClick={() => {
        onFocus();
        if (isSettingsOpen) setIsSettingsOpen(false);
      }}
      className={`w-[240px] win98-border p-[2px] flex flex-col bg-[#c0c0c0] shadow-md ${zIndexClass}`}
    >
      {/* タイトルバー */}
      <div className={`flex justify-between items-center px-1 py-[2px] handle cursor-move ${titleBarClass}`}>
        <div className="flex items-center gap-1">
          <img src="https://win98icons.alexmeub.com/icons/png/time_and_date-1.png" className="w-4 h-4" alt="icon" />
          <span className="font-bold text-xs tracking-wider">クロック</span>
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
      <div className="flex text-[11px] text-black px-2 py-[2px] gap-3 border-b border-[#808080] shadow-[0_1px_0_#fff] relative">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsSettingsOpen((prev) => !prev);
          }}
          className={`px-1 cursor-pointer ${
            isSettingsOpen ? 'bg-[#000080] text-white' : 'hover:bg-[#000080] hover:text-white'
          }`}
        >
          設定(<span className="underline">S</span>)
        </button>

        {isSettingsOpen && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute top-full left-1 mt-[1px] w-[150px] win98-border bg-[#c0c0c0] p-[2px] z-50 shadow-md text-xs text-black"
          >
            <button
              type="button"
              onClick={() => {
                setIsAnalog(true);
                setIsSettingsOpen(false);
              }}
              className="w-full text-left px-2 py-1 hover:bg-[#000080] hover:text-white flex items-center gap-1"
            >
              <span className="w-3 inline-block">{isAnalog ? '✓' : ''}</span>
              <span>アナログ(A)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsAnalog(false);
                setIsSettingsOpen(false);
              }}
              className="w-full text-left px-2 py-1 hover:bg-[#000080] hover:text-white flex items-center gap-1"
            >
              <span className="w-3 inline-block">{!isAnalog ? '✓' : ''}</span>
              <span>デジタル(D)</span>
            </button>

            <div className="border-t border-[#808080] border-b border-b-white my-1"></div>

            <button
              type="button"
              onClick={() => {
                setShowDate((prev) => !prev);
                setIsSettingsOpen(false);
              }}
              className="w-full text-left px-2 py-1 hover:bg-[#000080] hover:text-white flex items-center gap-1"
            >
              <span className="w-3 inline-block">{showDate ? '✓' : ''}</span>
              <span>日付の表示(T)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowSeconds((prev) => !prev);
                setIsSettingsOpen(false);
              }}
              className="w-full text-left px-2 py-1 hover:bg-[#000080] hover:text-white flex items-center gap-1"
            >
              <span className="w-3 inline-block">{showSeconds ? '✓' : ''}</span>
              <span>秒の表示(E)</span>
            </button>
          </div>
        )}
      </div>

      {/* 時計表示本体 */}
      <div className="p-3 flex flex-col items-center justify-center bg-[#c0c0c0]">
        {isAnalog ? (
          <div className="w-[150px] h-[150px] rounded-full win98-inset bg-[#c0c0c0] flex items-center justify-center p-1">
            <svg viewBox="0 0 120 120" className="w-full h-full">
              {/* 12時間目盛り（Win98風のシアン/黒ドット） */}
              {Array.from({ length: 12 }).map((_, i) => {
                const angle = (i * 30 * Math.PI) / 180;
                const x = 60 + 48 * Math.sin(angle);
                const y = 60 - 48 * Math.cos(angle);
                const isMajor = i % 3 === 0;
                return (
                  <rect
                    key={i}
                    x={x - (isMajor ? 2.5 : 1.5)}
                    y={y - (isMajor ? 2.5 : 1.5)}
                    width={isMajor ? 5 : 3}
                    height={isMajor ? 5 : 3}
                    fill={isMajor ? '#008080' : '#000000'}
                  />
                );
              })}

              {/* 時針 */}
              <line
                x1="60"
                y1="60"
                x2="60"
                y2="30"
                stroke="#000000"
                strokeWidth="3"
                strokeLinecap="square"
                transform={`rotate(${hourDeg} 60 60)`}
              />

              {/* 分針 */}
              <line
                x1="60"
                y1="60"
                x2="60"
                y2="18"
                stroke="#000000"
                strokeWidth="2"
                strokeLinecap="square"
                transform={`rotate(${minuteDeg} 60 60)`}
              />

              {/* 秒針 */}
              {showSeconds && (
                <line
                  x1="60"
                  y1="68"
                  x2="60"
                  y2="14"
                  stroke="#008080"
                  strokeWidth="1.2"
                  transform={`rotate(${secondDeg} 60 60)`}
                />
              )}

              {/* 中心軸 */}
              <circle cx="60" cy="60" r="3" fill="#000000" />
            </svg>
          </div>
        ) : (
          <div className="w-full win98-inset bg-white py-4 px-2 text-center font-mono text-2xl font-bold text-black tracking-wider">
            {formattedTime}
          </div>
        )}

        {showDate && (
          <div className="mt-2.5 text-xs font-mono text-black bg-[#c0c0c0] px-2 py-0.5 border border-[#808080] border-r-white border-b-white">
            {formattedDate}
          </div>
        )}
      </div>
    </div>
  );
}