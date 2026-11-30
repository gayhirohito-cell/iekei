'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';

type PaintProps = {
  onClose: (e: React.MouseEvent) => void;
  onFocus: () => void;
  zIndexClass: string;
  titleBarClass: string;
  onMinimize?: (e: React.MouseEvent) => void;
  onMaximize?: (e: React.MouseEvent) => void;
  isMaximized?: boolean;
};

type ToolType = 'pencil' | 'brush' | 'eraser' | 'fill' | 'line' | 'rect' | 'ellipse';

// Windows 98 ペイント標準28色パレット
const WIN98_COLORS = [
  '#000000', '#808080', '#800000', '#808000', '#008000', '#008080', '#000080', '#800080', '#808040', '#004040', '#0080ff', '#004080', '#4000ff', '#804000',
  '#ffffff', '#c0c0c0', '#ff0000', '#ffff00', '#00ff00', '#00ffff', '#0000ff', '#ff00ff', '#ffff80', '#00ff80', '#80ffff', '#8080ff', '#ff0080', '#ff8040',
];

const CANVAS_WIDTH = 560;
const CANVAS_HEIGHT = 360;

export default function PaintWindow({
  onClose,
  onFocus,
  zIndexClass,
  titleBarClass,
  onMinimize,
  onMaximize,
  isMaximized = false,
}: PaintProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const snapshotRef = useRef<ImageData | null>(null);
  const startPosRef = useRef<{ x: number; y: number } | null>(null);

  const [tool, setTool] = useState<ToolType>('pencil');
  const [color, setColor] = useState<string>('#000000');
  const [bgColor, setBgColor] = useState<string>('#ffffff');
  const [brushSize, setBrushSize] = useState<number>(3);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);
  const [undoStack, setUndoStack] = useState<ImageData[]>([]);
  const [activeMenu, setActiveMenu] = useState<'file' | 'edit' | 'image' | null>(null);

  // キャンバス初期化（白背景）
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }, []);

  // Undo履歴を保存
  const pushUndoState = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const data = ctx.getImageData(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    setUndoStack((prev) => [...prev.slice(-14), data]);
  }, []);

  // 元に戻す
  const handleUndo = () => {
    setActiveMenu(null);
    if (undoStack.length === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const last = undoStack[undoStack.length - 1];
    ctx.putImageData(last, 0, 0);
    setUndoStack((prev) => prev.slice(0, -1));
  };

  // 全消去
  const handleClearCanvas = () => {
    setActiveMenu(null);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    pushUndoState();
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  };

  // PNG画像として保存（ダウンロード）
  const handleSaveImage = () => {
    setActiveMenu(null);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = 'untitled_win98.png';
    a.click();
  };

  // マウス座標をキャンバス内座標へ変換
  const getCanvasCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.floor(e.clientX - rect.left),
      y: Math.floor(e.clientY - rect.top),
    };
  };

  // HEXカラーをRGBA配列へ変換
  const hexToRgba = (hex: string): [number, number, number, number] => {
    const clean = hex.replace('#', '');
    const r = parseInt(clean.substring(0, 2), 16);
    const g = parseInt(clean.substring(2, 4), 16);
    const b = parseInt(clean.substring(4, 6), 16);
    return [r, g, b, 255];
  };

  // 塗りつぶし（フラッドフィル）
  const floodFill = (startX: number, startY: number, fillHex: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (startX < 0 || startX >= CANVAS_WIDTH || startY < 0 || startY >= CANVAS_HEIGHT) return;

    const imageData = ctx.getImageData(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    const data = imageData.data;
    const startIdx = (startY * CANVAS_WIDTH + startX) * 4;

    const targetR = data[startIdx];
    const targetG = data[startIdx + 1];
    const targetB = data[startIdx + 2];
    const targetA = data[startIdx + 3];

    const [fillR, fillG, fillB, fillA] = hexToRgba(fillHex);

    if (targetR === fillR && targetG === fillG && targetB === fillB && targetA === fillA) {
      return;
    }

    const matchesTarget = (idx: number) =>
      data[idx] === targetR &&
      data[idx + 1] === targetG &&
      data[idx + 2] === targetB &&
      data[idx + 3] === targetA;

    const stack: [number, number][] = [[startX, startY]];
    const visited = new Uint8Array(CANVAS_WIDTH * CANVAS_HEIGHT);

    while (stack.length > 0) {
      const [x, y] = stack.pop()!;
      const flatIdx = y * CANVAS_WIDTH + x;
      if (visited[flatIdx]) continue;

      const pixelIdx = flatIdx * 4;
      if (!matchesTarget(pixelIdx)) continue;

      visited[flatIdx] = 1;
      data[pixelIdx] = fillR;
      data[pixelIdx + 1] = fillG;
      data[pixelIdx + 2] = fillB;
      data[pixelIdx + 3] = fillA;

      if (x > 0) stack.push([x - 1, y]);
      if (x < CANVAS_WIDTH - 1) stack.push([x + 1, y]);
      if (y > 0) stack.push([x, y - 1]);
      if (y < CANVAS_HEIGHT - 1) stack.push([x, y + 1]);
    }

    ctx.putImageData(imageData, 0, 0);
  };

  // 図形描画ヘルパー
  const drawShape = (
    ctx: CanvasRenderingContext2D,
    shapeTool: ToolType,
    startX: number,
    startY: number,
    endX: number,
    endY: number
  ) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (shapeTool === 'line') {
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.stroke();
    } else if (shapeTool === 'rect') {
      ctx.strokeRect(startX, startY, endX - startX, endY - startY);
    } else if (shapeTool === 'ellipse') {
      const rx = Math.abs(endX - startX) / 2;
      const ry = Math.abs(endY - startY) / 2;
      const cx = Math.min(startX, endX) + rx;
      const cy = Math.min(startY, endY) + ry;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    onFocus();
    if (activeMenu) setActiveMenu(null);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCanvasCoords(e);
    pushUndoState();

    if (tool === 'fill') {
      floodFill(x, y, color);
      return;
    }

    setIsDrawing(true);
    startPosRef.current = { x, y };

    if (tool === 'line' || tool === 'rect' || tool === 'ellipse') {
      snapshotRef.current = ctx.getImageData(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      return;
    }

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (tool === 'eraser') {
      ctx.strokeStyle = bgColor;
      ctx.lineWidth = Math.max(8, brushSize * 3);
    } else if (tool === 'pencil') {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
    } else {
      ctx.strokeStyle = color;
      ctx.lineWidth = brushSize;
    }

    ctx.lineTo(x + 0.1, y + 0.1);
    ctx.stroke();
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { x, y } = getCanvasCoords(e);
    setCursorPos({ x, y });

    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if ((tool === 'line' || tool === 'rect' || tool === 'ellipse') && snapshotRef.current && startPosRef.current) {
      ctx.putImageData(snapshotRef.current, 0, 0);
      drawShape(ctx, tool, startPosRef.current.x, startPosRef.current.y, x, y);
      return;
    }

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleMouseUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    startPosRef.current = null;
    snapshotRef.current = null;
  };

  const toolsList: { id: ToolType; label: string; symbol: string }[] = [
    { id: 'pencil', label: '鉛筆', symbol: 'PEN' },
    { id: 'brush', label: 'ブラシ', symbol: 'BRS' },
    { id: 'eraser', label: '消しゴム', symbol: 'ERS' },
    { id: 'fill', label: '塗りつぶし', symbol: 'FILL' },
    { id: 'line', label: '直線', symbol: '/' },
    { id: 'rect', label: '四角形', symbol: '[ ]' },
    { id: 'ellipse', label: '楕円', symbol: '( )' },
  ];

  return (
    <div
      onClick={() => {
        onFocus();
        if (activeMenu) setActiveMenu(null);
      }}
      className={`${
        isMaximized ? 'w-full h-full' : 'w-[660px] h-[480px]'
      } win98-border p-[2px] flex flex-col bg-[#c0c0c0] shadow-md ${zIndexClass}`}
    >
      {/* タイトルバー */}
      <div
        onDoubleClick={onMaximize}
        className={`flex justify-between items-center px-1 py-[2px] handle cursor-move ${titleBarClass}`}
      >
        <div className="flex items-center gap-1">
          <img src="https://win98icons.alexmeub.com/icons/png/paint_file-2.png" className="w-4 h-4" alt="icon" />
          <span className="font-bold text-xs tracking-wider">無題 - ペイント</span>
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
            setActiveMenu(activeMenu === 'image' ? null : 'image');
          }}
          className={`px-1 cursor-pointer ${
            activeMenu === 'image' ? 'bg-[#000080] text-white' : 'hover:bg-[#000080] hover:text-white'
          }`}
        >
          <span className="underline">I</span>mage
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
              onClick={handleClearCanvas}
              className="w-full text-left px-3 py-1 hover:bg-[#000080] hover:text-white"
            >
              新規作成(N)
            </button>
            <button
              type="button"
              onClick={handleSaveImage}
              className="w-full text-left px-3 py-1 hover:bg-[#000080] hover:text-white"
            >
              PNG画像として保存(S)...
            </button>
            <div className="border-t border-[#808080] border-b border-b-white my-1"></div>
            <button
              type="button"
              onClick={onClose}
              className="w-full text-left px-3 py-1 hover:bg-[#000080] hover:text-white"
            >
              ペイントの終了(X)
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
              onClick={handleUndo}
              disabled={undoStack.length === 0}
              className={`w-full text-left px-3 py-1 ${
                undoStack.length === 0 ? 'text-gray-500' : 'hover:bg-[#000080] hover:text-white'
              }`}
            >
              元に戻す(U) ({undoStack.length})
            </button>
          </div>
        )}

        {/* Image ドロップダウン */}
        {activeMenu === 'image' && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute top-full left-20 mt-[1px] w-[160px] win98-border bg-[#c0c0c0] p-[2px] z-50 shadow-md text-xs text-black"
          >
            <button
              type="button"
              onClick={handleClearCanvas}
              className="w-full text-left px-3 py-1 hover:bg-[#000080] hover:text-white"
            >
              キャンバスのクリア(C)
            </button>
          </div>
        )}
      </div>

      {/* メイン作業エリア（左ツールボックス + 中央キャンバス） */}
      <div className="flex-1 flex overflow-hidden p-1 gap-1.5">
        {/* 左サイドツールボックス */}
        <div className="w-[62px] flex flex-col items-center gap-2 flex-shrink-0">
          <div className="grid grid-cols-2 gap-1 w-full">
            {toolsList.map((t) => (
              <button
                key={t.id}
                type="button"
                title={t.label}
                onClick={() => setTool(t.id)}
                className={`h-7 text-[10px] font-mono font-bold text-black flex items-center justify-center ${
                  tool === t.id ? 'win98-border-active bg-[#e0e0e0]' : 'win98-border'
                }`}
              >
                {t.symbol}
              </button>
            ))}
          </div>

          {/* 線の太さセレクタ */}
          <div className="w-full win98-inset p-1 flex flex-col gap-1 bg-white">
            <span className="text-[9px] text-center text-gray-600 font-mono">SIZE</span>
            {[1, 3, 6, 10].map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setBrushSize(sz)}
                className={`w-full h-4 flex items-center justify-center px-1 ${
                  brushSize === sz ? 'bg-[#000080]' : 'hover:bg-gray-200'
                }`}
              >
                <div
                  style={{ height: `${Math.min(sz, 8)}px` }}
                  className={`w-full ${brushSize === sz ? 'bg-white' : 'bg-black'}`}
                />
              </button>
            ))}
          </div>

          {/* クイック操作ボタン */}
          <button
            type="button"
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            className={`w-full win98-border py-1 text-[10px] font-bold ${
              undoStack.length === 0 ? 'text-gray-400' : 'text-black'
            }`}
          >
            戻す
          </button>
          <button
            type="button"
            onClick={handleSaveImage}
            className="w-full win98-border py-1 text-[10px] font-bold text-black"
          >
            保存
          </button>
        </div>

        {/* キャンバス領域（グレー背景のワークスペース） */}
        <div className="flex-1 bg-[#808080] win98-inset p-2 overflow-auto">
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={() => {
              handleMouseUp();
              setCursorPos(null);
            }}
            className="bg-white cursor-crosshair block shadow-sm"
          />
        </div>
      </div>

      {/* 下部カラーパレット */}
      <div className="px-2 py-1.5 border-t border-[#808080] shadow-[0_1px_0_#fff] flex items-center gap-2">
        {/* 現在の前景色 / 背景色ボックス */}
        <div className="w-8 h-8 win98-inset relative bg-[#c0c0c0] flex-shrink-0">
          <div
            style={{ backgroundColor: bgColor }}
            title="背景色（右クリックで変更）"
            className="w-4 h-4 border border-gray-600 absolute bottom-1 right-1"
          />
          <div
            style={{ backgroundColor: color }}
            title="前景色（左クリックで変更）"
            className="w-4 h-4 border border-gray-800 absolute top-1 left-1"
          />
        </div>

        {/* 28色パレット */}
        <div className="grid grid-cols-14 gap-[2px]">
          {WIN98_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              onContextMenu={(e) => {
                e.preventDefault();
                setBgColor(c);
              }}
              style={{ backgroundColor: c }}
              title={`左クリック: 描画色 / 右クリック: 背景色 (${c})`}
              className="w-4 h-4 win98-inset cursor-pointer"
            />
          ))}
        </div>
      </div>

      {/* ステータスバー */}
      <div className="h-5 px-2 flex items-center justify-between text-[11px] text-black border-t border-white">
        <span>左クリックで描画色、右クリックで背景色を変更できます</span>
        <span className="font-mono">
          {cursorPos ? `${cursorPos.x}, ${cursorPos.y}px` : ''} ({CANVAS_WIDTH}x{CANVAS_HEIGHT})
        </span>
      </div>
    </div>
  );
}