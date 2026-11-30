'use client';

import React, { useState } from 'react';

type Props = {
  onClose: (e: React.MouseEvent) => void;
  onFocus: () => void;
  zIndexClass: string;
  titleBarClass: string;
  onMinimize?: (e: React.MouseEvent) => void;
};

// 多項式の簡易記号微分関数（例: "3x^2 + 5x - 2" -> "6x + 5"）
function differentiatePolynomial(expr: string): string {
  const cleaned = expr.replace(/\s+/g, '').replace(/−/g, '-');
  if (!cleaned) return '0';

  // + と - で項に分割
  const terms = cleaned.match(/[+-]?[^+-]+/g);
  if (!terms) return 'Error';

  const derivedTerms: string[] = [];

  for (const term of terms) {
    // x を含まない定数項
    if (!term.includes('x')) {
      if (isNaN(Number(term))) return '式エラー';
      continue;
    }

    const parts = term.split('x');
    if (parts.length > 2) return '式エラー';

    // 係数の解析
    let coeffStr = parts[0];
    let coeff = 1;
    if (coeffStr === '' || coeffStr === '+') {
      coeff = 1;
    } else if (coeffStr === '-') {
      coeff = -1;
    } else {
      coeff = Number(coeffStr);
      if (isNaN(coeff)) return '式エラー';
    }

    // 指数の解析
    let exp = 1;
    if (parts[1] !== '') {
      if (!parts[1].startsWith('^')) return '式エラー';
      exp = Number(parts[1].slice(1));
      if (isNaN(exp)) return '式エラー';
    }

    const newCoeff = coeff * exp;
    const newExp = exp - 1;

    if (newCoeff === 0) continue;

    let formatted = '';
    if (newExp === 0) {
      formatted = `${newCoeff}`;
    } else if (newExp === 1) {
      if (newCoeff === 1) formatted = 'x';
      else if (newCoeff === -1) formatted = '-x';
      else formatted = `${newCoeff}x`;
    } else {
      if (newCoeff === 1) formatted = `x^${newExp}`;
      else if (newCoeff === -1) formatted = `-x^${newExp}`;
      else formatted = `${newCoeff}x^${newExp}`;
    }

    derivedTerms.push(formatted);
  }

  if (derivedTerms.length === 0) return '0';

  return derivedTerms
    .map((t, idx) => {
      if (idx === 0) return t;
      return t.startsWith('-') ? ` - ${t.slice(1)}` : ` + ${t}`;
    })
    .join('');
}

// 安全な数式評価関数
function evaluateMathExpression(expr: string): string {
  try {
    let sanitized = expr
      .replace(/\s+/g, '')
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/π/g, `(${Math.PI})`)
      .replace(/\^/g, '**')
      .replace(/sin\(/g, 'Math.sin(')
      .replace(/cos\(/g, 'Math.cos(')
      .replace(/tan\(/g, 'Math.tan(')
      .replace(/log\(/g, 'Math.log10(')
      .replace(/ln\(/g, 'Math.log(')
      .replace(/sqrt\(/g, 'Math.sqrt(');

    // 許可された文字以外が含まれていれば弾く
    if (/[^0-9+\-*/().,MathsincoagqrtPI]/.test(sanitized)) {
      return 'Error';
    }

    // eslint-disable-next-line no-new-func
    const result = Function(`"use strict"; return (${sanitized});`)();
    if (typeof result !== 'number' || !isFinite(result)) {
      return 'Error';
    }
    return String(Number(result.toPrecision(12)));
  } catch {
    return 'Error';
  }
}

export default function CalcWindow({ onClose, onFocus, zIndexClass, titleBarClass, onMinimize }: Props) {
  const [display, setDisplay] = useState('0');
  const [isScientific, setIsScientific] = useState(true);
  const [isViewMenuOpen, setIsViewMenuOpen] = useState(false);
  const [memory, setMemory] = useState<number>(0);

  const appendToken = (token: string) => {
    setDisplay((prev) => {
      if (prev === 'Error' || prev === '式エラー') return token;
      if (prev === '0' && !['.', '+', '-', '*', '/', '^'].includes(token)) {
        return token;
      }
      return prev + token;
    });
  };

  const handleClearAll = () => setDisplay('0');

  const handleBackspace = () => {
    setDisplay((prev) => {
      if (prev === 'Error' || prev === '式エラー' || prev.length <= 1) return '0';
      return prev.slice(0, -1);
    });
  };

  const handleToggleSign = () => {
    setDisplay((prev) => {
      if (prev === '0' || prev === 'Error' || prev === '式エラー') return prev;
      return prev.startsWith('-') ? prev.slice(1) : '-' + prev;
    });
  };

  const handleSqrt = () => {
    const val = Number(evaluateMathExpression(display));
    if (isNaN(val) || val < 0) {
      setDisplay('Error');
    } else {
      setDisplay(String(Number(Math.sqrt(val).toPrecision(12))));
    }
  };

  const handleReciprocal = () => {
    const val = Number(evaluateMathExpression(display));
    if (isNaN(val) || val === 0) {
      setDisplay('Error');
    } else {
      setDisplay(String(Number((1 / val).toPrecision(12))));
    }
  };

  const handlePercent = () => {
    const val = Number(evaluateMathExpression(display));
    if (isNaN(val)) {
      setDisplay('Error');
    } else {
      setDisplay(String(Number((val / 100).toPrecision(12))));
    }
  };

  const handleEquals = () => {
    if (display.includes('x')) {
      return;
    }
    setDisplay(evaluateMathExpression(display));
  };

  const handleDerivative = () => {
    setDisplay(differentiatePolynomial(display));
  };

  return (
    <div
      onClick={() => {
        onFocus();
        if (isViewMenuOpen) setIsViewMenuOpen(false);
      }}
      className={`${
        isScientific ? 'w-[340px]' : 'w-[250px]'
      } win98-border p-[2px] flex flex-col bg-[#c0c0c0] shadow-md ${zIndexClass}`}
    >
      {/* タイトルバー */}
      <div className={`flex justify-between items-center px-1 py-[2px] handle cursor-move ${titleBarClass}`}>
        <div className="flex items-center gap-1">
          <img src="https://win98icons.alexmeub.com/icons/png/calculator-1.png" className="w-4 h-4" alt="icon" />
          <span className="font-bold text-xs tracking-wider">電卓</span>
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
        <span className="cursor-default">
          <span className="underline">E</span>dit
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsViewMenuOpen((prev) => !prev);
          }}
          className={`px-1 cursor-pointer ${
            isViewMenuOpen ? 'bg-[#000080] text-white' : 'hover:bg-[#000080] hover:text-white'
          }`}
        >
          <span className="underline">V</span>iew
        </button>
        <span className="cursor-default">
          <span className="underline">H</span>elp
        </span>

        {isViewMenuOpen && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute top-full left-10 mt-[1px] w-[140px] win98-border bg-[#c0c0c0] p-[2px] z-50 shadow-md text-xs text-black"
          >
            <button
              type="button"
              onClick={() => {
                setIsScientific(false);
                setIsViewMenuOpen(false);
              }}
              className="w-full text-left px-2 py-1 hover:bg-[#000080] hover:text-white flex items-center gap-1"
            >
              <span className="w-3 inline-block">{!isScientific ? '•' : ''}</span>
              <span>標準電卓</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsScientific(true);
                setIsViewMenuOpen(false);
              }}
              className="w-full text-left px-2 py-1 hover:bg-[#000080] hover:text-white flex items-center gap-1"
            >
              <span className="w-3 inline-block">{isScientific ? '•' : ''}</span>
              <span>関数電卓</span>
            </button>
          </div>
        )}
      </div>

      {/* 表示ディスプレイ */}
      <div className="p-2">
        <input
          type="text"
          value={display}
          onChange={(e) => setDisplay(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleEquals();
            }
          }}
          className="w-full win98-inset bg-white px-2 py-1 text-right font-mono text-sm text-black outline-none"
        />
      </div>

      {/* 編集・クリアボタン列 */}
      <div className="px-2 pb-1.5 flex items-center justify-between gap-1 text-[11px]">
        <div className="w-7 h-6 win98-inset flex items-center justify-center text-black font-bold">
          {memory !== 0 ? 'M' : ''}
        </div>
        <div className="flex gap-1 flex-1 justify-end">
          <button onClick={handleBackspace} className="win98-border px-2 py-1 text-[#800000] font-bold">
            BackSpace
          </button>
          <button onClick={() => setDisplay('0')} className="win98-border px-2.5 py-1 text-[#800000] font-bold">
            CE
          </button>
          <button onClick={handleClearAll} className="win98-border px-3 py-1 text-[#800000] font-bold">
            C
          </button>
        </div>
      </div>

      {/* メインキーパッド */}
      <div className="px-2 pb-2 flex gap-2 text-xs">
        {/* 関数電卓キー */}
        {isScientific && (
          <div className="grid grid-cols-2 gap-1 w-[104px] flex-shrink-0">
            <button
              onClick={handleDerivative}
              title="多項式をxで微分します（例: 3x^2 -> 6x）"
              className="win98-border py-1.5 text-[#800080] font-bold bg-[#d8d0e0]"
            >
              d/dx
            </button>
            <button onClick={() => appendToken('x')} className="win98-border py-1.5 text-[#800080] font-bold italic">
              x
            </button>
            <button onClick={() => appendToken('^')} className="win98-border py-1.5 text-[#800080] font-bold">
              x^y
            </button>
            <button onClick={() => appendToken('^2')} className="win98-border py-1.5 text-[#800080] font-bold">
              x^2
            </button>
            <button onClick={() => appendToken('sin(')} className="win98-border py-1.5 text-[#800080]">
              sin
            </button>
            <button onClick={() => appendToken('cos(')} className="win98-border py-1.5 text-[#800080]">
              cos
            </button>
            <button onClick={() => appendToken('tan(')} className="win98-border py-1.5 text-[#800080]">
              tan
            </button>
            <button onClick={() => appendToken('log(')} className="win98-border py-1.5 text-[#800080]">
              log
            </button>
            <button onClick={() => appendToken('(')} className="win98-border py-1.5 text-[#800080]">
              (
            </button>
            <button onClick={() => appendToken(')')} className="win98-border py-1.5 text-[#800080]">
              )
            </button>
          </div>
        )}

        {/* メモリ＋数字・四則演算キー */}
        <div className="flex-1 grid grid-cols-5 gap-1">
          {/* 1行目 */}
          <button onClick={() => setMemory(0)} className="win98-border py-1.5 text-[#800000]">
            MC
          </button>
          <button onClick={() => appendToken('7')} className="win98-border py-1.5 text-[#000080] font-bold">
            7
          </button>
          <button onClick={() => appendToken('8')} className="win98-border py-1.5 text-[#000080] font-bold">
            8
          </button>
          <button onClick={() => appendToken('9')} className="win98-border py-1.5 text-[#000080] font-bold">
            9
          </button>
          <button onClick={() => appendToken('/')} className="win98-border py-1.5 text-[#800000] font-bold">
            /
          </button>
          <button onClick={handleSqrt} className="win98-border py-1.5 text-[#000080]">
            sqrt
          </button>

          {/* 2行目 */}
          <button
            onClick={() => setDisplay(String(memory))}
            className="win98-border py-1.5 text-[#800000]"
          >
            MR
          </button>
          <button onClick={() => appendToken('4')} className="win98-border py-1.5 text-[#000080] font-bold">
            4
          </button>
          <button onClick={() => appendToken('5')} className="win98-border py-1.5 text-[#000080] font-bold">
            5
          </button>
          <button onClick={() => appendToken('6')} className="win98-border py-1.5 text-[#000080] font-bold">
            6
          </button>
          <button onClick={() => appendToken('*')} className="win98-border py-1.5 text-[#800000] font-bold">
            *
          </button>
          <button onClick={handlePercent} className="win98-border py-1.5 text-[#000080]">
            %
          </button>

          {/* 3行目 */}
          <button
            onClick={() => {
              const v = Number(evaluateMathExpression(display));
              if (!isNaN(v)) setMemory(v);
            }}
            className="win98-border py-1.5 text-[#800000]"
          >
            MS
          </button>
          <button onClick={() => appendToken('1')} className="win98-border py-1.5 text-[#000080] font-bold">
            1
          </button>
          <button onClick={() => appendToken('2')} className="win98-border py-1.5 text-[#000080] font-bold">
            2
          </button>
          <button onClick={() => appendToken('3')} className="win98-border py-1.5 text-[#000080] font-bold">
            3
          </button>
          <button onClick={() => appendToken('-')} className="win98-border py-1.5 text-[#800000] font-bold">
            -
          </button>
          <button onClick={handleReciprocal} className="win98-border py-1.5 text-[#000080]">
            1/x
          </button>

          {/* 4行目 */}
          <button
            onClick={() => {
              const v = Number(evaluateMathExpression(display));
              if (!isNaN(v)) setMemory((m) => m + v);
            }}
            className="win98-border py-1.5 text-[#800000]"
          >
            M+
          </button>
          <button onClick={() => appendToken('0')} className="win98-border py-1.5 text-[#000080] font-bold">
            0
          </button>
          <button onClick={handleToggleSign} className="win98-border py-1.5 text-[#000080]">
            +/-
          </button>
          <button onClick={() => appendToken('.')} className="win98-border py-1.5 text-[#000080] font-bold">
            .
          </button>
          <button onClick={() => appendToken('+')} className="win98-border py-1.5 text-[#800000] font-bold">
            +
          </button>
          <button onClick={handleEquals} className="win98-border py-1.5 text-[#800000] font-bold">
            =
          </button>
        </div>
      </div>
    </div>
  );
}