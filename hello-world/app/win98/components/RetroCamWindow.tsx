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

type SourceMode = 'demo' | 'webcam' | 'videoFile';
type CamPresetId = 'psvita' | 'heiseiVhs' | 'garakei' | 'cctv98';

type CamPresetConfig = {
  label: string;
  resolutionW: number;
  resolutionH: number;
  targetFps: number;
  chromaShift: number;
  noiseAmount: number;
  scanlineAlpha: number;
  trackingJitter: boolean;
  tint: 'vitaCool' | 'heiseiWarm' | 'garakeiContrast' | 'nightGreen';
  osdStyle: 'vita' | 'vhs' | 'garakei' | 'cctv';
  defaultStamp: string;
};

const CAM_PRESETS: Record<CamPresetId, CamPresetConfig> = {
  psvita: {
    label: 'PS Vita カメラ (VGA 20fps)',
    resolutionW: 320,
    resolutionH: 240,
    targetFps: 20,
    chromaShift: 2,
    noiseAmount: 22,
    scanlineAlpha: 0,
    trackingJitter: false,
    tint: 'vitaCool',
    osdStyle: 'vita',
    defaultStamp: '2012/05/12',
  },
  heiseiVhs: {
    label: '平成初期ビデオカメラ (VHS/Hi8)',
    resolutionW: 320,
    resolutionH: 240,
    targetFps: 24,
    chromaShift: 5,
    noiseAmount: 28,
    scanlineAlpha: 0.34,
    trackingJitter: true,
    tint: 'heiseiWarm',
    osdStyle: 'vhs',
    defaultStamp: "'98 11 30",
  },
  garakei: {
    label: '初期ガラケー動画 (12fps 粗画質)',
    resolutionW: 176,
    resolutionH: 144,
    targetFps: 12,
    chromaShift: 3,
    noiseAmount: 26,
    scanlineAlpha: 0.12,
    trackingJitter: false,
    tint: 'garakeiContrast',
    osdStyle: 'garakei',
    defaultStamp: "'02 08 24",
  },
  cctv98: {
    label: '90年代 監視カメラ (10fps)',
    resolutionW: 256,
    resolutionH: 192,
    targetFps: 10,
    chromaShift: 1,
    noiseAmount: 36,
    scanlineAlpha: 0.42,
    trackingJitter: true,
    tint: 'nightGreen',
    osdStyle: 'cctv',
    defaultStamp: 'CAM-01 1998/11/30',
  },
};

// レトロカメラ風SVGアイコン
function RetroCamIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className}>
      <rect x="2" y="5" width="9" height="7" fill="#606060" stroke="#000000" strokeWidth="1" />
      <polygon points="11,6.5 15,4.5 15,12.5 11,10.5" fill="#808080" stroke="#000000" strokeWidth="1" />
      <rect x="3" y="2.5" width="6" height="2.5" fill="#a0a0a0" stroke="#000000" strokeWidth="1" />
      <circle cx="6.5" cy="8.5" r="2" fill="#00ffff" stroke="#000000" strokeWidth="0.8" />
      <circle cx="3.5" cy="6.5" r="0.8" fill="#ff0000" />
    </svg>
  );
}

// 動画フレームをアスペクト比を維持したまま中央クロップ（cover）で描画するヘルパー
const drawVideoCover = (
  ctx: CanvasRenderingContext2D,
  video: HTMLVideoElement,
  targetW: number,
  targetH: number
) => {
  const vw = video.videoWidth || targetW;
  const vh = video.videoHeight || targetH;
  const videoRatio = vw / vh;
  const targetRatio = targetW / targetH;

  let sx = 0;
  let sy = 0;
  let sw = vw;
  let sh = vh;

  if (videoRatio > targetRatio) {
    sw = vh * targetRatio;
    sx = (vw - sw) / 2;
  } else if (videoRatio < targetRatio) {
    sh = vw / targetRatio;
    sy = (vh - sh) / 2;
  }

  ctx.drawImage(video, sx, sy, sw, sh, 0, 0, targetW, targetH);
};

// 内蔵デモ映像（平成の夕方ロードムービー風アニメーション）をオフスクリーンCanvasに描画
const drawDemoFrame = (ctx: CanvasRenderingContext2D, w: number, h: number, tSec: number) => {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.62);
  sky.addColorStop(0, '#1e3c72');
  sky.addColorStop(0.5, '#6a85b6');
  sky.addColorStop(0.85, '#f09819');
  sky.addColorStop(1, '#ff5858');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h * 0.62);

  // 太陽
  const sunX = w * 0.68 + Math.sin(tSec * 0.25) * (w * 0.06);
  const sunY = h * 0.42;
  ctx.fillStyle = 'rgba(255, 245, 200, 0.92)';
  ctx.beginPath();
  ctx.arc(sunX, sunY, Math.max(12, h * 0.08), 0, Math.PI * 2);
  ctx.fill();

  // 遠くの山並み
  ctx.fillStyle = '#2c3e50';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.62);
  for (let x = 0; x <= w; x += Math.max(12, Math.floor(w / 14))) {
    const wave = Math.sin(x * 0.015 + tSec * 0.15) * (h * 0.08) + Math.cos(x * 0.03) * (h * 0.04);
    ctx.lineTo(x, h * 0.48 + wave);
  }
  ctx.lineTo(w, h * 0.62);
  ctx.closePath();
  ctx.fill();

  // アスファルト道路
  ctx.fillStyle = '#23272e';
  ctx.fillRect(0, h * 0.62, w, h * 0.38);

  // 道路の白線
  const horizonY = h * 0.62;
  const vanishX = w * 0.5 + Math.sin(tSec * 0.6) * (w * 0.08);
  ctx.strokeStyle = '#d8dee9';
  ctx.lineWidth = Math.max(1.5, w * 0.006);
  ctx.beginPath();
  ctx.moveTo(vanishX, horizonY);
  ctx.lineTo(w * 0.1, h);
  ctx.moveTo(vanishX, horizonY);
  ctx.lineTo(w * 0.9, h);
  ctx.stroke();

  // 中央破線
  const cycle = (tSec * 2.2) % 1;
  ctx.fillStyle = '#ffd166';
  for (let i = 0; i < 6; i++) {
    const p1 = (i + cycle) / 6;
    const p2 = Math.min(1, p1 + 0.08);
    if (p1 >= 1) continue;
    const y1 = horizonY + Math.pow(p1, 1.7) * (h - horizonY);
    const y2 = horizonY + Math.pow(p2, 1.7) * (h - horizonY);
    const x1 = vanishX + (w * 0.5 - vanishX) * Math.pow(p1, 1.4);
    const lineW = Math.max(2, p1 * (w * 0.025));
    ctx.fillRect(x1 - lineW / 2, y1, lineW, Math.max(2, y2 - y1));
  }

  // 右側から手前へ通り過ぎる電柱と電線
  const poleCycle = (tSec * 0.65) % 1;
  const poleProgress = Math.pow(poleCycle, 1.8);
  const poleX = vanishX + w * 0.48 * poleProgress + w * 0.06;
  const poleBottomY = horizonY + poleProgress * (h * 0.42);
  const poleHeight = Math.max(18, poleProgress * (h * 0.75));
  const poleTopY = poleBottomY - poleHeight;

  ctx.strokeStyle = '#111418';
  ctx.lineWidth = Math.max(2, poleProgress * 7);
  ctx.beginPath();
  ctx.moveTo(poleX, poleBottomY);
  ctx.lineTo(poleX, poleTopY);
  ctx.stroke();

  // 電柱の腕木
  const armW = poleHeight * 0.24;
  ctx.lineWidth = Math.max(1, poleProgress * 3);
  ctx.beginPath();
  ctx.moveTo(poleX - armW / 2, poleTopY + poleHeight * 0.12);
  ctx.lineTo(poleX + armW / 2, poleTopY + poleHeight * 0.12);
  ctx.stroke();

  // 電線
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, horizonY - h * 0.28);
  ctx.quadraticCurveTo(poleX * 0.5, poleTopY + poleHeight * 0.22, poleX, poleTopY + poleHeight * 0.12);
  ctx.lineTo(w, poleTopY + poleHeight * 0.05);
  ctx.stroke();
};

export default function RetroCamWindow({
  onClose,
  onFocus,
  zIndexClass,
  titleBarClass,
  onMinimize,
  onMaximize,
  isMaximized = false,
}: Props) {
  const [sourceMode, setSourceMode] = useState<SourceMode>('demo');
  const [presetId, setPresetId] = useState<CamPresetId>('heiseiVhs');
  const [showViewfinder, setShowViewfinder] = useState<boolean>(true);
  const [stampText, setStampText] = useState<string>(CAM_PRESETS.heiseiVhs.defaultStamp);
  const [mirrorWebcam, setMirrorWebcam] = useState<boolean>(true);

  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recSeconds, setRecSeconds] = useState<number>(0);
  const [statusMsg, setStatusMsg] = useState<string>('デモ映像モードで動作中');
  const [flashEffect, setFlashEffect] = useState<boolean>(false);

  const outputCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const workCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const demoCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const videoObjectUrlRef = useRef<string | null>(null);
  const isMountedRef = useRef<boolean>(true);

  const stateRef = useRef({
    sourceMode,
    presetId,
    showViewfinder,
    stampText,
    mirrorWebcam,
    isRecording,
    recSeconds,
  });

  useEffect(() => {
    stateRef.current = {
      sourceMode,
      presetId,
      showViewfinder,
      stampText,
      mirrorWebcam,
      isRecording,
      recSeconds,
    };
  }, [sourceMode, presetId, showViewfinder, stampText, mirrorWebcam, isRecording, recSeconds]);

  // Webカメラ・動画URL・録画のクリーンアップ
  const stopMediaResources = useCallback(() => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.srcObject = null;
      videoRef.current.removeAttribute('src');
    }
    if (videoObjectUrlRef.current) {
      URL.revokeObjectURL(videoObjectUrlRef.current);
      videoObjectUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        try {
          recorderRef.current.stop();
        } catch {
          // 無視
        }
      }
      stopMediaResources();
    };
  }, [stopMediaResources]);

  // 録画経過秒数カウント
  useEffect(() => {
    if (!isRecording) {
      setRecSeconds(0);
      return;
    }
    const timer = setInterval(() => {
      setRecSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isRecording]);

  // プリセット切り替え
  const handleChangePreset = (nextId: CamPresetId) => {
    setPresetId(nextId);
    setStampText(CAM_PRESETS[nextId].defaultStamp);
    setStatusMsg(`カメラモードを「${CAM_PRESETS[nextId].label}」に切り替えました`);
  };

  // デモ映像へ切り替え
  const handleSwitchToDemo = () => {
    stopMediaResources();
    setSourceMode('demo');
    setStatusMsg('内蔵デモ映像（平成夕方ドライブ）を表示中');
  };

  // Webカメラ起動
  const handleStartWebcam = async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setStatusMsg('このブラウザはWebカメラ入力に対応していません');
      return;
    }
    try {
      stopMediaResources();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      if (!isMountedRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setSourceMode('webcam');
      setStatusMsg('Webカメラ映像をリアルタイム加工中');
    } catch {
      setSourceMode('demo');
      setStatusMsg('Webカメラの許可が得られないためデモ映像へ戻しました');
    }
  };

  // ローカル動画ファイルの読み込み
  const handleSelectVideoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    stopMediaResources();
    const url = URL.createObjectURL(file);
    videoObjectUrlRef.current = url;

    const videoEl = videoRef.current;
    if (videoEl) {
      videoEl.src = url;
      videoEl.loop = true;
      videoEl.muted = true;
      videoEl.onloadeddata = () => {
        videoEl.play().catch(() => {
          setStatusMsg('動画の自動再生がブロックされました');
        });
      };
    }

    setSourceMode('videoFile');
    setStatusMsg(`動画「${file.name}」をリアルタイム加工中`);
  };

  // メインリアルタイム映像加工ループ
  useEffect(() => {
    let animId = 0;
    let lastFrameTime = 0;
    const startTime = performance.now();

    if (!workCanvasRef.current) workCanvasRef.current = document.createElement('canvas');
    if (!demoCanvasRef.current) demoCanvasRef.current = document.createElement('canvas');

    const renderLoop = (now: number) => {
      animId = requestAnimationFrame(renderLoop);

      const {
        sourceMode: curSource,
        presetId: curPresetId,
        showViewfinder: curOsd,
        stampText: curStamp,
        mirrorWebcam: curMirror,
        isRecording: curRec,
        recSeconds: curRecSec,
      } = stateRef.current;

      const preset = CAM_PRESETS[curPresetId];
      const frameInterval = 1000 / preset.targetFps;
      if (now - lastFrameTime < frameInterval) return;
      lastFrameTime = now;

      const outCanvas = outputCanvasRef.current;
      const workCanvas = workCanvasRef.current;
      const demoCanvas = demoCanvasRef.current;
      if (!outCanvas || !workCanvas || !demoCanvas) return;

      const w = preset.resolutionW;
      const h = preset.resolutionH;
      if (workCanvas.width !== w || workCanvas.height !== h) {
        workCanvas.width = w;
        workCanvas.height = h;
      }

      const outW = 640;
      const outH = 480;
      if (outCanvas.width !== outW || outCanvas.height !== outH) {
        outCanvas.width = outW;
        outCanvas.height = outH;
      }

      const workCtx = workCanvas.getContext('2d', { willReadFrequently: true });
      const outCtx = outCanvas.getContext('2d');
      if (!workCtx || !outCtx) return;

      // 1. 入力フレームを低解像度ワークCanvasへ描画
      workCtx.save();
      if (curSource === 'webcam' && curMirror) {
        workCtx.translate(w, 0);
        workCtx.scale(-1, 1);
      }

      const videoEl = videoRef.current;
      if ((curSource === 'webcam' || curSource === 'videoFile') && videoEl && videoEl.readyState >= 2) {
        drawVideoCover(workCtx, videoEl, w, h);
      } else {
        if (demoCanvas.width !== w || demoCanvas.height !== h) {
          demoCanvas.width = w;
          demoCanvas.height = h;
        }
        const demoCtx = demoCanvas.getContext('2d');
        if (demoCtx) {
          drawDemoFrame(demoCtx, w, h, (now - startTime) / 1000);
          workCtx.drawImage(demoCanvas, 0, 0, w, h);
        }
      }
      workCtx.restore();

      // 2. ピクセル単位の平成・PS Vita風劣化エフェクト
      const imgData = workCtx.getImageData(0, 0, w, h);
      const data = imgData.data;
      const orig = new Uint8ClampedArray(data);
      const shift = preset.chromaShift;
      const hasGlitchBand = preset.trackingJitter && Math.random() < 0.14;
      const glitchY = hasGlitchBand ? Math.floor(Math.random() * h) : -1;

      for (let y = 0; y < h; y++) {
        let rowShift = 0;
        if (hasGlitchBand && Math.abs(y - glitchY) < 6) {
          rowShift = (Math.random() > 0.5 ? 1 : -1) * (4 + Math.floor(Math.random() * 6));
        }

        for (let x = 0; x < w; x++) {
          const idx = (y * w + x) * 4;
          const rx = Math.min(w - 1, Math.max(0, x - shift + rowShift));
          const gx = Math.min(w - 1, Math.max(0, x + rowShift));
          const bx = Math.min(w - 1, Math.max(0, x + shift + rowShift));

          let r = orig[(y * w + rx) * 4];
          let g = orig[(y * w + gx) * 4 + 1];
          let b = orig[(y * w + bx) * 4 + 2];

          if (preset.tint === 'vitaCool') {
            r = r * 0.9 + 14;
            g = g * 0.97 + 16;
            b = b * 1.1 + 22;
          } else if (preset.tint === 'heiseiWarm') {
            r = r * 1.1 + 14;
            g = g * 1.02 + 8;
            b = b * 0.85 + 6;
          } else if (preset.tint === 'garakeiContrast') {
            r = (r - 128) * 1.32 + 132;
            g = (g - 128) * 1.32 + 132;
            b = (b - 128) * 1.28 + 136;
          } else if (preset.tint === 'nightGreen') {
            const lum = r * 0.3 + g * 0.59 + b * 0.11;
            r = lum * 0.18;
            g = lum * 1.15 + 12;
            b = lum * 0.22;
          }

          if (preset.noiseAmount > 0) {
            const n = (Math.random() - 0.5) * preset.noiseAmount * 1.9;
            r += n;
            g += n;
            b += n;
          }

          data[idx] = Math.min(255, Math.max(0, r));
          data[idx + 1] = Math.min(255, Math.max(0, g));
          data[idx + 2] = Math.min(255, Math.max(0, b));
          data[idx + 3] = 255;
        }
      }

      workCtx.putImageData(imgData, 0, 0);

      // 3. 出力Canvasへ描画
      outCtx.imageSmoothingEnabled = curPresetId === 'psvita' || curPresetId === 'heiseiVhs';
      outCtx.drawImage(workCanvas, 0, 0, w, h, 0, 0, outW, outH);

      // 4. 走査線（スキャンライン）
      if (preset.scanlineAlpha > 0) {
        outCtx.fillStyle = `rgba(0, 0, 0, ${preset.scanlineAlpha})`;
        for (let y = 0; y < outH; y += 3) {
          outCtx.fillRect(0, y, outW, 1);
        }
      }

      // 5. 周辺減光（ビネット）
      const vignette = outCtx.createRadialGradient(
        outW / 2,
        outH / 2,
        outH * 0.32,
        outW / 2,
        outH / 2,
        outW * 0.65
      );
      vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vignette.addColorStop(1, 'rgba(0, 0, 0, 0.38)');
      outCtx.fillStyle = vignette;
      outCtx.fillRect(0, 0, outW, outH);

      // 6. ビューファインダー OSD
      if (curOsd) {
        outCtx.save();
        const blinkOn = Math.floor(now / 500) % 2 === 0;

        outCtx.font = 'bold 18px "Courier New", Consolas, monospace';
        outCtx.textBaseline = 'top';
        outCtx.lineWidth = 3;
        outCtx.strokeStyle = 'rgba(0, 0, 0, 0.8)';

        if (curRec) {
          const mm = String(Math.floor(curRecSec / 60)).padStart(2, '0');
          const ss = String(curRecSec % 60).padStart(2, '0');
          const recLabel = `● REC  00:${mm}:${ss}`;
          outCtx.strokeText(recLabel, 20, 18);
          outCtx.fillStyle = blinkOn ? '#ff2a2a' : '#ff9999';
          outCtx.fillText(recLabel, 20, 18);
        } else {
          const topLabel =
            preset.osdStyle === 'vita'
              ? 'VGA 640x480  [PHOTO/MOVIE]'
              : preset.osdStyle === 'vhs'
              ? 'SP  ▶ PLAY'
              : preset.osdStyle === 'garakei'
              ? 'QVGA  12fps'
              : 'CH-01  LIVE';
          outCtx.strokeText(topLabel, 20, 18);
          outCtx.fillStyle = '#ffffff';
          outCtx.fillText(topLabel, 20, 18);
        }

        // 右上バッテリー表示
        outCtx.strokeStyle = '#000000';
        outCtx.lineWidth = 2;
        outCtx.fillStyle = '#ffffff';
        outCtx.fillRect(outW - 58, 18, 34, 15);
        outCtx.fillRect(outW - 24, 22, 4, 7);
        outCtx.fillStyle = '#00e600';
        outCtx.fillRect(outW - 55, 21, 9, 9);
        outCtx.fillRect(outW - 44, 21, 9, 9);
        outCtx.fillRect(outW - 33, 21, 7, 9);

        // 右下日付タイムスタンプ
        if (curStamp.trim()) {
          outCtx.font = 'bold 22px "Courier New", Consolas, monospace';
          outCtx.textAlign = 'right';
          outCtx.textBaseline = 'bottom';
          if (preset.osdStyle === 'vhs' || preset.osdStyle === 'garakei') {
            outCtx.shadowColor = 'rgba(255, 110, 0, 0.9)';
            outCtx.shadowBlur = 8;
            outCtx.strokeStyle = 'rgba(30, 10, 0, 0.9)';
            outCtx.lineWidth = 4;
            outCtx.strokeText(curStamp, outW - 22, outH - 18);
            outCtx.fillStyle = '#ff8c1a';
            outCtx.fillText(curStamp, outW - 22, outH - 18);
          } else {
            outCtx.strokeStyle = 'rgba(0, 0, 0, 0.85)';
            outCtx.lineWidth = 3;
            outCtx.strokeText(curStamp, outW - 22, outH - 18);
            outCtx.fillStyle = '#f0f6ff';
            outCtx.fillText(curStamp, outW - 22, outH - 18);
          }
        }

        outCtx.restore();
      }
    };

    animId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(animId);
  }, []);

  // シャッター電子音
  const playShutterBeep = () => {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    try {
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(1400, ctx.currentTime);
      osc.frequency.setValueAtTime(950, ctx.currentTime + 0.06);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.14);
    } catch {
      // 無視
    }
  };

  // スナップショット撮影（JPEG保存）
  const handleTakeSnapshot = () => {
    const canvas = outputCanvasRef.current;
    if (!canvas) return;

    playShutterBeep();
    setFlashEffect(true);
    setTimeout(() => setFlashEffect(false), 140);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `retrocam_${presetId}_${Date.now()}.jpg`;
    link.click();
    setStatusMsg('スナップショットを保存しました');
  };

  // 録画開始・停止（WebM / MP4保存）
  const handleToggleRecording = () => {
    if (isRecording) {
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        recorderRef.current.stop();
      }
      setIsRecording(false);
      return;
    }

    const canvas = outputCanvasRef.current as (HTMLCanvasElement & { captureStream?: (fps?: number) => MediaStream }) | null;
    if (!canvas || typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      setStatusMsg('このブラウザはキャンバス録画に対応していません');
      return;
    }

    try {
      const stream = canvas.captureStream(CAM_PRESETS[presetId].targetFps);
      const preferredTypes = ['video/webm;codecs=vp9', 'video/webm', 'video/mp4'];
      const supportedType = preferredTypes.find(
        (t) => typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(t)
      );

      const recorder = supportedType
        ? new MediaRecorder(stream, { mimeType: supportedType })
        : new MediaRecorder(stream);

      recordedChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          recordedChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        if (!isMountedRef.current) return;
        const mime = recorder.mimeType || supportedType || 'video/webm';
        const ext = mime.includes('mp4') ? 'mp4' : 'webm';
        const blob = new Blob(recordedChunksRef.current, { type: mime });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `retrocam_${presetId}_${Date.now()}.${ext}`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
        setStatusMsg(`録画データを ${ext.toUpperCase()} 動画として保存しました`);
      };

      recorder.start(200);
      recorderRef.current = recorder;
      setIsRecording(true);
      setStatusMsg('録画中... もう一度「録画停止」を押すと保存します');
    } catch {
      setStatusMsg('録画の開始に失敗しました');
    }
  };

  return (
    <div
      onClick={onFocus}
      className={`${
        isMaximized ? 'w-full h-full' : 'w-[660px] h-[520px]'
      } win98-border p-[2px] flex flex-col bg-[#c0c0c0] shadow-md relative select-none ${zIndexClass}`}
    >
      {/* ※display:none(hidden)だとブラウザが動画デコードを停止するため1px透明要素として配置 */}
      <video
        ref={videoRef}
        playsInline
        muted
        className="w-px h-px opacity-0 pointer-events-none absolute -z-10"
      />
      <input
        ref={fileInputRef}
        type="file"
        accept="video/*"
        onChange={handleSelectVideoFile}
        className="hidden"
      />

      {/* タイトルバー */}
      <div
        onDoubleClick={onMaximize}
        className={`flex justify-between items-center px-1 py-[2px] handle cursor-move flex-shrink-0 ${titleBarClass}`}
      >
        <div className="flex items-center gap-1.5">
          <RetroCamIcon className="w-4 h-4" />
          <span className="font-bold text-xs tracking-wider">
            平成レトロカメラ 98 - {CAM_PRESETS[presetId].label}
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

      {/* 入力ソース切替バー */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 px-2 py-1 border-b border-[#808080] shadow-[0_1px_0_#fff] text-xs text-black flex-shrink-0">
        <div className="flex items-center gap-1">
          <span className="font-bold text-[11px] mr-0.5">入力:</span>
          <button
            type="button"
            onClick={handleSwitchToDemo}
            className={`px-2 py-0.5 text-[11px] cursor-pointer ${
              sourceMode === 'demo' ? 'win98-border-active bg-[#dfdfdf] font-bold' : 'win98-border'
            }`}
          >
            デモ映像
          </button>
          <button
            type="button"
            onClick={handleStartWebcam}
            className={`px-2 py-0.5 text-[11px] cursor-pointer ${
              sourceMode === 'webcam' ? 'win98-border-active bg-[#dfdfdf] font-bold' : 'win98-border'
            }`}
          >
            Webカメラ起動
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={`px-2 py-0.5 text-[11px] cursor-pointer ${
              sourceMode === 'videoFile' ? 'win98-border-active bg-[#dfdfdf] font-bold' : 'win98-border'
            }`}
          >
            動画ファイル読込...
          </button>
        </div>

        {sourceMode === 'webcam' && (
          <label className="flex items-center gap-1 text-[11px] cursor-pointer">
            <input
              type="checkbox"
              checked={mirrorWebcam}
              onChange={(e) => setMirrorWebcam(e.target.checked)}
            />
            <span>左右反転</span>
          </label>
        )}
      </div>

      {/* ビューファインダーモニター領域（min-h-0 で下部パネル押し出しを防止） */}
      <div className="flex-1 min-h-0 win98-inset m-2 bg-black flex items-center justify-center overflow-hidden relative">
        <canvas ref={outputCanvasRef} className="max-w-full max-h-full object-contain" />
        {flashEffect && <div className="absolute inset-0 bg-white opacity-85 pointer-events-none" />}
      </div>

      {/* カメラモード ＆ 撮影コントロールパネル */}
      <div className="px-2 pb-2 space-y-2 text-xs text-black flex-shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-[11px]">時代・機種:</span>
            <select
              value={presetId}
              onChange={(e) => handleChangePreset(e.target.value as CamPresetId)}
              className="win98-inset bg-white px-1.5 py-0.5 text-xs font-bold outline-none"
            >
              {(Object.keys(CAM_PRESETS) as CamPresetId[]).map((id) => (
                <option key={id} value={id}>
                  {CAM_PRESETS[id].label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label className="flex items-center gap-1 text-[11px] cursor-pointer">
              <input
                type="checkbox"
                checked={showViewfinder}
                onChange={(e) => setShowViewfinder(e.target.checked)}
              />
              <span>ファインダー表示</span>
            </label>
            <input
              type="text"
              value={stampText}
              onChange={(e) => setStampText(e.target.value)}
              placeholder="日付スタンプ"
              className="w-32 win98-inset bg-white px-1.5 py-0.5 font-mono text-[11px] outline-none"
            />
          </div>
        </div>

        {/* シャッター・録画ボタン */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleTakeSnapshot}
            className="win98-border py-1.5 font-bold text-xs cursor-pointer"
          >
            [ シャッター撮影 (静止画保存) ]
          </button>
          <button
            type="button"
            onClick={handleToggleRecording}
            className={`py-1.5 font-bold text-xs cursor-pointer ${
              isRecording ? 'win98-border-active bg-[#800000] text-white' : 'win98-border text-black'
            }`}
          >
            {isRecording ? `■ 録画停止・保存 (00:${String(recSeconds).padStart(2, '0')})` : '● 録画開始 (動画保存)'}
          </button>
        </div>
      </div>

      {/* ステータスバー */}
      <div className="h-5 px-2 flex items-center justify-between text-[11px] text-black border-t border-white flex-shrink-0">
        <span className="truncate">{statusMsg}</span>
        <span className="font-mono flex-shrink-0 ml-2">
          {CAM_PRESETS[presetId].resolutionW}x{CAM_PRESETS[presetId].resolutionH} / {CAM_PRESETS[presetId].targetFps}fps
        </span>
      </div>
    </div>
  );
}