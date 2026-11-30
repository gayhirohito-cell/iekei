'use client';

import React, { useEffect } from 'react';

type BsodProps = {
  onRecover: () => void;
};

export default function BsodScreen({ onRecover }: BsodProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      onRecover();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onRecover]);

  return (
    <div
      onClick={onRecover}
      className="fixed inset-0 z-[9999] bg-[#0000aa] text-white flex flex-col items-center justify-center p-6 select-none cursor-pointer"
      style={{ fontFamily: "'Courier New', Consolas, monospace" }}
    >
      <div className="max-w-[640px] w-full flex flex-col items-center">
        {/* 反転タイトルバッジ */}
        <div className="bg-[#aaaaaa] text-[#0000aa] font-bold px-3 py-0.5 text-sm mb-8 tracking-wider">
          Windows
        </div>

        {/* エラーメッセージ本文 */}
        <div className="w-full text-sm sm:text-base leading-relaxed space-y-5 font-bold">
          <p>
            重大な例外 0E が 0028:C0011E36 の VXD VMM(01) + 00010E36 で発生しました。
            現在のアプリケーションは強制終了されます。
          </p>

          <ul className="space-y-2 pl-4">
            <li>* 画面をクリックするか、いずれかのキーを押すと現在のアプリケーションを終了してデスクトップへ戻ります。</li>
            <li>
              * もう一度 CTRL+ALT+DEL キーを押すとコンピュータを再起動します。この操作を行うと、保存されていないデータはすべて失われます。
            </li>
          </ul>

          <p className="text-center pt-6 animate-pulse">
            続行するには画面をクリックするか、いずれかのキーを押してください _
          </p>
        </div>
      </div>
    </div>
  );
}