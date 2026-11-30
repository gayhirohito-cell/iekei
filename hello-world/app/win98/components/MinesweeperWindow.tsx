'use client';

import React, { useState, useEffect, useCallback } from 'react';

type Props = {
  onClose: (e: React.MouseEvent) => void;
  onFocus: () => void;
  zIndexClass: string;
  titleBarClass: string;
  onMinimize?: (e: React.MouseEvent) => void;
};

type DifficultyKey = 'beginner' | 'intermediate' | 'expert';

type DifficultyConfig = {
  label: string;
  rows: number;
  cols: number;
  mines: number;
  cellSize: number;
};

const DIFFICULTIES: Record<DifficultyKey, DifficultyConfig> = {
  beginner: { label: '初級', rows: 9, cols: 9, mines: 10, cellSize: 22 },
  intermediate: { label: '中級', rows: 16, cols: 16, mines: 40, cellSize: 20 },
  expert: { label: '上級', rows: 16, cols: 30, mines: 99, cellSize: 20 },
};

type CellState = {
  row: number;
  col: number;
  isMine: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  adjacentMines: number;
  isExploded?: boolean;
  isWrongFlag?: boolean;
};

type GameStatus = 'idle' | 'playing' | 'won' | 'lost';

type BestTimes = Record<DifficultyKey, number>;

const DEFAULT_BEST_TIMES: BestTimes = {
  beginner: 999,
  intermediate: 999,
  expert: 999,
};

const NUMBER_COLORS: Record<number, string> = {
  1: '#0000ff',
  2: '#008000',
  3: '#ff0000',
  4: '#000080',
  5: '#800000',
  6: '#008080',
  7: '#000000',
  8: '#808080',
};

// 空の盤面を生成
const createEmptyBoard = (rows: number, cols: number): CellState[][] => {
  return Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => ({
      row: r,
      col: c,
      isMine: false,
      isRevealed: false,
      isFlagged: false,
      adjacentMines: 0,
    }))
  );
};

// 最初のクリック位置とその周囲を避けて地雷を配置
const populateMines = (
  baseBoard: CellState[][],
  rows: number,
  cols: number,
  mineCount: number,
  safeRow: number,
  safeCol: number
): CellState[][] => {
  const board = baseBoard.map((row) => row.map((cell) => ({ ...cell })));
  const candidates: [number, number][] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (Math.abs(r - safeRow) <= 1 && Math.abs(c - safeCol) <= 1) continue;
      candidates.push([r, c]);
    }
  }

  // フィッシャー–イェーツのシャッフル
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }

  for (let i = 0; i < Math.min(mineCount, candidates.length); i++) {
    const [mr, mc] = candidates[i];
    board[mr][mc].isMine = true;
  }

  // 周囲の地雷数を計算
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (board[r][c].isMine) continue;
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && board[nr][nc].isMine) {
            count++;
          }
        }
      }
      board[r][c].adjacentMines = count;
    }
  }

  return board;
};

// 7セグ風3桁デジタル表示
function LedCounter({ value }: { value: number }) {
  const clamped = Math.max(-99, Math.min(999, value));
  const formatted =
    clamped < 0
      ? `-${String(Math.abs(clamped)).padStart(2, '0')}`
      : String(clamped).padStart(3, '0');

  return (
    <div className="bg-black text-[#ff0000] font-mono font-extrabold text-lg leading-none px-1.5 py-1 win98-inset tracking-wider select-none">
      {formatted}
    </div>
  );
}

// Win98風ドット絵アイコン群
function SmileyFace({ status, isPressing }: { status: GameStatus; isPressing: boolean }) {
  return (
    <svg viewBox="0 0 16 16" className="w-4 h-4">
      <circle cx="8" cy="8" r="7" fill="#ffff00" stroke="#000000" strokeWidth="1" />
      {status === 'lost' ? (
        <>
          <path d="M4.5 5.5 L6.5 7.5 M6.5 5.5 L4.5 7.5" stroke="#000" strokeWidth="1" />
          <path d="M9.5 5.5 L11.5 7.5 M11.5 5.5 L9.5 7.5" stroke="#000" strokeWidth="1" />
          <path d="M5 11.5 Q8 9 11 11.5" fill="none" stroke="#000" strokeWidth="1.2" />
        </>
      ) : status === 'won' ? (
        <>
          <rect x="3.5" y="5" width="4" height="2.5" fill="#000" />
          <rect x="8.5" y="5" width="4" height="2.5" fill="#000" />
          <line x1="7.5" y1="6" x2="8.5" y2="6" stroke="#000" strokeWidth="1" />
          <line x1="2" y1="5.5" x2="3.5" y2="6" stroke="#000" strokeWidth="1" />
          <line x1="12.5" y1="6" x2="14" y2="5.5" stroke="#000" strokeWidth="1" />
          <path d="M5 10 Q8 13 11 10" fill="none" stroke="#000" strokeWidth="1.2" />
        </>
      ) : isPressing ? (
        <>
          <circle cx="5.5" cy="6" r="1.2" fill="#000" />
          <circle cx="10.5" cy="6" r="1.2" fill="#000" />
          <circle cx="8" cy="10.5" r="1.6" fill="none" stroke="#000" strokeWidth="1.1" />
        </>
      ) : (
        <>
          <rect x="5" y="5.5" width="1.5" height="1.5" fill="#000" />
          <rect x="9.5" y="5.5" width="1.5" height="1.5" fill="#000" />
          <path d="M5 10 Q8 12.8 11 10" fill="none" stroke="#000" strokeWidth="1.2" />
        </>
      )}
    </svg>
  );
}

function FlagIcon() {
  return (
    <svg viewBox="0 0 16 16" className="w-3.5 h-3.5">
      <polygon points="8,2 3,5 8,8" fill="#ff0000" />
      <rect x="7.5" y="2" width="1.3" height="10" fill="#000000" />
      <rect x="4" y="12" width="8" height="2" fill="#000000" />
    </svg>
  );
}

function MineIcon({ wrong = false }: { wrong?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" className="w-3.5 h-3.5">
      <line x1="8" y1="1.5" x2="8" y2="14.5" stroke="#000" strokeWidth="1.4" />
      <line x1="1.5" y1="8" x2="14.5" y2="8" stroke="#000" strokeWidth="1.4" />
      <line x1="3.5" y1="3.5" x2="12.5" y2="12.5" stroke="#000" strokeWidth="1.3" />
      <line x1="12.5" y1="3.5" x2="3.5" y2="12.5" stroke="#000" strokeWidth="1.3" />
      <circle cx="8" cy="8" r="4.3" fill="#000" />
      <rect x="6" y="6" width="1.8" height="1.8" fill="#ffffff" />
      {wrong && (
        <>
          <line x1="2" y1="2" x2="14" y2="14" stroke="#ff0000" strokeWidth="2" />
          <line x1="14" y1="2" x2="2" y2="14" stroke="#ff0000" strokeWidth="2" />
        </>
      )}
    </svg>
  );
}

export default function MinesweeperWindow({
  onClose,
  onFocus,
  zIndexClass,
  titleBarClass,
  onMinimize,
}: Props) {
  const [difficulty, setDifficulty] = useState<DifficultyKey>('beginner');
  const [board, setBoard] = useState<CellState[][]>(() =>
    createEmptyBoard(DIFFICULTIES.beginner.rows, DIFFICULTIES.beginner.cols)
  );
  const [status, setStatus] = useState<GameStatus>('idle');
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [isPressingCell, setIsPressingCell] = useState<boolean>(false);
  const [activeMenu, setActiveMenu] = useState<'game' | 'help' | null>(null);
  const [showBestTimes, setShowBestTimes] = useState<boolean>(false);
  const [bestTimes, setBestTimes] = useState<BestTimes>(DEFAULT_BEST_TIMES);

  const config = DIFFICULTIES[difficulty];

  // ベストタイム読み込み
  useEffect(() => {
    try {
      const saved = localStorage.getItem('win98_minesweeper_best');
      if (saved) {
        const parsed = JSON.parse(saved);
        setBestTimes({
          beginner: Number(parsed.beginner) || 999,
          intermediate: Number(parsed.intermediate) || 999,
          expert: Number(parsed.expert) || 999,
        });
      }
    } catch {
      // 読み込み失敗時はデフォルト値を使用
    }
  }, []);

  // ゲームリセット
  const resetGame = useCallback((nextDiff: DifficultyKey) => {
    const target = DIFFICULTIES[nextDiff];
    setDifficulty(nextDiff);
    setBoard(createEmptyBoard(target.rows, target.cols));
    setStatus('idle');
    setElapsedSeconds(0);
    setIsPressingCell(false);
    setActiveMenu(null);
  }, []);

  // 経過時間タイマー
  useEffect(() => {
    if (status !== 'playing') return;
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => (prev < 999 ? prev + 1 : 999));
    }, 1000);
    return () => clearInterval(timer);
  }, [status]);

  // 勝利判定・処理
  const evaluateBoardState = (
    nextBoard: CellState[][],
    currentDiff: DifficultyKey,
    currentTime: number
  ): GameStatus => {
    const cfg = DIFFICULTIES[currentDiff];
    let revealedSafeCells = 0;
    const totalSafeCells = cfg.rows * cfg.cols - cfg.mines;

    for (let r = 0; r < cfg.rows; r++) {
      for (let c = 0; c < cfg.cols; c++) {
        if (!nextBoard[r][c].isMine && nextBoard[r][c].isRevealed) {
          revealedSafeCells++;
        }
      }
    }

    if (revealedSafeCells === totalSafeCells) {
      // 残りの地雷に自動で旗を立てる
      for (let r = 0; r < cfg.rows; r++) {
        for (let c = 0; c < cfg.cols; c++) {
          if (nextBoard[r][c].isMine) {
            nextBoard[r][c].isFlagged = true;
          }
        }
      }

      const finalTime = Math.max(1, currentTime);
      setBestTimes((prev) => {
        if (finalTime < prev[currentDiff]) {
          const updated = { ...prev, [currentDiff]: finalTime };
          try {
            localStorage.setItem('win98_minesweeper_best', JSON.stringify(updated));
          } catch {
            // 無視
          }
          return updated;
        }
        return prev;
      });
      return 'won';
    }

    return 'playing';
  };

  // 敗北処理
  const triggerGameOver = (nextBoard: CellState[][], explodedRow: number, explodedCol: number) => {
    for (let r = 0; r < config.rows; r++) {
      for (let c = 0; c < config.cols; c++) {
        const cell = nextBoard[r][c];
        if (r === explodedRow && c === explodedCol) {
          cell.isRevealed = true;
          cell.isExploded = true;
        } else if (cell.isMine && !cell.isFlagged) {
          cell.isRevealed = true;
        } else if (!cell.isMine && cell.isFlagged) {
          cell.isWrongFlag = true;
        }
      }
    }
    setBoard(nextBoard);
    setStatus('lost');
  };

  // 再帰的（BFS）セル開放
  const floodReveal = (targetBoard: CellState[][], startR: number, startC: number) => {
    const queue: [number, number][] = [[startR, startC]];
    while (queue.length > 0) {
      const [r, c] = queue.shift()!;
      const cell = targetBoard[r][c];
      if (cell.isRevealed || cell.isFlagged) continue;

      cell.isRevealed = true;
      if (cell.adjacentMines === 0 && !cell.isMine) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < config.rows && nc >= 0 && nc < config.cols) {
              const neighbor = targetBoard[nr][nc];
              if (!neighbor.isRevealed && !neighbor.isFlagged && !neighbor.isMine) {
                queue.push([nr, nc]);
              }
            }
          }
        }
      }
    }
  };

  // 左クリック処理
  const handleCellClick = (r: number, c: number) => {
    onFocus();
    if (activeMenu) setActiveMenu(null);
    if (status === 'won' || status === 'lost') return;

    let workingBoard = board.map((row) => row.map((cell) => ({ ...cell })));
    let currentStatus = status;

    // 初回クリック時に地雷を配置
    if (currentStatus === 'idle') {
      workingBoard = populateMines(workingBoard, config.rows, config.cols, config.mines, r, c);
      currentStatus = 'playing';
      setElapsedSeconds(1);
    }

    const target = workingBoard[r][c];
    if (target.isFlagged) return;

    // すでに開いている数字マスをクリックした場合（周囲の旗数が一致していれば一括オープン）
    if (target.isRevealed && target.adjacentMines > 0) {
      let flagCount = 0;
      const neighbors: CellState[] = [];
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < config.rows && nc >= 0 && nc < config.cols) {
            const nCell = workingBoard[nr][nc];
            if (nCell.isFlagged) flagCount++;
            else if (!nCell.isRevealed) neighbors.push(nCell);
          }
        }
      }

      if (flagCount === target.adjacentMines && neighbors.length > 0) {
        for (const nCell of neighbors) {
          if (nCell.isMine) {
            triggerGameOver(workingBoard, nCell.row, nCell.col);
            return;
          }
          floodReveal(workingBoard, nCell.row, nCell.col);
        }
        const nextStatus = evaluateBoardState(workingBoard, difficulty, elapsedSeconds || 1);
        setBoard(workingBoard);
        setStatus(nextStatus);
      }
      return;
    }

    if (target.isRevealed) return;

    // 地雷を踏んだ場合
    if (target.isMine) {
      triggerGameOver(workingBoard, r, c);
      return;
    }

    floodReveal(workingBoard, r, c);
    const nextStatus = evaluateBoardState(workingBoard, difficulty, elapsedSeconds || 1);
    setBoard(workingBoard);
    setStatus(nextStatus);
  };

  // 右クリック（旗の切り替え）
  const handleCellRightClick = (e: React.MouseEvent, r: number, c: number) => {
    e.preventDefault();
    onFocus();
    if (activeMenu) setActiveMenu(null);
    if (status === 'won' || status === 'lost') return;

    const target = board[r][c];
    if (target.isRevealed) return;

    const nextBoard = board.map((row) => row.map((cell) => ({ ...cell })));
    nextBoard[r][c].isFlagged = !nextBoard[r][c].isFlagged;
    setBoard(nextBoard);
  };

  const flaggedCount = board.reduce(
    (sum, row) => sum + row.filter((cell) => cell.isFlagged).length,
    0
  );
  const remainingMines = config.mines - flaggedCount;

  const handleResetBestTimes = () => {
    setBestTimes(DEFAULT_BEST_TIMES);
    try {
      localStorage.setItem('win98_minesweeper_best', JSON.stringify(DEFAULT_BEST_TIMES));
    } catch {
      // 無視
    }
  };

  return (
    <div
      onClick={() => {
        onFocus();
        if (activeMenu) setActiveMenu(null);
      }}
      onMouseUp={() => setIsPressingCell(false)}
      className={`w-fit win98-border p-[2px] flex flex-col bg-[#c0c0c0] shadow-md relative select-none ${zIndexClass}`}
    >
      {/* タイトルバー */}
      <div className={`flex justify-between items-center px-1 py-[2px] handle cursor-move ${titleBarClass}`}>
        <div className="flex items-center gap-1">
          <img src="https://win98icons.alexmeub.com/icons/png/minesweeper-0.png" className="w-4 h-4" alt="icon" />
          <span className="font-bold text-xs tracking-wider">マインスイーパー</span>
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
      <div className="flex text-[11px] text-black px-1.5 py-[2px] gap-2 border-b border-[#808080] shadow-[0_1px_0_#fff] relative">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setActiveMenu(activeMenu === 'game' ? null : 'game');
          }}
          className={`px-1 cursor-pointer ${
            activeMenu === 'game' ? 'bg-[#000080] text-white' : 'hover:bg-[#000080] hover:text-white'
          }`}
        >
          ゲーム(<span className="underline">G</span>)
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setActiveMenu(activeMenu === 'help' ? null : 'help');
          }}
          className={`px-1 cursor-pointer ${
            activeMenu === 'help' ? 'bg-[#000080] text-white' : 'hover:bg-[#000080] hover:text-white'
          }`}
        >
          ヘルプ(<span className="underline">H</span>)
        </button>

        {/* ゲームメニュー */}
        {activeMenu === 'game' && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute top-full left-1 mt-[1px] w-[155px] win98-border bg-[#c0c0c0] p-[2px] z-50 shadow-md text-xs text-black"
          >
            <button
              type="button"
              onClick={() => resetGame(difficulty)}
              className="w-full text-left px-3 py-1 hover:bg-[#000080] hover:text-white"
            >
              新しいゲーム(N)
            </button>
            <div className="border-t border-[#808080] border-b border-b-white my-1"></div>
            {(['beginner', 'intermediate', 'expert'] as DifficultyKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => resetGame(key)}
                className="w-full text-left px-3 py-1 hover:bg-[#000080] hover:text-white flex justify-between"
              >
                <span>
                  {difficulty === key ? '✓ ' : '  '}
                  {DIFFICULTIES[key].label}
                </span>
                <span className="text-[10px] opacity-75">
                  {DIFFICULTIES[key].rows}x{DIFFICULTIES[key].cols}
                </span>
              </button>
            ))}
            <div className="border-t border-[#808080] border-b border-b-white my-1"></div>
            <button
              type="button"
              onClick={() => {
                setActiveMenu(null);
                setShowBestTimes(true);
              }}
              className="w-full text-left px-3 py-1 hover:bg-[#000080] hover:text-white"
            >
              ベストタイム(T)...
            </button>
            <div className="border-t border-[#808080] border-b border-b-white my-1"></div>
            <button
              type="button"
              onClick={onClose}
              className="w-full text-left px-3 py-1 hover:bg-[#000080] hover:text-white"
            >
              終了(X)
            </button>
          </div>
        )}

        {/* ヘルプメニュー */}
        {activeMenu === 'help' && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute top-full left-14 mt-[1px] w-[220px] win98-border bg-[#c0c0c0] p-2 z-50 shadow-md text-[11px] text-black leading-relaxed"
          >
            <div className="font-bold mb-1">遊び方:</div>
            <p>・左クリック：マスを開く</p>
            <p>・右クリック：地雷の旗を立てる</p>
            <p>・開いた数字をクリック：周囲の旗数が一致していれば残りを一括開放</p>
          </div>
        )}
      </div>

      {/* ゲーム盤面外枠 */}
      <div className="p-2 bg-[#c0c0c0] flex flex-col gap-2">
        {/* 上部ステータスバー（残弾数・リセットボタン・経過秒数） */}
        <div className="win98-inset px-2 py-1.5 flex items-center justify-between bg-[#c0c0c0]">
          <LedCounter value={remainingMines} />

          <button
            type="button"
            onClick={() => resetGame(difficulty)}
            title="新しいゲーム"
            className="w-7 h-7 win98-border active:win98-border-active flex items-center justify-center cursor-pointer"
          >
            <SmileyFace status={status} isPressing={isPressingCell} />
          </button>

          <LedCounter value={elapsedSeconds} />
        </div>

        {/* マインフィールドグリッド */}
        <div
          className="win98-inset bg-[#808080] p-[1px]"
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${config.cols}, ${config.cellSize}px)`,
            gridTemplateRows: `repeat(${config.rows}, ${config.cellSize}px)`,
          }}
        >
          {board.map((row) =>
            row.map((cell) => {
              const key = `${cell.row}-${cell.col}`;

              // 未開放セル（通常・旗・誤り旗）
              if (!cell.isRevealed) {
                return (
                  <button
                    key={key}
                    type="button"
                    onMouseDown={(e) => {
                      if (e.button === 0 && status !== 'won' && status !== 'lost' && !cell.isFlagged) {
                        setIsPressingCell(true);
                      }
                    }}
                    onClick={() => handleCellClick(cell.row, cell.col)}
                    onContextMenu={(e) => handleCellRightClick(e, cell.row, cell.col)}
                    className="win98-border flex items-center justify-center p-0 cursor-pointer focus:outline-none"
                  >
                    {cell.isWrongFlag ? <MineIcon wrong /> : cell.isFlagged ? <FlagIcon /> : null}
                  </button>
                );
              }

              // 開放済みセル
              return (
                <div
                  key={key}
                  onClick={() => handleCellClick(cell.row, cell.col)}
                  onContextMenu={(e) => e.preventDefault()}
                  style={{
                    backgroundColor: cell.isExploded ? '#ff0000' : '#c0c0c0',
                    color: cell.adjacentMines > 0 ? NUMBER_COLORS[cell.adjacentMines] : '#000000',
                  }}
                  className="border-r border-b border-[#808080] flex items-center justify-center font-mono font-extrabold text-xs leading-none"
                >
                  {cell.isMine ? (
                    <MineIcon />
                  ) : cell.adjacentMines > 0 ? (
                    cell.adjacentMines
                  ) : null}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ベストタイムダイアログ */}
      {showBestTimes && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute inset-0 bg-black/30 flex items-center justify-center p-3 z-50"
        >
          <div className="w-[240px] win98-border bg-[#c0c0c0] p-[2px] shadow-lg text-black">
            <div className="bg-gradient-to-r from-[#000080] to-[#1084d0] text-white px-1.5 py-0.5 text-xs font-bold flex justify-between items-center">
              <span>マインスイーパー ベストタイム</span>
              <button
                type="button"
                onClick={() => setShowBestTimes(false)}
                className="w-[14px] h-[14px] win98-border text-black flex items-center justify-center text-[10px]"
              >
                ×
              </button>
            </div>
            <div className="p-3 text-xs space-y-2">
              <div className="flex justify-between">
                <span>初級:</span>
                <span className="font-mono font-bold">{bestTimes.beginner} 秒</span>
              </div>
              <div className="flex justify-between">
                <span>中級:</span>
                <span className="font-mono font-bold">{bestTimes.intermediate} 秒</span>
              </div>
              <div className="flex justify-between">
                <span>上級:</span>
                <span className="font-mono font-bold">{bestTimes.expert} 秒</span>
              </div>
              <div className="pt-2 flex justify-between">
                <button
                  type="button"
                  onClick={handleResetBestTimes}
                  className="win98-border px-2.5 py-1 text-[11px] cursor-pointer"
                >
                  スコアのリセット
                </button>
                <button
                  type="button"
                  onClick={() => setShowBestTimes(false)}
                  className="win98-border px-4 py-1 font-bold cursor-pointer"
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}