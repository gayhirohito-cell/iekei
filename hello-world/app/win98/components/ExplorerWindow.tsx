'use client';

import React, { useState } from 'react';

export type TargetAppName = 'explorer' | 'notepad' | 'clock' | 'calc' | 'paint' | 'media' | 'ie' | 'bsod' | 'pomodoro' | 'sticky' | 'powertoys' | 'calendar' | 'msdos' | 'minesweeper' | 'display' | 'defrag' | 'imaging' | 'retrocam' | 'sysmon' | 'upgrade_os';

type ExplorerProps = {
  onClose: (e: React.MouseEvent) => void;
  onFocus: () => void;
  zIndexClass: string;
  titleBarClass: string;
  onOpenFile: (appName: TargetAppName, fileInfo?: { name: string; content?: string }) => void;
  onMinimize?: (e: React.MouseEvent) => void;
  onMaximize?: (e: React.MouseEvent) => void;
  isMaximized?: boolean;
};

type IconType =
  | 'computer'
  | 'floppy'
  | 'drive'
  | 'printer'
  | 'settings'
  | 'folder'
  | 'folder_open'
  | 'notepad'
  | 'file_lines'
  | 'image'
  | 'video'
  | 'calc'
  | 'ie'
  | 'error';

type FileEntry = {
  name: string;
  type: 'floppy' | 'drive' | 'system' | 'folder' | 'file' | 'app';
  iconType: IconType;
  path?: string;
  targetApp?: TargetAppName;
  content?: string;
};

type ClipboardState = {
  item: FileEntry;
  mode: 'copy' | 'cut';
  sourcePath: string;
} | null;

const initialFileSystem: Record<string, FileEntry[]> = {
  'マイ コンピュータ': [
    { name: '3.5 インチ FD (A:)', type: 'floppy', iconType: 'floppy' },
    { name: 'Windows 98 (C:)', type: 'drive', iconType: 'drive', path: 'C:\\' },
    { name: 'プリンタ', type: 'system', iconType: 'printer' },
    {
      name: '画面',
      iconType: 'file_lines',
      type: 'app',
      targetApp: 'display',
    },
    {
      name: 'OS.exe',
      iconType: 'computer',
      type: 'app',
      targetApp: 'upgrade_os',
    },
  ],
  'C:\\': [
    { name: 'My Documents', type: 'folder', iconType: 'folder', path: 'C:\\My Documents' },
    { name: 'Program Files', type: 'folder', iconType: 'folder', path: 'C:\\Program Files' },
    { name: 'WINDOWS', type: 'folder', iconType: 'folder', path: 'C:\\WINDOWS' },
    {
      name: 'SYSMON.EXE',
      iconType: 'file_lines',
      type: 'app',
      targetApp: 'sysmon',
    },
    {
      name: 'autoexec.bat',
      type: 'file',
      iconType: 'file_lines',
      targetApp: 'notepad',
      content: '@ECHO OFF\nPROMPT $P$G\nPATH C:\\WINDOWS;C:\\WINDOWS\\COMMAND\nSET TEMP=C:\\WINDOWS\\TEMP',
    },
    {
      name: 'config.sys',
      type: 'file',
      iconType: 'file_lines',
      targetApp: 'notepad',
      content: 'DEVICE=C:\\WINDOWS\\HIMEM.SYS\nDEVICE=C:\\WINDOWS\\EMM386.EXE NOEMS\nDOS=HIGH,UMB',
    },
    {
      name: 'DEFRAG.EXE',
      iconType: 'file_lines',
      type: 'app',
      targetApp: 'defrag',
    },
  ],
  'C:\\My Documents': [
    {
      name: 'secret.txt',
      type: 'file',
      iconType: 'notepad',
      targetApp: 'notepad',
      content:
        '【極秘メモ】\n\n・Internet Explorerのホームページに「一言掲示板」があるらしい。\n・関数電卓は「3x^2」と打って「d/dx」を押すと微分ができる！\n・スタートメニューの赤い項目は絶対に押すな…',
    },
    {
      name: 'image.bmp',
      type: 'file',
      iconType: 'image',
      targetApp: 'paint',
    },
    {
      name: 'sample_movie.mp4',
      type: 'file',
      iconType: 'video',
      targetApp: 'media',
    },
  ],
  'C:\\Program Files': [
    { name: 'Internet Explorer', type: 'folder', iconType: 'folder', targetApp: 'ie' },
    { name: 'Accessories', type: 'folder', iconType: 'folder', path: 'C:\\Program Files\\Accessories' },
  ],
  'C:\\Program Files\\Accessories': [],
  'C:\\WINDOWS': [
    { name: 'System32', type: 'folder', iconType: 'folder', path: 'C:\\WINDOWS\\System32' },
    { name: 'calc.exe', type: 'file', iconType: 'calc', targetApp: 'calc' },
    { name: 'iexplore.exe', type: 'file', iconType: 'ie', targetApp: 'ie' },
    { name: 'fatal_error.exe', type: 'file', iconType: 'error', targetApp: 'bsod' },
  ],
  'C:\\WINDOWS\\System32': [],
};

// リンク切れしないWin98風ドット絵SVGアイコン
function Win98Icon({ type, className = 'w-8 h-8' }: { type: IconType; className?: string }) {
  switch (type) {
    case 'computer':
      return (
        <svg viewBox="0 0 32 32" className={className} shapeRendering="crispEdges">
          <rect x="5" y="3" width="22" height="17" fill="#c0c0c0" stroke="#000" strokeWidth="2" />
          <rect x="8" y="6" width="16" height="11" fill="#008080" />
          <rect x="11" y="20" width="10" height="3" fill="#808080" />
          <rect x="3" y="23" width="26" height="6" fill="#c0c0c0" stroke="#000" strokeWidth="2" />
          <rect x="20" y="25" width="6" height="2" fill="#008000" />
        </svg>
      );
    case 'drive':
      return (
        <svg viewBox="0 0 32 32" className={className} shapeRendering="crispEdges">
          <polygon points="6,10 26,10 30,17 2,17" fill="#dfdfdf" stroke="#000" strokeWidth="1.5" />
          <rect x="2" y="17" width="28" height="8" fill="#c0c0c0" stroke="#000" strokeWidth="1.5" />
          <rect x="5" y="20" width="14" height="2" fill="#808080" />
          <rect x="23" y="19" width="4" height="3" fill="#00ff00" stroke="#004000" strokeWidth="1" />
        </svg>
      );
    case 'floppy':
      return (
        <svg viewBox="0 0 32 32" className={className} shapeRendering="crispEdges">
          <polygon points="4,3 25,3 28,6 28,29 4,29" fill="#303080" stroke="#000" strokeWidth="1.5" />
          <rect x="9" y="3" width="13" height="9" fill="#c0c0c0" stroke="#000" strokeWidth="1" />
          <rect x="17" y="4" width="3" height="7" fill="#303080" />
          <rect x="7" y="16" width="18" height="12" fill="#ffffff" stroke="#808080" strokeWidth="1" />
          <line x1="9" y1="19" x2="23" y2="19" stroke="#000080" strokeWidth="1.5" />
          <line x1="9" y1="22" x2="20" y2="22" stroke="#808080" strokeWidth="1" />
        </svg>
      );
    case 'printer':
      return (
        <svg viewBox="0 0 32 32" className={className} shapeRendering="crispEdges">
          <rect x="9" y="3" width="14" height="8" fill="#ffffff" stroke="#000" strokeWidth="1.5" />
          <rect x="3" y="11" width="26" height="12" fill="#c0c0c0" stroke="#000" strokeWidth="1.5" />
          <rect x="23" y="13" width="3" height="2" fill="#00ff00" />
          <rect x="8" y="19" width="16" height="9" fill="#ffffff" stroke="#000" strokeWidth="1.5" />
          <line x1="10" y1="22" x2="22" y2="22" stroke="#808080" strokeWidth="1.5" />
          <line x1="10" y1="25" x2="19" y2="25" stroke="#808080" strokeWidth="1.5" />
        </svg>
      );
    case 'settings':
      return (
        <svg viewBox="0 0 32 32" className={className} shapeRendering="crispEdges">
          <path d="M2 7 H12 L15 10 H30 V26 H2 Z" fill="#ffcc00" stroke="#000" strokeWidth="1.5" />
          <circle cx="19" cy="18" r="5" fill="#c0c0c0" stroke="#000" strokeWidth="1.5" />
          <circle cx="19" cy="18" r="2" fill="#ffcc00" />
        </svg>
      );
    case 'folder':
      return (
        <svg viewBox="0 0 32 32" className={className} shapeRendering="crispEdges">
          <path d="M2 7 H12 L15 10 H30 V26 H2 Z" fill="#ffcc00" stroke="#000" strokeWidth="1.5" />
          <line x1="3" y1="11" x2="29" y2="11" stroke="#fff599" strokeWidth="1.5" />
        </svg>
      );
    case 'folder_open':
      return (
        <svg viewBox="0 0 32 32" className={className} shapeRendering="crispEdges">
          <path d="M2 7 H12 L15 10 H27 V25 H2 Z" fill="#d4a000" stroke="#000" strokeWidth="1.5" />
          <polygon points="5,14 31,14 27,26 2,26" fill="#ffdd33" stroke="#000" strokeWidth="1.5" />
        </svg>
      );
    case 'notepad':
      return (
        <svg viewBox="0 0 32 32" className={className} shapeRendering="crispEdges">
          <rect x="6" y="3" width="20" height="26" fill="#ffffff" stroke="#000" strokeWidth="1.5" />
          <rect x="6" y="3" width="20" height="5" fill="#008080" stroke="#000" strokeWidth="1" />
          <line x1="9" y1="12" x2="23" y2="12" stroke="#000080" strokeWidth="1.5" />
          <line x1="9" y1="16" x2="23" y2="16" stroke="#000080" strokeWidth="1.5" />
          <line x1="9" y1="20" x2="18" y2="20" stroke="#000080" strokeWidth="1.5" />
        </svg>
      );
    case 'file_lines':
      return (
        <svg viewBox="0 0 32 32" className={className} shapeRendering="crispEdges">
          <polygon points="6,3 21,3 26,8 26,29 6,29" fill="#ffffff" stroke="#000" strokeWidth="1.5" />
          <polyline points="21,3 21,8 26,8" fill="none" stroke="#000" strokeWidth="1.5" />
          <circle cx="16" cy="18" r="4" fill="#c0c0c0" stroke="#000" strokeWidth="1.5" />
          <circle cx="16" cy="18" r="1.5" fill="#ffffff" />
        </svg>
      );
    case 'image':
      return (
        <svg viewBox="0 0 32 32" className={className} shapeRendering="crispEdges">
          <polygon points="6,3 21,3 26,8 26,29 6,29" fill="#ffffff" stroke="#000" strokeWidth="1.5" />
          <rect x="9" y="11" width="14" height="13" fill="#87ceeb" stroke="#000" strokeWidth="1" />
          <circle cx="19" cy="14" r="2" fill="#ffff00" />
          <polygon points="9,24 14,17 18,22 20,19 23,24" fill="#008000" />
        </svg>
      );
    case 'video':
      return (
        <svg viewBox="0 0 32 32" className={className} shapeRendering="crispEdges">
          <rect x="4" y="5" width="24" height="22" fill="#303030" stroke="#000" strokeWidth="1.5" />
          <rect x="8" y="8" width="16" height="16" fill="#000080" />
          <polygon points="13,11 21,16 13,21" fill="#ffffff" />
        </svg>
      );
    case 'calc':
      return (
        <svg viewBox="0 0 32 32" className={className} shapeRendering="crispEdges">
          <rect x="6" y="3" width="20" height="26" fill="#c0c0c0" stroke="#000" strokeWidth="1.5" />
          <rect x="9" y="6" width="14" height="5" fill="#ffffff" stroke="#808080" strokeWidth="1" />
          <rect x="9" y="14" width="3" height="3" fill="#000080" />
          <rect x="14" y="14" width="3" height="3" fill="#000080" />
          <rect x="19" y="14" width="3" height="3" fill="#ff0000" />
          <rect x="9" y="19" width="3" height="3" fill="#000080" />
          <rect x="14" y="19" width="3" height="3" fill="#000080" />
          <rect x="19" y="19" width="3" height="8" fill="#ff0000" />
          <rect x="9" y="24" width="8" height="3" fill="#000080" />
        </svg>
      );
    case 'ie':
      return (
        <svg viewBox="0 0 32 32" className={className} shapeRendering="crispEdges">
          <circle cx="16" cy="16" r="12" fill="#1e90ff" stroke="#000080" strokeWidth="1.5" />
          <ellipse cx="16" cy="16" rx="14" ry="5" fill="none" stroke="#ffd700" strokeWidth="2" transform="rotate(-25 16 16)" />
          <text x="11" y="22" fill="#ffffff" fontSize="18" fontWeight="bold" fontFamily="sans-serif">
            e
          </text>
        </svg>
      );
    case 'error':
      return (
        <svg viewBox="0 0 32 32" className={className} shapeRendering="crispEdges">
          <circle cx="16" cy="16" r="12" fill="#ff0000" stroke="#000" strokeWidth="1.5" />
          <line x1="10" y1="10" x2="22" y2="22" stroke="#ffffff" strokeWidth="3" />
          <line x1="22" y1="10" x2="10" y2="22" stroke="#ffffff" strokeWidth="3" />
        </svg>
      );
  }
}

export default function ExplorerWindow({
  onClose,
  onFocus,
  zIndexClass,
  titleBarClass,
  onOpenFile,
  onMinimize,
  onMaximize,
  isMaximized = false,
}: ExplorerProps) {
  const [filesMap, setFilesMap] = useState<Record<string, FileEntry[]>>(initialFileSystem);
  const [currentPath, setCurrentPath] = useState<string>('マイ コンピュータ');
  const [history, setHistory] = useState<string[]>(['マイ コンピュータ']);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const [clipboard, setClipboard] = useState<ClipboardState>(null);
  const [statusMessage, setStatusMessage] = useState<string>('ダブルクリックで開く');

  const currentFiles = filesMap[currentPath] || [];

  // 重複しないファイル名を生成（Win98風の「コピー ～ ファイル名」）
  const getUniqueName = (baseName: string, existingNames: string[]) => {
    if (!existingNames.includes(baseName)) return baseName;
    const firstCopy = `コピー ～ ${baseName}`;
    if (!existingNames.includes(firstCopy)) return firstCopy;
    let count = 2;
    while (existingNames.includes(`コピー (${count}) ～ ${baseName}`)) {
      count++;
    }
    return `コピー (${count}) ～ ${baseName}`;
  };

  // コピー処理
  const handleCopy = () => {
    if (!selectedName) return;
    const target = currentFiles.find((f) => f.name === selectedName);
    if (!target) return;

    if (target.type === 'drive' || target.type === 'floppy' || target.type === 'system') {
      setStatusMessage('この項目はコピーできません');
      return;
    }

    setClipboard({ item: { ...target }, mode: 'copy', sourcePath: currentPath });
    setStatusMessage(`「${target.name}」をコピーしました`);
  };

  // 切り取り処理
  const handleCut = () => {
    if (!selectedName) return;
    const target = currentFiles.find((f) => f.name === selectedName);
    if (!target) return;

    if (target.type === 'drive' || target.type === 'floppy' || target.type === 'system') {
      setStatusMessage('この項目は切り取りできません');
      return;
    }

    setClipboard({ item: { ...target }, mode: 'cut', sourcePath: currentPath });
    setStatusMessage(`「${target.name}」を切り取りました`);
  };

  // 貼り付け処理
  const handlePaste = () => {
    if (!clipboard) return;
    if (currentPath === 'マイ コンピュータ') {
      setStatusMessage('ここには貼り付けできません');
      return;
    }

    // 同じフォルダへの切り取り貼り付けはキャンセル扱い
    if (clipboard.mode === 'cut' && clipboard.sourcePath === currentPath) {
      setClipboard(null);
      setStatusMessage('移動をキャンセルしました');
      return;
    }

    // フォルダ自身やその配下への移動を防止
    if (
      clipboard.mode === 'cut' &&
      clipboard.item.path &&
      (currentPath === clipboard.item.path || currentPath.startsWith(clipboard.item.path + '\\'))
    ) {
      alert('移動先のフォルダは、移動元のフォルダのサブフォルダです。');
      return;
    }

    const existingNames = currentFiles.map((f) => f.name);
    const newName = getUniqueName(clipboard.item.name, existingNames);
    const newItem: FileEntry = { ...clipboard.item, name: newName };

    // フォルダの場合、新しいパスも更新
    const oldFolderPath = clipboard.item.path;
    let newFolderPath: string | undefined;
    if (oldFolderPath) {
      newFolderPath = currentPath === 'C:\\' ? `C:\\${newName}` : `${currentPath}\\${newName}`;
      newItem.path = newFolderPath;
    }

    setFilesMap((prev) => {
      const next = { ...prev };

      // 貼り付け先に追加
      next[currentPath] = [...(next[currentPath] || []), newItem];

      // フォルダの中身も複製/移動
      if (oldFolderPath && newFolderPath) {
        next[newFolderPath] = [...(prev[oldFolderPath] || [])];
      }

      // 切り取りの場合は元の場所から削除
      if (clipboard.mode === 'cut') {
        next[clipboard.sourcePath] = (next[clipboard.sourcePath] || []).filter(
          (f) => f.name !== clipboard.item.name
        );
        if (oldFolderPath) {
          delete next[oldFolderPath];
        }
      }

      return next;
    });

    setSelectedName(newName);
    setStatusMessage(
      clipboard.mode === 'copy' ? `「${newName}」を貼り付けました` : `「${newName}」を移動しました`
    );

    if (clipboard.mode === 'cut') {
      setClipboard(null);
    }
  };

  // キーボードショートカット（Ctrl+C / Ctrl+X / Ctrl+V）
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey) {
      if (e.key.toLowerCase() === 'c') {
        e.preventDefault();
        handleCopy();
      } else if (e.key.toLowerCase() === 'x') {
        e.preventDefault();
        handleCut();
      } else if (e.key.toLowerCase() === 'v') {
        e.preventDefault();
        handlePaste();
      }
    }
  };

  const handleDoubleClick = (item: FileEntry) => {
    setSelectedName(null);
    if (item.path && filesMap[item.path]) {
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(item.path);
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
      setCurrentPath(item.path);
      setStatusMessage('ダブルクリックで開く');
      return;
    }

    if (item.targetApp) {
      onOpenFile(item.targetApp, { name: item.name, content: item.content });
      return;
    }

    if (item.type === 'floppy') {
      alert('ドライブ A: にディスクが挿入されていません。');
    } else {
      alert(`「${item.name}」を開く関連付けられたプログラムがありません。`);
    }
  };

  const goBack = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setCurrentPath(history[historyIndex - 1]);
      setSelectedName(null);
    }
  };

  const goForward = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setCurrentPath(history[historyIndex + 1]);
      setSelectedName(null);
    }
  };

  const goUp = () => {
    if (currentPath === 'マイ コンピュータ') return;
    if (currentPath === 'C:\\') {
      navigateTo('マイ コンピュータ');
      return;
    }
    const parts = currentPath.split('\\');
    parts.pop();
    let parentPath = parts.join('\\');
    if (parentPath === 'C:') parentPath = 'C:\\';

    if (filesMap[parentPath]) {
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
    setSelectedName(null);
  };

  const selectedItem = currentFiles.find((f) => f.name === selectedName);
  const canEdit =
    !!selectedItem &&
    selectedItem.type !== 'drive' &&
    selectedItem.type !== 'floppy' &&
    selectedItem.type !== 'system';
  const canPaste = !!clipboard && currentPath !== 'マイ コンピュータ';
  const canGoBack = historyIndex > 0;
  const canGoForward = historyIndex < history.length - 1;
  const canGoUp = currentPath !== 'マイ コンピュータ';

  return (
    <div
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onClick={onFocus}
      className={`${
        isMaximized ? 'w-full h-full' : 'w-[500px] h-[400px]'
      } win98-border p-[2px] flex flex-col bg-[#c0c0c0] shadow-md outline-none ${zIndexClass}`}
    >
      <style>{`
        .toolbar-btn {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-width: 46px;
          padding: 3px 6px;
          color: black;
          font-size: 11px;
          line-height: 1.2;
          white-space: nowrap;
          cursor: pointer;
          border: 1px solid transparent;
        }
        .toolbar-btn:hover {
          border-color: #fff #808080 #808080 #fff;
        }
        .toolbar-btn:active {
          border-color: #808080 #fff #fff #808080;
        }
        .toolbar-btn.disabled {
          color: #808080;
          cursor: default;
        }
        .toolbar-btn.disabled:hover,
        .toolbar-btn.disabled:active {
          border-color: transparent;
        }
      `}</style>

      {/* タイトルバー */}
      <div
        onDoubleClick={onMaximize}
        className={`flex justify-between items-center px-1 py-[2px] handle cursor-move ${titleBarClass}`}
      >
        <div className="flex items-center gap-1">
          <Win98Icon type="computer" className="w-4 h-4" />
          <span className="font-bold text-xs tracking-wider">
            {currentPath === 'マイ コンピュータ' ? currentPath : currentPath.split('\\').pop()}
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

      {/* メニューバー */}
      <div className="flex text-[11px] text-black px-2 py-1 gap-4 border-b border-[#808080] shadow-[0_1px_0_#fff]">
        <span className="cursor-default"><span className="underline">F</span>ile</span>
        <span className="cursor-default"><span className="underline">E</span>dit</span>
        <span className="cursor-default"><span className="underline">V</span>iew</span>
        <span className="cursor-default"><span className="underline">G</span>o</span>
        <span className="cursor-default"><span className="underline">F</span>avorites</span>
        <span className="cursor-default"><span className="underline">H</span>elp</span>
      </div>

      {/* ツールバー */}
      <div className="flex items-center px-1 py-1 gap-1 border-b border-[#808080] shadow-[0_1px_0_#fff]">
        {/* 戻る */}
        <button type="button" className={`toolbar-btn ${!canGoBack ? 'disabled' : ''}`} onClick={goBack}>
          <svg
            viewBox="0 0 16 16"
            className={`w-5 h-5 mb-0.5 ${!canGoBack ? 'grayscale opacity-45' : ''}`}
            shapeRendering="crispEdges"
          >
            <circle cx="8" cy="8" r="7" fill="#008000" stroke="#004000" strokeWidth="1" />
            <path d="M8 4 L4 8 L8 12 L8 9 L12 9 L12 7 L8 7 Z" fill="#ffffff" />
          </svg>
          <span>戻る</span>
        </button>

        {/* 進む */}
        <button type="button" className={`toolbar-btn ${!canGoForward ? 'disabled' : ''}`} onClick={goForward}>
          <svg
            viewBox="0 0 16 16"
            className={`w-5 h-5 mb-0.5 ${!canGoForward ? 'grayscale opacity-45' : ''}`}
            shapeRendering="crispEdges"
          >
            <circle cx="8" cy="8" r="7" fill="#008000" stroke="#004000" strokeWidth="1" />
            <path d="M8 4 L12 8 L8 12 L8 9 L4 9 L4 7 L8 7 Z" fill="#ffffff" />
          </svg>
          <span>進む</span>
        </button>

        {/* 上へ */}
        <button type="button" className={`toolbar-btn ${!canGoUp ? 'disabled' : ''}`} onClick={goUp}>
          <svg
            viewBox="0 0 16 16"
            className={`w-5 h-5 mb-0.5 ${!canGoUp ? 'grayscale opacity-45' : ''}`}
            shapeRendering="crispEdges"
          >
            <path d="M1 3 H6 L8 5 H15 V14 H1 Z" fill="#ffcc00" stroke="#806000" strokeWidth="1" />
            <path d="M8 6 L11 9 H9 V13 H7 V9 H5 Z" fill="#008000" />
          </svg>
          <span>上へ</span>
        </button>

        <div className="w-[1px] h-[34px] bg-[#808080] border-r border-white mx-1"></div>

        {/* 切り取り */}
        <button type="button" className={`toolbar-btn ${!canEdit ? 'disabled' : ''}`} onClick={handleCut}>
          <svg
            viewBox="0 0 16 16"
            className={`w-5 h-5 mb-0.5 ${!canEdit ? 'grayscale opacity-45' : ''}`}
            shapeRendering="crispEdges"
          >
            <path d="M4 2 L9 9 M12 2 L7 9" stroke="#404040" strokeWidth="1.5" />
            <circle cx="5" cy="12" r="2.5" fill="none" stroke="#000080" strokeWidth="1.5" />
            <circle cx="11" cy="12" r="2.5" fill="none" stroke="#000080" strokeWidth="1.5" />
          </svg>
          <span>切り取り</span>
        </button>

        {/* コピー */}
        <button type="button" className={`toolbar-btn ${!canEdit ? 'disabled' : ''}`} onClick={handleCopy}>
          <svg
            viewBox="0 0 16 16"
            className={`w-5 h-5 mb-0.5 ${!canEdit ? 'grayscale opacity-45' : ''}`}
            shapeRendering="crispEdges"
          >
            <rect x="2" y="1" width="8" height="10" fill="#ffffff" stroke="#000000" strokeWidth="1" />
            <line x1="4" y1="4" x2="8" y2="4" stroke="#808080" strokeWidth="1" />
            <line x1="4" y1="6" x2="8" y2="6" stroke="#808080" strokeWidth="1" />
            <rect x="6" y="5" width="8" height="10" fill="#ffffff" stroke="#000000" strokeWidth="1" />
            <line x1="8" y1="8" x2="12" y2="8" stroke="#000080" strokeWidth="1" />
            <line x1="8" y1="10" x2="12" y2="10" stroke="#000080" strokeWidth="1" />
            <line x1="8" y1="12" x2="11" y2="12" stroke="#000080" strokeWidth="1" />
          </svg>
          <span>コピー</span>
        </button>

        {/* 貼り付け */}
        <button type="button" className={`toolbar-btn ${!canPaste ? 'disabled' : ''}`} onClick={handlePaste}>
          <svg
            viewBox="0 0 16 16"
            className={`w-5 h-5 mb-0.5 ${!canPaste ? 'grayscale opacity-45' : ''}`}
            shapeRendering="crispEdges"
          >
            <rect x="2" y="2" width="10" height="12" fill="#c08040" stroke="#603000" strokeWidth="1" />
            <rect x="5" y="1" width="4" height="2" fill="#808080" />
            <rect x="6" y="6" width="8" height="9" fill="#ffffff" stroke="#000000" strokeWidth="1" />
            <line x1="8" y1="9" x2="12" y2="9" stroke="#000080" strokeWidth="1" />
            <line x1="8" y1="11" x2="12" y2="11" stroke="#000080" strokeWidth="1" />
          </svg>
          <span>貼り付け</span>
        </button>
      </div>

      {/* アドレスバー */}
      <div className="flex items-center px-2 py-1 gap-2 border-b border-[#808080] shadow-[0_1px_0_#fff]">
        <span className="text-[11px] text-black whitespace-nowrap">アドレス(D)</span>
        <div className="flex-1 bg-white win98-inset flex items-center px-1 py-[1px]">
          <Win98Icon
            type={currentPath === 'マイ コンピュータ' ? 'computer' : 'folder_open'}
            className="w-4 h-4 mr-1 flex-shrink-0"
          />
          <input type="text" value={currentPath} readOnly className="w-full text-[11px] text-black outline-none" />
        </div>
      </div>

      {/* メインビュー */}
      <div
        onClick={() => setSelectedName(null)}
        className="flex-1 bg-white win98-inset m-1 p-2 overflow-auto flex flex-wrap gap-6 items-start content-start"
      >
        {currentFiles.map((item, index) => {
          const isSelected = selectedName === item.name;
          const isCutTarget =
            clipboard?.mode === 'cut' &&
            clipboard.sourcePath === currentPath &&
            clipboard.item.name === item.name;

          return (
            <div
              key={`${item.name}-${index}`}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedName(item.name);
                setStatusMessage(`「${item.name}」を選択中`);
              }}
              onDoubleClick={() => handleDoubleClick(item)}
              className="flex flex-col items-center justify-start w-[74px] cursor-pointer"
            >
              <div className={`mb-1 ${isSelected || isCutTarget ? 'opacity-50' : ''}`}>
                <Win98Icon type={item.iconType} className="w-8 h-8" />
              </div>
              <span
                className={`text-[11px] text-center leading-tight px-1 break-words w-full ${
                  isSelected
                    ? 'bg-[#000080] text-white border-dotted border-[1px] border-yellow-200'
                    : 'text-black'
                }`}
              >
                {item.name}
              </span>
            </div>
          );
        })}
      </div>

      {/* ステータスバー */}
      <div className="h-5 border-t border-[#fff] shadow-[0_-1px_0_#808080] flex items-center px-2 text-[11px] text-black justify-between">
        <span>{currentFiles.length} 個のオブジェクト</span>
        <span className="text-[#404040] truncate max-w-[260px]">
          {clipboard ? `[クリップボード: ${clipboard.item.name}] ` : ''}
          {statusMessage}
        </span>
      </div>
    </div>
  );
}