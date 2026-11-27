'use client';
import React from 'react';

type Props = {
  onRecover: () => void;
};

export default function BsodScreen({ onRecover }: Props) {
  return (
    <div 
      className="fixed inset-0 bg-[#0000AA] text-white font-mono z-[9999] flex flex-col p-10 cursor-none select-none"
      onClick={onRecover} // 画面クリックで復旧できるようにしておく
    >
      <div className="bg-white text-[#0000AA] px-2 py-1 mx-auto font-bold mb-8">
        Windows
      </div>
      <p className="mb-4">A fatal exception 0E has occurred at 0028:C0011E36 in VXD VMM(01) + 00010E36. The current application will be terminated.</p>
      <ul className="list-disc pl-8 mb-4 space-y-2">
        <li>Press any key to terminate the current application.</li>
        <li>Press CTRL+ALT+DEL again to restart your computer. You will lose any unsaved information in all applications.</li>
      </ul>
      <p className="text-center mt-8">Press any key to continue _</p>
    </div>
  );
}