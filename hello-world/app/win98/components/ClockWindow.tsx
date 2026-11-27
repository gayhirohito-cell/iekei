'use client';

import React, { useState, useEffect } from 'react';

type ClockProps = {
  onClose: (e: React.MouseEvent) => void;
  onFocus: () => void;
  zIndexClass: string;
  titleBarClass: string;
};

export default function ClockWindow({ onClose, onFocus, zIndexClass, titleBarClass }: ClockProps) {
  const [time, setTime] = useState(new Date());
  const [displayMode, setDisplayMode] = useState<'analog' | 'digital'>('analog');

  // 1秒ごとに時刻を更新
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // アナログ時計の針の角度
  const secondsDegrees = time.getSeconds() * 6;
  const minutesDegrees = time.getMinutes() * 6 + time.getSeconds() * 0.1;
  const hoursDegrees = (time.getHours() % 12) * 30 + time.getMinutes() * 0.5;

  // 各種文字列のフォーマット
  const dateString = `${time.getFullYear()}年 ${time.getMonth() + 1}月 ${time.getDate()}日`;
  
  // ローカル時刻 (HH:MM:SS)
  const localTimeString = time.toLocaleTimeString('ja-JP', { 
    hour: '2-digit', minute: '2-digit', second: '2-digit' 
  });
  
  // 世界標準時 (UTC: HH:MM:SS)
  const pad = (n: number) => n.toString().padStart(2, '0');
  const utcTimeString = `${pad(time.getUTCHours())}:${pad(time.getUTCMinutes())}:${pad(time.getUTCSeconds())}`;

  return (
    <div onClick={onFocus} className={`absolute top-[15%] left-[60%] w-[340px] win98-border p-[2px] flex flex-col bg-[#c0c0c0] ${zIndexClass}`}>
      {/* タイトルバー */}
      <div className={`flex justify-between items-center px-1 py-[2px] ${titleBarClass}`}>
        <div className="flex items-center gap-1">
          <img src="https://win98icons.alexmeub.com/icons/png/time_and_date-1.png" className="w-4 h-4" alt="icon" />
          <span className="font-bold text-xs tracking-wider">日付と時刻のプロパティ</span>
        </div>
        <button onClick={onClose} className="w-[16px] h-[14px] win98-border text-black flex items-center justify-center font-bold pb-1" style={{fontSize: '10px'}}>×</button>
      </div>

      <div className="p-3">
        {/* タブ風のUI */}
        <div className="flex text-xs mb-[-1px] relative z-10 pl-1">
          <div className="bg-[#c0c0c0] border-t border-l border-white border-r border-r-black border-b border-b-[#c0c0c0] px-2 py-1 relative -bottom-[1px]">日付と時刻</div>
          <div className="border-t border-l border-white border-r border-r-black border-b border-b-black px-2 py-1 mt-[2px]">タイム ゾーン</div>
        </div>
        
        <div className="win98-border p-4 flex justify-between gap-4">
          {/* 左側：カレンダー風表示 */}
          <div className="flex flex-col items-center flex-1">
            <span className="text-xs mb-2">日付(D)</span>
            <div className="win98-inset bg-white w-full h-[120px] flex flex-col items-center justify-center border-black">
              <span className="text-sm font-bold text-black">{time.getFullYear()}年 {time.getMonth() + 1}月</span>
              <span className="text-5xl font-bold text-[#000080] mt-1">{time.getDate()}</span>
            </div>
            <span className="text-xs mt-2 text-center text-[#808080]">{dateString}</span>
          </div>

          {/* 右側：時計と切り替え */}
          <div className="flex flex-col items-center flex-1">
            <span className="text-xs mb-2">時刻(T)</span>
            
            {/* 表示モードの切り替え */}
            <div className="flex gap-2 text-[11px] mb-2">
              <label className="flex items-center gap-1 cursor-pointer">
                <input 
                  type="radio" 
                  name="clockMode" 
                  checked={displayMode === 'analog'} 
                  onChange={() => setDisplayMode('analog')} 
                />
                アナログ
              </label>
              <label className="flex items-center gap-1 cursor-pointer">
                <input 
                  type="radio" 
                  name="clockMode" 
                  checked={displayMode === 'digital'} 
                  onChange={() => setDisplayMode('digital')} 
                />
                デジタル
              </label>
            </div>

            {/* 時計本体 */}
            <div className="h-[100px] flex items-center justify-center">
              {displayMode === 'analog' ? (
                <div className="relative w-[90px] h-[90px] rounded-full border-2 border-[#808080] bg-white shadow-[inset_2px_2px_4px_rgba(0,0,0,0.3)]">
                  {/* 時針 */}
                  <div className="absolute w-[4px] h-[25px] bg-black bottom-[50%] left-[calc(50%-2px)] origin-bottom" style={{ transform: `rotate(${hoursDegrees}deg)` }} />
                  {/* 分針 */}
                  <div className="absolute w-[2px] h-[35px] bg-black bottom-[50%] left-[calc(50%-1px)] origin-bottom" style={{ transform: `rotate(${minutesDegrees}deg)` }} />
                  {/* 秒針 */}
                  <div className="absolute w-[1px] h-[40px] bg-red-600 bottom-[50%] left-[calc(50%-0.5px)] origin-bottom" style={{ transform: `rotate(${secondsDegrees}deg)` }} />
                  <div className="absolute w-[6px] h-[6px] bg-black rounded-full top-[calc(50%-3px)] left-[calc(50%-3px)]" />
                </div>
              ) : (
                <div className="win98-inset bg-black w-[100px] h-[40px] flex items-center justify-center">
                  <span className="text-[#00ff00] font-mono text-lg font-bold tracking-widest">{localTimeString}</span>
                </div>
              )}
            </div>

            <div className="win98-inset bg-white px-2 py-1 mt-2 flex items-center justify-center w-full">
              <span className="text-xs font-bold font-mono">{localTimeString}</span>
            </div>
          </div>
        </div>

        {/* 世界標準時 (UTC) の表示枠 */}
        <div className="mt-3 win98-border p-2 bg-[#dfdfdf] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="https://win98icons.alexmeub.com/icons/png/world-1.png" className="w-5 h-5" alt="world" />
            <span className="text-xs">世界標準時 (UTC)</span>
          </div>
          <span className="text-sm font-mono font-bold">{utcTimeString}</span>
        </div>

        <div className="flex justify-end gap-2 mt-3">
          <button className="win98-border px-4 py-1 text-xs outline-none focus:border-black focus:border-dotted focus:border-[1px]" onClick={onClose}>OK</button>
          <button className="win98-border px-4 py-1 text-xs outline-none focus:border-black focus:border-dotted focus:border-[1px]" onClick={onClose}>キャンセル</button>
          <button className="win98-border px-4 py-1 text-xs text-[#808080] cursor-default">適用(A)</button>
        </div>
      </div>
    </div>
  );
}