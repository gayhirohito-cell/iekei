'use client';

import React, { useState, useMemo } from 'react';

type Props = {
  onClose: (e: React.MouseEvent) => void;
  onFocus: () => void;
  zIndexClass: string;
  titleBarClass: string;
  onMinimize?: (e: React.MouseEvent) => void;
  onMaximize?: (e: React.MouseEvent) => void;
  isMaximized?: boolean;
};

type ToolTab = 'text' | 'password' | 'dev';

export default function PowerToysWindow({
  onClose,
  onFocus,
  zIndexClass,
  titleBarClass,
  onMinimize,
  onMaximize,
  isMaximized = false,
}: Props) {
  const [activeTab, setActiveTab] = useState<ToolTab>('text');
  const [statusMessage, setStatusMessage] = useState<string>('準備完了');

  // --- タブ1: テキスト解析・変換 ---
  const [textInput, setTextInput] = useState<string>('');

  const textStats = useMemo(() => {
    const charsWithSpace = Array.from(textInput).length;
    const charsWithoutSpace = Array.from(textInput.replace(/\s/g, '')).length;
    const lines = textInput === '' ? 0 : textInput.split(/\r\n|\r|\n/).length;
    const bytes = new TextEncoder().encode(textInput).length;
    return { charsWithSpace, charsWithoutSpace, lines, bytes };
  }, [textInput]);

  const showTemporaryStatus = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => {
      setStatusMessage('準備完了');
    }, 2500);
  };

  const handleCopy = async (content: string) => {
    if (!content) return;
    try {
      await navigator.clipboard.writeText(content);
      showTemporaryStatus('クリップボードにコピーしました');
    } catch {
      showTemporaryStatus('コピーに失敗しました');
    }
  };

  const transformText = (type: 'upper' | 'lower' | 'toHalf' | 'toFull' | 'trimLines' | 'singleLine') => {
    if (!textInput) return;
    let next = textInput;
    switch (type) {
      case 'upper':
        next = textInput.toUpperCase();
        break;
      case 'lower':
        next = textInput.toLowerCase();
        break;
      case 'toHalf':
        next = textInput
          .replace(/[！-～]/g, (s) => String.fromCharCode(s.charCodeAt(0) - 0xfee0))
          .replace(/ /g, ' ');
        break;
      case 'toFull':
        next = textInput
          .replace(/[!-~]/g, (s) => String.fromCharCode(s.charCodeAt(0) + 0xfee0))
          .replace(/ /g, ' ');
        break;
      case 'trimLines':
        next = textInput
          .split(/\r\n|\r|\n/)
          .map((line) => line.trim())
          .filter((line) => line.length > 0)
          .join('\n');
        break;
      case 'singleLine':
        next = textInput.replace(/\r\n|\r|\n/g, ' ');
        break;
    }
    setTextInput(next);
    showTemporaryStatus('テキストを変換しました');
  };

  // --- タブ2: パスワード生成 ---
  const [pwLength, setPwLength] = useState<number>(16);
  const [useUpper, setUseUpper] = useState<boolean>(true);
  const [useLower, setUseLower] = useState<boolean>(true);
  const [useNumbers, setUseNumbers] = useState<boolean>(true);
  const [useSymbols, setUseSymbols] = useState<boolean>(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState<boolean>(false);
  const [generatedPw, setGeneratedPw] = useState<string>('');
  const [pwHistory, setPwHistory] = useState<string[]>([]);

  const handleGeneratePassword = () => {
    let upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let lower = 'abcdefghijklmnopqrstuvwxyz';
    let numbers = '0123456789';
    let symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';

    if (excludeAmbiguous) {
      upper = upper.replace(/[IO]/g, '');
      lower = lower.replace(/[lo]/g, '');
      numbers = numbers.replace(/[01]/g, '');
      symbols = symbols.replace(/[|]/g, '');
    }

    let pool = '';
    if (useUpper) pool += upper;
    if (useLower) pool += lower;
    if (useNumbers) pool += numbers;
    if (useSymbols) pool += symbols;

    if (!pool) {
      showTemporaryStatus('文字種を1つ以上選択してください');
      return;
    }

    const array = new Uint32Array(pwLength);
    window.crypto.getRandomValues(array);
    let result = '';
    for (let i = 0; i < pwLength; i++) {
      result += pool[array[i] % pool.length];
    }

    setGeneratedPw(result);
    setPwHistory((prev) => [result, ...prev.slice(0, 4)]);
    showTemporaryStatus('新しいパスワードを生成しました');
  };

  // --- タブ3: 開発者ツール (JSON / Base64 / URL) ---
  const [devInput, setDevInput] = useState<string>('');
  const [devOutput, setDevOutput] = useState<string>('');
  const [devError, setDevError] = useState<string | null>(null);

  const runDevTool = (
    action: 'jsonPretty' | 'jsonMinify' | 'base64Encode' | 'base64Decode' | 'urlEncode' | 'urlDecode'
  ) => {
    setDevError(null);
    if (!devInput.trim()) {
      setDevOutput('');
      return;
    }

    try {
      switch (action) {
        case 'jsonPretty': {
          const parsed = JSON.parse(devInput);
          setDevOutput(JSON.stringify(parsed, null, 2));
          showTemporaryStatus('JSONを整形しました');
          break;
        }
        case 'jsonMinify': {
          const parsed = JSON.parse(devInput);
          setDevOutput(JSON.stringify(parsed));
          showTemporaryStatus('JSONを圧縮しました');
          break;
        }
        case 'base64Encode': {
          const bytes = new TextEncoder().encode(devInput);
          let binary = '';
          bytes.forEach((b) => {
            binary += String.fromCharCode(b);
          });
          setDevOutput(btoa(binary));
          showTemporaryStatus('Base64エンコード完了');
          break;
        }
        case 'base64Decode': {
          const binary = atob(devInput.trim());
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
          }
          setDevOutput(new TextDecoder().decode(bytes));
          showTemporaryStatus('Base64デコード完了');
          break;
        }
        case 'urlEncode': {
          setDevOutput(encodeURIComponent(devInput));
          showTemporaryStatus('URLエンコード完了');
          break;
        }
        case 'urlDecode': {
          setDevOutput(decodeURIComponent(devInput.trim()));
          showTemporaryStatus('URLデコード完了');
          break;
        }
      }
    } catch (err) {
      setDevError(err instanceof Error ? err.message : '変換処理中にエラーが発生しました');
      showTemporaryStatus('エラーが発生しました');
    }
  };

  return (
    <div
      onClick={onFocus}
      className={`${
        isMaximized ? 'w-full h-full' : 'w-[500px] h-[420px]'
      } win98-border p-[2px] flex flex-col bg-[#c0c0c0] shadow-md ${zIndexClass}`}
    >
      {/* タイトルバー */}
      <div
        onDoubleClick={onMaximize}
        className={`flex justify-between items-center px-1 py-[2px] handle cursor-move ${titleBarClass}`}
      >
        <div className="flex items-center gap-1">
          <img src="https://win98icons.alexmeub.com/icons/png/settings_gear-1.png" className="w-4 h-4" alt="icon" />
          <span className="font-bold text-xs tracking-wider">PowerToys 98 - ユーティリティ</span>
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

      {/* プロパティシート風タブバー */}
      <div className="flex px-2 pt-2 gap-1 text-xs font-bold border-b border-[#808080]">
        <button
          type="button"
          onClick={() => setActiveTab('text')}
          className={`px-3 py-1 text-black cursor-pointer ${
            activeTab === 'text' ? 'win98-border-active bg-[#dfdfdf]' : 'win98-border'
          }`}
        >
          テキスト解析・変換
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('password')}
          className={`px-3 py-1 text-black cursor-pointer ${
            activeTab === 'password' ? 'win98-border-active bg-[#dfdfdf]' : 'win98-border'
          }`}
        >
          パスワード生成
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('dev')}
          className={`px-3 py-1 text-black cursor-pointer ${
            activeTab === 'dev' ? 'win98-border-active bg-[#dfdfdf]' : 'win98-border'
          }`}
        >
          JSON / Base64 / URL
        </button>
      </div>

      {/* === タブ1：テキスト解析・変換 === */}
      {activeTab === 'text' && (
        <div className="flex-1 flex flex-col p-2.5 overflow-hidden text-black gap-2">
          {/* リアルタイム統計カウンター */}
          <div className="grid grid-cols-4 gap-1.5 text-center text-[11px]">
            <div className="win98-inset bg-white py-1 px-1">
              <div className="text-gray-600 text-[10px]">文字数(空白込)</div>
              <div className="font-mono font-bold text-xs text-[#000080]">{textStats.charsWithSpace}</div>
            </div>
            <div className="win98-inset bg-white py-1 px-1">
              <div className="text-gray-600 text-[10px]">文字数(空白抜)</div>
              <div className="font-mono font-bold text-xs text-[#000080]">{textStats.charsWithoutSpace}</div>
            </div>
            <div className="win98-inset bg-white py-1 px-1">
              <div className="text-gray-600 text-[10px]">行数</div>
              <div className="font-mono font-bold text-xs text-[#000080]">{textStats.lines}</div>
            </div>
            <div className="win98-inset bg-white py-1 px-1">
              <div className="text-gray-600 text-[10px]">UTF-8 バイト</div>
              <div className="font-mono font-bold text-xs text-[#000080]">{textStats.bytes}</div>
            </div>
          </div>

          {/* 変換ツールボタン群 */}
          <div className="flex flex-wrap gap-1 text-[11px]">
            <button type="button" onClick={() => transformText('upper')} className="win98-border px-2 py-0.5 cursor-pointer">
              大文字化
            </button>
            <button type="button" onClick={() => transformText('lower')} className="win98-border px-2 py-0.5 cursor-pointer">
              小文字化
            </button>
            <button type="button" onClick={() => transformText('toHalf')} className="win98-border px-2 py-0.5 cursor-pointer">
              全角→半角
            </button>
            <button type="button" onClick={() => transformText('toFull')} className="win98-border px-2 py-0.5 cursor-pointer">
              半角→全角
            </button>
            <button type="button" onClick={() => transformText('trimLines')} className="win98-border px-2 py-0.5 cursor-pointer">
              空行・前後空白除去
            </button>
            <button type="button" onClick={() => transformText('singleLine')} className="win98-border px-2 py-0.5 cursor-pointer">
              1行に結合
            </button>
          </div>

          {/* 入力テキストエリア */}
          <textarea
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="ここにテキストを貼り付けると文字数・バイト数を自動計測します..."
            className="flex-1 win98-inset bg-white p-2 font-mono text-xs resize-none outline-none leading-relaxed"
          />

          {/* 下部アクションボタン */}
          <div className="flex justify-end gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => setTextInput('')}
              className="win98-border px-3 py-1 cursor-pointer"
            >
              クリア
            </button>
            <button
              type="button"
              onClick={() => handleCopy(textInput)}
              className="win98-border px-3 py-1 font-bold cursor-pointer"
            >
              コピー
            </button>
          </div>
        </div>
      )}

      {/* === タブ2：パスワード生成 === */}
      {activeTab === 'password' && (
        <div className="flex-1 flex flex-col p-2.5 overflow-y-auto text-black gap-2.5 text-xs">
          {/* 生成結果ボックス */}
          <div className="flex gap-1.5">
            <input
              type="text"
              readOnly
              value={generatedPw}
              placeholder="「生成する」ボタンを押してください"
              className="flex-1 win98-inset bg-white px-2 py-1.5 font-mono text-sm font-bold text-[#000080] outline-none"
            />
            <button
              type="button"
              onClick={() => handleCopy(generatedPw)}
              className="win98-border px-3 py-1 font-bold cursor-pointer"
            >
              コピー
            </button>
          </div>

          {/* オプション設定枠 */}
          <div className="win98-inset bg-[#efefef] p-2.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold">文字数: {pwLength} 文字</span>
              <input
                type="range"
                min={8}
                max={64}
                value={pwLength}
                onChange={(e) => setPwLength(Number(e.target.value))}
                className="w-48 accent-[#000080] cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-gray-300">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={useUpper} onChange={(e) => setUseUpper(e.target.checked)} />
                <span>英大文字 (A-Z)</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={useLower} onChange={(e) => setUseLower(e.target.checked)} />
                <span>英小文字 (a-z)</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={useNumbers} onChange={(e) => setUseNumbers(e.target.checked)} />
                <span>数字 (0-9)</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={useSymbols} onChange={(e) => setUseSymbols(e.target.checked)} />
                <span>記号 (!@#$%...)</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer col-span-2">
                <input
                  type="checkbox"
                  checked={excludeAmbiguous}
                  onChange={(e) => setExcludeAmbiguous(e.target.checked)}
                />
                <span>紛らわしい文字を除外 (I, l, 1, O, 0, |)</span>
              </label>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGeneratePassword}
            className="win98-border py-1.5 font-bold text-xs cursor-pointer"
          >
            ランダムパスワードを生成する
          </button>

          {/* 生成履歴 */}
          {pwHistory.length > 0 && (
            <div className="flex-1 flex flex-col min-h-0">
              <div className="text-[11px] font-bold mb-1">生成履歴（クリックでコピー）:</div>
              <div className="flex-1 win98-inset bg-white p-1.5 overflow-y-auto space-y-1 font-mono text-[11px]">
                {pwHistory.map((item, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleCopy(item)}
                    className="px-1.5 py-0.5 hover:bg-[#000080] hover:text-white cursor-pointer truncate"
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* === タブ3：JSON / Base64 / URL === */}
      {activeTab === 'dev' && (
        <div className="flex-1 flex flex-col p-2.5 overflow-hidden text-black gap-1.5 text-xs">
          {/* 操作ボタン群 */}
          <div className="flex flex-wrap gap-1 text-[11px]">
            <button type="button" onClick={() => runDevTool('jsonPretty')} className="win98-border px-2 py-0.5 cursor-pointer">
              JSON整形
            </button>
            <button type="button" onClick={() => runDevTool('jsonMinify')} className="win98-border px-2 py-0.5 cursor-pointer">
              JSON圧縮
            </button>
            <button type="button" onClick={() => runDevTool('base64Encode')} className="win98-border px-2 py-0.5 cursor-pointer">
              Base64化
            </button>
            <button type="button" onClick={() => runDevTool('base64Decode')} className="win98-border px-2 py-0.5 cursor-pointer">
              Base64解除
            </button>
            <button type="button" onClick={() => runDevTool('urlEncode')} className="win98-border px-2 py-0.5 cursor-pointer">
              URLエンコード
            </button>
            <button type="button" onClick={() => runDevTool('urlDecode')} className="win98-border px-2 py-0.5 cursor-pointer">
              URLデコード
            </button>
          </div>

          {/* 入力欄 */}
          <div className="flex-1 flex flex-col min-h-0">
            <div className="text-[11px] font-bold mb-0.5">入力データ:</div>
            <textarea
              value={devInput}
              onChange={(e) => setDevInput(e.target.value)}
              placeholder='例: {"name":"win98","year":1998} やエンコードしたい文字列'
              className="flex-1 win98-inset bg-white p-1.5 font-mono text-xs resize-none outline-none"
            />
          </div>

          {/* エラー表示 */}
          {devError && (
            <div className="bg-red-100 border border-red-700 text-red-800 px-2 py-1 text-[11px] font-mono truncate">
              エラー: {devError}
            </div>
          )}

          {/* 出力欄 */}
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex justify-between items-center mb-0.5">
              <span className="text-[11px] font-bold">変換結果:</span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setDevInput(devOutput);
                    setDevOutput('');
                  }}
                  className="win98-border px-2 py-0.2 text-[10px] cursor-pointer"
                >
                  結果を上へ移動
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy(devOutput)}
                  className="win98-border px-2 py-0.2 text-[10px] font-bold cursor-pointer"
                >
                  結果をコピー
                </button>
              </div>
            </div>
            <textarea
              readOnly
              value={devOutput}
              placeholder="変換結果がここに表示されます"
              className="flex-1 win98-inset bg-[#f7f7f7] p-1.5 font-mono text-xs resize-none outline-none"
            />
          </div>
        </div>
      )}

      {/* ステータスバー */}
      <div className="h-5 px-2 flex items-center justify-between text-[11px] text-black border-t border-white">
        <span>{statusMessage}</span>
        <span>PowerToys 98</span>
      </div>
    </div>
  );
}