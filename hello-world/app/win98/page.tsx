'use client';

import React, { useState, useEffect, useRef } from 'react';
import Draggable from 'react-draggable';
import ExplorerWindow, { TargetAppName } from './components/ExplorerWindow';
import NotepadWindow from './components/NotepadWindow';
import ClockWindow from './components/ClockWindow';
import CalculatorWindow from './components/CalcWindow';
import PaintWindow from './components/PaintWindow';
import MediaPlayerWindow from './components/MediaPlayerWindow';
import IEWindow from './components/IEWindow';
import BsodScreen from './components/BsodScreen';
import PomodoroWindow from './components/PomodoroWindow';
import StickyNotesWindow from './components/StickyNotesWindow';
import PowerToysWindow from './components/PowerToysWindow';
import CalendarWindow from './components/CalendarWindow';
import MsDosWindow from './components/MsDosWindow';
import MinesweeperWindow from './components/MinesweeperWindow';
import DisplayPropertiesWindow, {
  DesktopThemeSettings,
  DEFAULT_DESKTOP_SETTINGS,
  getDesktopBackgroundStyle,
} from './components/DisplayPropertiesWindow';
import DefragWindow from './components/DefragWindow';
import ImagingWindow from './components/ImagingWindow';
import RetroCamWindow from './components/RetroCamWindow';
import SystemMonitorWindow, { RunningAppItem } from './components/SystemMonitorWindow';

type WindowId =
  | 'explorer'
  | 'notepad'
  | 'clock'
  | 'calc'
  | 'paint'
  | 'media'
  | 'ie'
  | 'pomodoro'
  | 'sticky'
  | 'powertoys'
  | 'calendar'
  | 'msdos'
  | 'minesweeper'
  | 'display'
  | 'defrag'
  | 'imaging'
  | 'retrocam'
  | 'sysmon';

const ALL_WINDOWS: WindowId[] = [
  'explorer',
  'notepad',
  'clock',
  'calc',
  'paint',
  'media',
  'ie',
  'pomodoro',
  'sticky',
  'powertoys',
  'calendar',
  'msdos',
  'minesweeper',
  'display',
  'defrag',
  'imaging',
  'retrocam',
  'sysmon',
];

export default function Win98DesktopPage() {
  const [isOpen, setIsOpen] = useState<Record<WindowId, boolean>>({
    explorer: true,
    notepad: false,
    clock: false,
    calc: false,
    paint: false,
    media: false,
    ie: false,
    pomodoro: false,
    sticky: false,
    powertoys: false,
    calendar: false,
    msdos: false,
    minesweeper: false,
    display: false,
    defrag: false,
    imaging: false,
    retrocam: false,
    sysmon: false,
  });

  const [isMinimized, setIsMinimized] = useState<Record<WindowId, boolean>>({
    explorer: false,
    notepad: false,
    clock: false,
    calc: false,
    paint: false,
    media: false,
    ie: false,
    pomodoro: false,
    sticky: false,
    powertoys: false,
    calendar: false,
    msdos: false,
    minesweeper: false,
    display: false,
    defrag: false,
    imaging: false,
    retrocam: false,
    sysmon: false,
  });

  const [isMaximized, setIsMaximized] = useState<Record<WindowId, boolean>>({
    explorer: false,
    notepad: false,
    clock: false,
    calc: false,
    paint: false,
    media: false,
    ie: false,
    pomodoro: false,
    sticky: false,
    powertoys: false,
    calendar: false,
    msdos: false,
    minesweeper: false,
    display: false,
    defrag: false,
    imaging: false,
    retrocam: false,
    sysmon: false,
  });

  const [zOrder, setZOrder] = useState<WindowId[]>(['explorer']);
  const [isStartOpen, setIsStartOpen] = useState(false);
  const [isBsod, setIsBsod] = useState(false);
  const [notepadData, setNotepadData] = useState<{ fileName?: string; content?: string }>({});
  const [taskbarTime, setTaskbarTime] = useState<string>('');
  const [desktopSettings, setDesktopSettings] = useState<DesktopThemeSettings>(DEFAULT_DESKTOP_SETTINGS);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);

  // 保存されたデスクトップテーマ設定の読み込み
  useEffect(() => {
    try {
      const saved = localStorage.getItem('win98_desktop_theme');
      if (saved) {
        const parsed = JSON.parse(saved);
        setDesktopSettings({ ...DEFAULT_DESKTOP_SETTINGS, ...parsed });
      }
    } catch {
      // 読み込み失敗時はデフォルト値を使用
    }
  }, []);

  const handleApplyDesktopSettings = (nextSettings: DesktopThemeSettings) => {
    setDesktopSettings(nextSettings);
    try {
      localStorage.setItem('win98_desktop_theme', JSON.stringify(nextSettings));
    } catch {
      // 保存失敗時は無視
    }
  };

  const nodeRefs: Record<WindowId, React.RefObject<HTMLDivElement | null>> = {
    explorer: useRef<HTMLDivElement>(null),
    notepad: useRef<HTMLDivElement>(null),
    clock: useRef<HTMLDivElement>(null),
    calc: useRef<HTMLDivElement>(null),
    paint: useRef<HTMLDivElement>(null),
    media: useRef<HTMLDivElement>(null),
    ie: useRef<HTMLDivElement>(null),
    pomodoro: useRef<HTMLDivElement>(null),
    sticky: useRef<HTMLDivElement>(null),
    powertoys: useRef<HTMLDivElement>(null),
    calendar: useRef<HTMLDivElement>(null),
    msdos: useRef<HTMLDivElement>(null),
    minesweeper: useRef<HTMLDivElement>(null),
    display: useRef<HTMLDivElement>(null),
    defrag: useRef<HTMLDivElement>(null),
    imaging: useRef<HTMLDivElement>(null),
    retrocam: useRef<HTMLDivElement>(null),
    sysmon: useRef<HTMLDivElement>(null)
  };

  const WINDOW_LABELS: Record<WindowId, string> = {
    explorer: 'マイ コンピュータ',
    notepad: 'メモ帳',
    clock: 'クロック',
    calc: '電卓',
    paint: 'ペイント',
    media: 'Windows Media Player',
    ie: 'Microsoft Internet Explorer',
    pomodoro: '集中タイマー 98',
    sticky: 'ToDo ＆ 付箋メモ 98',
    powertoys: 'PowerToys 98',
    calendar: 'カレンダー ＆ スケジュール帳 98',
    msdos: 'MS-DOS プロンプト',
    minesweeper: 'マインスイーパー',
    display: '画面のプロパティ',
    defrag: 'ディスク デフラグ',
    imaging: 'イメージング',
    retrocam: '平成レトロカメラ 98',
    sysmon: 'システム モニタ ＆ タスク マネージャー',
  };

  const runningAppsList: RunningAppItem[] = ALL_WINDOWS.filter((id) => isOpen[id]).map((id) => ({
    id,
    title: WINDOW_LABELS[id],
    isMinimized: isMinimized[id],
  }));

  const minimizeAllWindows = () => {
    setIsMinimized((prev) => {
      const next = { ...prev };
      ALL_WINDOWS.forEach((id) => {
        if (isOpen[id]) next[id] = true;
      });
      return next;
    });
  };

  // タスクバー時計の更新
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const h = String(now.getHours()).padStart(2, '0');
      const m = String(now.getMinutes()).padStart(2, '0');
      setTaskbarTime(`${h}:${m}`);
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  // 最前面ウィンドウ判定
  const activeWindow = [...zOrder].reverse().find((id) => isOpen[id] && !isMinimized[id]) || null;

  const focusWindow = (id: WindowId) => {
    setZOrder((prev) => [...prev.filter((item) => item !== id), id]);
  };

  const openWindow = (id: WindowId) => {
    setIsOpen((prev) => ({ ...prev, [id]: true }));
    setIsMinimized((prev) => ({ ...prev, [id]: false }));
    focusWindow(id);
    setIsStartOpen(false);
  };

  const closeWindow = (e: React.MouseEvent, id: WindowId) => {
    e.stopPropagation();
    setIsOpen((prev) => ({ ...prev, [id]: false }));
    setIsMinimized((prev) => ({ ...prev, [id]: false }));
    setIsMaximized((prev) => ({ ...prev, [id]: false }));
    setZOrder((prev) => prev.filter((item) => item !== id));
  };

  const minimizeWindow = (e: React.MouseEvent, id: WindowId) => {
    e.stopPropagation();
    setIsMinimized((prev) => ({ ...prev, [id]: true }));
  };

  const toggleMaximize = (id: WindowId) => {
    setIsMaximized((prev) => ({ ...prev, [id]: !prev[id] }));
    focusWindow(id);
  };

  const handleTaskbarClick = (id: WindowId) => {
    if (isMinimized[id]) {
      setIsMinimized((prev) => ({ ...prev, [id]: false }));
      focusWindow(id);
    } else if (activeWindow === id) {
      setIsMinimized((prev) => ({ ...prev, [id]: true }));
    } else {
      focusWindow(id);
    }
  };

  // エクスプローラー等からのアプリ・ファイル起動
  const handleOpenFile = (appName: TargetAppName, fileInfo?: { name: string; content?: string }) => {
    if (appName === 'bsod') {
      setIsBsod(true);
      return;
    }
    if (appName === 'notepad') {
      setNotepadData(fileInfo ? { fileName: fileInfo.name, content: fileInfo.content } : {});
    }
    if (ALL_WINDOWS.includes(appName as WindowId)) {
      openWindow(appName as WindowId);
    }
  };

  const getZ = (id: WindowId) => {
    const idx = zOrder.indexOf(id);
    const zClasses = [
      'z-20',
      'z-20',
      'z-30',
      'z-30',
      'z-30',
      'z-40',
      'z-40',
      'z-40',
      'z-50',
      'z-50',
      'z-50',
    ];
    return idx === -1 ? 'z-20' : zClasses[Math.min(idx, zClasses.length - 1)];
  };

const getTitleBarClass = (id: WindowId) =>
    activeWindow === id
      ? 'bg-gradient-to-r from-[#000080] to-[#1084d0] text-white'
      : 'bg-[#808080] text-[#c0c0c0]';

  const getTaskbarClass = (id: WindowId) =>
    activeWindow === id && !isMinimized[id] ? 'win98-border-active bg-[#dfdfdf]' : 'win98-border';

  return (
    <main
      style={getDesktopBackgroundStyle(desktopSettings)}
      onClick={() => {
        if (isStartOpen) setIsStartOpen(false);
        if (contextMenu) setContextMenu(null);
      }}
      onContextMenu={(e) => {
        // デスクトップ背景自体を右クリックしたときだけメニューを開く
        if (e.target === e.currentTarget) {
          e.preventDefault();
          setIsStartOpen(false);
          setContextMenu({ x: e.clientX, y: e.clientY });
        }
      }}
      className="relative w-screen h-screen overflow-hidden select-none font-sans"
    >
      {/* デスクトップアイコン一覧（下端で右列へ自動折り返し） */}
      <div className="p-3 flex flex-col flex-wrap content-start gap-y-4 gap-x-2 h-[calc(100vh-36px)] w-fit">
        <div
          className="w-[72px] flex flex-col items-center cursor-pointer group"
          onClick={() => openWindow('explorer')}
        >
          <div className="w-10 h-10 bg-[url('https://win98icons.alexmeub.com/icons/png/computer_explorer-5.png')] bg-contain bg-no-repeat mb-1"></div>
          <span className="text-white text-xs group-hover:bg-[#000080] group-hover:border-dotted group-hover:border-[1px] px-1 text-center py-[2px]">
            マイ コンピュータ
          </span>
        </div>

        <div
          className="w-[72px] flex flex-col items-center cursor-pointer group"
          onClick={() => {
            setNotepadData({});
            openWindow('notepad');
          }}
        >
          <div className="w-10 h-10 bg-[url('https://win98icons.alexmeub.com/icons/png/notepad-2.png')] bg-contain bg-no-repeat mb-1"></div>
          <span className="text-white text-xs group-hover:bg-[#000080] group-hover:border-dotted group-hover:border-[1px] px-1 text-center py-[2px]">
            メモ帳
          </span>
        </div>

        <div
          className="w-[72px] flex flex-col items-center cursor-pointer group"
          onClick={() => openWindow('clock')}
        >
          <div className="w-10 h-10 bg-[url('https://win98icons.alexmeub.com/icons/png/time_and_date-0.png')] bg-contain bg-no-repeat mb-1"></div>
          <span className="text-white text-xs group-hover:bg-[#000080] group-hover:border-dotted group-hover:border-[1px] px-1 text-center py-[2px]">
            クロック
          </span>
        </div>

        <div
          className="w-[72px] flex flex-col items-center cursor-pointer group"
          onClick={() => openWindow('calc')}
        >
          <div className="w-10 h-10 bg-[url('https://win98icons.alexmeub.com/icons/png/calculator-0.png')] bg-contain bg-no-repeat mb-1"></div>
          <span className="text-white text-xs group-hover:bg-[#000080] group-hover:border-dotted group-hover:border-[1px] px-1 text-center py-[2px]">
            電卓
          </span>
        </div>

        <div
          className="w-[72px] flex flex-col items-center cursor-pointer group"
          onClick={() => openWindow('paint')}
        >
          <div className="w-10 h-10 bg-[url('https://win98icons.alexmeub.com/icons/png/paint_file-2.png')] bg-contain bg-no-repeat mb-1"></div>
          <span className="text-white text-xs group-hover:bg-[#000080] group-hover:border-dotted group-hover:border-[1px] px-1 text-center py-[2px]">
            ペイント
          </span>
        </div>

        <div
          className="w-[72px] flex flex-col items-center cursor-pointer group"
          onClick={() => openWindow('media')}
        >
          <div className="w-10 h-10 bg-[url('https://win98icons.alexmeub.com/icons/png/media_player-1.png')] bg-contain bg-no-repeat mb-1"></div>
          <span className="text-white text-xs group-hover:bg-[#000080] group-hover:border-dotted group-hover:border-[1px] px-1 text-center py-[2px]">
            Media Player
          </span>
        </div>

        <div
          className="w-[72px] flex flex-col items-center cursor-pointer group"
          onClick={() => openWindow('ie')}
        >
          <div className="w-10 h-10 bg-[url('https://win98icons.alexmeub.com/icons/png/msie1-2.png')] bg-contain bg-no-repeat mb-1"></div>
          <span className="text-white text-xs group-hover:bg-[#000080] group-hover:border-dotted group-hover:border-[1px] px-1 text-center py-[2px]">
            Internet
          </span>
        </div>



        <div
          className="w-[72px] flex flex-col items-center cursor-pointer group"
          onClick={() => openWindow('pomodoro')}
        >
          <div className="w-10 h-10 bg-[url('https://win98icons.alexmeub.com/icons/png/time_and_date-1.png')] bg-contain bg-no-repeat mb-1"></div>
          <span className="text-white text-xs group-hover:bg-[#000080] group-hover:border-dotted group-hover:border-[1px] px-1 text-center py-[2px]">
            集中タイマー
          </span>
        </div>

        <div
          className="w-[72px] flex flex-col items-center cursor-pointer group"
          onClick={() => openWindow('sticky')}
        >
          <div className="w-10 h-10 bg-[url('https://win98icons.alexmeub.com/icons/png/notepad_file-2.png')] bg-contain bg-no-repeat mb-1"></div>
          <span className="text-white text-xs group-hover:bg-[#000080] group-hover:border-dotted group-hover:border-[1px] px-1 text-center py-[2px]">
            ToDo・付箋
          </span>
        </div>

        <div
          className="w-[72px] flex flex-col items-center cursor-pointer group"
          onClick={() => openWindow('powertoys')}
        >
          <div className="w-10 h-10 bg-[url('https://win98icons.alexmeub.com/icons/png/settings_gear-1.png')] bg-contain bg-no-repeat mb-1"></div>
          <span className="text-white text-xs group-hover:bg-[#000080] group-hover:border-dotted group-hover:border-[1px] px-1 text-center py-[2px]">
            PowerToys
          </span>
        </div>

        <div
          className="w-[72px] flex flex-col items-center cursor-pointer group"
          onClick={() => openWindow('calendar')}
        >
          <div className="w-10 h-10 bg-[url('https://win98icons.alexmeub.com/icons/png/calendar-0.png')] bg-contain bg-no-repeat mb-1"></div>
          <span className="text-white text-xs group-hover:bg-[#000080] group-hover:border-dotted group-hover:border-[1px] px-1 text-center py-[2px]">
            カレンダー
          </span>
        </div>

        <div
          className="w-[72px] flex flex-col items-center cursor-pointer group"
          onClick={() => openWindow('msdos')}
        >
          <div className="w-10 h-10 bg-[url('https://win98icons.alexmeub.com/icons/png/console_prompt-0.png')] bg-contain bg-no-repeat mb-1"></div>
          <span className="text-white text-xs group-hover:bg-[#000080] group-hover:border-dotted group-hover:border-[1px] px-1 text-center py-[2px]">
            MS-DOS
          </span>
        </div>

        <div
          className="w-[72px] flex flex-col items-center cursor-pointer group"
          onClick={() => openWindow('minesweeper')}
        >
          <div className="w-10 h-10 bg-[url('https://win98icons.alexmeub.com/icons/png/minesweeper-0.png')] bg-contain bg-no-repeat mb-1"></div>
          <span className="text-white text-xs group-hover:bg-[#000080] group-hover:border-dotted group-hover:border-[1px] px-1 text-center py-[2px]">
            マインスイーパー
          </span>
        </div>
        <div
          className="w-[72px] flex flex-col items-center cursor-pointer group"
          onClick={() => openWindow('defrag')}
        >
          <div className="w-10 h-10 bg-[url('https://win98icons.alexmeub.com/icons/png/hard_disk_drive-2.png')] bg-contain bg-no-repeat mb-1"></div>
          <span className="text-white text-xs group-hover:bg-[#000080] group-hover:border-dotted group-hover:border-[1px] px-1 text-center py-[2px]">
            ディスク デフラグ
          </span>
        </div>

        <div
          className="w-[72px] flex flex-col items-center cursor-pointer group"
          onClick={() => openWindow('imaging')}
        >
          <div className="w-10 h-10 bg-[url('https://win98icons.alexmeub.com/icons/png/kodak_imaging-0.png')] bg-contain bg-no-repeat mb-1"></div>
          <span className="text-white text-xs group-hover:bg-[#000080] group-hover:border-dotted group-hover:border-[1px] px-1 text-center py-[2px]">
            イメージング
          </span>
        </div>

        <div
          className="w-[72px] flex flex-col items-center cursor-pointer group"
          onClick={() => openWindow('retrocam')}
        >
          <div className="w-10 h-10 bg-[url('https://win98icons.alexmeub.com/icons/png/camera-0.png')] bg-contain bg-no-repeat mb-1"></div>
          <span className="text-white text-xs group-hover:bg-[#000080] group-hover:border-dotted group-hover:border-[1px] px-1 text-center py-[2px]">
            レトロカメラ
          </span>
        </div>

        <div
          className="w-[72px] flex flex-col items-center cursor-pointer group"
          onClick={() => openWindow('sysmon')}
        >
          <div className="w-10 h-10 bg-[url('https://windowsicons.alexmeub.com/icons/win98/png/sysmon_1000.png')] bg-contain bg-no-repeat mb-1"></div>
          <span className="text-white text-xs group-hover:bg-[#000080] group-hover:border-dotted group-hover:border-[1px] px-1 text-center py-[2px]">
            システム モニタ
          </span>
        </div>

      </div>

      {/* === 各アプリケーションウィンドウ === */}

      {/* 1. マイ コンピュータ（エクスプローラー） */}
      {isOpen.explorer && (
        <div
          className={`${isMinimized.explorer ? 'hidden' : ''} ${
            isMaximized.explorer ? 'inset-x-0 top-0 bottom-[28px]' : 'top-[6%] left-[12%]'
          } absolute ${getZ('explorer')}`}
        >
          <Draggable
            handle=".handle"
            nodeRef={nodeRefs.explorer}
            onStart={() => focusWindow('explorer')}
            disabled={isMaximized.explorer}
            position={isMaximized.explorer ? { x: 0, y: 0 } : undefined}
          >
            <div ref={nodeRefs.explorer} className={isMaximized.explorer ? 'w-full h-full' : ''}>
            <ExplorerWindow
                onClose={(e) => closeWindow(e, 'explorer')}
                onFocus={() => focusWindow('explorer')}
                zIndexClass=""
                titleBarClass={getTitleBarClass('explorer')}
                onMinimize={(e) => minimizeWindow(e, 'explorer')}
                onMaximize={() => toggleMaximize('explorer')}
                isMaximized={isMaximized.explorer}
                onOpenFile={handleOpenFile}
              />
            </div>
          </Draggable>
        </div>
      )}

      {/* 2. メモ帳 */}
      {isOpen.notepad && (
        <div
          className={`${isMinimized.notepad ? 'hidden' : ''} ${
            isMaximized.notepad ? 'inset-x-0 top-0 bottom-[28px]' : 'top-[10%] left-[20%]'
          } absolute ${getZ('notepad')}`}
        >
          <Draggable
            handle=".handle"
            nodeRef={nodeRefs.notepad}
            onStart={() => focusWindow('notepad')}
            disabled={isMaximized.notepad}
            position={isMaximized.notepad ? { x: 0, y: 0 } : undefined}
          >
            <div ref={nodeRefs.notepad} className={isMaximized.notepad ? 'w-full h-full' : ''}>
              <NotepadWindow
                onClose={(e) => closeWindow(e, 'notepad')}
                onFocus={() => focusWindow('notepad')}
                zIndexClass=""
                titleBarClass={getTitleBarClass('notepad')}
                fileName={notepadData.fileName}
                initialContent={notepadData.content}
                onMinimize={(e) => minimizeWindow(e, 'notepad')}
                onMaximize={() => toggleMaximize('notepad')}
                isMaximized={isMaximized.notepad}
              />
            </div>
          </Draggable>
        </div>
      )}

      {/* 3. クロック */}
      {isOpen.clock && (
        <div className={`${isMinimized.clock ? 'hidden' : ''} absolute top-[15%] left-[55%] ${getZ('clock')}`}>
          <Draggable handle=".handle" nodeRef={nodeRefs.clock} onStart={() => focusWindow('clock')}>
            <div ref={nodeRefs.clock}>
              <ClockWindow
                onClose={(e) => closeWindow(e, 'clock')}
                onFocus={() => focusWindow('clock')}
                zIndexClass=""
                titleBarClass={getTitleBarClass('clock')}
                onMinimize={(e) => minimizeWindow(e, 'clock')}
              />
            </div>
          </Draggable>
        </div>
      )}

      {/* 4. 電卓 */}
      {isOpen.calc && (
        <div className={`${isMinimized.calc ? 'hidden' : ''} absolute top-[18%] left-[48%] ${getZ('calc')}`}>
          <Draggable handle=".handle" nodeRef={nodeRefs.calc} onStart={() => focusWindow('calc')}>
            <div ref={nodeRefs.calc}>
              <CalculatorWindow
                onClose={(e) => closeWindow(e, 'calc')}
                onFocus={() => focusWindow('calc')}
                zIndexClass=""
                titleBarClass={getTitleBarClass('calc')}
                onMinimize={(e) => minimizeWindow(e, 'calc')}
              />
            </div>
          </Draggable>
        </div>
      )}

      {/* 5. ペイント */}
      {isOpen.paint && (
        <div
          className={`${isMinimized.paint ? 'hidden' : ''} ${
            isMaximized.paint ? 'inset-x-0 top-0 bottom-[28px]' : 'top-[8%] left-[18%]'
          } absolute ${getZ('paint')}`}
        >
          <Draggable
            handle=".handle"
            nodeRef={nodeRefs.paint}
            onStart={() => focusWindow('paint')}
            disabled={isMaximized.paint}
            position={isMaximized.paint ? { x: 0, y: 0 } : undefined}
          >
            <div ref={nodeRefs.paint} className={isMaximized.paint ? 'w-full h-full' : ''}>
              <PaintWindow
                onClose={(e) => closeWindow(e, 'paint')}
                onFocus={() => focusWindow('paint')}
                zIndexClass=""
                titleBarClass={getTitleBarClass('paint')}
                onMinimize={(e) => minimizeWindow(e, 'paint')}
                onMaximize={() => toggleMaximize('paint')}
                isMaximized={isMaximized.paint}
              />
            </div>
          </Draggable>
        </div>
      )}

      {/* 6. Windows Media Player */}
      {isOpen.media && (
        <div
          className={`${isMinimized.media ? 'hidden' : ''} ${
            isMaximized.media ? 'inset-x-0 top-0 bottom-[28px]' : 'top-[14%] left-[30%]'
          } absolute ${getZ('media')}`}
        >
          <Draggable
            handle=".handle"
            nodeRef={nodeRefs.media}
            onStart={() => focusWindow('media')}
            disabled={isMaximized.media}
            position={isMaximized.media ? { x: 0, y: 0 } : undefined}
          >
            <div ref={nodeRefs.media} className={isMaximized.media ? 'w-full h-full' : ''}>
              <MediaPlayerWindow
                onClose={(e) => closeWindow(e, 'media')}
                onFocus={() => focusWindow('media')}
                zIndexClass=""
                titleBarClass={getTitleBarClass('media')}
                onMinimize={(e) => minimizeWindow(e, 'media')}
                onMaximize={() => toggleMaximize('media')}
                isMaximized={isMaximized.media}
              />
            </div>
          </Draggable>
        </div>
      )}

      {/* 7. Internet Explorer */}
      {isOpen.ie && (
        <div
          className={`${isMinimized.ie ? 'hidden' : ''} ${
            isMaximized.ie ? 'inset-x-0 top-0 bottom-[28px]' : 'top-[5%] left-[15%]'
          } absolute ${getZ('ie')}`}
        >
          <Draggable
            handle=".handle"
            nodeRef={nodeRefs.ie}
            onStart={() => focusWindow('ie')}
            disabled={isMaximized.ie}
            position={isMaximized.ie ? { x: 0, y: 0 } : undefined}
          >
            <div ref={nodeRefs.ie} className={isMaximized.ie ? 'w-full h-full' : ''}>
              <IEWindow
                onClose={(e) => closeWindow(e, 'ie')}
                onFocus={() => focusWindow('ie')}
                zIndexClass=""
                titleBarClass={getTitleBarClass('ie')}
                onMinimize={(e) => minimizeWindow(e, 'ie')}
                onMaximize={() => toggleMaximize('ie')}
                isMaximized={isMaximized.ie}
              />
            </div>
          </Draggable>
        </div>
      )}

      {/* 8. 集中タイマー（ポモドーロ） */}
      {isOpen.pomodoro && (
        <div className={`${isMinimized.pomodoro ? 'hidden' : ''} absolute top-[14%] left-[42%] ${getZ('pomodoro')}`}>
          <Draggable handle=".handle" nodeRef={nodeRefs.pomodoro} onStart={() => focusWindow('pomodoro')}>
            <div ref={nodeRefs.pomodoro}>
              <PomodoroWindow
                onClose={(e) => closeWindow(e, 'pomodoro')}
                onFocus={() => focusWindow('pomodoro')}
                zIndexClass=""
                titleBarClass={getTitleBarClass('pomodoro')}
                onMinimize={(e) => minimizeWindow(e, 'pomodoro')}
              />
            </div>
          </Draggable>
        </div>
      )}

      {/* 9. ToDo ＆ 付箋メモ */}
      {isOpen.sticky && (
        <div
          className={`${isMinimized.sticky ? 'hidden' : ''} ${
            isMaximized.sticky ? 'inset-x-0 top-0 bottom-[28px]' : 'top-[16%] left-[38%]'
          } absolute ${getZ('sticky')}`}
        >
          <Draggable
            handle=".handle"
            nodeRef={nodeRefs.sticky}
            onStart={() => focusWindow('sticky')}
            disabled={isMaximized.sticky}
            position={isMaximized.sticky ? { x: 0, y: 0 } : undefined}
          >
            <div ref={nodeRefs.sticky} className={isMaximized.sticky ? 'w-full h-full' : ''}>
              <StickyNotesWindow
                onClose={(e) => closeWindow(e, 'sticky')}
                onFocus={() => focusWindow('sticky')}
                zIndexClass=""
                titleBarClass={getTitleBarClass('sticky')}
                onMinimize={(e) => minimizeWindow(e, 'sticky')}
                onMaximize={() => toggleMaximize('sticky')}
                isMaximized={isMaximized.sticky}
              />
            </div>
          </Draggable>
        </div>
      )}

      {/* 10. PowerToys 98 */}
      {isOpen.powertoys && (
        <div
          className={`${isMinimized.powertoys ? 'hidden' : ''} ${
            isMaximized.powertoys ? 'inset-x-0 top-0 bottom-[28px]' : 'top-[12%] left-[32%]'
          } absolute ${getZ('powertoys')}`}
        >
          <Draggable
            handle=".handle"
            nodeRef={nodeRefs.powertoys}
            onStart={() => focusWindow('powertoys')}
            disabled={isMaximized.powertoys}
            position={isMaximized.powertoys ? { x: 0, y: 0 } : undefined}
          >
            <div ref={nodeRefs.powertoys} className={isMaximized.powertoys ? 'w-full h-full' : ''}>
              <PowerToysWindow
                onClose={(e) => closeWindow(e, 'powertoys')}
                onFocus={() => focusWindow('powertoys')}
                zIndexClass=""
                titleBarClass={getTitleBarClass('powertoys')}
                onMinimize={(e) => minimizeWindow(e, 'powertoys')}
                onMaximize={() => toggleMaximize('powertoys')}
                isMaximized={isMaximized.powertoys}
              />
            </div>
          </Draggable>
        </div>
      )}

      {/* 11. カレンダー ＆ スケジュール帳 */}
      {isOpen.calendar && (
        <div
          className={`${isMinimized.calendar ? 'hidden' : ''} ${
            isMaximized.calendar ? 'inset-x-0 top-0 bottom-[28px]' : 'top-[13%] left-[28%]'
          } absolute ${getZ('calendar')}`}
        >
          <Draggable
            handle=".handle"
            nodeRef={nodeRefs.calendar}
            onStart={() => focusWindow('calendar')}
            disabled={isMaximized.calendar}
            position={isMaximized.calendar ? { x: 0, y: 0 } : undefined}
          >
            <div ref={nodeRefs.calendar} className={isMaximized.calendar ? 'w-full h-full' : ''}>
              <CalendarWindow
                onClose={(e) => closeWindow(e, 'calendar')}
                onFocus={() => focusWindow('calendar')}
                zIndexClass=""
                titleBarClass={getTitleBarClass('calendar')}
                onMinimize={(e) => minimizeWindow(e, 'calendar')}
                onMaximize={() => toggleMaximize('calendar')}
                isMaximized={isMaximized.calendar}
              />
            </div>
          </Draggable>
        </div>
      )}

      {/* 12. MS-DOS プロンプト */}
      {isOpen.msdos && (
        <div
          className={`${isMinimized.msdos ? 'hidden' : ''} ${
            isMaximized.msdos ? 'inset-x-0 top-0 bottom-[28px]' : 'top-[11%] left-[24%]'
          } absolute ${getZ('msdos')}`}
        >
          <Draggable
            handle=".handle"
            nodeRef={nodeRefs.msdos}
            onStart={() => focusWindow('msdos')}
            disabled={isMaximized.msdos}
            position={isMaximized.msdos ? { x: 0, y: 0 } : undefined}
          >
            <div ref={nodeRefs.msdos} className={isMaximized.msdos ? 'w-full h-full' : ''}>
              <MsDosWindow
                onClose={(e) => closeWindow(e, 'msdos')}
                onFocus={() => focusWindow('msdos')}
                zIndexClass=""
                titleBarClass={getTitleBarClass('msdos')}
                onOpenApp={handleOpenFile}
                onMinimize={(e) => minimizeWindow(e, 'msdos')}
                onMaximize={() => toggleMaximize('msdos')}
                isMaximized={isMaximized.msdos}
              />
            </div>
          </Draggable>
        </div>
      )}

      {/* 13. マインスイーパー */}
      {isOpen.minesweeper && (
        <div className={`${isMinimized.minesweeper ? 'hidden' : ''} absolute top-[12%] left-[34%] ${getZ('minesweeper')}`}>
          <Draggable handle=".handle" nodeRef={nodeRefs.minesweeper} onStart={() => focusWindow('minesweeper')}>
            <div ref={nodeRefs.minesweeper}>
              <MinesweeperWindow
                onClose={(e) => closeWindow(e, 'minesweeper')}
                onFocus={() => focusWindow('minesweeper')}
                zIndexClass=""
                titleBarClass={getTitleBarClass('minesweeper')}
                onMinimize={(e) => minimizeWindow(e, 'minesweeper')}
              />
            </div>
          </Draggable>
        </div>
      )}

      {/* 15. ディスク デフラグ */}
      {isOpen.defrag && (
        <div
          className={`${isMinimized.defrag ? 'hidden' : ''} ${
            isMaximized.defrag ? 'inset-x-0 top-0 bottom-[28px]' : 'top-[12%] left-[26%]'
          } absolute ${getZ('defrag')}`}
        >
          <Draggable
            handle=".handle"
            nodeRef={nodeRefs.defrag}
            onStart={() => focusWindow('defrag')}
            disabled={isMaximized.defrag}
            position={isMaximized.defrag ? { x: 0, y: 0 } : undefined}
          >
            <div ref={nodeRefs.defrag} className={isMaximized.defrag ? 'w-full h-full' : ''}>
              <DefragWindow
                onClose={(e) => closeWindow(e, 'defrag')}
                onFocus={() => focusWindow('defrag')}
                zIndexClass=""
                titleBarClass={getTitleBarClass('defrag')}
                onMinimize={(e) => minimizeWindow(e, 'defrag')}
                onMaximize={() => toggleMaximize('defrag')}
                isMaximized={isMaximized.defrag}
              />
            </div>
          </Draggable>
        </div>
      )}

{/* イメージング */}
      {isOpen.imaging && (
        <div
          className={`${isMinimized.imaging ? 'hidden' : ''} ${
            isMaximized.imaging ? 'inset-x-0 top-0 bottom-[28px]' : 'top-[9%] left-[20%]'
          } absolute ${getZ('imaging')}`}
        >
          <Draggable
            handle=".handle"
            nodeRef={nodeRefs.imaging}
            onStart={() => focusWindow('imaging')}
            disabled={isMaximized.imaging}
            position={isMaximized.imaging ? { x: 0, y: 0 } : undefined}
          >
            <div ref={nodeRefs.imaging} className={isMaximized.imaging ? 'w-full h-full' : ''}>
              <ImagingWindow
                onClose={(e) => closeWindow(e, 'imaging')}
                onFocus={() => focusWindow('imaging')}
                zIndexClass=""
                titleBarClass={getTitleBarClass('imaging')}
                onMinimize={(e) => minimizeWindow(e, 'imaging')}
                onMaximize={() => toggleMaximize('imaging')}
                isMaximized={isMaximized.imaging}
              />
            </div>
          </Draggable>
        </div>
      )}

      {/* 平成レトロカメラ 98 */}
      {isOpen.retrocam && (
        <div
          className={`${isMinimized.retrocam ? 'hidden' : ''} ${
            isMaximized.retrocam ? 'inset-x-0 top-0 bottom-[28px]' : 'top-[10%] left-[24%]'
          } absolute ${getZ('retrocam')}`}
        >
          <Draggable
            handle=".handle"
            nodeRef={nodeRefs.retrocam}
            onStart={() => focusWindow('retrocam')}
            disabled={isMaximized.retrocam}
            position={isMaximized.retrocam ? { x: 0, y: 0 } : undefined}
          >
            <div ref={nodeRefs.retrocam} className={isMaximized.retrocam ? 'w-full h-full' : ''}>
              <RetroCamWindow
                onClose={(e) => closeWindow(e, 'retrocam')}
                onFocus={() => focusWindow('retrocam')}
                zIndexClass=""
                titleBarClass={getTitleBarClass('retrocam')}
                onMinimize={(e) => minimizeWindow(e, 'retrocam')}
                onMaximize={() => toggleMaximize('retrocam')}
                isMaximized={isMaximized.retrocam}
              />
            </div>
          </Draggable>
        </div>
      )}

      {/* システム モニタ ＆ タスク マネージャー */}
      {isOpen.sysmon && (
        <div
          className={`${isMinimized.sysmon ? 'hidden' : ''} ${
            isMaximized.sysmon ? 'inset-x-0 top-0 bottom-[28px]' : 'top-[12%] left-[30%]'
          } absolute ${getZ('sysmon')}`}
        >
          <Draggable
            handle=".handle"
            nodeRef={nodeRefs.sysmon}
            onStart={() => focusWindow('sysmon')}
            disabled={isMaximized.sysmon}
            position={isMaximized.sysmon ? { x: 0, y: 0 } : undefined}
          >
            <div ref={nodeRefs.sysmon} className={isMaximized.sysmon ? 'w-full h-full' : ''}>
              <SystemMonitorWindow
                onClose={(e) => closeWindow(e, 'sysmon')}
                onFocus={() => focusWindow('sysmon')}
                zIndexClass=""
                titleBarClass={getTitleBarClass('sysmon')}
                runningApps={runningAppsList}
                onFocusApp={(id) => openWindow(id as WindowId)}
                onCloseApp={(id) => closeWindow({ stopPropagation: () => {} } as React.MouseEvent, id as WindowId)}
                onMinimizeAll={minimizeAllWindows}
                onTriggerBsod={() => setIsBsod(true)}
                onMinimize={(e) => minimizeWindow(e, 'sysmon')}
                onMaximize={() => toggleMaximize('sysmon')}
                isMaximized={isMaximized.sysmon}
              />
            </div>
          </Draggable>
        </div>
      )}

      {/* デスクトップ右クリックコンテキストメニュー */}
      {contextMenu && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{ top: contextMenu.y, left: contextMenu.x }}
          className="fixed w-[165px] win98-border bg-[#c0c0c0] p-[2px] z-[960] shadow-md text-xs text-black"
        >
          <button
            type="button"
            onClick={() => {
              setContextMenu(null);
              openWindow('explorer');
            }}
            className="w-full text-left px-3 py-1 hover:bg-[#000080] hover:text-white"
          >
            マイ コンピュータを開く
          </button>
          <button
            type="button"
            onClick={() => {
              setContextMenu(null);
              setNotepadData({});
              openWindow('notepad');
            }}
            className="w-full text-left px-3 py-1 hover:bg-[#000080] hover:text-white"
          >
            新規テキスト文書作成
          </button>
          <div className="border-t border-[#808080] border-b border-b-white my-1"></div>
          <button
            type="button"
            onClick={() => {
              setContextMenu(null);
              openWindow('display');
            }}
            className="w-full text-left px-3 py-1 hover:bg-[#000080] hover:text-white font-bold"
          >
            プロパティ(R)
          </button>
        </div>
      )}

      {/* 14. 画面のプロパティ */}
      {isOpen.display && (
        <div className={`${isMinimized.display ? 'hidden' : ''} absolute top-[10%] left-[35%] ${getZ('display')}`}>
          <Draggable handle=".handle" nodeRef={nodeRefs.display} onStart={() => focusWindow('display')}>
            <div ref={nodeRefs.display}>
              <DisplayPropertiesWindow
                onClose={(e) => closeWindow(e, 'display')}
                onFocus={() => focusWindow('display')}
                zIndexClass=""
                titleBarClass={getTitleBarClass('display')}
                currentSettings={desktopSettings}
                onApplySettings={handleApplyDesktopSettings}
                onMinimize={(e) => minimizeWindow(e, 'display')}
              />
            </div>
          </Draggable>
        </div>
      )}

      {/* CRTモニター走査線オーバーレイ */}
      {desktopSettings.crtScanlines && (
        <div
          className="pointer-events-none fixed inset-0 z-[980] opacity-25"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.7) 0px, rgba(0, 0, 0, 0.7) 1px, transparent 1px, transparent 3px)',
          }}
        />
      )}

      {/* === スタートメニュー === */}
      {isStartOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-[28px] left-0 w-[230px] win98-border bg-[#c0c0c0] p-[2px] z-[900] flex shadow-lg"
        >
          {/* 左側縦帯ロゴ */}
          <div className="w-6 bg-gradient-to-t from-[#000080] to-[#1084d0] flex items-end justify-center pb-2">
            <span
              className="text-white font-bold text-xs tracking-widest"
              style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
            >
              Windows<span className="font-normal">98</span>
            </span>
          </div>

          {/* メニュー項目一覧 */}
          <div className="flex-1 flex flex-col text-xs text-black py-1 max-h-[80vh] overflow-y-auto">
            <button
              onClick={() => openWindow('explorer')}
              className="flex items-center gap-2 px-3 py-1.5 hover:bg-[#000080] hover:text-white text-left"
            >
              <img src="https://win98icons.alexmeub.com/icons/png/computer_explorer-5.png" className="w-5 h-5" alt="" />
              マイ コンピュータ
            </button>
            <button
              onClick={() => {
                setNotepadData({});
                openWindow('notepad');
              }}
              className="flex items-center gap-2 px-3 py-1.5 hover:bg-[#000080] hover:text-white text-left"
            >
              <img src="https://win98icons.alexmeub.com/icons/png/notepad-2.png" className="w-5 h-5" alt="" />
              メモ帳
            </button>
            <button
              onClick={() => openWindow('paint')}
              className="flex items-center gap-2 px-3 py-1.5 hover:bg-[#000080] hover:text-white text-left"
            >
              <img src="https://win98icons.alexmeub.com/icons/png/paint_file-2.png" className="w-5 h-5" alt="" />
              ペイント
            </button>
            <button
              onClick={() => openWindow('calc')}
              className="flex items-center gap-2 px-3 py-1.5 hover:bg-[#000080] hover:text-white text-left"
            >
              <img src="https://win98icons.alexmeub.com/icons/png/calculator-0.png" className="w-5 h-5" alt="" />
              電卓
            </button>
            <button
              onClick={() => openWindow('clock')}
              className="flex items-center gap-2 px-3 py-1.5 hover:bg-[#000080] hover:text-white text-left"
            >
              <img src="https://win98icons.alexmeub.com/icons/png/time_and_date-0.png" className="w-5 h-5" alt="" />
              クロック
            </button>
            <button
              onClick={() => openWindow('media')}
              className="flex items-center gap-2 px-3 py-1.5 hover:bg-[#000080] hover:text-white text-left"
            >
              <img src="https://win98icons.alexmeub.com/icons/png/media_player-1.png" className="w-5 h-5" alt="" />
              Media Player
            </button>
            <button
              onClick={() => openWindow('ie')}
              className="flex items-center gap-2 px-3 py-1.5 hover:bg-[#000080] hover:text-white text-left"
            >
              <img src="https://win98icons.alexmeub.com/icons/png/msie1-2.png" className="w-5 h-5" alt="" />
              Internet Explorer
            </button>

            <div className="border-t border-[#808080] border-b border-b-white my-1"></div>

            <button
              onClick={() => openWindow('pomodoro')}
              className="flex items-center gap-2 px-3 py-1.5 hover:bg-[#000080] hover:text-white text-left"
            >
              <img src="https://win98icons.alexmeub.com/icons/png/time_and_date-1.png" className="w-5 h-5" alt="" />
              集中タイマー
            </button>
            <button
              onClick={() => openWindow('sticky')}
              className="flex items-center gap-2 px-3 py-1.5 hover:bg-[#000080] hover:text-white text-left"
            >
              <img src="https://win98icons.alexmeub.com/icons/png/notepad_file-2.png" className="w-5 h-5" alt="" />
              ToDo ＆ 付箋メモ
            </button>
            <button
              onClick={() => openWindow('powertoys')}
              className="flex items-center gap-2 px-3 py-1.5 hover:bg-[#000080] hover:text-white text-left"
            >
              <img src="https://win98icons.alexmeub.com/icons/png/settings_gear-1.png" className="w-5 h-5" alt="" />
              PowerToys 98
            </button>
            <button
              onClick={() => openWindow('calendar')}
              className="flex items-center gap-2 px-3 py-1.5 hover:bg-[#000080] hover:text-white text-left"
            >
              <img src="https://win98icons.alexmeub.com/icons/png/calendar-0.png" className="w-5 h-5" alt="" />
              カレンダー
            </button>
            <button
              onClick={() => openWindow('msdos')}
              className="flex items-center gap-2 px-3 py-1.5 hover:bg-[#000080] hover:text-white text-left"
            >
              <img src="https://win98icons.alexmeub.com/icons/png/console_prompt-0.png" className="w-5 h-5" alt="" />
              MS-DOS プロンプト
            </button>
            <button
              onClick={() => openWindow('minesweeper')}
              className="flex items-center gap-2 px-3 py-1.5 hover:bg-[#000080] hover:text-white text-left"
            >
              <img src="https://win98icons.alexmeub.com/icons/png/minesweeper-0.png" className="w-5 h-5" alt="" />
              マインスイーパー
            </button>
            <button
              onClick={() => openWindow('display')}
              className="flex items-center gap-2 px-3 py-1.5 hover:bg-[#000080] hover:text-white text-left"
            >
              <img
                src="https://win98icons.alexmeub.com/icons/png/display_properties-2.png"
                className="w-5 h-5"
                alt=""
              />
              画面のプロパティ
            </button>

            <button
              onClick={() => openWindow('defrag')}
              className="flex items-center gap-2 px-3 py-1.5 hover:bg-[#000080] hover:text-white text-left"
            >
              <img
                src="https://win98icons.alexmeub.com/icons/png/hard_disk_drive-2.png"
                className="w-5 h-5"
                alt=""
              />
              ディスク デフラグ
            </button>

            <button
              onClick={() => openWindow('retrocam')}
              className="flex items-center gap-2 px-3 py-1.5 hover:bg-[#000080] hover:text-white text-left"
            >
              <img src="https://win98icons.alexmeub.com/icons/png/camera-0.png" className="w-5 h-5" alt="" />
              平成レトロカメラ 98
            </button>

            <div className="border-t border-[#808080] border-b border-b-white my-1"></div>

            <button
              onClick={() => {
                setIsStartOpen(false);
                setIsBsod(true);
              }}
              className="flex items-center gap-2 px-3 py-1.5 hover:bg-[#000080] hover:text-white text-left"
            >
              <img src="https://win98icons.alexmeub.com/icons/png/shut_down_normal-4.png" className="w-5 h-5" alt="" />
              Windows の終了...
            </button>
          </div>
        </div>
      )}

      {/* スタートメニュー内 */}
            <button
              onClick={() => openWindow('sysmon')}
              className="flex items-center gap-2 px-3 py-1.5 hover:bg-[#000080] hover:text-white text-left"
            >
              <img
                src="https://windowsicons.alexmeub.com/icons/win98/png/sysmon_1000.png"
                className="w-5 h-5"
                alt=""
              />
              システム モニタ
            </button>

      {/* === タスクバー === */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="absolute bottom-0 inset-x-0 h-[28px] win98-border bg-[#c0c0c0] px-1 py-[2px] flex items-center justify-between z-[950]"
      >
        <div className="flex items-center gap-1 h-full overflow-x-auto flex-1 pr-1">
          {/* スタートボタン */}
          <button
            onClick={() => setIsStartOpen((prev) => !prev)}
            className={`h-full px-2 flex items-center gap-1 font-bold text-xs text-black flex-shrink-0 ${
              isStartOpen ? 'win98-border-active bg-[#dfdfdf]' : 'win98-border'
            }`}
          >
            <img src="https://win98icons.alexmeub.com/icons/png/windows-0.png" className="w-4 h-4" alt="" />
            スタート
          </button>

          <div className="w-[2px] h-4 bg-[#808080] border-r border-white mx-0.5 flex-shrink-0"></div>

          {/* 開いているウィンドウのタスクボタン */}
          {isOpen.explorer && (
            <button
              onClick={() => handleTaskbarClick('explorer')}
              className={`h-full px-2 flex items-center gap-1 text-black text-[11px] font-bold w-[85px] sm:w-[105px] truncate flex-shrink-0 ${getTaskbarClass(
                'explorer'
              )}`}
            >
              <div className="w-4 h-4 bg-[url('https://win98icons.alexmeub.com/icons/png/computer_explorer-5.png')] bg-contain flex-shrink-0"></div>
              マイ コンピ...
            </button>
          )}

          {isOpen.notepad && (
            <button
              onClick={() => handleTaskbarClick('notepad')}
              className={`h-full px-2 flex items-center gap-1 text-black text-[11px] font-bold w-[75px] sm:w-[95px] truncate flex-shrink-0 ${getTaskbarClass(
                'notepad'
              )}`}
            >
              <div className="w-4 h-4 bg-[url('https://win98icons.alexmeub.com/icons/png/notepad-2.png')] bg-contain flex-shrink-0"></div>
              メモ帳
            </button>
          )}

          {isOpen.clock && (
            <button
              onClick={() => handleTaskbarClick('clock')}
              className={`h-full px-2 flex items-center gap-1 text-black text-[11px] font-bold w-[75px] sm:w-[95px] truncate flex-shrink-0 ${getTaskbarClass(
                'clock'
              )}`}
            >
              <div className="w-4 h-4 bg-[url('https://win98icons.alexmeub.com/icons/png/time_and_date-0.png')] bg-contain flex-shrink-0"></div>
              クロック
            </button>
          )}

          {isOpen.calc && (
            <button
              onClick={() => handleTaskbarClick('calc')}
              className={`h-full px-2 flex items-center gap-1 text-black text-[11px] font-bold w-[75px] sm:w-[95px] truncate flex-shrink-0 ${getTaskbarClass(
                'calc'
              )}`}
            >
              <div className="w-4 h-4 bg-[url('https://win98icons.alexmeub.com/icons/png/calculator-0.png')] bg-contain flex-shrink-0"></div>
              電卓
            </button>
          )}

          {isOpen.paint && (
            <button
              onClick={() => handleTaskbarClick('paint')}
              className={`h-full px-2 flex items-center gap-1 text-black text-[11px] font-bold w-[75px] sm:w-[95px] truncate flex-shrink-0 ${getTaskbarClass(
                'paint'
              )}`}
            >
              <div className="w-4 h-4 bg-[url('https://win98icons.alexmeub.com/icons/png/paint_file-2.png')] bg-contain flex-shrink-0"></div>
              ペイント
            </button>
          )}

          {isOpen.media && (
            <button
              onClick={() => handleTaskbarClick('media')}
              className={`h-full px-2 flex items-center gap-1 text-black text-[11px] font-bold w-[85px] sm:w-[105px] truncate flex-shrink-0 ${getTaskbarClass(
                'media'
              )}`}
            >
              <div className="w-4 h-4 bg-[url('https://win98icons.alexmeub.com/icons/png/media_player-1.png')] bg-contain flex-shrink-0"></div>
              Media Player
            </button>
          )}

          {isOpen.ie && (
            <button
              onClick={() => handleTaskbarClick('ie')}
              className={`h-full px-2 flex items-center gap-1 text-black text-[11px] font-bold w-[85px] sm:w-[105px] truncate flex-shrink-0 ${getTaskbarClass(
                'ie'
              )}`}
            >
              <div className="w-4 h-4 bg-[url('https://win98icons.alexmeub.com/icons/png/msie1-2.png')] bg-contain flex-shrink-0"></div>
              Internet...
            </button>
          )}

          {isOpen.pomodoro && (
            <button
              onClick={() => handleTaskbarClick('pomodoro')}
              className={`h-full px-2 flex items-center gap-1 text-black text-[11px] font-bold w-[75px] sm:w-[95px] truncate flex-shrink-0 ${getTaskbarClass(
                'pomodoro'
              )}`}
            >
              <div className="w-4 h-4 bg-[url('https://win98icons.alexmeub.com/icons/png/time_and_date-1.png')] bg-contain flex-shrink-0"></div>
              集中タイ...
            </button>
          )}

          {isOpen.sticky && (
            <button
              onClick={() => handleTaskbarClick('sticky')}
              className={`h-full px-2 flex items-center gap-1 text-black text-[11px] font-bold w-[75px] sm:w-[95px] truncate flex-shrink-0 ${getTaskbarClass(
                'sticky'
              )}`}
            >
              <div className="w-4 h-4 bg-[url('https://win98icons.alexmeub.com/icons/png/notepad_file-2.png')] bg-contain flex-shrink-0"></div>
              ToDo・付箋
            </button>
          )}

          {isOpen.powertoys && (
            <button
              onClick={() => handleTaskbarClick('powertoys')}
              className={`h-full px-2 flex items-center gap-1 text-black text-[11px] font-bold w-[75px] sm:w-[95px] truncate flex-shrink-0 ${getTaskbarClass(
                'powertoys'
              )}`}
            >
              <div className="w-4 h-4 bg-[url('https://win98icons.alexmeub.com/icons/png/settings_gear-1.png')] bg-contain flex-shrink-0"></div>
              PowerToys
            </button>
          )}

          {isOpen.calendar && (
            <button
              onClick={() => handleTaskbarClick('calendar')}
              className={`h-full px-2 flex items-center gap-1 text-black text-[11px] font-bold w-[75px] sm:w-[95px] truncate flex-shrink-0 ${getTaskbarClass(
                'calendar'
              )}`}
            >
              <div className="w-4 h-4 bg-[url('https://win98icons.alexmeub.com/icons/png/calendar-0.png')] bg-contain flex-shrink-0"></div>
              カレンダー
            </button>
          )}

          {isOpen.msdos && (
            <button
              onClick={() => handleTaskbarClick('msdos')}
              className={`h-full px-2 flex items-center gap-1 text-black text-[11px] font-bold w-[75px] sm:w-[95px] truncate flex-shrink-0 ${getTaskbarClass(
                'msdos'
              )}`}
            >
              <div className="w-4 h-4 bg-[url('https://win98icons.alexmeub.com/icons/png/console_prompt-0.png')] bg-contain flex-shrink-0"></div>
              MS-DOS
            </button>
          )}

          {isOpen.minesweeper && (
            <button
              onClick={() => handleTaskbarClick('minesweeper')}
              className={`h-full px-2 flex items-center gap-1 text-black text-[11px] font-bold w-[75px] sm:w-[95px] truncate flex-shrink-0 ${getTaskbarClass(
                'minesweeper'
              )}`}
            >
              <div className="w-4 h-4 bg-[url('https://win98icons.alexmeub.com/icons/png/minesweeper-0.png')] bg-contain flex-shrink-0"></div>
              マインスイ...
            </button>
          )}

          {isOpen.display && (
            <button
              onClick={() => handleTaskbarClick('display')}
              className={`h-full px-2 flex items-center gap-1 text-black text-[11px] font-bold w-[75px] sm:w-[95px] truncate flex-shrink-0 ${getTaskbarClass(
                'display'
              )}`}
            >
              <div className="w-4 h-4 bg-[url('https://win98icons.alexmeub.com/icons/png/display_properties-2.png')] bg-contain flex-shrink-0"></div>
              画面のプロ...
            </button>
          )}
          
          {isOpen.defrag && (
            <button
              onClick={() => handleTaskbarClick('defrag')}
              className={`h-full px-2 flex items-center gap-1 text-black text-[11px] font-bold w-[75px] sm:w-[95px] truncate flex-shrink-0 ${getTaskbarClass(
                'defrag'
              )}`}
            >
              <div className="w-4 h-4 bg-[url('https://win98icons.alexmeub.com/icons/png/hard_disk_drive-2.png')] bg-contain flex-shrink-0"></div>
              デフラグ
            </button>
          )}

          {isOpen.retrocam && (
            <button
              onClick={() => handleTaskbarClick('retrocam')}
              className={`h-full px-2 flex items-center gap-1 text-black text-[11px] font-bold w-[75px] sm:w-[95px] truncate flex-shrink-0 ${getTaskbarClass(
                'retrocam'
              )}`}
            >
              <div className="w-4 h-4 bg-[url('https://win98icons.alexmeub.com/icons/png/camera-0.png')] bg-contain flex-shrink-0"></div>
              レトロカメラ
            </button>
          )}

          {/* タスクバー内 */}
          {isOpen.sysmon && (
            <button
              onClick={() => handleTaskbarClick('sysmon')}
              className={`h-full px-2 flex items-center gap-1 text-black text-[11px] font-bold w-[75px] sm:w-[95px] truncate flex-shrink-0 ${getTaskbarClass(
                'sysmon'
              )}`}
            >
              <div className="w-4 h-4 bg-[url('https://windowsicons.alexmeub.com/icons/win98/png/sysmon_1000.png')] bg-contain flex-shrink-0"></div>
              システム...
            </button>
          )}

        </div>

        {/* 右端タスクトレイ（時計） */}
        <div className="h-full win98-inset px-2.5 flex items-center gap-1.5 text-black text-[11px] font-mono flex-shrink-0">
          <img src="https://win98icons.alexmeub.com/icons/png/loudspeaker_rays-0.png" className="w-3.5 h-3.5" alt="" />
          <span>{taskbarTime}</span>
        </div>
      </div>

      {/* === ブルースクリーン === */}
      {isBsod && <BsodScreen onRecover={() => setIsBsod(false)} />}
    </main>
  );
}