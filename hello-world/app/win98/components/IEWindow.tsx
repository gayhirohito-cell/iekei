'use client';
import React, { useState } from 'react';

type Props = {
  onClose: (e: React.MouseEvent) => void;
  onFocus: () => void;
  zIndexClass: string;
  titleBarClass: string;
};

export default function IEWindow({ onClose, onFocus, zIndexClass, titleBarClass }: Props) {
  const [inputUrl, setInputUrl] = useState('https://example.com');
  const [currentUrl, setCurrentUrl] = useState('https://example.com');

  const handleGo = (e: React.FormEvent) => {
    e.preventDefault();
    let finalUrl = inputUrl;
    if (!finalUrl.startsWith('http')) {
      finalUrl = 'https://' + finalUrl;
    }
    setCurrentUrl(finalUrl);
  };

  return (
    <div onClick={onFocus} className={`absolute top-[10%] left-[15%] w-[600px] h-[450px] win98-border p-[2px] flex flex-col bg-[#c0c0c0] ${zIndexClass}`}>
      <div className={`flex justify-between items-center px-1 py-[2px] handle cursor-move ${titleBarClass}`}>
        <div className="flex items-center gap-1">
          <span className="font-bold text-xs tracking-wider text-white">Internet Explorer</span>
        </div>
        <button onClick={onClose} className="w-[16px] h-[14px] win98-border text-black flex items-center justify-center font-bold pb-1" style={{fontSize: '10px'}}>×</button>
      </div>
      
      {/* アドレスバー */}
      <form onSubmit={handleGo} className="flex items-center gap-2 p-1 border-b border-[#808080]">
        <span className="text-xs">アドレス(D):</span>
        <input 
          type="text" 
          value={inputUrl}
          onChange={(e) => setInputUrl(e.target.value)}
          className="flex-1 win98-inset px-1 text-xs"
        />
        <button type="submit" className="win98-border px-2 py-0.5 text-xs">移動</button>
      </form>

      {/* ブラウザ画面 (iframe) */}
      <div className="flex-1 win98-inset bg-white mt-1 relative">
        <iframe 
          src={currentUrl} 
          className="w-full h-full border-none"
          title="Internet Explorer"
        />
      </div>
    </div>
  );
}