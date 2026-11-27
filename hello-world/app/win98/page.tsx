'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

// ダミー画像のデータ
const sampleImages = [
  { id: 1, title: 'Bliss.bmp', url: 'https://picsum.photos/id/28/400/300' },
  { id: 2, title: 'Space.bmp', url: 'https://picsum.photos/id/903/400/300' },
  { id: 3, title: 'Sunset.bmp', url: 'https://picsum.photos/id/119/400/300' },
  { id: 4, title: 'Pattern.bmp', url: 'https://picsum.photos/id/175/400/300' },
];

export default function Win98Page() {
  const [time, setTime] = useState('');
  const [isStartMenuOpen, setIsStartMenuOpen] = useState(false);
  
  // ウィンドウの開閉状態
  const [isExplorerOpen, setIsExplorerOpen] = useState(true);
  const [isImageViewerOpen, setIsImageViewerOpen] = useState(false);
  
  // どのウィンドウが最前面（アクティブ）か
  const [activeWindow, setActiveWindow] = useState<'explorer' | 'viewer'>('explorer');

  // 画像ビューアで選択中の画像
  const [selectedImage, setSelectedImage] = useState(sampleImages[0]);

  // タスクバーの時計を動かす
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  // ウィンドウをアクティブにする関数
  const focusWindow = (windowName: 'explorer' | 'viewer') => {
    setActiveWindow(windowName);
    setIsStartMenuOpen(false);
  };

  // 画像アプリを開く関数
  const openImageViewer = () => {
    setIsImageViewerOpen(true);
    focusWindow('viewer');
  };

  return (
    <div 
      className="min-h-screen bg-[#008080] overflow-hidden flex flex-col relative"
      style={{ fontFamily: "'MS Sans Serif', Tahoma, sans-serif" }}
    >
      <style>{`
        /* Win98特有の3Dボーダー */
        .win98-border {
          background: #c0c0c0;
          box-shadow: inset 1px 1px #dfdfdf, inset -1px -1px #0a0a0a, inset 2px 2px #fff, inset -2px -2px #808080;
        }
        .win98-border:active, .win98-border-active {
          box-shadow: inset 1px 1px #0a0a0a, inset -1px -1px #dfdfdf, inset 2px 2px #808080, inset -2px -2px #fff;
          background: #d3d3d3;
        }
        .win98-inset {
          background: #fff;
          box-shadow: inset 1px 1px #808080, inset -1px -1px #fff, inset 2px 2px #0a0a0a, inset -2px -2px #dfdfdf;
        }
        /* タイトルバー（アクティブ時は青グラデーション、非アクティブ時はグレー） */
        .win98-titlebar-active { background: linear-gradient(90deg, #000080, #1084d0); color: white; }
        .win98-titlebar-inactive { background: linear-gradient(90deg, #808080, #b5b5b5); color: #dfdfdf; }
      `}</style>

      {/* --- デスクトップ領域 --- */}
      <div className="flex-grow p-4 relative" onClick={() => setIsStartMenuOpen(false)}>
        {/* デスクトップアイコン群 */}
        <div className="flex flex-col gap-6 w-24">
          <div className="flex flex-col items-center cursor-pointer group" onClick={() => { setIsExplorerOpen(true); focusWindow('explorer'); }}>
            <div className="w-10 h-10 bg-[url('https://win98icons.alexmeub.com/icons/png/computer_explorer-5.png')] bg-contain bg-no-repeat mb-1"></div>
            <span className="text-white text-xs group-hover:bg-[#000080] group-hover:border-dotted group-hover:border-[1px] px-1">マイ コンピュータ</span>
          </div>
          
          {/* 🌟 追加：画像アプリのアイコン */}
          <div className="flex flex-col items-center cursor-pointer group" onClick={openImageViewer}>
            <div className="w-10 h-10 bg-[url('https://win98icons.alexmeub.com/icons/png/directory_pictures-4.png')] bg-contain bg-no-repeat mb-1"></div>
            <span className="text-white text-xs group-hover:bg-[#000080] group-hover:border-dotted group-hover:border-[1px] px-1 text-center">マイ ピクチャ</span>
          </div>

          <div className="flex flex-col items-center cursor-pointer group">
            <div className="w-10 h-10 bg-[url('https://win98icons.alexmeub.com/icons/png/recycle_bin_empty-4.png')] bg-contain bg-no-repeat mb-1"></div>
            <span className="text-white text-xs group-hover:bg-[#000080] group-hover:border-dotted group-hover:border-[1px] px-1">ごみ箱</span>
          </div>
        </div>

        {/* --- 1. メインウィンドウ（第一階層） --- */}
        {isExplorerOpen && (
          <div 
            onClick={() => focusWindow('explorer')}
            className={`absolute top-[10%] left-[10%] w-[400px] win98-border p-[2px] ${activeWindow === 'explorer' ? 'z-20' : 'z-10'}`}
          >
            <div className={`flex justify-between items-center px-1 py-[2px] ${activeWindow === 'explorer' ? 'win98-titlebar-active' : 'win98-titlebar-inactive'}`}>
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 bg-[url('https://win98icons.alexmeub.com/icons/png/directory_explorer-4.png')] bg-contain"></div>
                <span className="font-bold text-xs tracking-wider">第一階層 - C:\Windows</span>
              </div>
              <div className="flex gap-[2px]">
                <button className="w-[16px] h-[14px] win98-border text-black flex items-center justify-center font-bold pb-2" style={{fontSize: '10px'}}>_</button>
                <button className="w-[16px] h-[14px] win98-border text-black flex items-center justify-center font-bold pb-1" style={{fontSize: '10px'}}>□</button>
                <button onClick={(e) => { e.stopPropagation(); setIsExplorerOpen(false); }} className="w-[16px] h-[14px] win98-border text-black flex items-center justify-center font-bold pb-1" style={{fontSize: '10px'}}>×</button>
              </div>
            </div>
            
            <div className="flex gap-2 text-xs py-1 px-2 border-b border-gray-400">
              <span className="cursor-default hover:bg-[#000080] hover:text-white px-1"><u>F</u>ile</span>
              <span className="cursor-default hover:bg-[#000080] hover:text-white px-1"><u>E</u>dit</span>
              <span className="cursor-default hover:bg-[#000080] hover:text-white px-1"><u>V</u>iew</span>
            </div>

            <div className="win98-inset p-4 m-1 min-h-[150px] text-sm text-black">
              <p className="mb-4">第一階層へようこそ。</p>
              <p>ここは古いシステムが眠る場所です。<br/>これ以上探索を進めますか？</p>
              <div className="mt-6 flex justify-end gap-2">
                <button onClick={() => alert('探索を開始します...')} className="win98-border px-4 py-1 text-xs">はい(Y)</button>
                <Link href="/"><button className="win98-border px-4 py-1 text-xs">戻る(N)</button></Link>
              </div>
            </div>
          </div>
        )}

        {/* --- 🌟 2. 画像ビューア ウィンドウ --- */}
        {isImageViewerOpen && (
          <div 
            onClick={() => focusWindow('viewer')}
            className={`absolute top-[20%] left-[30%] w-[500px] win98-border p-[2px] ${activeWindow === 'viewer' ? 'z-20' : 'z-10'}`}
          >
            <div className={`flex justify-between items-center px-1 py-[2px] ${activeWindow === 'viewer' ? 'win98-titlebar-active' : 'win98-titlebar-inactive'}`}>
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 bg-[url('https://win98icons.alexmeub.com/icons/png/image_file-2.png')] bg-contain"></div>
                <span className="font-bold text-xs tracking-wider">画像ビューア - マイ ピクチャ</span>
              </div>
              <div className="flex gap-[2px]">
                <button onClick={(e) => { e.stopPropagation(); setIsImageViewerOpen(false); }} className="w-[16px] h-[14px] win98-border text-black flex items-center justify-center font-bold pb-1" style={{fontSize: '10px'}}>×</button>
              </div>
            </div>
            
            <div className="flex gap-2 text-xs py-1 px-2 border-b border-gray-400">
              <span className="cursor-default hover:bg-[#000080] hover:text-white px-1"><u>F</u>ile</span>
              <span className="cursor-default hover:bg-[#000080] hover:text-white px-1"><u>V</u>iew</span>
              <span className="cursor-default hover:bg-[#000080] hover:text-white px-1"><u>H</u>elp</span>
            </div>

            {/* 画像アプリの中身（左：サムネイル、右：プレビュー） */}
            <div className="flex p-1 gap-1 h-[280px]">
              {/* 左側：画像リスト */}
              <div className="w-1/3 win98-inset overflow-y-auto p-1 flex flex-col gap-1 bg-white">
                {sampleImages.map((img) => (
                  <div 
                    key={img.id} 
                    onClick={() => setSelectedImage(img)}
                    className={`cursor-pointer p-1 flex flex-col items-center border-[1px] ${selectedImage.id === img.id ? 'bg-[#000080] text-white border-dotted border-gray-400' : 'border-transparent hover:bg-gray-200 text-black'}`}
                  >
                    <img src={img.url} alt={img.title} className="w-16 h-12 object-cover border border-gray-400 mb-1 pointer-events-none" />
                    <span className="text-[10px] break-all">{img.title}</span>
                  </div>
                ))}
              </div>
              {/* 右側：メインプレビュー */}
              <div className="w-2/3 win98-inset bg-gray-400 flex items-center justify-center p-2 relative">
                <div className="absolute top-1 left-2 text-[10px] text-white bg-black bg-opacity-50 px-1 rounded">
                  プレビュー: {selectedImage.title}
                </div>
                <img 
                  src={selectedImage.url} 
                  alt="preview" 
                  className="max-w-full max-h-full border-[2px] border-gray-600 shadow-md"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* --- スタートメニュー --- */}
      {isStartMenuOpen && (
        <div className="absolute bottom-[32px] left-0 w-[200px] win98-border p-1 flex z-50">
          <div className="w-[24px] bg-[#000080] text-white flex items-end justify-center py-2">
            <span className="origin-bottom-left -rotate-90 font-bold tracking-widest text-lg ml-1 whitespace-nowrap">
              Windows 98
            </span>
          </div>
          <div className="flex-grow bg-[#c0c0c0] text-sm flex flex-col pt-1 text-black">
            <div className="hover:bg-[#000080] hover:text-white px-3 py-1 cursor-pointer">プログラム(P)</div>
            <div className="hover:bg-[#000080] hover:text-white px-3 py-1 cursor-pointer">お気に入り(A)</div>
            <div className="border-t-[1px] border-gray-400 my-1 mx-1 shadow-[0_1px_0_white]"></div>
            <div className="hover:bg-[#000080] hover:text-white px-3 py-1 cursor-pointer font-bold" onClick={() => alert('シャットダウンはできません！')}>Windowsの終了(U)...</div>
          </div>
        </div>
      )}

      {/* --- タスクバー --- */}
      <div className="h-[30px] win98-border flex items-center justify-between px-1 z-40 bg-[#c0c0c0]">
        <div className="flex items-center gap-1 h-full py-[2px]">
          {/* スタートボタン */}
          <button 
            onClick={() => setIsStartMenuOpen(!isStartMenuOpen)}
            className={`win98-border h-full px-2 flex items-center gap-1 font-bold text-black text-xs ${isStartMenuOpen ? 'win98-border-active' : ''}`}
          >
            <div className="w-4 h-4 bg-[url('https://win98icons.alexmeub.com/icons/png/windows-0.png')] bg-contain"></div>
            スタート
          </button>
          
          {/* タスクバーのタブ群 */}
          <div className="border-l-[1px] border-gray-400 border-r-white h-full mx-1"></div>

          {isExplorerOpen && (
            <button 
              onClick={() => focusWindow('explorer')}
              className={`h-full px-2 flex items-center gap-1 text-black text-xs font-bold w-[120px] truncate ${activeWindow === 'explorer' ? 'win98-border-active' : 'win98-border'}`}
            >
              <div className="w-4 h-4 bg-[url('https://win98icons.alexmeub.com/icons/png/directory_explorer-4.png')] bg-contain flex-shrink-0"></div>
              第一階層
            </button>
          )}

          {isImageViewerOpen && (
            <button 
              onClick={() => focusWindow('viewer')}
              className={`h-full px-2 flex items-center gap-1 text-black text-xs font-bold w-[120px] truncate ${activeWindow === 'viewer' ? 'win98-border-active' : 'win98-border'}`}
            >
              <div className="w-4 h-4 bg-[url('https://win98icons.alexmeub.com/icons/png/image_file-2.png')] bg-contain flex-shrink-0"></div>
              画像ビューア
            </button>
          )}
        </div>

        {/* システムトレイ */}
        <div className="h-[22px] px-2 flex items-center border-[1px] border-gray-500 border-r-white border-b-white shadow-[inset_1px_1px_#808080] text-black text-xs">
          {time}
        </div>
      </div>
    </div>
  );
}