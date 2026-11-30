'use client';

import React, { useState, useEffect, useRef } from 'react';
import { TargetAppName } from './ExplorerWindow';

type Props = {
  onClose: (e: React.MouseEvent) => void;
  onFocus: () => void;
  zIndexClass: string;
  titleBarClass: string;
  onOpenApp?: (appName: TargetAppName) => void;
  onMinimize?: (e: React.MouseEvent) => void;
  onMaximize?: (e: React.MouseEvent) => void;
  isMaximized?: boolean;
};

type VirtualNode = {
  name: string;
  type: 'dir' | 'file';
  size?: string;
  date: string;
  content?: string;
  execApp?: TargetAppName;
};

const VIRTUAL_FS: Record<string, VirtualNode[]> = {
  'C:\\': [
    { name: 'MYDOCU~1', type: 'dir', date: '98-11-29  10:00a' },
    { name: 'PROGRA~1', type: 'dir', date: '98-11-29  10:00a' },
    { name: 'WINDOWS', type: 'dir', date: '98-11-29  10:00a' },
    {
      name: 'AUTOEXEC.BAT',
      type: 'file',
      size: '94',
      date: '98-11-29  10:05a',
      content: '@ECHO OFF\nPROMPT $P$G\nPATH C:\\WINDOWS;C:\\WINDOWS\\COMMAND\nSET TEMP=C:\\WINDOWS\\TEMP',
    },
    {
      name: 'CONFIG.SYS',
      type: 'file',
      size: '82',
      date: '98-11-29  10:05a',
      content: 'DEVICE=C:\\WINDOWS\\HIMEM.SYS\nDEVICE=C:\\WINDOWS\\EMM386.EXE NOEMS\nDOS=HIGH,UMB',
    },
  ],
  'C:\\MYDOCU~1': [
    {
      name: 'SECRET.TXT',
      type: 'file',
      size: '248',
      date: '98-11-29  11:30a',
      content:
        '【極秘メモ】\n・Internet Explorerのホームページに掲示板がある。\n・関数電卓は「3x^2」と打って「d/dx」を押すと微分ができる。\n・MS-DOSで「color 0a」または「matrix」と入力すると...',
    },
    {
      name: 'IMAGE.BMP',
      type: 'file',
      size: '64,054',
      date: '98-11-29  12:15p',
      content: '[バイナリ画像データ: ペイントで開いてください]',
      execApp: 'paint',
    },
  ],
  'C:\\PROGRA~1': [
    { name: 'INTERN~1', type: 'dir', date: '98-11-29  10:02a' },
    { name: 'ACCESS~1', type: 'dir', date: '98-11-29  10:02a' },
  ],
  'C:\\WINDOWS': [
    { name: 'SYSTEM32', type: 'dir', date: '98-11-29  10:00a' },
    { name: 'COMMAND', type: 'dir', date: '98-11-29  10:00a' },
    { name: 'CALC.EXE', type: 'file', size: '94,208', date: '98-05-11  08:01p', execApp: 'calc' },
    { name: 'NOTEPAD.EXE', type: 'file', size: '52,224', date: '98-05-11  08:01p', execApp: 'notepad' },
    { name: 'MSPAINT.EXE', type: 'file', size: '344,064', date: '98-05-11  08:01p', execApp: 'paint' },
    { name: 'IEXPLORE.EXE', type: 'file', size: '91,136', date: '98-05-11  08:01p', execApp: 'ie' },
    { name: 'FATAL.EXE', type: 'file', size: '13,370', date: '98-11-29  11:59p', execApp: 'bsod' },
  ],
  'C:\\WINDOWS\\SYSTEM32': [],
  'C:\\WINDOWS\\COMMAND': [],
};

// DOSカラーコード対応表（背景色・文字色）
const DOS_COLORS: Record<string, string> = {
  '0': '#000000', // 黒
  '1': '#000080', // 青
  '2': '#008000', // 緑
  '3': '#008080', // 水色
  '4': '#800000', // 赤
  '5': '#800080', // 紫
  '6': '#808000', // 黄土色
  '7': '#c0c0c0', // 標準白（ライトグレー）
  '8': '#808080', // 灰色
  '9': '#0000ff', // 明るい青
  a: '#00ff00',   // 明るい緑
  b: '#00ffff',   // 明るい水色
  c: '#ff0000',   // 明るい赤
  d: '#ff00ff',   // 明るい紫
  e: '#ffff00',   // 黄色
  f: '#ffffff',   // 高輝度白
};

const INITIAL_LINES = [
  'Microsoft(R) Windows 98',
  '   (C)Copyright Microsoft Corp 1981-1998.',
  '',
  'ヘルプを表示するには "HELP" と入力してください。',
  '',
];

export default function MsDosWindow({
  onClose,
  onFocus,
  zIndexClass,
  titleBarClass,
  onOpenApp,
  onMinimize,
  onMaximize,
  isMaximized = false,
}: Props) {
  const [lines, setLines] = useState<string[]>(INITIAL_LINES);
  const [currentDir, setCurrentDir] = useState<string>('C:\\WINDOWS');
  const [input, setInput] = useState<string>('');
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);

  const [bgColor, setBgColor] = useState<string>('#000000');
  const [fgColor, setFgColor] = useState<string>('#c0c0c0');
  const [isMatrixMode, setIsMatrixMode] = useState<boolean>(false);
  const [matrixRows, setMatrixRows] = useState<string[]>([]);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  // 出力更新時に最下部へスクロール
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'auto' });
  }, [lines, isMatrixMode]);

  // マトリックス風演出モード
  useEffect(() => {
    if (!isMatrixMode) return;
    const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿ';
    const generateLine = () => {
      let row = '';
      for (let i = 0; i < 64; i++) {
        row += Math.random() > 0.45 ? chars[Math.floor(Math.random() * chars.length)] : ' ';
      }
      return row;
    };

    setMatrixRows(Array.from({ length: 16 }, generateLine));
    const timer = setInterval(() => {
      setMatrixRows((prev) => [...prev.slice(1), generateLine()]);
    }, 90);

    return () => clearInterval(timer);
  }, [isMatrixMode]);

  const appendLines = (newLines: string[]) => {
    setLines((prev) => [...prev, ...newLines]);
  };

  // パス解決ヘルパー
  const resolveDirPath = (arg: string): string | null => {
    const clean = arg.trim().replace(/\//g, '\\').toUpperCase();
    if (!clean || clean === '.') return currentDir;
    if (clean === '\\' || clean === 'C:\\' || clean === 'C:') return 'C:\\';
    if (clean === '..') {
      if (currentDir === 'C:\\') return 'C:\\';
      const parts = currentDir.split('\\');
      parts.pop();
      const parent = parts.join('\\');
      return parent === 'C:' ? 'C:\\' : parent;
    }

    // フルパス指定
    if (clean.startsWith('C:\\')) {
      const normalized = clean.endsWith('\\') && clean.length > 3 ? clean.slice(0, -1) : clean;
      return VIRTUAL_FS[normalized] ? normalized : null;
    }

    // 相対パス指定（エイリアス対応）
    const targetName = clean === 'MY DOCUMENTS' ? 'MYDOCU~1' : clean === 'PROGRAM FILES' ? 'PROGRA~1' : clean;
    const candidate = currentDir === 'C:\\' ? `C:\\${targetName}` : `${currentDir}\\${targetName}`;
    return VIRTUAL_FS[candidate] ? candidate : null;
  };

  // コマンド実行処理
  const executeCommand = (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    const promptLine = `${currentDir}>${rawCmd}`;

    if (!trimmed) {
      appendLines([promptLine]);
      return;
    }

    setCmdHistory((prev) => [...prev, trimmed]);
    setHistoryIndex(-1);

    const spaceIdx = trimmed.indexOf(' ');
    const cmd = (spaceIdx === -1 ? trimmed : trimmed.slice(0, spaceIdx)).toLowerCase();
    const arg = spaceIdx === -1 ? '' : trimmed.slice(spaceIdx + 1).trim();

    switch (cmd) {
      case 'help': {
        appendLines([
          promptLine,
          '使用可能な主なコマンド一覧:',
          '  HELP          コマンド一覧を表示します',
          '  DIR           現在のディレクトリ内のファイルとフォルダを表示します',
          '  CD <フォルダ>  ディレクトリを移動します (例: cd .. / cd \\ / cd mydocu~1)',
          '  TYPE <ファイル> テキストファイルの内容を表示します (例: type autoexec.bat)',
          '  CLS           画面を消去します',
          '  ECHO <文字列>  メッセージを表示します',
          '  DATE / TIME   現在の日付・時刻を表示します',
          '  VER           Windows のバージョンを表示します',
          '  SYSTEMINFO    システム構成情報を表示します',
          '  COLOR <属性>   画面の色を変更します (例: color 0a, color 1f, color 07)',
          '  MATRIX        デジタルレイン表示モードを起動します',
          '  CALC / NOTEPAD / PAINT / IE / EXPLORER  各アプリを起動します',
          '  EXIT          MS-DOS プロンプトを終了します',
          '',
        ]);
        break;
      }

      case 'cls': {
        setLines([]);
        break;
      }

      case 'ver': {
        appendLines([promptLine, '', 'Windows 98 [Version 4.10.1998]', '']);
        break;
      }

      case 'date': {
        const now = new Date();
        appendLines([
          promptLine,
          `現在の日付: ${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(
            now.getDate()
          ).padStart(2, '0')}`,
          '',
        ]);
        break;
      }

      case 'time': {
        const now = new Date();
        appendLines([
          promptLine,
          `現在の時刻: ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(
            2,
            '0'
          )}:${String(now.getSeconds()).padStart(2, '0')}`,
          '',
        ]);
        break;
      }

      case 'echo': {
        appendLines([promptLine, arg || 'ECHO は <ON> です。', '']);
        break;
      }

      case 'dir': {
        const entries = VIRTUAL_FS[currentDir] || [];
        const fileCount = entries.filter((e) => e.type === 'file').length;
        const dirCount = entries.filter((e) => e.type === 'dir').length;

        const rows = entries.map((item) => {
          const namePad = item.name.padEnd(15, ' ');
          if (item.type === 'dir') {
            return `${namePad} <DIR>          ${item.date}`;
          }
          const sizePad = (item.size || '0').padStart(14, ' ');
          return `${namePad} ${sizePad} ${item.date}`;
        });

        appendLines([
          promptLine,
          '',
          ` ドライブ C のボリューム ラベルは WINDOWS98 です`,
          ` ボリューム シリアル番号は 1998-0725`,
          ` ${currentDir} のディレクトリ`,
          '',
          '.               <DIR>          98-11-29  10:00a',
          '..              <DIR>          98-11-29  10:00a',
          ...rows,
          `        ${fileCount} 個のファイル`,
          `        ${dirCount + 2} 個のディレクトリ   1,842,608,128 バイトの空き領域`,
          '',
        ]);
        break;
      }

      case 'cd':
      case 'defrag':
      case 'defrag.exe':
      case 'chdir': {
        if (!arg) {
          appendLines([promptLine, currentDir, '']);
          break;
        }
        const nextPath = resolveDirPath(arg);
        if (nextPath) {
          setCurrentDir(nextPath);
          appendLines([promptLine, '']);
        } else {
          appendLines([promptLine, '無効なディレクトリです', '']);
        }
        break;
      }

      case 'type': {
        if (!arg) {
          appendLines([promptLine, '必要なパラメーターがありません', '']);
          break;
        }
        const entries = VIRTUAL_FS[currentDir] || [];
        const target = entries.find((e) => e.name.toLowerCase() === arg.toLowerCase());
        if (!target) {
          appendLines([promptLine, `ファイルが見つかりません - ${arg}`, '']);
        } else if (target.type === 'dir') {
          appendLines([promptLine, 'アクセスが拒否されました', '']);
        } else {
          const contentLines = (target.content || '[実行可能バイナリファイル]').split('\n');
          appendLines([promptLine, '', ...contentLines, '']);
        }
        break;
      }

      case 'color': {
        if (!arg) {
          setBgColor('#000000');
          setFgColor('#c0c0c0');
          appendLines([promptLine, '配色を標準にリセットしました。', '']);
          break;
        }
        const code = arg.toLowerCase();
        if (code.length === 2 && DOS_COLORS[code[0]] && DOS_COLORS[code[1]] && code[0] !== code[1]) {
          setBgColor(DOS_COLORS[code[0]]);
          setFgColor(DOS_COLORS[code[1]]);
          appendLines([promptLine, '']);
        } else if (code.length === 1 && DOS_COLORS[code[0]] && code[0] !== '0') {
          setBgColor('#000000');
          setFgColor(DOS_COLORS[code[0]]);
          appendLines([promptLine, '']);
        } else {
          appendLines([
            promptLine,
            '指定例: COLOR 0A (黒背景・緑文字), COLOR 1F (青背景・白文字), COLOR 07 (標準)',
            '',
          ]);
        }
        break;
      }

      case 'systeminfo': {
        appendLines([
          promptLine,
          'ホスト名:            WIN98-DESKTOP',
          'OS 名:               Microsoft Windows 98 Second Edition',
          'OS バージョン:       4.10.2222 A',
          'プロセッサ:          GenuineIntel Pentium(R) II 400MHz',
          '実装メモリ (RAM):    64.0 MB SDRAM',
          'ディスプレイ:        1024x768 16-bit High Color',
          '',
        ]);
        break;
      }

      case 'matrix': {
        appendLines([promptLine, 'MATRIX モードを起動します（画面クリックまたはキー入力で終了）...']);
        setIsMatrixMode(true);
        break;
      }

      case 'format': {
        appendLines([
          promptLine,
          '警告: ドライブ C: のすべてのデータが失われます！',
          'システム保護機能によりフォーマットはブロックされました。',
          '',
        ]);
        break;
      }

      case 'exit': {
        onClose({ stopPropagation: () => {} } as React.MouseEvent);
        break;
      }

      // Windowsアプリの起動コマンド
      case 'calc':
      case 'calc.exe':
      case 'notepad':
      case 'notepad.exe':
      case 'paint':
      case 'mspaint':
      case 'mspaint.exe':
      case 'ie':
      case 'iexplore':
      case 'iexplore.exe':
      case 'explorer':
      case 'clock':
      case 'media':
      case 'pomodoro':
      case 'sticky':
      case 'powertoys':
      case 'calendar':
      case 'bsod':
      case 'fatal':
      case 'fatal.exe': {
        const appMap: Record<string, TargetAppName> = {
          calc: 'calc',
          'calc.exe': 'calc',
          notepad: 'notepad',
          'notepad.exe': 'notepad',
          paint: 'paint',
          mspaint: 'paint',
          'mspaint.exe': 'paint',
          ie: 'ie',
          iexplore: 'ie',
          'iexplore.exe': 'ie',
          explorer: 'explorer',
          clock: 'clock',
          media: 'media',
          pomodoro: 'pomodoro',
          sticky: 'sticky',
          powertoys: 'powertoys',
          calendar: 'calendar',
          bsod: 'bsod',
          fatal: 'bsod',
          'fatal.exe': 'bsod',
          defrag: 'defrag', 'defrag.exe': 'defrag',
        };
        const targetApp = appMap[cmd];
        appendLines([promptLine, `${cmd.toUpperCase()} を起動しています...`, '']);
        if (onOpenApp && targetApp) {
          onOpenApp(targetApp);
        }
        break;
      }

      default: {
        // カレントディレクトリ内の .exe ファイル実行チェック
        const entries = VIRTUAL_FS[currentDir] || [];
        const exeMatch = entries.find(
          (e) =>
            e.type === 'file' &&
            (e.name.toLowerCase() === cmd || e.name.toLowerCase() === `${cmd}.exe`)
        );
        if (exeMatch && exeMatch.execApp && onOpenApp) {
          appendLines([promptLine, `${exeMatch.name} を実行しています...`, '']);
          onOpenApp(exeMatch.execApp);
        } else {
          appendLines([promptLine, 'コマンドまたはファイル名が違います', '']);
        }
        break;
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      executeCommand(input);
      setInput('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const nextIdx = historyIndex === -1 ? cmdHistory.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIdx);
      setInput(cmdHistory[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex === -1) return;
      if (historyIndex >= cmdHistory.length - 1) {
        setHistoryIndex(-1);
        setInput('');
      } else {
        const nextIdx = historyIndex + 1;
        setHistoryIndex(nextIdx);
        setInput(cmdHistory[nextIdx]);
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const parts = input.split(' ');
      if (parts.length >= 2) {
        const partial = parts[parts.length - 1].toLowerCase();
        const entries = VIRTUAL_FS[currentDir] || [];
        const match = entries.find((item) => item.name.toLowerCase().startsWith(partial));
        if (match) {
          parts[parts.length - 1] = match.name;
          setInput(parts.join(' '));
        }
      }
    }
  };

  return (
    <div
      onClick={() => {
        onFocus();
        if (isMatrixMode) {
          setIsMatrixMode(false);
        }
        inputRef.current?.focus();
      }}
      className={`${
        isMaximized ? 'w-full h-full' : 'w-[540px] h-[380px]'
      } win98-border p-[2px] flex flex-col bg-[#c0c0c0] shadow-md ${zIndexClass}`}
    >
      {/* タイトルバー */}
      <div
        onDoubleClick={onMaximize}
        className={`flex justify-between items-center px-1 py-[2px] handle cursor-move ${titleBarClass}`}
      >
        <div className="flex items-center gap-1">
          <img src="https://win98icons.alexmeub.com/icons/png/console_prompt-0.png" className="w-4 h-4" alt="icon" />
          <span className="font-bold text-xs tracking-wider">MS-DOS プロンプト</span>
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

      {/* MS-DOS ツールバー */}
      <div className="flex items-center justify-between px-2 py-1 text-[11px] text-black border-b border-[#808080] shadow-[0_1px_0_#fff]">
        <div className="flex gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              executeCommand('help');
            }}
            className="win98-border px-2 py-0.5 cursor-pointer"
          >
            HELP
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              executeCommand('dir');
            }}
            className="win98-border px-2 py-0.5 cursor-pointer"
          >
            DIR
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLines([]);
            }}
            className="win98-border px-2 py-0.5 cursor-pointer"
          >
            CLS
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              executeCommand(fgColor === '#00ff00' ? 'color 07' : 'color 0a');
            }}
            className="win98-border px-2 py-0.5 cursor-pointer"
          >
            緑文字切替
          </button>
        </div>
        <span className="font-mono text-[10px] text-gray-700">80x25 MS-DOS</span>
      </div>

      {/* ターミナル表示画面 */}
      <div
        style={{
          backgroundColor: isMatrixMode ? '#000000' : bgColor,
          color: isMatrixMode ? '#00ff00' : fgColor,
          fontFamily: "'Courier New', Consolas, monospace",
        }}
        className="flex-1 win98-inset m-1 p-2 overflow-y-auto text-xs leading-snug cursor-text select-text"
      >
        {isMatrixMode ? (
          <div
            onKeyDown={() => setIsMatrixMode(false)}
            tabIndex={0}
            className="h-full flex flex-col justify-between font-mono text-xs overflow-hidden outline-none"
          >
            <div className="space-y-0.5">
              {matrixRows.map((row, i) => (
                <div key={i} className="whitespace-pre">
                  {row}
                </div>
              ))}
            </div>
            <div className="bg-[#003300] text-[#00ff00] px-2 py-0.5 text-center font-bold">
              [ 画面クリックまたはキー入力でプロンプトへ戻ります ]
            </div>
          </div>
        ) : (
          <>
            {lines.map((line, idx) => (
              <div key={idx} className="whitespace-pre-wrap break-all min-h-[16px]">
                {line}
              </div>
            ))}

            {/* 入力プロンプト行 */}
            <div className="flex items-center">
              <span className="whitespace-pre flex-shrink-0">{currentDir}&gt;</span>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                spellCheck={false}
                autoComplete="off"
                autoFocus
                style={{ color: fgColor }}
                className="flex-1 bg-transparent border-none outline-none font-mono text-xs caret-current"
              />
            </div>
            <div ref={bottomRef} />
          </>
        )}
      </div>
    </div>
  );
}