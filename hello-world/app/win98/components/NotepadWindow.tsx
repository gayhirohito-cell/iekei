'use client';

import React, { useState } from 'react';

type NotepadProps = {
  onClose: (e: React.MouseEvent) => void;
  onFocus: () => void;
  zIndexClass: string;
  titleBarClass: string;
};

export default function NotepadWindow({ onClose, onFocus, zIndexClass, titleBarClass }: NotepadProps) {
  const [text, setText] = useState('');

  return (
    <div onClick={onFocus} className={`w-[340px] win98-border p-[2px] flex flex-col bg-[#c0c0c0] shadow-md ${zIndexClass}`}>
      <div className={`flex justify-between items-center px-1 py-[2px] handle cursor-move ${titleBarClass}`}>
        <div className="flex items-center gap-1">
          <img src="https://win98icons.alexmeub.com/icons/png/notepad-2.png" className="w-4 h-4" alt="icon" />
          <span className="font-bold text-xs tracking-wider">無題 - メモ帳</span>
        </div>
        <div className="flex gap-[2px]">
          <button className="w-[16px] h-[14px] win98-border text-black flex items-center justify-center font-bold pb-1" style={{fontSize: '10px'}}>_</button>
          <button className="w-[16px] h-[14px] win98-border text-black flex items-center justify-center font-bold pb-1" style={{fontSize: '10px'}}>□</button>
          <button onClick={onClose} className="w-[16px] h-[14px] win98-border text-black flex items-center justify-center font-bold pb-1" style={{fontSize: '10px'}}>×</button>
        </div>
      </div>

      {/* メニューバー */}
      <div className="flex text-[11px] px-2 py-[2px] gap-4 border-b border-[#808080] shadow-[0_1px_0_#fff]">
        <span className="cursor-default"><span className="underline">F</span>ile</span>
        <span className="cursor-default"><span className="underline">E</span>dit</span>
        <span className="cursor-default"><span className="underline">S</span>earch</span>
        <span className="cursor-default"><span className="underline">H</span>elp</span>
      </div>

      {/* テキスト入力エリア */}
      <div className="flex-1 p-[2px] flex">
        <textarea 
          className="flex-1 win98-inset bg-white text-black p-1 outline-none resize-none text-sm font-mono whitespace-pre-wrap"
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck="false"
          placeholder="ここにテキストを入力できます..."
        />
      </div>
    </div>
  );
}