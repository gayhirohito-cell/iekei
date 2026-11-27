'use client';

import React, { useState } from 'react';

type CalcProps = {
  onClose: (e: React.MouseEvent) => void;
  onFocus: () => void;
  zIndexClass: string;
  titleBarClass: string;
};

export default function CalcWindow({ onClose, onFocus, zIndexClass, titleBarClass }: CalcProps) {
  const [calcDisplay, setCalcDisplay] = useState('0');

  // 🌟 簡易的な多項式の微分エンジン (例: 3x^2 - 4x + 5 -> 6x - 4)
  const differentiate = (expr: string) => {
    try {
      // 空白を消し、引き算を "+-" に変換して項ごとに分割
      const terms = expr.replace(/\s+/g, '').replace(/-/g, '+-').split('+');
      const diffTerms = terms.map(term => {
        if (!term.includes('x')) return '0'; // 定数は0になる
        
        // ax^n の形を正規表現で解析
        const match = term.match(/^(-?\d*(?:\.\d+)?)\*?x(?:\^(-?\d*(?:\.\d+)?))?$/i);
        if (match) {
          // 係数(a) と 指数(n) を取得
          const coefStr = match[1] === '' || match[1] === '-' ? match[1] + '1' : match[1];
          const coef = parseFloat(coefStr || '1');
          const exp = parseFloat(match[2] || '1');
          
          const newCoef = coef * exp;
          const newExp = exp - 1;
          
          if (newCoef === 0) return '0';
          if (newExp === 0) return `${newCoef}`;
          if (newExp === 1) return `${newCoef}*x`;
          return `${newCoef}*x^${newExp}`;
        }
        return term; // 解析できない形はそのまま返す
      }).filter(t => t !== '0');

      if (diffTerms.length === 0) return '0';
      return diffTerms.join('+').replace(/\+-/g, '-'); // "+-" を "-" に戻す
    } catch (e) {
      return 'Error';
    }
  };

  const handleInput = (val: string) => {
    if (val === 'C') {
      setCalcDisplay('0');
      return;
    }
    
    if (val === 'DEL') {
      setCalcDisplay(prev => prev.length > 1 && prev !== 'Error' ? prev.slice(0, -1) : '0');
      return;
    }

    if (val === 'd/dx') {
      // 画面の数式を微分する
      setCalcDisplay(prev => differentiate(prev));
      return;
    }

    if (val === '=') {
      try {
        // 計算用に文字列を置換 (例: √() -> Math.sqrt(), ^ -> **)
        let toEval = calcDisplay
          .replace(/√\(/g, 'Math.sqrt(')
          .replace(/sin\(/g, 'Math.sin(')
          .replace(/cos\(/g, 'Math.cos(')
          .replace(/tan\(/g, 'Math.tan(')
          .replace(/\^/g, '**')
          .replace(/π/g, 'Math.PI')
          .replace(/e/g, 'Math.E');

        // 安全な範囲で文字列を数式として評価
        // eslint-disable-next-line no-new-func
        const result = new Function('return ' + toEval)();
        
        // 割り切れない小数は丸めるなど
        let finalResult = String(result);
        if (finalResult.length > 12) finalResult = parseFloat(result).toPrecision(10);
        
        setCalcDisplay(finalResult);
      } catch {
        setCalcDisplay('Error');
      }
      return;
    }

    // 通常の文字入力
    setCalcDisplay(prev => (prev === '0' || prev === 'Error' ? val : prev + val));
  };

  return (
    <div onClick={onFocus} className={`absolute top-[20%] left-[25%] w-[340px] win98-border p-[2px] flex flex-col ${zIndexClass}`}>
      <style>{`
        .calc-btn-sci { background: #c0c0c0; border: 1px solid; border-color: #fff #808080 #808080 #fff; color: #000080; cursor: pointer; font-size: 12px; }
        .calc-btn-sci:active { border-color: #808080 #fff #fff #808080; }
        .calc-btn-num { background: #c0c0c0; border: 1px solid; border-color: #fff #808080 #808080 #fff; color: blue; font-weight: bold; cursor: pointer; }
        .calc-btn-num:active { border-color: #808080 #fff #fff #808080; }
        .calc-btn-op { background: #c0c0c0; border: 1px solid; border-color: #fff #808080 #808080 #fff; color: red; font-weight: bold; cursor: pointer; }
        .calc-btn-op:active { border-color: #808080 #fff #fff #808080; }
      `}</style>

      {/* タイトルバー */}
      <div className={`flex justify-between items-center px-1 py-[2px] ${titleBarClass}`}>
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 bg-[url('https://win98icons.alexmeub.com/icons/png/calculator-1.png')] bg-contain"></div>
          <span className="font-bold text-xs tracking-wider">関数電卓</span>
        </div>
        <button onClick={onClose} className="w-[16px] h-[14px] win98-border text-black flex items-center justify-center font-bold pb-1" style={{fontSize: '10px'}}>×</button>
      </div>
      
      <div className="bg-[#c0c0c0] p-2 flex flex-col gap-2">
        {/* ディスプレイ（直接入力も可能） */}
        <input 
          type="text"
          value={calcDisplay}
          onChange={(e) => setCalcDisplay(e.target.value)}
          className="win98-inset bg-white p-1 text-right text-black font-mono text-xl font-bold outline-none w-full"
          spellCheck="false"
        />
        
        {/* ボタン群 (6行 × 5列) */}
        <div className="grid grid-cols-5 gap-1 mt-1">
          {/* 1行目 */}
          <button onClick={() => handleInput('sin(')} className="calc-btn-sci py-1">sin</button>
          <button onClick={() => handleInput('cos(')} className="calc-btn-sci py-1">cos</button>
          <button onClick={() => handleInput('tan(')} className="calc-btn-sci py-1">tan</button>
          <button onClick={() => handleInput('(')} className="calc-btn-sci py-1">(</button>
          <button onClick={() => handleInput(')')} className="calc-btn-sci py-1">)</button>

          {/* 2行目 */}
          <button onClick={() => handleInput('√(')} className="calc-btn-sci py-1">√</button>
          <button onClick={() => handleInput('^2')} className="calc-btn-sci py-1">x²</button>
          <button onClick={() => handleInput('^')} className="calc-btn-sci py-1">x^y</button>
          <button onClick={() => handleInput('C')} className="calc-btn-op py-1">C</button>
          <button onClick={() => handleInput('DEL')} className="calc-btn-op py-1">DEL</button>

          {/* 3行目 */}
          <button onClick={() => handleInput('7')} className="calc-btn-num py-1">7</button>
          <button onClick={() => handleInput('8')} className="calc-btn-num py-1">8</button>
          <button onClick={() => handleInput('9')} className="calc-btn-num py-1">9</button>
          <button onClick={() => handleInput('/')} className="calc-btn-op py-1">/</button>
          <button onClick={() => handleInput('x')} className="calc-btn-sci py-1 font-bold">x</button>

          {/* 4行目 */}
          <button onClick={() => handleInput('4')} className="calc-btn-num py-1">4</button>
          <button onClick={() => handleInput('5')} className="calc-btn-num py-1">5</button>
          <button onClick={() => handleInput('6')} className="calc-btn-num py-1">6</button>
          <button onClick={() => handleInput('*')} className="calc-btn-op py-1">*</button>
          <button onClick={() => handleInput('d/dx')} className="calc-btn-sci py-1 font-bold bg-[#a0a0a0]">d/dx</button>

          {/* 5行目 */}
          <button onClick={() => handleInput('1')} className="calc-btn-num py-1">1</button>
          <button onClick={() => handleInput('2')} className="calc-btn-num py-1">2</button>
          <button onClick={() => handleInput('3')} className="calc-btn-num py-1">3</button>
          <button onClick={() => handleInput('-')} className="calc-btn-op py-1">-</button>
          <button onClick={() => handleInput('π')} className="calc-btn-sci py-1">π</button>

          {/* 6行目 */}
          <button onClick={() => handleInput('0')} className="calc-btn-num py-1">0</button>
          <button onClick={() => handleInput('.')} className="calc-btn-num py-1">.</button>
          <button onClick={() => handleInput('=')} className="calc-btn-op py-1 col-span-2">=</button>
          <button onClick={() => handleInput('+')} className="calc-btn-op py-1">+</button>
        </div>
      </div>
    </div>
  );
}