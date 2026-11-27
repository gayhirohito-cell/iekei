'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link'; // Next.jsのリンク用コンポーネントを追加

export default function RetroHomePage() {
  const [visitorCount, setVisitorCount] = useState(123456);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    setVisitorCount((prev) => prev + 1);
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const isDark = theme === 'dark';

  return (
    <div
      className={`min-h-screen font-sans p-4 transition-colors duration-500 ${
        isDark ? 'bg-black text-cyan-400' : 'bg-[#ffffcc] text-gray-900'
      }`}
      style={{
        fontFamily: "'ＭＳ Ｐゴシック', 'MS PGothic', 'ＭＳ ゴシック', sans-serif",
        backgroundImage: isDark ? "url('https://www.transparenttextures.com/patterns/stardust.png')" : "none",
        cursor: "crosshair",
      }}
    >
      {/* --- CSS部分は省略せずにそのまま残します --- */}
      <style>{`
        .blink { animation: blinker 1s step-start infinite; }
        @keyframes blinker { 50% { opacity: 0; } }
        .marquee-container { overflow: hidden; white-space: nowrap; width: 100%; border: 2px ridge ${isDark ? '#aaa' : '#666'}; padding: 4px; background-color: ${isDark ? '#000080' : '#e6e6fa'}; color: ${isDark ? 'white' : 'black'}; }
        .marquee-text { display: inline-block; animation: marquee 12s linear infinite; }
        @keyframes marquee { 0% { transform: translateX(100vw); } 100% { transform: translateX(-100%); } }
        .retro-table { border-collapse: collapse; width: 90%; margin: 20px auto; border: 3px ridge ${isDark ? '#aaa' : '#666'}; background-color: ${isDark ? '#000080' : '#ccffcc'}; color: ${isDark ? 'white' : 'black'}; }
        .retro-table td, .retro-table th { border: 2px inset ${isDark ? '#aaa' : '#666'}; padding: 8px; }
        .retro-button { width: 88px; height: 31px; background-color: #c0c0c0; color: black; border-top: 2px solid white; border-left: 2px solid white; border-bottom: 2px solid #555; border-right: 2px solid #555; font-size: 10px; display: flex; align-items: center; justify-content: center; text-align: center; cursor: pointer; line-height: 1.2; }
        .retro-button:active { border-top: 2px solid #555; border-left: 2px solid #555; border-bottom: 2px solid white; border-right: 2px solid white; }
      `}</style>

      <div className="flex justify-end mb-4">
        <button onClick={toggleTheme} className="retro-button" style={{ width: 'auto', padding: '0 8px', height: '24px' }}>
          {isDark ? '☀️ ホワイトモード' : '🌙 ダークモード'}
        </button>
      </div>

      <header className="text-center mb-8">
        <h1 className={`text-4xl md:text-5xl font-bold mb-4 tracking-widest ${isDark ? 'text-yellow-300 drop-shadow-[2px_2px_0_red]' : 'text-red-600 drop-shadow-[2px_2px_0_black]'}`}>
          オウムのお弁当屋さん
        </h1>
        <div className="marquee-container">
          <div className="marquee-text">
            最終更新日: 2026年XX月XX日 当サイトはリンクフリーです！ キリ番を踏んだ方はBBSにカキコお願いします！
          </div>
        </div>
      </header>

      <main className={`max-w-3xl mx-auto border-4 border-double p-6 ${isDark ? 'border-gray-500 bg-gray-900 bg-opacity-80' : 'border-blue-400 bg-white bg-opacity-90'}`}>
        <div className="text-center mb-8">
          <span className="blink text-red-500 font-bold text-2xl mr-2">NEW!</span>
          <span className={`text-lg ${isDark ? 'text-white' : 'text-black'}`}>隠しページ追加しました（ヒント：プロフのどこか）</span>
        </div>

        {/* --- プロフィール・カウンター部分はそのまま --- */}
        <div className="text-center mt-12 mb-8">
          <p className="text-sm mb-1">あなたは</p>
          <div className="inline-block bg-black border-4 border-gray-600 p-1">
            <span className="text-red-500 font-mono text-3xl tracking-[0.3em] font-bold" style={{ textShadow: "0 0 5px red" }}>
              {String(visitorCount).padStart(6, '0')}
            </span>
          </div>
          <p className="text-sm mt-1">人目の迷える教徒です...</p>
        </div>

        {/* 🌟 ここに「第一階層」へのリンクボタンを追加 🌟 */}
        <div className="text-center mt-12 mb-4">
          <p className="text-xs mb-2">↓↓ 本当の修行を見たい奴はここをクリックしな... ↓↓</p>
          <Link href="/win98">
            <button className="retro-button mx-auto" style={{ width: '150px', height: '40px', fontSize: '14px', fontWeight: 'bold' }}>
              ▶ 第一階層へ
            </button>
          </Link>
        </div>
      </main>

      <footer className={`text-center mt-16 text-sm ${isDark ? 'text-gray-500' : 'text-gray-600'}`}>
        <p>Copyright (C) 2001-2026 オウム真理教. All Rights Reserved.</p>
      </footer>
    </div>
  );
}