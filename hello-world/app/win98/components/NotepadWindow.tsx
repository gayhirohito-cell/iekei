'use client';

import React, { useState, useEffect, useRef } from 'react';

type NotepadProps = {
  onClose: (e: React.MouseEvent) => void;
  onFocus: () => void;
  zIndexClass: string;
  titleBarClass: string;
  fileName?: string;
  initialContent?: string;
  onMinimize?: (e: React.MouseEvent) => void;
  onMaximize?: (e: React.MouseEvent) => void;
  isMaximized?: boolean;
};

export default function NotepadWindow({
  onClose,
  onFocus,
  zIndexClass,
  titleBarClass,
  fileName,
  initialContent,
  onMinimize,
  onMaximize,
  isMaximized = false,
}: NotepadProps) {
  const [text, setText] = useState(initialContent ?? '');
  const [currentTitle, setCurrentTitle] = useState(fileName || '無題');
  const [wordWrap, setWordWrap] = useState(true);
  const [activeMenu, setActiveMenu] = useState<'file' | 'edit' | 'format' | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    setText(initialContent ?? '');
    setCurrentTitle(fileName || '無題');
  }, [fileName, initialContent]);

  // 新規作成
  const handleNew = () => {
    setText('');
    setCurrentTitle('無題');
    setActiveMenu(null);
  };

  // テキストファイルとして保存（ダウンロード）
  const handleSave = () => {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const saveName = currentTitle.endsWith('.txt') ? currentTitle : `${currentTitle}.txt`;
    a.href = url;
    a.download = saveName;
    a.click();
    URL.revokeObjectURL(url);
    setActiveMenu(null);
  };

  // 日付と時刻の挿入
  const handleInsertDateTime = () => {
    const now = new Date();
    const stamp = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')} ${now.getFullYear()}/${
      now.getMonth() + 1
    }/${now.getDate()}`;
    setText((prev) => prev + stamp);
    setActiveMenu(null);
  };

  // すべて選択
  const handleSelectAll = () => {
    if (textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.select();
    }
    setActiveMenu(null);
  };

  return (
    <div
      onClick={() => {
        onFocus();
        if (activeMenu) setActiveMenu(null);
      }}
      className={`${
        isMaximized ? 'w-full h-full' : 'w-[450px] h-[350px]'
      } win98-border p-[2px] flex flex-col bg-[#c0c0c0] shadow-md ${zIndexClass}`}
    >
      {/* タイトルバー */}
      <div
        onDoubleClick={onMaximize}
        className={`flex justify-between items-center px-1 py-[2px] handle cursor-move ${titleBarClass}`}
      >
        <div className="flex items-center gap-1">
          <img src="https://win98icons.alexmeub.com/icons/png/notepad-2.png" className="w-4 h-4" alt="icon" />
          <span className="font-bold text-xs tracking-wider">{currentTitle} - メモ帳</span>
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
      <div className="flex text-[11px] text-black px-2 py-[2px] gap-3 border-b border-[#808080] shadow-[0_1px_0_#fff] relative">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setActiveMenu(activeMenu === 'file' ? null : 'file');
          }}
          className={`px-1 cursor-pointer ${
            activeMenu === 'file' ? 'bg-[#000080] text-white' : 'hover:bg-[#000080] hover:text-white'
          }`}
        >
          <span className="underline">F</span>ile
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setActiveMenu(activeMenu === 'edit' ? null : 'edit');
          }}
          className={`px-1 cursor-pointer ${
            activeMenu === 'edit' ? 'bg-[#000080] text-white' : 'hover:bg-[#000080] hover:text-white'
          }`}
        >
          <span className="underline">E</span>dit
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setActiveMenu(activeMenu === 'format' ? null : 'format');
          }}
          className={`px-1 cursor-pointer ${
            activeMenu === 'format' ? 'bg-[#000080] text-white' : 'hover:bg-[#000080] hover:text-white'
          }`}
        >
          <span className="underline">O</span> Format
        </button>

        <span className="cursor-default px-1">
          <span className="underline">H</span>elp
        </span>

        {/* File ドロップダウン */}
        {activeMenu === 'file' && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute top-full left-1 mt-[1px] w-[160px] win98-border bg-[#c0c0c0] p-[2px] z-50 shadow-md text-xs text-black"
          >
            <button
              type="button"
              onClick={handleNew}
              className="w-full text-left px-3 py-1 hover:bg-[#000080] hover:text-white"
            >
              新規(N)
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="w-full text-left px-3 py-1 hover:bg-[#000080] hover:text-white"
            >
              保存してダウンロード(S)...
            </button>
            <div className="border-t border-[#808080] border-b border-b-white my-1"></div>
            <button
              type="button"
              onClick={onClose}
              className="w-full text-left px-3 py-1 hover:bg-[#000080] hover:text-white"
            >
              メモ帳の終了(X)
            </button>
          </div>
        )}

        {/* Edit ドロップダウン */}
        {activeMenu === 'edit' && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute top-full left-11 mt-[1px] w-[160px] win98-border bg-[#c0c0c0] p-[2px] z-50 shadow-md text-xs text-black"
          >
            <button
              type="button"
              onClick={handleSelectAll}
              className="w-full text-left px-3 py-1 hover:bg-[#000080] hover:text-white"
            >
              すべて選択(A)
            </button>
            <button
              type="button"
              onClick={handleInsertDateTime}
              className="w-full text-left px-3 py-1 hover:bg-[#000080] hover:text-white"
            >
              日付と時刻(D)
            </button>
          </div>
        )}

        {/* Format ドロップダウン */}
        {activeMenu === 'format' && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute top-full left-20 mt-[1px] w-[160px] win98-border bg-[#c0c0c0] p-[2px] z-50 shadow-md text-xs text-black"
          >
            <button
              type="button"
              onClick={() => {
                setWordWrap((prev) => !prev);
                setActiveMenu(null);
              }}
              className="w-full text-left px-2 py-1 hover:bg-[#000080] hover:text-white flex items-center gap-1"
            >
              <span className="w-3 inline-block">{wordWrap ? '✓' : ''}</span>
              <span>右端で折り返す(W)</span>
            </button>
          </div>
        )}
      </div>

      {/* テキスト編集エリア */}
      <textarea
        ref={textareaRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        wrap={wordWrap ? 'soft' : 'off'}
        spellCheck={false}
        className={`flex-1 m-1 p-1.5 bg-white win98-inset text-black font-mono text-xs resize-none outline-none leading-relaxed ${
          wordWrap ? 'overflow-y-auto' : 'overflow-auto whitespace-pre'
        }`}
        placeholder="ここに文字を入力..."
      />

      {/* ステータスバー */}
      <div className="h-5 px-2 flex items-center justify-between text-[11px] text-black border-t border-white">
        <span>{text.length} 文字</span>
        <span>{wordWrap ? '折り返し: ON' : '折り返し: OFF'}</span>
      </div>
    </div>
  );
}