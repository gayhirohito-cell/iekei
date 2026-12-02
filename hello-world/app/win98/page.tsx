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
import {
  OsEdition,
  getZorinWallpaperStyle,
  ZorinLogo,
  ModernAppIcon,
  OsUpgradeOverlay,
} from './components/OsThemeAssets';
import VoiceTtsWindow from './components/VoiceTtsWindow';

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
  | 'sysmon'
  | 'tts';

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
  'tts',
];

const WINDOW_LABELS: Record<WindowId, string> = {
  explorer: 'マイ コンピュータ',
  notepad: 'メモ帳',
  clock: 'クロック',
  calc: '電卓',
  paint: 'ペイント',
  media: 'Media Player',
  ie: 'Internet Explorer',
  pomodoro: '集中タイマー',
  sticky: 'ToDo・付箋',
  powertoys: 'PowerToys 98',
  calendar: 'カレンダー',
  msdos: 'MS-DOS プロンプト',
  minesweeper: 'マインスイーパー',
  display: '画面のプロパティ',
  defrag: 'ディスク デフラグ',
  imaging: 'イメージング',
  retrocam: 'レトロカメラ 98',
  sysmon: 'システム モニタ',
  'tts': '音声合成スタジオ'
};

const DESKTOP_ICONS: { id: WindowId; label: string; win98Icon: string }[] = [
  {
    id: 'explorer',
    label: 'マイ コンピュータ',
    win98Icon: 'https://win98icons.alexmeub.com/icons/png/computer_explorer-5.png',
  },
  {
    id: 'notepad',
    label: 'メモ帳',
    win98Icon: 'https://win98icons.alexmeub.com/icons/png/notepad-2.png',
  },
  {
    id: 'clock',
    label: 'クロック',
    win98Icon: 'https://win98icons.alexmeub.com/icons/png/time_and_date-0.png',
  },
  {
    id: 'calc',
    label: '電卓',
    win98Icon: 'https://win98icons.alexmeub.com/icons/png/calculator-0.png',
  },
  {
    id: 'paint',
    label: 'ペイント',
    win98Icon: 'https://win98icons.alexmeub.com/icons/png/paint_file-2.png',
  },
  {
    id: 'media',
    label: 'Media Player',
    win98Icon: 'https://win98icons.alexmeub.com/icons/png/media_player-1.png',
  },
  {
    id: 'ie',
    label: 'Internet',
    win98Icon: 'https://win98icons.alexmeub.com/icons/png/msie1-2.png',
  },
  {
    id: 'pomodoro',
    label: '集中タイマー',
    win98Icon: 'https://win98icons.alexmeub.com/icons/png/time_and_date-1.png',
  },
  {
    id: 'sticky',
    label: 'ToDo・付箋',
    win98Icon: 'https://win98icons.alexmeub.com/icons/png/notepad_file-2.png',
  },
  {
    id: 'powertoys',
    label: 'PowerToys',
    win98Icon: 'https://win98icons.alexmeub.com/icons/png/settings_gear-1.png',
  },
  {
    id: 'calendar',
    label: 'カレンダー',
    win98Icon: 'https://win98icons.alexmeub.com/icons/png/calendar-0.png',
  },
  {
    id: 'msdos',
    label: 'MS-DOS',
    win98Icon: 'https://win98icons.alexmeub.com/icons/png/console_prompt-0.png',
  },
  {
    id: 'minesweeper',
    label: 'マインスイーパー',
    win98Icon: 'https://win98icons.alexmeub.com/icons/png/minesweeper-0.png',
  },
  {
    id: 'display',
    label: '画面のプロパティ',
    win98Icon: 'https://win98icons.alexmeub.com/icons/png/display_properties-2.png',
  },
  {
    id: 'defrag',
    label: 'ディスク デフラグ',
    win98Icon: 'https://win98icons.alexmeub.com/icons/png/hard_disk_drive-2.png',
  },
  {
    id: 'imaging',
    label: 'イメージング',
    win98Icon: 'https://win98icons.alexmeub.com/icons/png/kodak_imaging-0.png',
  },
  {
    id: 'retrocam',
    label: 'レトロカメラ',
    win98Icon: 'https://win98icons.alexmeub.com/icons/png/camera-0.png',
  },
  {
    id: 'sysmon',
    label: 'システム モニタ',
    win98Icon: 'https://win98icons.alexmeub.com/icons/png/system_monitor-0.png',
  },
  {
  id: 'tts',
  label: '音声合成スタジオ',
  win98Icon: 'https://win98icons.alexmeub.com/icons/png/loudspeaker_rays-0.png',
  },
];

const INITIAL_FLAGS: Record<WindowId, boolean> = {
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
  tts: false,
};

export default function Win98DesktopPage() {
  const [isOpen, setIsOpen] = useState<Record<WindowId, boolean>>({
    ...INITIAL_FLAGS,
    explorer: true,
  });
  const [isMinimized, setIsMinimized] = useState<Record<WindowId, boolean>>({ ...INITIAL_FLAGS });
  const [isMaximized, setIsMaximized] = useState<Record<WindowId, boolean>>({ ...INITIAL_FLAGS });

  const [zOrder, setZOrder] = useState<WindowId[]>(['explorer']);
  const [isStartOpen, setIsStartOpen] = useState(false);
  const [isBsod, setIsBsod] = useState(false);
  const [notepadData, setNotepadData] = useState<{ fileName?: string; content?: string }>({});
  const [taskbarTime, setTaskbarTime] = useState<string>('');

  const [desktopSettings, setDesktopSettings] = useState<DesktopThemeSettings>(DEFAULT_DESKTOP_SETTINGS);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [osEdition, setOsEdition] = useState<OsEdition>('win98');
  const [upgradingTo, setUpgradingTo] = useState<OsEdition | null>(null);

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
    sysmon: useRef<HTMLDivElement>(null),
    tts: useRef<HTMLDivElement>(null),
  };

  // 保存済みデスクトップ設定＆OSエディションの読み込み
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('win98_desktop_theme');
      if (savedTheme) {
        const parsed = JSON.parse(savedTheme);
        setDesktopSettings({ ...DEFAULT_DESKTOP_SETTINGS, ...parsed });
      }
      const savedOs = localStorage.getItem('win98_os_edition');
      if (savedOs === 'zorin' || savedOs === 'win98') {
        setOsEdition(savedOs);
      }
    } catch {
      // 読み込み失敗時はデフォルト値を使用
    }
  }, []);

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

  const handleApplyDesktopSettings = (nextSettings: DesktopThemeSettings) => {
    setDesktopSettings(nextSettings);
    try {
      localStorage.setItem('win98_desktop_theme', JSON.stringify(nextSettings));
    } catch {
      // 無視
    }
  };

  const triggerOsEditionChange = (nextEdition: OsEdition) => {
    setIsStartOpen(false);
    setContextMenu(null);
    setUpgradingTo(nextEdition);
  };

  const handleCompleteUpgrade = () => {
    if (!upgradingTo) return;
    setOsEdition(upgradingTo);
    try {
      localStorage.setItem('win98_os_edition', upgradingTo);
    } catch {
      // 無視
    }
    setUpgradingTo(null);
  };

  // 最前面ウィンドウ判定
  const activeWindow = [...zOrder].reverse().find((id) => isOpen[id] && !isMinimized[id]) || null;

  const focusWindow = (id: WindowId) => {
    setZOrder((prev) => [...prev.filter((item) => item !== id), id]);
  };

  const openWindow = (id: WindowId) => {
    if (id === 'notepad') {
      setNotepadData((prev) => prev);
    }
    setIsOpen((prev) => ({ ...prev, [id]: true }));
    setIsMinimized((prev) => ({ ...prev, [id]: false }));
    focusWindow(id);
    setIsStartOpen(false);
    setContextMenu(null);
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

  const minimizeAllWindows = () => {
    setIsMinimized((prev) => {
      const next = { ...prev };
      ALL_WINDOWS.forEach((id) => {
        if (isOpen[id]) next[id] = true;
      });
      return next;
    });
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

  // エクスプローラー・MS-DOS 等からのアプリ・ファイル起動
  const handleOpenFile = (appName: TargetAppName, fileInfo?: { name: string; content?: string }) => {
    if (appName === 'bsod') {
      setIsBsod(true);
      return;
    }
    if (appName === 'upgrade_os') {
      triggerOsEditionChange(osEdition === 'win98' ? 'zorin' : 'win98');
      return;
    }
    if (appName === 'notepad') {
      setNotepadData(fileInfo ? { fileName: fileInfo.name, content: fileInfo.content } : {});
    }
    if (ALL_WINDOWS.includes(appName as WindowId)) {
      openWindow(appName as WindowId);
    }
  };

  const getWindowZIndex = (id: WindowId): React.CSSProperties => {
    const idx = zOrder.indexOf(id);
    return { zIndex: 20 + (idx === -1 ? 0 : idx) };
  };

  const getTitleBarClass = (id: WindowId) => {
    if (osEdition === 'zorin') {
      return activeWindow === id
        ? 'bg-gradient-to-r from-[#0f172a] via-[#1e3a8a] to-[#0284c7] text-white'
        : 'bg-[#334155]/90 text-slate-200';
    }
    return activeWindow === id
      ? 'bg-gradient-to-r from-[#000080] to-[#1084d0] text-white'
      : 'bg-[#808080] text-[#c0c0c0]';
  };

  const getTaskbarClass = (id: WindowId) =>
    activeWindow === id && !isMinimized[id] ? 'win98-border-active bg-[#dfdfdf]' : 'win98-border';

  const maximizedBoundsClass =
    osEdition === 'zorin' ? 'inset-x-0 top-0 bottom-[48px]' : 'inset-x-0 top-0 bottom-[28px]';

  const runningAppsList: RunningAppItem[] = ALL_WINDOWS.filter((id) => isOpen[id]).map((id) => ({
    id,
    title: WINDOW_LABELS[id],
    isMinimized: isMinimized[id],
  }));

  return (
    <main
      data-os-theme={osEdition}
      style={osEdition === 'zorin' ? getZorinWallpaperStyle() : getDesktopBackgroundStyle(desktopSettings)}
      onClick={() => {
        if (isStartOpen) setIsStartOpen(false);
        if (contextMenu) setContextMenu(null);
      }}
      onContextMenu={(e) => {
        if (e.target === e.currentTarget) {
          e.preventDefault();
          setIsStartOpen(false);
          setContextMenu({ x: e.clientX, y: e.clientY });
        }
      }}
      className="relative w-screen h-screen overflow-hidden select-none font-sans transition-colors duration-300"
    >
      {/* デスクトップアイコン一覧（下端で右列へ自動折り返し） */}
      <div
        onContextMenu={(e) => {
          if (e.target === e.currentTarget) {
            e.preventDefault();
            setIsStartOpen(false);
            setContextMenu({ x: e.clientX, y: e.clientY });
          }
        }}
        className={`p-3 flex flex-col flex-wrap content-start gap-y-3 gap-x-2 w-fit ${
          osEdition === 'zorin' ? 'h-[calc(100vh-54px)]' : 'h-[calc(100vh-36px)]'
        }`}
      >
        {DESKTOP_ICONS.map((item) => (
          <div
            key={item.id}
            onClick={() => {
              if (item.id === 'notepad') setNotepadData({});
              openWindow(item.id);
            }}
            className={`w-[76px] flex flex-col items-center cursor-pointer group ${
              osEdition === 'zorin' ? 'p-1.5 rounded-xl hover:bg-white/15 transition-colors' : ''
            }`}
          >
            {osEdition === 'zorin' ? (
              <ModernAppIcon appId={item.id} className="w-11 h-11 mb-1" />
            ) : (
              <div
                style={{ backgroundImage: `url('${item.win98Icon}')` }}
                className="w-10 h-10 bg-contain bg-no-repeat mb-1"
              />
            )}
            <span
              className={
                osEdition === 'zorin'
                  ? 'text-white text-[11px] font-medium px-1.5 py-0.5 rounded-md text-center drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)] leading-tight'
                  : 'text-white text-xs group-hover:bg-[#000080] group-hover:border-dotted group-hover:border-[1px] px-1 text-center py-[2px]'
              }
            >
              {item.label}
            </span>
          </div>
        ))}
      </div>

      {/* === 各アプリケーションウィンドウ === */}

      {/* 1. マイ コンピュータ（エクスプローラー） */}
      {isOpen.explorer && (
        <div
          style={getWindowZIndex('explorer')}
          className={`${isMinimized.explorer ? 'hidden' : ''} ${
            isMaximized.explorer ? maximizedBoundsClass : 'top-[6%] left-[12%]'
          } absolute`}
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
          style={getWindowZIndex('notepad')}
          className={`${isMinimized.notepad ? 'hidden' : ''} ${
            isMaximized.notepad ? maximizedBoundsClass : 'top-[10%] left-[20%]'
          } absolute`}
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
        <div
          style={getWindowZIndex('clock')}
          className={`${isMinimized.clock ? 'hidden' : ''} absolute top-[15%] left-[55%]`}
        >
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
        <div
          style={getWindowZIndex('calc')}
          className={`${isMinimized.calc ? 'hidden' : ''} absolute top-[18%] left-[48%]`}
        >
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
          style={getWindowZIndex('paint')}
          className={`${isMinimized.paint ? 'hidden' : ''} ${
            isMaximized.paint ? maximizedBoundsClass : 'top-[8%] left-[18%]'
          } absolute`}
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
          style={getWindowZIndex('media')}
          className={`${isMinimized.media ? 'hidden' : ''} ${
            isMaximized.media ? maximizedBoundsClass : 'top-[14%] left-[30%]'
          } absolute`}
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
          style={getWindowZIndex('ie')}
          className={`${isMinimized.ie ? 'hidden' : ''} ${
            isMaximized.ie ? maximizedBoundsClass : 'top-[5%] left-[15%]'
          } absolute`}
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
        <div
          style={getWindowZIndex('pomodoro')}
          className={`${isMinimized.pomodoro ? 'hidden' : ''} absolute top-[14%] left-[42%]`}
        >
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
          style={getWindowZIndex('sticky')}
          className={`${isMinimized.sticky ? 'hidden' : ''} ${
            isMaximized.sticky ? maximizedBoundsClass : 'top-[16%] left-[38%]'
          } absolute`}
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
          style={getWindowZIndex('powertoys')}
          className={`${isMinimized.powertoys ? 'hidden' : ''} ${
            isMaximized.powertoys ? maximizedBoundsClass : 'top-[12%] left-[32%]'
          } absolute`}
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
          style={getWindowZIndex('calendar')}
          className={`${isMinimized.calendar ? 'hidden' : ''} ${
            isMaximized.calendar ? maximizedBoundsClass : 'top-[13%] left-[28%]'
          } absolute`}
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
          style={getWindowZIndex('msdos')}
          className={`${isMinimized.msdos ? 'hidden' : ''} ${
            isMaximized.msdos ? maximizedBoundsClass : 'top-[11%] left-[24%]'
          } absolute`}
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
        <div
          style={getWindowZIndex('minesweeper')}
          className={`${isMinimized.minesweeper ? 'hidden' : ''} absolute top-[12%] left-[34%]`}
        >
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

      {/* 14. 画面のプロパティ */}
      {isOpen.display && (
        <div
          style={getWindowZIndex('display')}
          className={`${isMinimized.display ? 'hidden' : ''} absolute top-[10%] left-[35%]`}
        >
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
                osEdition={osEdition}
                onToggleOsEdition={() => triggerOsEditionChange(osEdition === 'win98' ? 'zorin' : 'win98')}
              />
            </div>
          </Draggable>
        </div>
      )}

      {/* 15. ディスク デフラグ */}
      {isOpen.defrag && (
        <div
          style={getWindowZIndex('defrag')}
          className={`${isMinimized.defrag ? 'hidden' : ''} ${
            isMaximized.defrag ? maximizedBoundsClass : 'top-[12%] left-[26%]'
          } absolute`}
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

      {/* 16. イメージング */}
      {isOpen.imaging && (
        <div
          style={getWindowZIndex('imaging')}
          className={`${isMinimized.imaging ? 'hidden' : ''} ${
            isMaximized.imaging ? maximizedBoundsClass : 'top-[9%] left-[20%]'
          } absolute`}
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

      {/* 17. 平成レトロカメラ 98 */}
      {isOpen.retrocam && (
        <div
          style={getWindowZIndex('retrocam')}
          className={`${isMinimized.retrocam ? 'hidden' : ''} ${
            isMaximized.retrocam ? maximizedBoundsClass : 'top-[10%] left-[24%]'
          } absolute`}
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

      {/* 18. システム モニタ ＆ タスク マネージャー */}
      {isOpen.sysmon && (
        <div
          style={getWindowZIndex('sysmon')}
          className={`${isMinimized.sysmon ? 'hidden' : ''} ${
            isMaximized.sysmon ? maximizedBoundsClass : 'top-[12%] left-[30%]'
          } absolute`}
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

      {isOpen.tts && (
  <div
    style={getWindowZIndex('tts')}
    className={`${isMinimized.tts ? 'hidden' : ''} absolute top-[15%] left-[32%]`}
  >
    <Draggable handle=".handle" nodeRef={nodeRefs.tts} onStart={() => focusWindow('tts')}>
      <div ref={nodeRefs.tts}>
        <VoiceTtsWindow
          onClose={(e) => closeWindow(e, 'tts')}
          onFocus={() => focusWindow('tts')}
          zIndexClass=""
          titleBarClass={getTitleBarClass('tts')}
          onMinimize={(e) => minimizeWindow(e, 'tts')}
        />
      </div>
    </Draggable>
  </div>
  )}

      {/* === デスクトップ右クリックメニュー === */}
      {contextMenu && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{ top: contextMenu.y, left: contextMenu.x }}
          className={
            osEdition === 'zorin'
              ? 'fixed w-[210px] rounded-xl bg-slate-900/90 backdrop-blur-xl border border-white/20 p-1.5 z-[960] shadow-2xl text-xs text-white'
              : 'fixed w-[195px] win98-border bg-[#c0c0c0] p-[2px] z-[960] shadow-md text-xs text-black'
          }
        >
          <button
            type="button"
            onClick={() => openWindow('explorer')}
            className={
              osEdition === 'zorin'
                ? 'w-full text-left px-3 py-1.5 rounded-lg hover:bg-white/15 cursor-pointer'
                : 'w-full text-left px-3 py-1 hover:bg-[#000080] hover:text-white'
            }
          >
            マイ コンピュータを開く
          </button>
          <button
            type="button"
            onClick={() => {
              setNotepadData({});
              openWindow('notepad');
            }}
            className={
              osEdition === 'zorin'
                ? 'w-full text-left px-3 py-1.5 rounded-lg hover:bg-white/15 cursor-pointer'
                : 'w-full text-left px-3 py-1 hover:bg-[#000080] hover:text-white'
            }
          >
            新規テキスト文書作成
          </button>
          <div
            className={
              osEdition === 'zorin'
                ? 'border-t border-white/15 my-1'
                : 'border-t border-[#808080] border-b border-b-white my-1'
            }
          />
          <button
            type="button"
            onClick={() => triggerOsEditionChange(osEdition === 'win98' ? 'zorin' : 'win98')}
            className={
              osEdition === 'zorin'
                ? 'w-full text-left px-3 py-1.5 rounded-lg hover:bg-sky-500/30 text-sky-300 font-bold cursor-pointer'
                : 'w-full text-left px-3 py-1 hover:bg-[#000080] hover:text-white font-bold text-[#000080]'
            }
          >
            {osEdition === 'zorin' ? 'Windows 98 UIに戻す' : '✨ Zorin OS へ進化する'}
          </button>
          <button
            type="button"
            onClick={() => openWindow('display')}
            className={
              osEdition === 'zorin'
                ? 'w-full text-left px-3 py-1.5 rounded-lg hover:bg-white/15 cursor-pointer'
                : 'w-full text-left px-3 py-1 hover:bg-[#000080] hover:text-white font-bold'
            }
          >
            画面のプロパティ(R)
          </button>
        </div>
      )}

      {/* === スタートメニュー / Zorin アプリランチャー === */}
      {isStartOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={
            osEdition === 'zorin'
              ? 'absolute bottom-[46px] left-3 w-[330px] rounded-2xl bg-slate-900/85 backdrop-blur-2xl border border-white/20 p-3 z-[900] shadow-2xl text-white'
              : 'absolute bottom-[28px] left-0 w-[235px] win98-border bg-[#c0c0c0] p-[2px] z-[900] flex shadow-lg'
          }
        >
          {osEdition === 'zorin' ? (
            <div className="flex flex-col gap-2.5">
              {/* ヘッダー */}
              <div className="flex items-center justify-between px-1.5 pb-2 border-b border-white/15">
                <div className="flex items-center gap-2">
                  <ZorinLogo className="w-6 h-6" />
                  <div>
                    <div className="text-xs font-bold">Zorin OS 17 Pro</div>
                    <div className="text-[10px] text-sky-300">Win98 互換モダン環境</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => triggerOsEditionChange('win98')}
                  className="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[10px] font-bold cursor-pointer transition-colors"
                >
                  Win98 に戻す
                </button>
              </div>

              {/* アプリアイコングリッド */}
              <div className="grid grid-cols-3 gap-1.5 max-h-[340px] overflow-y-auto pr-1">
                {DESKTOP_ICONS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.id === 'notepad') setNotepadData({});
                      openWindow(item.id);
                    }}
                    className="flex flex-col items-center gap-1 p-2 rounded-xl hover:bg-white/15 transition-colors cursor-pointer"
                  >
                    <ModernAppIcon appId={item.id} className="w-9 h-9" />
                    <span className="text-[10px] text-center leading-tight line-clamp-1">{item.label}</span>
                  </button>
                ))}
              </div>

              {/* フッター電源アクション */}
              <div className="pt-2 border-t border-white/15 flex justify-between items-center px-1">
                <button
                  type="button"
                  onClick={() => openWindow('display')}
                  className="text-[11px] text-slate-300 hover:text-white cursor-pointer"
                >
                  設定・外観
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsStartOpen(false);
                    setIsBsod(true);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-red-500/25 hover:bg-red-500/40 text-red-200 text-[11px] font-bold cursor-pointer"
                >
                  システム終了
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* 左側縦帯ロゴ */}
              <div className="w-6 bg-gradient-to-t from-[#000080] to-[#1084d0] flex items-end justify-center pb-2">
                <span
                  className="text-white font-bold text-xs tracking-widest"
                  style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                >
                  Windows<span className="font-normal">98</span>
                </span>
              </div>

              {/* Win98 スタートメニュー一覧 */}
              <div className="flex-1 flex flex-col text-xs text-black py-1 max-h-[80vh] overflow-y-auto">
                <button
                  onClick={() => triggerOsEditionChange('zorin')}
                  className="flex items-center gap-2 px-3 py-1.5 hover:bg-[#000080] hover:text-white text-left font-bold text-[#000080]"
                >
                  <ZorinLogo className="w-4 h-4 flex-shrink-0" />
                  <span>Zorin OS へ進化...</span>
                </button>

                <div className="border-t border-[#808080] border-b border-b-white my-1" />

                {DESKTOP_ICONS.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      if (item.id === 'notepad') setNotepadData({});
                      openWindow(item.id);
                    }}
                    className="flex items-center gap-2 px-3 py-1.5 hover:bg-[#000080] hover:text-white text-left"
                  >
                    <img src={item.win98Icon} className="w-5 h-5 flex-shrink-0" alt="" />
                    <span className="truncate">{WINDOW_LABELS[item.id]}</span>
                  </button>
                ))}

                <div className="border-t border-[#808080] border-b border-b-white my-1" />

                <button
                  onClick={() => {
                    setIsStartOpen(false);
                    setIsBsod(true);
                  }}
                  className="flex items-center gap-2 px-3 py-1.5 hover:bg-[#000080] hover:text-white text-left"
                >
                  <img
                    src="https://win98icons.alexmeub.com/icons/png/shut_down_normal-4.png"
                    className="w-5 h-5 flex-shrink-0"
                    alt=""
                  />
                  Windows の終了...
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* === タスクバー / Zorin フローティングパネル === */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={
          osEdition === 'zorin'
            ? 'absolute bottom-2 inset-x-3 h-[38px] rounded-2xl bg-slate-900/75 backdrop-blur-2xl border border-white/20 px-2 py-1 flex items-center justify-between z-[950] shadow-xl'
            : 'absolute bottom-0 inset-x-0 h-[28px] win98-border bg-[#c0c0c0] px-1 py-[2px] flex items-center justify-between z-[950]'
        }
      >
        <div className="flex items-center gap-1.5 h-full overflow-x-auto flex-1 pr-1">
          {/* スタート / Zorin ボタン */}
          <button
            onClick={() => setIsStartOpen((prev) => !prev)}
            className={
              osEdition === 'zorin'
                ? `h-full px-3 rounded-xl flex items-center gap-1.5 font-bold text-xs text-white flex-shrink-0 transition-colors cursor-pointer ${
                    isStartOpen ? 'bg-sky-500/40' : 'hover:bg-white/15'
                  }`
                : `h-full px-2 flex items-center gap-1 font-bold text-xs text-black flex-shrink-0 ${
                    isStartOpen ? 'win98-border-active bg-[#dfdfdf]' : 'win98-border'
                  }`
            }
          >
            {osEdition === 'zorin' ? (
              <>
                <ZorinLogo className="w-4 h-4" />
                <span>Zorin</span>
              </>
            ) : (
              <>
                <img src="https://win98icons.alexmeub.com/icons/png/windows-0.png" className="w-4 h-4" alt="" />
                <span>スタート</span>
              </>
            )}
          </button>

          {osEdition === 'win98' && (
            <div className="w-[2px] h-4 bg-[#808080] border-r border-white mx-0.5 flex-shrink-0" />
          )}

          {/* 開いているウィンドウのタスクボタン */}
          {ALL_WINDOWS.filter((id) => isOpen[id]).map((id) => {
            const iconInfo = DESKTOP_ICONS.find((d) => d.id === id);
            return (
              <button
                key={id}
                onClick={() => handleTaskbarClick(id)}
                className={
                  osEdition === 'zorin'
                    ? `h-full px-2.5 rounded-xl flex items-center gap-1.5 text-white text-[11px] font-medium max-w-[135px] truncate flex-shrink-0 transition-all cursor-pointer ${
                        activeWindow === id && !isMinimized[id]
                          ? 'bg-white/25 border border-white/30 shadow-sm'
                          : 'hover:bg-white/10 opacity-80'
                      }`
                    : `h-full px-2 flex items-center gap-1 text-black text-[11px] font-bold w-[85px] sm:w-[100px] truncate flex-shrink-0 ${getTaskbarClass(
                        id
                      )}`
                }
              >
                {osEdition === 'zorin' ? (
                  <ModernAppIcon appId={id} className="w-4 h-4" />
                ) : (
                  iconInfo && (
                    <div
                      style={{ backgroundImage: `url('${iconInfo.win98Icon}')` }}
                      className="w-4 h-4 bg-contain bg-no-repeat flex-shrink-0"
                    />
                  )
                )}
                <span className="truncate">{WINDOW_LABELS[id]}</span>
              </button>
            );
          })}
        </div>

        {/* 右端タスクトレイ（時計） */}
        <div
          className={
            osEdition === 'zorin'
              ? 'h-full px-3 rounded-xl bg-white/10 flex items-center gap-2 text-white text-xs font-medium flex-shrink-0'
              : 'h-full win98-inset px-2.5 flex items-center gap-1.5 text-black text-[11px] font-mono flex-shrink-0'
          }
        >
          {osEdition === 'win98' && (
            <img src="https://win98icons.alexmeub.com/icons/png/loudspeaker_rays-0.png" className="w-3.5 h-3.5" alt="" />
          )}
          <span>{taskbarTime}</span>
        </div>
      </div>

      {/* === CRTモニター走査線オーバーレイ === */}
      {desktopSettings.crtScanlines && (
        <div
          className="pointer-events-none fixed inset-0 z-[980] opacity-25"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.7) 0px, rgba(0, 0, 0, 0.7) 1px, transparent 1px, transparent 3px)',
          }}
        />
      )}

      {/* === OS アップグレード・復元演出オーバーレイ === */}
      {upgradingTo && (
        <OsUpgradeOverlay targetEdition={upgradingTo} onComplete={handleCompleteUpgrade} />
      )}

      {/* === ブルースクリーン === */}
      {isBsod && <BsodScreen onRecover={() => setIsBsod(false)} />}
    </main>
  );
}