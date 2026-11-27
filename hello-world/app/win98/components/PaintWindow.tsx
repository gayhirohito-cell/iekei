'use client';

import React, { useState, useEffect, useRef } from 'react';

// 親（デスクトップ）から受け取るデータの型
type PaintProps = {
  onClose: (e: React.MouseEvent) => void;
  onFocus: () => void;
  zIndexClass: string;
  titleBarClass: string;
};

export default function PaintWindow({ onClose, onFocus, zIndexClass, titleBarClass }: PaintProps) {
  // ペイント専用のStateとRef
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [paintColor, setPaintColor] = useState('#000000');

  // 開いた時にキャンバスを白く塗る初期化処理
  useEffect(() => {
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
    }
  }, []);

  // 描画の処理
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.beginPath();
      ctx.moveTo(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
      setIsDrawing(true);
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.lineTo(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
      ctx.strokeStyle = paintColor;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  };

  const stopDrawing = () => setIsDrawing(false);

  const clearCanvas = () => {
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx && canvasRef.current) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  };

  return (
    <div onClick={onFocus} className={`absolute top-[25%] left-[20%] w-[450px] win98-border p-[2px] flex flex-col ${zIndexClass}`}>
      {/* タイトルバー */}
      <div className={`flex justify-between items-center px-1 py-[2px] ${titleBarClass}`}>
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 bg-[url('https://win98icons.alexmeub.com/icons/png/paint_file-2.png')] bg-contain"></div>
          <span className="font-bold text-xs tracking-wider">無題 - ペイント</span>
        </div>
        <button onClick={onClose} className="w-[16px] h-[14px] win98-border text-black flex items-center justify-center font-bold pb-1" style={{fontSize: '10px'}}>×</button>
      </div>
      
      {/* アプリの中身 */}
      <div className="flex bg-[#c0c0c0]">
        {/* ツールバー（左側） */}
        <div className="w-12 border-r border-gray-400 flex flex-col items-center py-2 gap-2">
          <button onClick={clearCanvas} className="win98-border p-1 text-[10px] w-10 text-black leading-tight bg-[#d3d3d3] hover:bg-white">全消去</button>
          <div className="w-full h-[1px] bg-gray-500 my-1"></div>
          {/* カラーパレット */}
          {['#000000', '#ff0000', '#0000ff', '#00ff00', '#ffff00', '#ffffff'].map(color => (
            <div 
              key={color} 
              onClick={() => setPaintColor(color)}
              className={`w-6 h-6 border-2 cursor-pointer ${paintColor === color ? 'border-gray-800 win98-inset' : 'border-gray-400 win98-border'}`}
              style={{ backgroundColor: color }}
            ></div>
          ))}
        </div>
        
        {/* キャンバス領域 */}
        <div className="flex-grow p-1 bg-gray-400 overflow-hidden win98-inset m-1">
          <canvas 
            ref={canvasRef}
            width={380}
            height={260}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            className="bg-white border-2 border-dashed border-gray-400 cursor-crosshair"
          />
        </div>
      </div>
    </div>
  );
}