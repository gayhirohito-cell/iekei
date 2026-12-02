'use client';

import React, { useState, useRef } from 'react';
import { OsEdition, ZorinLogo } from './OsThemeAssets';

export type WallpaperPattern = 'none' | 'bricks' | 'checker' | 'dots' | 'clouds' | 'matrixGrid';

export type DesktopThemeSettings = {
  bgColor: string;
  pattern: WallpaperPattern;
  crtScanlines: boolean;
};

export const DEFAULT_DESKTOP_SETTINGS: DesktopThemeSettings = {
  bgColor: '#008080',
  pattern: 'none',
  crtScanlines: false,
};

// プレビュー画面と実際のデスクトップ背景の両方で使うスタイル生成関数
export const getDesktopBackgroundStyle = (settings: DesktopThemeSettings): React.CSSProperties => {
  switch (settings.pattern) {
    case 'bricks':
      return {
        backgroundColor: settings.bgColor,
        backgroundImage: `
          linear-gradient(335deg, rgba(0,0,0,0.28) 23px, transparent 23px),
          linear-gradient(155deg, rgba(0,0,0,0.28) 23px, transparent 23px),
          linear-gradient(335deg, rgba(0,0,0,0.28) 23px, transparent 23px),
          linear-gradient(155deg, rgba(0,0,0,0.28) 23px, transparent 23px)
        `,
        backgroundSize: '58px 58px',
        backgroundPosition: '0px 2px, 4px 35px, 29px 31px, 34px 6px',
      };
    case 'checker':
      return {
        backgroundColor: settings.bgColor,
        backgroundImage: `
          linear-gradient(45deg, rgba(0,0,0,0.18) 25%, transparent 25%),
          linear-gradient(-45deg, rgba(0,0,0,0.18) 25%, transparent 25%),
          linear-gradient(45deg, transparent 75%, rgba(0,0,0,0.18) 75%),
          linear-gradient(-45deg, transparent 75%, rgba(0,0,0,0.18) 75%)
        `,
        backgroundSize: '16px 16px',
        backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
      };
    case 'dots':
      return {
        backgroundColor: settings.bgColor,
        backgroundImage: 'radial-gradient(rgba(255,255,255,0.25) 1px, transparent 1px)',
        backgroundSize: '8px 8px',
      };
    case 'clouds':
      return {
        backgroundColor: '#5b9bd5',
        backgroundImage: `
          radial-gradient(ellipse at 25% 30%, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0) 45%),
          radial-gradient(ellipse at 70% 25%, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0) 40%),
          radial-gradient(ellipse at 50% 65%, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0) 50%),
          linear-gradient(180deg, #3a7bd5 0%, #8ec5fc 100%)
        `,
      };
    case 'matrixGrid':
      return {
        backgroundColor: settings.bgColor,
        backgroundImage: `
          linear-gradient(to right, rgba(255,255,255,0.16) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(255,255,255,0.16) 1px, transparent 1px)
        `,
        backgroundSize: '24px 24px',
      };
    case 'none':
    default:
      return {
        backgroundColor: settings.bgColor,
      };
  }
};

type Props = {
  onClose: (e: React.MouseEvent) => void;
  onFocus: () => void;
  zIndexClass: string;
  titleBarClass: string;
  currentSettings: DesktopThemeSettings;
  onApplySettings: (settings: DesktopThemeSettings) => void;
  onMinimize?: (e: React.MouseEvent) => void;
  osEdition?: OsEdition;
  onToggleOsEdition?: () => void;
};

type PropTab = 'background' | 'appearance' | 'effects';

const WALLPAPER_OPTIONS: { id: WallpaperPattern; label: string; description: string }[] = [
  { id: 'none', label: '(なし)', description: '単色のデスクトップ背景を表示します。' },
  { id: 'clouds', label: '青空と雲 (セットアップ風)', description: 'Windows 95/98 起動時をイメージした空と雲の背景です。' },
  { id: 'bricks', label: 'レンガタイル', description: 'クラシックなレンガ模様をタイル状に敷き詰めます。' },
  { id: 'checker', label: '市松模様 (チェック)', description: 'レトロOS定番の2トーンチェックパターンです。' },
  { id: 'dots', label: 'ディザリングドット', description: '細かいドットパターンのテクスチャを表示します。' },
  { id: 'matrixGrid', label: 'サイバーグリッド', description: '90年代CG風の方眼グリッドラインを表示します。' },
];

const COLOR_PRESETS: { name: string; color: string }[] = [
  { name: 'Windows スタンダード', color: '#008080' },
  { name: 'クラシックブルー', color: '#004e98' },
  { name: 'ミッドナイトネイビー', color: '#000050' },
  { name: 'フォレストグリーン', color: '#1b4d3e' },
  { name: 'バーガンディレッド', color: '#6b1d2f' },
  { name: 'スレートグレー', color: '#4a5568' },
  { name: 'プラムパープル', color: '#4a2545' },
  { name: 'ハイコントラスト黒', color: '#000000' },
];

export default function DisplayPropertiesWindow({
  onClose,
  onFocus,
  zIndexClass,
  titleBarClass,
  currentSettings,
  onApplySettings,
  onMinimize,
  osEdition = 'win98',
  onToggleOsEdition,
}: Props) {
  const initialSettingsRef = useRef<DesktopThemeSettings>(currentSettings);
  const [draft, setDraft] = useState<DesktopThemeSettings>(currentSettings);
  const [activeTab, setActiveTab] = useState<PropTab>('background');
  const [hasUnappliedChanges, setHasUnappliedChanges] = useState<boolean>(false);

  const updateDraft = (patch: Partial<DesktopThemeSettings>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
    setHasUnappliedChanges(true);
  };

  const handleApply = () => {
    onApplySettings(draft);
    setHasUnappliedChanges(false);
  };

  const handleOk = (e: React.MouseEvent) => {
    onApplySettings(draft);
    onClose(e);
  };

  const handleCancel = (e: React.MouseEvent) => {
    onApplySettings(initialSettingsRef.current);
    onClose(e);
  };

  const handleResetDefault = () => {
    setDraft(DEFAULT_DESKTOP_SETTINGS);
    setHasUnappliedChanges(true);
  };

  return (
    <div
      onClick={onFocus}
      className={`w-[395px] win98-border p-[2px] flex flex-col bg-[#c0c0c0] shadow-md select-none ${zIndexClass}`}
    >
      {/* タイトルバー */}
      <div className={`flex justify-between items-center px-1 py-[2px] handle cursor-move ${titleBarClass}`}>
        <div className="flex items-center gap-1">
          <img
            src="https://win98icons.alexmeub.com/icons/png/display_properties-2.png"
            className="w-4 h-4"
            alt="icon"
          />
          <span className="font-bold text-xs tracking-wider">画面のプロパティ</span>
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
            onClick={handleCancel}
            title="閉じる"
            className="w-[16px] h-[14px] win98-border text-black flex items-center justify-center font-bold pb-1"
            style={{ fontSize: '10px' }}
          >
            ×
          </button>
        </div>
      </div>

      {/* タブバー */}
      <div className="flex px-2.5 pt-2 gap-1 text-xs font-bold border-b border-[#808080]">
        <button
          type="button"
          onClick={() => setActiveTab('background')}
          className={`px-3 py-1 text-black cursor-pointer ${
            activeTab === 'background' ? 'win98-border-active bg-[#dfdfdf]' : 'win98-border'
          }`}
        >
          背景
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('appearance')}
          className={`px-3 py-1 text-black cursor-pointer ${
            activeTab === 'appearance' ? 'win98-border-active bg-[#dfdfdf]' : 'win98-border'
          }`}
        >
          デザイン
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('effects')}
          className={`px-3 py-1 text-black cursor-pointer ${
            activeTab === 'effects' ? 'win98-border-active bg-[#dfdfdf]' : 'win98-border'
          }`}
        >
          効果・CRT
        </button>
      </div>

      {/* タブコンテンツ領域 */}
      <div className="p-3 text-black flex flex-col gap-2.5">
        {/* CRTミニモニタープレビュー */}
        <div className="flex flex-col items-center">
          <div className="w-[184px] h-[126px] win98-border bg-[#dfdfdf] p-2.5 flex flex-col items-center justify-between">
            {/* モニター画面枠 */}
            <div
              style={getDesktopBackgroundStyle(draft)}
              className="w-full h-[90px] win98-inset relative overflow-hidden p-1.5"
            >
              {/* ミニウィンドウサンプル */}
              <div className="w-[95px] h-[52px] win98-border bg-[#c0c0c0] p-[1px] shadow-sm ml-4 mt-1.5">
                <div className="bg-gradient-to-r from-[#000080] to-[#1084d0] text-white text-[7px] px-1 font-bold flex justify-between">
                  <span>{osEdition === 'zorin' ? 'Zorin OS' : 'Windows 98'}</span>
                  <span>×</span>
                </div>
                <div className="bg-white h-[36px] m-[1px] p-1 text-[7px] text-black">
                  プレビュー表示
                </div>
              </div>

              {/* CRTスキャンラインプレビュー */}
              {draft.crtScanlines && (
                <div
                  className="absolute inset-0 pointer-events-none opacity-40"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(0deg, #000 0px, #000 1px, transparent 1px, transparent 3px)',
                  }}
                />
              )}
            </div>
            {/* モニター電源LED */}
            <div className="w-full flex justify-end items-center gap-1 pr-1">
              <span className="w-2 h-1 bg-[#00cc00] inline-block" />
            </div>
          </div>
          {/* モニタースタンド */}
          <div className="w-14 h-2 bg-[#a0a0a0] border-x border-gray-600" />
          <div className="w-24 h-2 win98-border bg-[#c0c0c0]" />
        </div>

        {/* OS エディション進化 / クラシック復元ボタン */}
        {onToggleOsEdition && (
          <button
            type="button"
            onClick={onToggleOsEdition}
            className="win98-border py-1.5 px-3 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
          >
            {osEdition === 'zorin' ? (
              <>
                <img
                  src="https://win98icons.alexmeub.com/icons/png/windows-0.png"
                  className="w-4 h-4"
                  alt=""
                />
                <span>Windows 98 クラシックUIに戻す</span>
              </>
            ) : (
              <>
                <ZorinLogo className="w-4 h-4" />
                <span>Zorin OS モダンエディションへ進化する</span>
              </>
            )}
          </button>
        )}

        {/* === タブ1：背景パターン === */}
        {activeTab === 'background' && (
          <div className="space-y-1.5 text-xs">
            <div className="font-bold">
              壁紙・パターンの選択{osEdition === 'zorin' ? '（Win98モード時に反映）' : ''}:
            </div>
            <div className="win98-inset bg-white h-[100px] overflow-y-auto p-1 space-y-0.5">
              {WALLPAPER_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateDraft({ pattern: opt.id })}
                  className={`w-full text-left px-2 py-1 text-xs flex items-center gap-2 cursor-pointer ${
                    draft.pattern === opt.id ? 'bg-[#000080] text-white font-bold' : 'hover:bg-[#efefef] text-black'
                  }`}
                >
                  <img
                    src="https://win98icons.alexmeub.com/icons/png/paint_file-2.png"
                    className="w-3.5 h-3.5 flex-shrink-0"
                    alt=""
                  />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
            <p className="text-[11px] text-gray-700 min-h-[26px]">
              {WALLPAPER_OPTIONS.find((o) => o.id === draft.pattern)?.description}
            </p>
          </div>
        )}

        {/* === タブ2：デザイン（背景色・テーマ） === */}
        {activeTab === 'appearance' && (
          <div className="space-y-2 text-xs">
            <div className="font-bold">配色プリセット:</div>
            <div className="grid grid-cols-2 gap-1">
              {COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.color}
                  type="button"
                  onClick={() => updateDraft({ bgColor: preset.color })}
                  className={`px-2 py-1 text-left text-[11px] flex items-center gap-1.5 cursor-pointer ${
                    draft.bgColor.toLowerCase() === preset.color.toLowerCase()
                      ? 'win98-border-active bg-[#dfdfdf] font-bold'
                      : 'win98-border'
                  }`}
                >
                  <span
                    style={{ backgroundColor: preset.color }}
                    className="w-3 h-3 border border-black inline-block flex-shrink-0"
                  />
                  <span className="truncate">{preset.name}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-gray-400">
              <span className="font-bold">カスタム背景色:</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] uppercase">{draft.bgColor}</span>
                <input
                  type="color"
                  value={draft.bgColor}
                  onChange={(e) => updateDraft({ bgColor: e.target.value })}
                  className="w-8 h-6 win98-border p-0 cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

        {/* === タブ3：効果・CRTエフェクト === */}
        {activeTab === 'effects' && (
          <div className="space-y-2.5 text-xs min-h-[136px]">
            <div className="win98-inset bg-[#efefef] p-2.5 space-y-2">
              <div className="font-bold border-b border-gray-400 pb-1">表示エフェクト</div>
              <label className="flex items-start gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={draft.crtScanlines}
                  onChange={(e) => updateDraft({ crtScanlines: e.target.checked })}
                  className="mt-0.5 cursor-pointer"
                />
                <div>
                  <div className="font-bold">CRT ブラウン管モニター走査線を有効にする</div>
                  <div className="text-[11px] text-gray-600 mt-0.5">
                    画面全体にレトロな横縞（スキャンライン）を重ねて90年代のモニター質感を再現します。
                  </div>
                </div>
              </label>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleResetDefault}
                className="win98-border px-3 py-1 text-[11px] cursor-pointer"
              >
                初期設定に戻す
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 下部 OK / キャンセル / 適用 ボタン */}
      <div className="px-3 pb-2.5 pt-1 flex justify-end gap-1.5 text-xs text-black">
        <button type="button" onClick={handleOk} className="win98-border px-4 py-1 font-bold cursor-pointer">
          OK
        </button>
        <button type="button" onClick={handleCancel} className="win98-border px-3 py-1 cursor-pointer">
          キャンセル
        </button>
        <button
          type="button"
          onClick={handleApply}
          disabled={!hasUnappliedChanges}
          className={`win98-border px-3 py-1 ${
            hasUnappliedChanges ? 'text-black cursor-pointer' : 'text-gray-500 cursor-default'
          }`}
        >
          適用(A)
        </button>
      </div>
    </div>
  );
}