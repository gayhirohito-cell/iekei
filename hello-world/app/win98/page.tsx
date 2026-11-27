'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';

// 🎨 切り出したペイントアプリを読み込む
import PaintWindow from './components/PaintWindow';
import CalcWindow from './components/CalcWindow';
import ExplorerWindow from './components/ExplorerWindow';
import ClockWindow from './components/ClockWindow';
import NotepadWindow from './components/NotepadWindow';
import Draggable from 'react-draggable';
import MediaPlayerWindow from './components/MediaPlayerWindow';
import IEWindow from './components/IEWindow';
import BsodScreen from './components/BsodScreen';

// ダミーデータ
const sampleImages = [
  { id: 1, title: 'Bliss.bmp', url: 'https://picsum.photos/id/28/400/300' },
  { id: 2, title: 'Space.bmp', url: 'https://picsum.photos/id/903/400/300' },
];
const sampleMedia = {
  mp4: 'https://www.w3schools.com/html/mov_bbb.mp4',
  mp3: 'https://www.w3schools.com/html/horse.mp3',
};
type FileItem = { id: number; name: string; type: string; icon: string; };
const initialFiles: FileItem[] = [
  { id: 1, name: 'sozai.zip', type: 'zip', icon: 'https://win98icons.alexmeub.com/icons/png/cabinet-2.png' },
  { id: 2, name: 'hitokoto.txt', type: 'txt', icon: 'https://win98icons.alexmeub.com/icons/png/notepad_file-0.png' },
  { id: 4, name: 'funny_movie.mp4', type: 'mp4', icon: 'https://win98icons.alexmeub.com/icons/png/video_file-0.png' },
  { id: 5, name: 'bgm_01.mp3', type: 'mp3', icon: 'https://win98icons.alexmeub.com/icons/png/sound_file-0.png' },
];

// アクティブウィンドウの型定義
type AppName = 'explorer' | 'viewer' | 'notepad' | 'mediaplayer' | 'clock' | 'calc' | 'paint' | 'ie' | 'media' | 'bsod';

export default function Win98Page() {
  const [time, setTime] = useState('');
  const [isStartMenuOpen, setIsStartMenuOpen] = useState(false);
  
  // ドラッグ用のRef
  const nodeRefs = {
    explorer: useRef(null),
    notepad: useRef(null),
    clock: useRef(null),
    calc: useRef(null),
    paint: useRef(null),
    media: useRef(null),
    ie: useRef(null),
  };
  
  // ウィンドウの開閉状態
  const [isOpen, setIsOpen] = useState<Record<AppName, boolean>>({
    explorer: true, viewer: false, notepad: false, mediaplayer: false,
    clock: false, calc: false, paint: false, ie: false, media: false, bsod: false,
  });
  
  const [activeWindow, setActiveWindow] = useState<AppName>('explorer');

  // エクスプローラー・メモ帳用のState
  const [folderFiles, setFolderFiles] = useState<FileItem[]>(initialFiles);
  const [selectedFileId, setSelectedFileId] = useState<number | null>(null);
  const [memoText, setMemoText] = useState('');

  // 電卓のState（まだ切り出していないためここに残す）
  const [calcDisplay, setCalcDisplay] = useState('0');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);

    const savedMemo = localStorage.getItem('win98_secret_memo');
    if (savedMemo) setMemoText(savedMemo);

    return () => clearInterval(timer);
  }, []);

  // ウィンドウ操作
  const openWindow = (appName: AppName) => {
    setIsOpen(prev => ({ ...prev, [appName]: true }));
    setActiveWindow(appName);
    setIsStartMenuOpen(false);
  };
  
  const focusWindow = (appName: AppName) => {
    setActiveWindow(appName);
    setIsStartMenuOpen(false);
  };

  const closeWindow = (e: React.MouseEvent, appName: AppName) => {
    e.stopPropagation();
    setIsOpen(prev => ({ ...prev, [appName]: false }));
  };

  // 電卓の処理
  const handleCalcInput = (val: string) => {
    if (val === 'C') {
      setCalcDisplay('0');
    } else if (val === '=') {
      try {
        // eslint-disable-next-line no-new-func
        const result = new Function('return ' + calcDisplay)();
        setCalcDisplay(String(result));
      } catch {
        setCalcDisplay('Error');
      }
    } else {
      setCalcDisplay(prev => (prev === '0' || prev === 'Error' ? val : prev + val));
    }
  };

  const handleFileDoubleClick = (file: FileItem) => {
    if (file.type === 'zip') alert(`「${file.name}」を解凍するにはソフトが必要です...`);
    else if (file.type === 'txt') openWindow('notepad');
  };

  // 各種UIのヘルパー
  const getZ = (appName: AppName) => activeWindow === appName ? 'z-30' : 'z-10';
  const getTitleBarClass = (appName: AppName) => activeWindow === appName ? 'win98-titlebar-active' : 'win98-titlebar-inactive';
  const getTaskbarClass = (appName: AppName) => activeWindow === appName ? 'win98-border-active' : 'win98-border';

  return (
    <div className="min-h-screen bg-[#008080] overflow-hidden flex flex-col relative select-none" style={{ fontFamily: "'MS Sans Serif', Tahoma, sans-serif" }}>
      <style>{`
        .win98-border { background: #c0c0c0; box-shadow: inset 1px 1px #dfdfdf, inset -1px -1px #0a0a0a, inset 2px 2px #fff, inset -2px -2px #808080; }
        .win98-border:active, .win98-border-active { box-shadow: inset 1px 1px #0a0a0a, inset -1px -1px #dfdfdf, inset 2px 2px #808080, inset -2px -2px #fff; background: #d3d3d3; }
        .win98-inset { background: #fff; box-shadow: inset 1px 1px #808080, inset -1px -1px #fff, inset 2px 2px #0a0a0a, inset -2px -2px #dfdfdf; }
        .win98-titlebar-active { background: linear-gradient(90deg, #000080, #1084d0); color: white; }
        .win98-titlebar-inactive { background: linear-gradient(90deg, #808080, #b5b5b5); color: #dfdfdf; }
        .calc-btn { background: #c0c0c0; border: 1px solid; border-color: #fff #808080 #808080 #fff; color: blue; font-weight: bold; cursor: pointer; }
        .calc-btn:active { border-color: #808080 #fff #fff #808080; }
        .calc-btn.red { color: red; }
      `}</style>

      {/* --- デスクトップ領域 --- */}
      <div className="flex-grow p-4 relative" onClick={() => setIsStartMenuOpen(false)}>
        {/* アイコン群 */}
        <div className="flex flex-col flex-wrap h-full gap-6 w-24">
          <div className="flex flex-col items-center cursor-pointer group" onClick={() => openWindow('explorer')}>
            <div className="w-10 h-10 bg-[url('https://win98icons.alexmeub.com/icons/png/computer_explorer-5.png')] bg-contain bg-no-repeat mb-1"></div>
            <span className="text-white text-xs group-hover:bg-[#000080] group-hover:border-dotted group-hover:border-[1px] px-1 text-center py-[2px]">マイ コンピュータ</span>
          </div>
          <div className="flex flex-col items-center cursor-pointer group" onClick={() => openWindow('notepad')}>
            <div className="w-10 h-10 bg-[url('https://win98icons.alexmeub.com/icons/png/notepad-5.png')] bg-contain bg-no-repeat mb-1"></div>
            <span className="text-white text-xs group-hover:bg-[#000080] group-hover:border-dotted group-hover:border-[1px] px-1 text-center py-[2px]">メモ帳</span>
          </div>
          <div className="flex flex-col items-center cursor-pointer group" onClick={() => openWindow('clock')}>
            <div className="w-10 h-10 bg-[url('https://win98icons.alexmeub.com/icons/png/time_and_date-1.png')] bg-contain bg-no-repeat mb-1"></div>
            <span className="text-white text-xs group-hover:bg-[#000080] group-hover:border-dotted group-hover:border-[1px] px-1 text-center py-[2px]">クロック</span>
          </div>
          <div className="flex flex-col items-center cursor-pointer group" onClick={() => openWindow('calc')}>
            <div className="w-10 h-10 bg-[url('https://win98icons.alexmeub.com/icons/png/calculator-1.png')] bg-contain bg-no-repeat mb-1"></div>
            <span className="text-white text-xs group-hover:bg-[#000080] group-hover:border-dotted group-hover:border-[1px] px-1 text-center py-[2px]">電卓</span>
          </div>
          <div className="flex flex-col items-center cursor-pointer group" onClick={() => openWindow('paint')}>
            <div className="w-10 h-10 bg-[url('https://win98icons.alexmeub.com/icons/png/paint_file-2.png')] bg-contain bg-no-repeat mb-1"></div>
            <span className="text-white text-xs group-hover:bg-[#000080] group-hover:border-dotted group-hover:border-[1px] px-1 text-center py-[2px]">ペイント</span>
          </div>
          <div className="flex flex-col items-center cursor-pointer group" onClick={() => openWindow('media')}>
            <div className="w-10 h-10 bg-[url('https://windowsicons.alexmeub.com/icons/win98/png/media_player-0.png')] bg-contain bg-no-repeat mb-1"></div>
            <span className="text-white text-xs group-hover:bg-[#000080] group-hover:border-dotted group-hover:border-[1px] px-1 text-center py-[2px]">メディア</span>
          </div>
          <div className="flex flex-col items-center cursor-pointer group" onClick={() => openWindow('ie')}>
            <div className="w-10 h-10 bg-[url('https://windowsicons.alexmeub.com/icons/win98/png/internet_connection_wiz-3.png')] bg-contain bg-no-repeat mb-1"></div>
            <span className="text-white text-xs group-hover:bg-[#000080] group-hover:border-dotted group-hover:border-[1px] px-1 text-center py-[2px]">インターネット</span>
          </div>
        </div>

        {/* --- 1. エクスプローラー --- */}
        {isOpen.explorer && (
          <div className={`absolute top-[5%] left-[5%] ${getZ('explorer')}`}>
            <Draggable handle=".handle" nodeRef={nodeRefs.explorer}>
              <div ref={nodeRefs.explorer}>
                <ExplorerWindow 
                  onClose={(e) => closeWindow(e, 'explorer')}
                  onFocus={() => focusWindow('explorer')}
                  zIndexClass="" 
                  titleBarClass={getTitleBarClass('explorer')}
                />
              </div>
            </Draggable>
          </div>
        )}
      
        {/* --- 2. メモ帳 --- */}
        {isOpen.notepad && (
          <div className={`absolute top-[10%] left-[20%] ${getZ('notepad')}`}>
            <Draggable handle=".handle" nodeRef={nodeRefs.notepad}>
              <div ref={nodeRefs.notepad}>
                <NotepadWindow 
                  onClose={(e) => closeWindow(e, 'notepad')}
                  onFocus={() => focusWindow('notepad')}
                  zIndexClass="" 
                  titleBarClass={getTitleBarClass('notepad')}
                />
              </div>
            </Draggable>
          </div>
        )}

        {/* --- 3. クロック --- */}
        {isOpen.clock && (
          <div className={`absolute top-[15%] left-[60%] ${getZ('clock')}`}>
            <Draggable handle=".handle" nodeRef={nodeRefs.clock}>
              <div ref={nodeRefs.clock}>
                <ClockWindow 
                  onClose={(e) => closeWindow(e, 'clock')}
                  onFocus={() => focusWindow('clock')}
                  zIndexClass="" 
                  titleBarClass={getTitleBarClass('clock')}
                />
              </div>
            </Draggable>
          </div>
        )}

        {/* --- 4. 電卓 --- */}
        {isOpen.calc && (
          <div className={`absolute top-[20%] left-[65%] ${getZ('calc')}`}>
            <Draggable handle=".handle" nodeRef={nodeRefs.calc}>
              <div ref={nodeRefs.calc}>
                <CalcWindow 
                  onClose={(e) => closeWindow(e, 'calc')}
                  onFocus={() => focusWindow('calc')}
                  zIndexClass="" 
                  titleBarClass={getTitleBarClass('calc')}
                />
              </div>
            </Draggable>
          </div>
        )}

        {/* --- 🎨 5. ペイント --- */}
        {isOpen.paint && (
          <div className={`absolute top-[10%] left-[30%] ${getZ('paint')}`}>
            <Draggable handle=".handle" nodeRef={nodeRefs.paint}>
              <div ref={nodeRefs.paint}>
                <PaintWindow 
                  onClose={(e) => closeWindow(e, 'paint')}
                  onFocus={() => focusWindow('paint')}
                  zIndexClass="" 
                  titleBarClass={getTitleBarClass('paint')}
                />
              </div>
            </Draggable>
          </div>
        )}

        {/* --- 6. Media Player --- */}
        {isOpen.media && (
          <div className={`absolute top-[20%] left-[10%] ${getZ('media')}`}>
            <Draggable handle=".handle" nodeRef={nodeRefs.media}>
              <div ref={nodeRefs.media}>
                <MediaPlayerWindow 
                  onClose={(e) => closeWindow(e, 'media')}
                  onFocus={() => focusWindow('media')}
                  zIndexClass="" 
                  titleBarClass={getTitleBarClass('media')}
                />
              </div>
            </Draggable>
          </div>
        )}

        {/* --- 7. Internet Explorer --- */}
        {isOpen.ie && (
          <div className={`absolute top-[10%] left-[15%] ${getZ('ie')}`}>
            <Draggable handle=".handle" nodeRef={nodeRefs.ie}>
              <div ref={nodeRefs.ie}>
                <IEWindow 
                  onClose={(e) => closeWindow(e, 'ie')}
                  onFocus={() => focusWindow('ie')}
                  zIndexClass="" 
                  titleBarClass={getTitleBarClass('ie')}
                />
              </div>
            </Draggable>
          </div>
        )}

        {/* --- BSoD (全画面なのでDraggableは不要) --- */}
        {isOpen.bsod && (
          <BsodScreen onRecover={() => setIsOpen(prev => ({ ...prev, bsod: false }))} />
        )}

      </div>

      {/* --- タスクバー --- */}
      <div className="h-[30px] win98-border flex items-center justify-between px-1 z-40 bg-[#c0c0c0]">
        <div className="flex items-center gap-1 h-full py-[2px] overflow-hidden">
          <button onClick={() => setIsStartMenuOpen(!isStartMenuOpen)} className={`win98-border h-full px-2 flex items-center gap-1 font-bold text-black text-xs ${isStartMenuOpen ? 'win98-border-active' : ''}`}>
            <div className="w-4 h-4 bg-[url('https://win98icons.alexmeub.com/icons/png/windows-0.png')] bg-contain"></div>
            スタート
          </button>
          <div className="border-l-[1px] border-gray-400 border-r-white h-full mx-1"></div>

          {isOpen.explorer && (
            <button onClick={() => focusWindow('explorer')} className={`h-full px-2 flex items-center gap-1 text-black text-[11px] font-bold w-[70px] sm:w-[90px] truncate ${getTaskbarClass('explorer')}`}>
              <div className="w-4 h-4 bg-[url('https://win98icons.alexmeub.com/icons/png/directory_explorer-4.png')] bg-contain flex-shrink-0"></div> C:\My...
            </button>
          )}
          {isOpen.notepad && (
            <button onClick={() => focusWindow('notepad')} className={`h-full px-2 flex items-center gap-1 text-black text-[11px] font-bold w-[70px] sm:w-[90px] truncate ${getTaskbarClass('notepad')}`}>
              <div className="w-4 h-4 bg-[url('https://win98icons.alexmeub.com/icons/png/notepad-5.png')] bg-contain flex-shrink-0"></div> メモ帳
            </button>
          )}
          {isOpen.clock && (
            <button onClick={() => focusWindow('clock')} className={`h-full px-2 flex items-center gap-1 text-black text-[11px] font-bold w-[70px] sm:w-[90px] truncate ${getTaskbarClass('clock')}`}>
              <div className="w-4 h-4 bg-[url('https://win98icons.alexmeub.com/icons/png/time_and_date-1.png')] bg-contain flex-shrink-0"></div> クロック
            </button>
          )}
          {isOpen.calc && (
            <button onClick={() => focusWindow('calc')} className={`h-full px-2 flex items-center gap-1 text-black text-[11px] font-bold w-[70px] sm:w-[90px] truncate ${getTaskbarClass('calc')}`}>
              <div className="w-4 h-4 bg-[url('https://win98icons.alexmeub.com/icons/png/calculator-1.png')] bg-contain flex-shrink-0"></div> 電卓
            </button>
          )}
          {isOpen.paint && (
            <button onClick={() => focusWindow('paint')} className={`h-full px-2 flex items-center gap-1 text-black text-[11px] font-bold w-[70px] sm:w-[90px] truncate ${getTaskbarClass('paint')}`}>
              <div className="w-4 h-4 bg-[url('https://win98icons.alexmeub.com/icons/png/paint_file-2.png')] bg-contain flex-shrink-0"></div> ペイント
            </button>
          )}
        </div>

        <div className="h-[22px] px-2 flex items-center border-[1px] border-gray-500 border-r-white border-b-white shadow-[inset_1px_1px_#808080] text-black text-xs flex-shrink-0">
          {time}
        </div>
      </div>
    </div>
  );
}