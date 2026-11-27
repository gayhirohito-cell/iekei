'use client';

import React, { useState } from 'react';

type ExplorerProps = {
  onClose: (e: React.MouseEvent) => void;
  onFocus: () => void;
  zIndexClass: string;
  titleBarClass: string;
};

// 🌟 ダミーのファイルシステムデータ
const fileSystem: Record<string, { name: string; type: string; icon: string; path?: string }[]> = {
  'マイ コンピュータ': [
    { name: '3.5 インチ FD (A:)', type: 'floppy', icon: 'floppy_drive_3_5-0.png' },
    { name: 'Windows 98 (C:)', type: 'drive', icon: 'drive_hard_default-0.png', path: 'C:\\' },
    { name: 'プリンタ', type: 'system', icon: 'printer-1.png' },
    { name: 'コントロール パネル', type: 'system', icon: 'settings_gear-0.png' },
  ],
  'C:\\': [
    { name: 'My Documents', type: 'folder', icon: 'directory_closed-4.png', path: 'C:\\My Documents' },
    { name: 'Program Files', type: 'folder', icon: 'directory_closed-4.png', path: 'C:\\Program Files' },
    { name: 'WINDOWS', type: 'folder', icon: 'directory_closed-4.png', path: 'C:\\WINDOWS' },
    { name: 'autoexec.bat', type: 'file', icon: 'file_lines-0.png' },
    { name: 'config.sys', type: 'file', icon: 'file_lines-0.png' },
  ],
  'C:\\My Documents': [
    { name: 'secret.txt', type: 'file', icon: 'notepad-2.png' },
    { name: 'image.bmp', type: 'file', icon: 'image_file-0.png' },
  ],
  'C:\\Program Files': [
    { name: 'Internet Explorer', type: 'folder', icon: 'directory_closed-4.png' },
    { name: 'Accessories', type: 'folder', icon: 'directory_closed-4.png' },
  ],
  'C:\\WINDOWS': [
    { name: 'System32', type: 'folder', icon: 'directory_closed-4.png' },
    { name: 'explorer.exe', type: 'file', icon: 'computer_explorer-5.png' },
    { name: 'calc.exe', type: 'file', icon: 'calculator-1.png' },
  ]
};

export default function ExplorerWindow({ onClose, onFocus, zIndexClass, titleBarClass }: ExplorerProps) {
  const [currentPath, setCurrentPath] = useState<string>('マイ コンピュータ');
  const [history, setHistory] = useState<string[]>(['マイ コンピュータ']);
  const [historyIndex, setHistoryIndex] = useState(0);

  const currentFiles = fileSystem[currentPath] || [];

  // ダブルクリックでフォルダに潜る
  const handleDoubleClick = (item: { name: string; path?: string; type: string }) => {
    if (item.path && fileSystem[item.path]) {
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(item.path);
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
      setCurrentPath(item.path);
    } else if (item.type === 'file') {
      alert(`${item.name} を開くアプリがありません。`);
    }
  };

  // 戻る・進む・上へ
  const goBack = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setCurrentPath(history[historyIndex - 1]);
    }
  };

  const goForward = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setCurrentPath(history[historyIndex + 1]);
    }
  };

  const goUp = () => {
    if (currentPath === 'マイ コンピュータ') return;
    if (currentPath === 'C:\\') {
      navigateTo('マイ コンピュータ');
      return;
    }
    // C:\WINDOWS -> C:\ のように上の階層を計算
    const parts = currentPath.split('\\');
    parts.pop();
    let parentPath = parts.join('\\');
    if (parentPath === 'C:') parentPath = 'C:\\'; // ルートの調整
    
    if (fileSystem[parentPath]) {
      navigateTo(parentPath);
    } else {
      navigateTo('マイ コンピュータ');
    }
  };

  const navigateTo = (path: string) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(path);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setCurrentPath(path);
  };

  return (
    <div onClick={onFocus} className={`absolute top-[10%] left-[15%] w-[500px] h-[400px] win98-border p-[2px] flex flex-col bg-[#c0c0c0] ${zIndexClass}`}>
      <style>{`
        .toolbar-btn { display: flex; flex-direction: column; items: center; padding: 2px 4px; color: black; font-size: 11px; cursor: pointer; border: 1px solid transparent; }
        .toolbar-btn:hover { border-color: #fff #808080 #808080 #fff; }
        .toolbar-btn:active { border-color: #808080 #fff #fff #808080; }
        .toolbar-btn.disabled { color: #808080; cursor: default; }
        .toolbar-btn.disabled:hover { border-color: transparent; }
        .toolbar-icon { width: 24px; height: 24px; object-fit: contain; margin-bottom: 2px; }
      `}</style>

      {/* タイトルバー */}
      <div className={`flex justify-between items-center px-1 py-[2px] ${titleBarClass}`}>
        <div className="flex items-center gap-1">
          <img src="https://win98icons.alexmeub.com/icons/png/computer_explorer-5.png" className="w-4 h-4" alt="icon" />
          <span className="font-bold text-xs tracking-wider">{currentPath === 'マイ コンピュータ' ? currentPath : currentPath.split('\\').pop()}</span>
        </div>
        <button onClick={onClose} className="w-[16px] h-[14px] win98-border text-black flex items-center justify-center font-bold pb-1" style={{fontSize: '10px'}}>×</button>
      </div>

      {/* メニューバー */}
      <div className="flex text-[11px] px-2 py-1 gap-4 border-b border-[#808080] shadow-[0_1px_0_#fff]">
        <span className="cursor-default"><span className="underline">F</span>ile</span>
        <span className="cursor-default"><span className="underline">E</span>dit</span>
        <span className="cursor-default"><span className="underline">V</span>iew</span>
        <span className="cursor-default"><span className="underline">G</span>o</span>
        <span className="cursor-default"><span className="underline">F</span>avorites</span>
        <span className="cursor-default"><span className="underline">H</span>elp</span>
      </div>

      {/* ツールバー */}
      <div className="flex px-1 py-1 gap-1 border-b border-[#808080] shadow-[0_1px_0_#fff]">
        <div className={`toolbar-btn ${historyIndex === 0 ? 'disabled' : ''}`} onClick={goBack}>
          <img src="https://win98icons.alexmeub.com/icons/png/directory_explorer-4.png" className="toolbar-icon" style={{filter: historyIndex === 0 ? 'grayscale(100%) opacity(50%)' : 'none'}} alt="Back" />
          <span>戻る</span>
        </div>
        <div className={`toolbar-btn ${historyIndex === history.length - 1 ? 'disabled' : ''}`} onClick={goForward}>
          <img src="https://win98icons.alexmeub.com/icons/png/directory_explorer-4.png" className="toolbar-icon transform scale-x-[-1]" style={{filter: historyIndex === history.length - 1 ? 'grayscale(100%) opacity(50%)' : 'none'}} alt="Forward" />
          <span>進む</span>
        </div>
        <div className={`toolbar-btn ${currentPath === 'マイ コンピュータ' ? 'disabled' : ''}`} onClick={goUp}>
          <img src="https://win98icons.alexmeub.com/icons/png/directory_up-4.png" className="toolbar-icon" style={{filter: currentPath === 'マイ コンピュータ' ? 'grayscale(100%) opacity(50%)' : 'none'}} alt="Up" />
          <span>上へ</span>
        </div>
        <div className="w-[1px] h-[36px] bg-[#808080] border-r border-white mx-1"></div>
        <div className="toolbar-btn">
          <img src="https://win98icons.alexmeub.com/icons/png/cut-0.png" className="toolbar-icon" alt="Cut" />
          <span>切り取り</span>
        </div>
        <div className="toolbar-btn">
          <img src="https://win98icons.alexmeub.com/icons/png/copy-0.png" className="toolbar-icon" alt="Copy" />
          <span>コピー</span>
        </div>
        <div className="toolbar-btn">
          <img src="https://win98icons.alexmeub.com/icons/png/paste-0.png" className="toolbar-icon" alt="Paste" />
          <span>貼り付け</span>
        </div>
      </div>

      {/* アドレスバー */}
      <div className="flex items-center px-2 py-1 gap-2 border-b border-[#808080] shadow-[0_1px_0_#fff]">
        <span className="text-[11px] text-[#808080]">アドレス(D)</span>
        <div className="flex-1 bg-white win98-inset flex items-center px-1">
          <img src={currentPath === 'マイ コンピュータ' ? 'https://win98icons.alexmeub.com/icons/png/computer_explorer-5.png' : 'https://win98icons.alexmeub.com/icons/png/directory_open_file_mydocs-4.png'} className="w-4 h-4 mr-1" alt="icon" />
          <input 
            type="text" 
            value={currentPath} 
            readOnly 
            className="w-full text-[11px] outline-none"
          />
        </div>
      </div>

      {/* メインビュー（ファイル一覧） */}
      <div className="flex-1 bg-white win98-inset m-1 p-2 overflow-auto flex flex-wrap gap-6 items-start content-start">
        {currentFiles.map((item, index) => (
          <div 
            key={index}
            onDoubleClick={() => handleDoubleClick(item)}
            className="flex flex-col items-center justify-start w-[70px] group cursor-pointer"
          >
            <img 
              src={`https://win98icons.alexmeub.com/icons/png/${item.icon}`} 
              alt={item.name}
              className="w-8 h-8 mb-1 group-active:opacity-50"
            />
            <span className="text-[11px] text-center leading-tight px-1 group-active:bg-[#000080] group-active:text-white group-active:border-dotted group-active:border-[1px] group-active:border-black break-words w-full">
              {item.name}
            </span>
          </div>
        ))}
      </div>

      {/* ステータスバー */}
      <div className="h-5 border-t border-[#fff] shadow-[0_-1px_0_#808080] flex items-center px-2 text-[11px]">
        {currentFiles.length} 個のオブジェクト
      </div>
    </div>
  );
}