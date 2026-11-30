'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

type Props = {
  onClose: (e: React.MouseEvent) => void;
  onFocus: () => void;
  zIndexClass: string;
  titleBarClass: string;
  onMinimize?: (e: React.MouseEvent) => void;
  onMaximize?: (e: React.MouseEvent) => void;
  isMaximized?: boolean;
};

type PresetId = 'none' | 'psvita' | 'heiseiVhs' | 'garakei' | 'win98_256';
type StampStyle = 'none' | 'heiseiOrange' | 'vitaWhite';
type ExportFormat = 'image/png' | 'image/jpeg' | 'image/webp';

type FilterParams = {
  pixelScale: number;     // 1(原寸) 〜 10(低画素)
  chromaShift: number;    // 0 〜 12 (RGB色ズレ)
  noiseAmount: number;    // 0 〜 70 (ノイズ量)
  scanlines: number;      // 0 〜 70 (走査線の濃さ%)
  contrast: number;       // 60 〜 160 (%)
  saturation: number;     // 0 〜 180 (%)
  tintMode: 'none' | 'vitaCool' | 'heiseiWarm' | 'retro256';
  stampStyle: StampStyle;
  stampText: string;
};

const PRESETS: Record<PresetId, { label: string; description: string; params: FilterParams }> = {
  none: {
    label: 'オリジナル（加工なし）',
    description: '元の画像のままリサイズや形式変換を行います。',
    params: {
      pixelScale: 1,
      chromaShift: 0,
      noiseAmount: 0,
      scanlines: 0,
      contrast: 100,
      saturation: 100,
      tintMode: 'none',
      stampStyle: 'none',
      stampText: "'98 11 30",
    },
  },
  psvita: {
    label: 'PS Vita カメラ風',
    description: 'VGA低解像度の甘い輪郭・青白いホワイトバランス・独特のデジタルノイズを再現します。',
    params: {
      pixelScale: 3,
      chromaShift: 2,
      noiseAmount: 24,
      scanlines: 0,
      contrast: 112,
      saturation: 84,
      tintMode: 'vitaCool',
      stampStyle: 'vitaWhite',
      stampText: '2012/04/15 16:42',
    },
  },
  heiseiVhs: {
    label: '平成初期ビデオカメラ (VHS)',
    description: 'RGBの色ズレ・横走査線・暖色のにじみ・オレンジ色の日付スタンプを再現します。',
    params: {
      pixelScale: 3,
      chromaShift: 6,
      noiseAmount: 32,
      scanlines: 38,
      contrast: 118,
      saturation: 122,
      tintMode: 'heiseiWarm',
      stampStyle: 'heiseiOrange',
      stampText: "'98 11 30",
    },
  },
  garakei: {
    label: '初期ガラケー写メ風',
    description: '2000年代初頭のカメラ付き携帯のような粗いブロック感と高コントラスト表現です。',
    params: {
      pixelScale: 5,
      chromaShift: 3,
      noiseAmount: 28,
      scanlines: 12,
      contrast: 132,
      saturation: 90,
      tintMode: 'vitaCool',
      stampStyle: 'heiseiOrange',
      stampText: "'02 08 19",
    },
  },
  win98_256: {
    label: 'Windows 98 (256色ディザ)',
    description: '90年代PCの256色表示モード特有のディザリング階調制限を再現します。',
    params: {
      pixelScale: 2,
      chromaShift: 0,
      noiseAmount: 8,
      scanlines: 0,
      contrast: 110,
      saturation: 105,
      tintMode: 'retro256',
      stampStyle: 'none',
      stampText: "'98 11 30",
    },
  },
};

// 4x4 ベイヤーディザリング行列（256色風減色用）
const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

// サンプル用の平成レトロ風景画像をCanvasで生成
const createSampleRetroCanvas = (): HTMLCanvasElement => {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 480;
  const ctx = c.getContext('2d')!;

  // 夕暮れ〜青空のグラデーション
  const sky = ctx.createLinearGradient(0, 0, 0, 320);
  sky.addColorStop(0, '#1e4fa3');
  sky.addColorStop(0.55, '#6aa6e8');
  sky.addColorStop(0.85, '#f6b26b');
  sky.addColorStop(1, '#ffd966');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 640, 320);

  // 太陽
  ctx.fillStyle = 'rgba(255, 248, 210, 0.9)';
  ctx.beginPath();
  ctx.arc(470, 215, 36, 0, Math.PI * 2);
  ctx.fill();

  // 遠景の山並み
  ctx.fillStyle = '#3b5978';
  ctx.beginPath();
  ctx.moveTo(0, 320);
  ctx.lineTo(0, 250);
  ctx.lineTo(130, 195);
  ctx.lineTo(270, 255);
  ctx.lineTo(410, 210);
  ctx.lineTo(560, 260);
  ctx.lineTo(640, 230);
  ctx.lineTo(640, 320);
  ctx.closePath();
  ctx.fill();

  // ビル群のシルエット
  const buildings = [
    { x: 30, w: 55, h: 110, color: '#243447' },
    { x: 95, w: 70, h: 145, color: '#1b2838' },
    { x: 180, w: 50, h: 95, color: '#2c3e50' },
    { x: 245, w: 80, h: 130, color: '#1f2d3d' },
    { x: 510, w: 65, h: 120, color: '#243447' },
    { x: 582, w: 48, h: 90, color: '#1b2838' },
  ];
  buildings.forEach((b) => {
    ctx.fillStyle = b.color;
    ctx.fillRect(b.x, 320 - b.h, b.w, b.h);
    // 窓明かり
    ctx.fillStyle = '#ffe599';
    for (let wy = 320 - b.h + 12; wy < 310; wy += 16) {
      for (let wx = b.x + 8; wx < b.x + b.w - 10; wx += 14) {
        if ((wx + wy) % 3 !== 0) {
          ctx.fillRect(wx, wy, 6, 8);
        }
      }
    }
  });

  // 海面・水面反射
  const sea = ctx.createLinearGradient(0, 320, 0, 480);
  sea.addColorStop(0, '#2a4d69');
  sea.addColorStop(1, '#102538');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 320, 640, 160);

  // 水面の光の反射
  ctx.fillStyle = 'rgba(255, 224, 130, 0.45)';
  for (let y = 326; y < 470; y += 9) {
    const spread = (y - 320) * 0.45;
    ctx.fillRect(470 - spread / 2, y, spread + 24, 3);
  }

  // 電柱と電線（平成ノスタルジー要素）
  ctx.strokeStyle = '#111822';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(155, 480);
  ctx.lineTo(155, 95);
  ctx.stroke();

  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(125, 120);
  ctx.lineTo(185, 120);
  ctx.moveTo(130, 145);
  ctx.lineTo(180, 145);
  ctx.stroke();

  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, 105);
  ctx.quadraticCurveTo(80, 135, 130, 120);
  ctx.quadraticCurveTo(360, 175, 640, 130);
  ctx.moveTo(0, 128);
  ctx.quadraticCurveTo(80, 158, 135, 145);
  ctx.quadraticCurveTo(360, 198, 640, 155);
  ctx.stroke();

  return c;
};

// 画像加工パイプライン（Canvasへ描画）
const renderProcessedCanvas = (
  source: CanvasImageSource,
  srcWidth: number,
  srcHeight: number,
  targetWidth: number,
  targetHeight: number,
  params: FilterParams
): HTMLCanvasElement => {
  const outCanvas = document.createElement('canvas');
  outCanvas.width = Math.max(1, targetWidth);
  outCanvas.height = Math.max(1, targetHeight);
  const outCtx = outCanvas.getContext('2d')!;

  // 1. ダウンサンプリング（画素の粗さ表現）
  const scale = Math.max(1, params.pixelScale);
  const smallW = Math.max(16, Math.round(outCanvas.width / scale));
  const smallH = Math.max(16, Math.round(outCanvas.height / scale));

  const workCanvas = document.createElement('canvas');
  workCanvas.width = smallW;
  workCanvas.height = smallH;
  const workCtx = workCanvas.getContext('2d')!;

  workCtx.filter = `contrast(${params.contrast}%) saturate(${params.saturation}%)`;
  workCtx.drawImage(source, 0, 0, srcWidth, srcHeight, 0, 0, smallW, smallH);
  workCtx.filter = 'none';

  // 2. ピクセル操作（色調・色収差・ノイズ・減色）
  const imgData = workCtx.getImageData(0, 0, smallW, smallH);
  const data = imgData.data;
  const orig = new Uint8ClampedArray(data);
  const shiftPx = Math.round(params.chromaShift / Math.max(1, scale * 0.6));

  for (let y = 0; y < smallH; y++) {
    // VHS風の横ラインゆらぎ
    const lineJitter =
      params.tintMode === 'heiseiWarm' && Math.random() < 0.08 ? (Math.random() > 0.5 ? 2 : -2) : 0;

    for (let x = 0; x < smallW; x++) {
      const idx = (y * smallW + x) * 4;

      // RGB色収差（Rを左へ、Bを右へずらす）
      const rx = Math.min(smallW - 1, Math.max(0, x - shiftPx + lineJitter));
      const gx = Math.min(smallW - 1, Math.max(0, x + lineJitter));
      const bx = Math.min(smallW - 1, Math.max(0, x + shiftPx + lineJitter));

      let r = orig[(y * smallW + rx) * 4];
      let g = orig[(y * smallW + gx) * 4 + 1];
      let b = orig[(y * smallW + bx) * 4 + 2];

      // 色調プリセット補正
      if (params.tintMode === 'vitaCool') {
        // PS Vita特有の青白さ＋シャドウ浮き
        r = r * 0.92 + 10;
        g = g * 0.98 + 12;
        b = b * 1.08 + 18;
      } else if (params.tintMode === 'heiseiWarm') {
        // 平成初期ビデオカメラ風の暖色転び＋黒浮き
        r = r * 1.08 + 12;
        g = g * 1.02 + 8;
        b = b * 0.88 + 6;
      }

      // ランダムノイズ付与
      if (params.noiseAmount > 0) {
        const n = (Math.random() - 0.5) * params.noiseAmount * 1.8;
        r += n;
        g += n;
        b += n;
      }

      // 256色ディザリング減色
      if (params.tintMode === 'retro256') {
        const threshold = (BAYER_4X4[y % 4][x % 4] / 16 - 0.5) * 42;
        r = Math.round(Math.min(255, Math.max(0, r + threshold)) / 36) * 36;
        g = Math.round(Math.min(255, Math.max(0, g + threshold)) / 36) * 36;
        b = Math.round(Math.min(255, Math.max(0, b + threshold)) / 85) * 85;
      }

      data[idx] = Math.min(255, Math.max(0, r));
      data[idx + 1] = Math.min(255, Math.max(0, g));
      data[idx + 2] = Math.min(255, Math.max(0, b));
      data[idx + 3] = 255;
    }
  }

  workCtx.putImageData(imgData, 0, 0);

  // 3. 出力サイズへ拡大描画（PS Vitaの甘い補間 vs ガラケー/256色のドット感）
  outCtx.imageSmoothingEnabled = params.tintMode === 'vitaCool' || params.pixelScale <= 2;
  outCtx.drawImage(workCanvas, 0, 0, smallW, smallH, 0, 0, outCanvas.width, outCanvas.height);

  // 4. 走査線（スキャンライン）エフェクト
  if (params.scanlines > 0) {
    const alpha = Math.min(0.75, params.scanlines / 100);
    outCtx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
    const step = Math.max(3, Math.round(outCanvas.height / 160));
    for (let y = 0; y < outCanvas.height; y += step) {
      outCtx.fillRect(0, y, outCanvas.width, Math.max(1, Math.floor(step / 2)));
    }
  }

  // 5. 平成日付タイムスタンプ印字
  if (params.stampStyle !== 'none' && params.stampText.trim()) {
    const fontSize = Math.max(14, Math.round(outCanvas.height * 0.048));
    outCtx.save();
    outCtx.font = `bold ${fontSize}px "Courier New", Consolas, monospace`;
    outCtx.textAlign = 'right';
    outCtx.textBaseline = 'bottom';

    const marginX = Math.round(outCanvas.width * 0.04);
    const marginY = Math.round(outCanvas.height * 0.045);
    const tx = outCanvas.width - marginX;
    const ty = outCanvas.height - marginY;

    if (params.stampStyle === 'heiseiOrange') {
      outCtx.shadowColor = 'rgba(255, 100, 0, 0.85)';
      outCtx.shadowBlur = Math.max(4, Math.round(fontSize * 0.35));
      outCtx.lineWidth = Math.max(2, Math.round(fontSize * 0.14));
      outCtx.strokeStyle = 'rgba(40, 15, 0, 0.85)';
      outCtx.strokeText(params.stampText, tx, ty);
      outCtx.fillStyle = '#ff8811';
      outCtx.fillText(params.stampText, tx, ty);
    } else {
      outCtx.lineWidth = Math.max(2, Math.round(fontSize * 0.12));
      outCtx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
      outCtx.strokeText(params.stampText, tx, ty);
      outCtx.fillStyle = '#f4f8ff';
      outCtx.fillText(params.stampText, tx, ty);
    }
    outCtx.restore();
  }

  return outCanvas;
};

export default function ImagingWindow({
  onClose,
  onFocus,
  zIndexClass,
  titleBarClass,
  onMinimize,
  onMaximize,
  isMaximized = false,
}: Props) {
  const [sourceCanvas, setSourceCanvas] = useState<HTMLCanvasElement | null>(null);
  const [fileName, setFileName] = useState<string>('sample_heisei.png');
  const [origSize, setOrigSize] = useState<{ w: number; h: number }>({ w: 640, h: 480 });

  // リサイズ設定
  const [outWidth, setOutWidth] = useState<number>(640);
  const [outHeight, setOutHeight] = useState<number>(480);
  const [keepAspect, setKeepAspect] = useState<boolean>(true);

  // 加工パラメータ
  const [selectedPreset, setSelectedPreset] = useState<PresetId>('psvita');
  const [params, setParams] = useState<FilterParams>(PRESETS.psvita.params);

  // 書き出し形式設定
  const [exportFormat, setExportFormat] = useState<ExportFormat>('image/jpeg');
  const [exportQuality, setExportQuality] = useState<number>(85);
  const [isDraggingFile, setIsDraggingFile] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string>('サンプル画像を読み込みました');

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // 初回マウント時にサンプル画像をセット
  useEffect(() => {
    const sample = createSampleRetroCanvas();
    setSourceCanvas(sample);
    setOrigSize({ w: sample.width, h: sample.height });
    setOutWidth(sample.width);
    setOutHeight(sample.height);
  }, []);

  // 画像ファイルの読み込み処理
  const loadImageFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      setStatusMsg('画像ファイルを選択してください');
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        // 極端に大きい画像は処理負荷軽減のため最大辺1400pxに正規化
        const maxSide = 1400;
        let w = img.naturalWidth;
        let h = img.naturalHeight;
        if (w > maxSide || h > maxSide) {
          const ratio = Math.min(maxSide / w, maxSide / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }

        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        c.getContext('2d')!.drawImage(img, 0, 0, w, h);

        setSourceCanvas(c);
        setFileName(file.name);
        setOrigSize({ w: img.naturalWidth, h: img.naturalHeight });
        setOutWidth(w);
        setOutHeight(h);
        setStatusMsg(`${file.name} (${img.naturalWidth}x${img.naturalHeight}) を読み込みました`);
      };
      img.src = ev.target?.result as string;
    };
    reader.readAsDataURL(file);
  }, []);

  // プレビュー描画更新
  useEffect(() => {
    if (!sourceCanvas || !previewCanvasRef.current) return;

    // プレビュー表示用は最大640px幅で高速レンダリング
    const previewMax = 640;
    const ratio = outWidth > previewMax ? previewMax / outWidth : 1;
    const pw = Math.max(16, Math.round(outWidth * ratio));
    const ph = Math.max(16, Math.round(outHeight * ratio));

    const processed = renderProcessedCanvas(
      sourceCanvas,
      sourceCanvas.width,
      sourceCanvas.height,
      pw,
      ph,
      params
    );

    const target = previewCanvasRef.current;
    target.width = processed.width;
    target.height = processed.height;
    target.getContext('2d')!.drawImage(processed, 0, 0);
  }, [sourceCanvas, outWidth, outHeight, params]);

  // プリセット適用
  const handleSelectPreset = (presetId: PresetId) => {
    setSelectedPreset(presetId);
    setParams({ ...PRESETS[presetId].params });
    setStatusMsg(`プリセット「${PRESETS[presetId].label}」を適用しました`);
  };

  // 幅・高さ変更（縦横比維持対応）
  const handleWidthChange = (raw: string) => {
    const val = Math.max(16, Math.min(3840, parseInt(raw, 10) || 16));
    setOutWidth(val);
    if (keepAspect && origSize.w > 0) {
      setOutHeight(Math.max(16, Math.round((val * origSize.h) / origSize.w)));
    }
  };

  const handleHeightChange = (raw: string) => {
    const val = Math.max(16, Math.min(3840, parseInt(raw, 10) || 16));
    setOutHeight(val);
    if (keepAspect && origSize.h > 0) {
      setOutWidth(Math.max(16, Math.round((val * origSize.w) / origSize.h)));
    }
  };

  // 加工・リサイズ済み画像をダウンロード保存
  const handleDownload = () => {
    if (!sourceCanvas) return;
    const finalCanvas = renderProcessedCanvas(
      sourceCanvas,
      sourceCanvas.width,
      sourceCanvas.height,
      outWidth,
      outHeight,
      params
    );

    const extMap: Record<ExportFormat, string> = {
      'image/png': 'png',
      'image/jpeg': 'jpg',
      'image/webp': 'webp',
    };
    const baseName = fileName.replace(/\.[^.]+$/, '') || 'image';
    const downloadName = `${baseName}_${selectedPreset}.${extMap[exportFormat]}`;

    const dataUrl = finalCanvas.toDataURL(exportFormat, exportQuality / 100);
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = downloadName;
    link.click();
    setStatusMsg(`${downloadName} (${outWidth}x${outHeight}) を保存しました`);
  };

  return (
    <div
      onClick={onFocus}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDraggingFile(true);
      }}
      onDragLeave={() => setIsDraggingFile(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDraggingFile(false);
        const file = e.dataTransfer.files?.[0];
        if (file) loadImageFile(file);
      }}
      className={`${
        isMaximized ? 'w-full h-full' : 'w-[720px] h-[490px]'
      } win98-border p-[2px] flex flex-col bg-[#c0c0c0] shadow-md relative select-none ${zIndexClass}`}
    >
      {/* タイトルバー */}
      <div
        onDoubleClick={onMaximize}
        className={`flex justify-between items-center px-1 py-[2px] handle cursor-move ${titleBarClass}`}
      >
        <div className="flex items-center gap-1">
          <img
            src="https://win98icons.alexmeub.com/icons/png/kodak_imaging-0.png"
            className="w-4 h-4"
            alt="icon"
          />
          <span className="font-bold text-xs tracking-wider">イメージング - {fileName}</span>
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

      {/* ツールバー */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 px-2 py-1 border-b border-[#808080] shadow-[0_1px_0_#fff] text-xs text-black">
        <div className="flex items-center gap-1.5">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) loadImageFile(file);
            }}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="win98-border px-2.5 py-0.5 font-bold cursor-pointer"
          >
            画像を開く...
          </button>
          <button
            type="button"
            onClick={() => {
              const sample = createSampleRetroCanvas();
              setSourceCanvas(sample);
              setFileName('sample_heisei.png');
              setOrigSize({ w: 640, h: 480 });
              setOutWidth(640);
              setOutHeight(480);
              setStatusMsg('サンプル画像を再生成しました');
            }}
            className="win98-border px-2 py-0.5 text-[11px] cursor-pointer"
          >
            サンプル画像
          </button>
        </div>

        <button
          type="button"
          onClick={handleDownload}
          className="win98-border px-3 py-0.5 font-bold bg-[#dfdfdf] cursor-pointer"
        >
          加工・変換して保存
        </button>
      </div>

      {/* メイン領域（左：プレビュー / 右：加工＆変換パネル） */}
      <div className="flex-1 flex flex-col sm:flex-row p-2 gap-2 overflow-hidden text-black">
        {/* 左ペイン：プレビューキャンバス */}
        <div className="flex-1 win98-inset bg-[#404040] p-2 flex flex-col items-center justify-center overflow-hidden relative">
          <canvas
            ref={previewCanvasRef}
            className="max-w-full max-h-full object-contain shadow-md border border-black"
          />
          {isDraggingFile && (
            <div className="absolute inset-2 border-2 border-dashed border-[#ffff00] bg-black/70 text-[#ffff00] font-bold text-xs flex items-center justify-center">
              ここに画像ファイルをドロップして読み込み
            </div>
          )}
        </div>

        {/* 右ペイン：プリセット・パラメータ・リサイズ＆形式変換 */}
        <div className="sm:w-[275px] flex flex-col gap-2 overflow-y-auto pr-0.5 text-xs flex-shrink-0">
          {/* 1. カメラ・時代プリセット */}
          <div className="win98-inset bg-[#efefef] p-2 space-y-1.5">
            <div className="font-bold text-[11px] border-b border-gray-400 pb-0.5">
              カメラ・時代エフェクトプリセット
            </div>
            <select
              value={selectedPreset}
              onChange={(e) => handleSelectPreset(e.target.value as PresetId)}
              className="w-full win98-inset bg-white px-1.5 py-1 text-xs font-bold outline-none"
            >
              {(Object.keys(PRESETS) as PresetId[]).map((key) => (
                <option key={key} value={key}>
                  {PRESETS[key].label}
                </option>
              ))}
            </select>
            <p className="text-[10px] text-gray-700 leading-snug">{PRESETS[selectedPreset].description}</p>
          </div>

          {/* 2. 詳細画質・レトロ調整 */}
          <div className="win98-inset bg-[#efefef] p-2 space-y-1.5 text-[11px]">
            <div className="font-bold border-b border-gray-400 pb-0.5">画質・レンズ微調整</div>

            <div className="flex items-center justify-between">
              <span>画素の粗さ: {params.pixelScale}x</span>
              <input
                type="range"
                min={1}
                max={10}
                value={params.pixelScale}
                onChange={(e) => setParams({ ...params, pixelScale: Number(e.target.value) })}
                className="w-28 accent-[#000080] cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between">
              <span>RGB色ズレ: {params.chromaShift}px</span>
              <input
                type="range"
                min={0}
                max={12}
                value={params.chromaShift}
                onChange={(e) => setParams({ ...params, chromaShift: Number(e.target.value) })}
                className="w-28 accent-[#000080] cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between">
              <span>デジタルノイズ: {params.noiseAmount}</span>
              <input
                type="range"
                min={0}
                max={70}
                value={params.noiseAmount}
                onChange={(e) => setParams({ ...params, noiseAmount: Number(e.target.value) })}
                className="w-28 accent-[#000080] cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between">
              <span>走査線: {params.scanlines}%</span>
              <input
                type="range"
                min={0}
                max={70}
                value={params.scanlines}
                onChange={(e) => setParams({ ...params, scanlines: Number(e.target.value) })}
                className="w-28 accent-[#000080] cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between">
              <span>コントラスト: {params.contrast}%</span>
              <input
                type="range"
                min={60}
                max={160}
                value={params.contrast}
                onChange={(e) => setParams({ ...params, contrast: Number(e.target.value) })}
                className="w-28 accent-[#000080] cursor-pointer"
              />
            </div>

            {/* 日付タイムスタンプ設定 */}
            <div className="pt-1 border-t border-gray-300 space-y-1">
              <div className="flex items-center justify-between">
                <span>日付スタンプ:</span>
                <select
                  value={params.stampStyle}
                  onChange={(e) => setParams({ ...params, stampStyle: e.target.value as StampStyle })}
                  className="win98-inset bg-white px-1 py-0.5 text-[11px] outline-none"
                >
                  <option value="none">なし</option>
                  <option value="heiseiOrange">平成オレンジ発光</option>
                  <option value="vitaWhite">白字デジタル</option>
                </select>
              </div>
              {params.stampStyle !== 'none' && (
                <input
                  type="text"
                  value={params.stampText}
                  onChange={(e) => setParams({ ...params, stampText: e.target.value })}
                  placeholder="'98 11 30"
                  className="w-full win98-inset bg-white px-1.5 py-0.5 font-mono text-[11px] outline-none"
                />
              )}
            </div>
          </div>

          {/* 3. リサイズ ＆ フォーマット変換 */}
          <div className="win98-inset bg-[#efefef] p-2 space-y-1.5 text-[11px]">
            <div className="flex justify-between items-center border-b border-gray-400 pb-0.5">
              <span className="font-bold">リサイズ ＆ 形式変換</span>
              <label className="flex items-center gap-1 cursor-pointer text-[10px]">
                <input
                  type="checkbox"
                  checked={keepAspect}
                  onChange={(e) => setKeepAspect(e.target.checked)}
                />
                <span>比率固定</span>
              </label>
            </div>

            <div className="flex items-center gap-1">
              <span>幅:</span>
              <input
                type="number"
                value={outWidth}
                onChange={(e) => handleWidthChange(e.target.value)}
                className="w-16 win98-inset bg-white px-1 py-0.5 font-mono text-[11px]"
              />
              <span>× 高さ:</span>
              <input
                type="number"
                value={outHeight}
                onChange={(e) => handleHeightChange(e.target.value)}
                className="w-16 win98-inset bg-white px-1 py-0.5 font-mono text-[11px]"
              />
              <button
                type="button"
                onClick={() => {
                  setOutWidth(640);
                  setOutHeight(480);
                }}
                title="PS Vita / VGAサイズ (640x480)"
                className="win98-border px-1.5 py-0.5 text-[10px] cursor-pointer"
              >
                VGA
              </button>
            </div>

            <div className="flex items-center justify-between pt-0.5">
              <span>保存形式:</span>
              <select
                value={exportFormat}
                onChange={(e) => setExportFormat(e.target.value as ExportFormat)}
                className="win98-inset bg-white px-1.5 py-0.5 text-[11px] font-bold outline-none"
              >
                <option value="image/jpeg">JPEG (.jpg)</option>
                <option value="image/png">PNG (.png)</option>
                <option value="image/webp">WebP (.webp)</option>
              </select>
            </div>

            {exportFormat !== 'image/png' && (
              <div className="flex items-center justify-between">
                <span>圧縮品質: {exportQuality}%</span>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={exportQuality}
                  onChange={(e) => setExportQuality(Number(e.target.value))}
                  className="w-28 accent-[#000080] cursor-pointer"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ステータスバー */}
      <div className="h-5 px-2 flex items-center justify-between text-[11px] text-black border-t border-white">
        <span className="truncate">{statusMsg}</span>
        <span className="font-mono flex-shrink-0 ml-2">
          出力: {outWidth}x{outHeight}px
        </span>
      </div>
    </div>
  );
}