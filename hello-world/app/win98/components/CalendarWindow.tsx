'use client';

import React, { useState, useEffect, useMemo } from 'react';

type Props = {
  onClose: (e: React.MouseEvent) => void;
  onFocus: () => void;
  zIndexClass: string;
  titleBarClass: string;
  onMinimize?: (e: React.MouseEvent) => void;
  onMaximize?: (e: React.MouseEvent) => void;
  isMaximized?: boolean;
};

type ScheduleEvent = {
  id: string;
  time: string;
  title: string;
  done: boolean;
};

type EventMap = Record<string, ScheduleEvent[]>;

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

// YYYY-MM-DD 形式のキー生成
const formatDateKey = (year: number, monthZeroBased: number, day: number): string => {
  const m = String(monthZeroBased + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
};

// 第N月曜日の日付を返す（monthZeroBased: 0〜11）
const getNthMonday = (year: number, monthZeroBased: number, nth: number): number => {
  const firstDayOfWeek = new Date(year, monthZeroBased, 1).getDay();
  const firstMonday = firstDayOfWeek <= 1 ? 1 + (1 - firstDayOfWeek) : 1 + (8 - firstDayOfWeek);
  return firstMonday + (nth - 1) * 7;
};

// 日本の祝日マップを生成（対象年）
const getJapaneseHolidays = (year: number): Record<string, string> => {
  const holidays: Record<string, string> = {};

  const setHoliday = (m: number, d: number, name: string) => {
    holidays[formatDateKey(year, m - 1, d)] = name;
  };

  // 固定祝日
  setHoliday(1, 1, '元日');
  setHoliday(2, 11, '建国記念の日');
  if (year >= 2020) setHoliday(2, 23, '天皇誕生日');
  setHoliday(4, 29, '昭和の日');
  setHoliday(5, 3, '憲法記念日');
  setHoliday(5, 4, 'みどりの日');
  setHoliday(5, 5, 'こどもの日');
  if (year >= 2016) setHoliday(8, 11, '山の日');
  setHoliday(11, 3, '文化の日');
  setHoliday(11, 23, '勤労感謝の日');

  // ハッピーマンデー
  setHoliday(1, getNthMonday(year, 0, 2), '成人の日');
  setHoliday(7, getNthMonday(year, 6, 3), '海の日');
  setHoliday(9, getNthMonday(year, 8, 3), '敬老の日');
  setHoliday(10, getNthMonday(year, 9, 2), 'スポーツの日');

  // 春分の日・秋分の日（1980〜2099年近似式）
  if (year >= 1980 && year <= 2099) {
    const vernalDay = Math.floor(20.8431 + 0.242194 * (year - 1980) - Math.floor((year - 1980) / 4));
    const autumnalDay = Math.floor(23.2488 + 0.242194 * (year - 1980) - Math.floor((year - 1980) / 4));
    setHoliday(3, vernalDay, '春分の日');
    setHoliday(9, autumnalDay, '秋分の日');
  }

  // 振替休日（日曜が祝日の場合、翌日以降の最初の平日を振替休日にする）
  const baseKeys = Object.keys(holidays).sort();
  for (const key of baseKeys) {
    const [y, m, d] = key.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    if (date.getDay() === 0) {
      const nextDate = new Date(y, m - 1, d + 1);
      while (holidays[formatDateKey(nextDate.getFullYear(), nextDate.getMonth(), nextDate.getDate())]) {
        nextDate.setDate(nextDate.getDate() + 1);
      }
      const subKey = formatDateKey(nextDate.getFullYear(), nextDate.getMonth(), nextDate.getDate());
      holidays[subKey] = '振替休日';
    }
  }

  return holidays;
};

export default function CalendarWindow({
  onClose,
  onFocus,
  zIndexClass,
  titleBarClass,
  onMinimize,
  onMaximize,
  isMaximized = false,
}: Props) {
  const today = useMemo(() => new Date(), []);
  const todayKey = useMemo(
    () => formatDateKey(today.getFullYear(), today.getMonth(), today.getDate()),
    [today]
  );

  const [viewYear, setViewYear] = useState<number>(today.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(today.getMonth()); // 0 - 11
  const [selectedKey, setSelectedKey] = useState<string>(todayKey);

  const [eventsMap, setEventsMap] = useState<EventMap>({});
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [newTime, setNewTime] = useState<string>('');
  const [newTitle, setNewTitle] = useState<string>('');

  // localStorage から予定を読み込み
  useEffect(() => {
    try {
      const saved = localStorage.getItem('win98_calendar_events');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          setEventsMap(parsed);
        }
      }
    } catch {
      // 読み込み失敗時は空オブジェクトのまま
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // localStorage へ自動保存
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem('win98_calendar_events', JSON.stringify(eventsMap));
    } catch {
      // 保存失敗時は無視
    }
  }, [eventsMap, isLoaded]);

  const holidays = useMemo(() => getJapaneseHolidays(viewYear), [viewYear]);

  // カレンダー表示用セル配列生成
  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const cells: { day: number | null; dateKey: string | null; weekday: number }[] = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ day: null, dateKey: null, weekday: i });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const weekday = (firstWeekday + d - 1) % 7;
      cells.push({
        day: d,
        dateKey: formatDateKey(viewYear, viewMonth, d),
        weekday,
      });
    }
    while (cells.length % 7 !== 0) {
      cells.push({ day: null, dateKey: null, weekday: cells.length % 7 });
    }
    return cells;
  }, [viewYear, viewMonth]);

  // 前月・次月・今日へ移動
  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleGoToday = () => {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setSelectedKey(todayKey);
  };

  // 予定の追加・切り替え・削除
  const selectedEvents = eventsMap[selectedKey] || [];

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const nextEvent: ScheduleEvent = {
      id: String(Date.now()),
      time: newTime.trim(),
      title: newTitle.trim(),
      done: false,
    };

    const updated = [...selectedEvents, nextEvent].sort((a, b) => {
      if (!a.time && !b.time) return 0;
      if (!a.time) return 1;
      if (!b.time) return -1;
      return a.time.localeCompare(b.time);
    });

    setEventsMap({
      ...eventsMap,
      [selectedKey]: updated,
    });
    setNewTime('');
    setNewTitle('');
  };

  const toggleEventDone = (id: string) => {
    const updated = selectedEvents.map((ev) => (ev.id === id ? { ...ev, done: !ev.done } : ev));
    setEventsMap({
      ...eventsMap,
      [selectedKey]: updated,
    });
  };

  const deleteEvent = (id: string) => {
    const updated = selectedEvents.filter((ev) => ev.id !== id);
    const nextMap = { ...eventsMap };
    if (updated.length === 0) {
      delete nextMap[selectedKey];
    } else {
      nextMap[selectedKey] = updated;
    }
    setEventsMap(nextMap);
  };

  // 選択中日付の表示用ラベル
  const selectedDateInfo = useMemo(() => {
    const [y, m, d] = selectedKey.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    const weekdayName = WEEKDAYS[dateObj.getDay()];
    const yearHolidays = getJapaneseHolidays(y);
    const holidayName = yearHolidays[selectedKey] || null;
    return {
      label: `${y}年${m}月${d}日 (${weekdayName})`,
      holidayName,
    };
  }, [selectedKey]);

  // 表示中の月の予定総数
  const monthEventCount = useMemo(() => {
    const prefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-`;
    return Object.entries(eventsMap).reduce((sum, [key, list]) => {
      return key.startsWith(prefix) ? sum + list.length : sum;
    }, 0);
  }, [eventsMap, viewYear, viewMonth]);

  return (
    <div
      onClick={onFocus}
      className={`${
        isMaximized ? 'w-full h-full' : 'w-[580px] h-[410px]'
      } win98-border p-[2px] flex flex-col bg-[#c0c0c0] shadow-md ${zIndexClass}`}
    >
      {/* タイトルバー */}
      <div
        onDoubleClick={onMaximize}
        className={`flex justify-between items-center px-1 py-[2px] handle cursor-move ${titleBarClass}`}
      >
        <div className="flex items-center gap-1">
          <img src="https://win98icons.alexmeub.com/icons/png/calendar-0.png" className="w-4 h-4" alt="icon" />
          <span className="font-bold text-xs tracking-wider">カレンダー ＆ スケジュール帳 98</span>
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

      {/* メイン領域（左：月間カレンダー / 右：選択日のスケジュール） */}
      <div className="flex-1 flex flex-col sm:flex-row p-2 gap-2 overflow-hidden text-black">
        {/* 左ペイン：月間カレンダー */}
        <div className="sm:w-[310px] flex flex-col flex-shrink-0">
          {/* 年月操作バー */}
          <div className="flex items-center justify-between gap-1 mb-1.5 text-xs">
            <button type="button" onClick={handlePrevMonth} className="win98-border px-2 py-0.5 font-bold cursor-pointer">
              &lt;
            </button>

            <div className="flex items-center gap-1">
              <select
                value={viewYear}
                onChange={(e) => setViewYear(Number(e.target.value))}
                className="win98-inset bg-white px-1 py-0.5 font-bold text-xs outline-none"
              >
                {Array.from({ length: 41 }, (_, i) => today.getFullYear() - 20 + i).map((y) => (
                  <option key={y} value={y}>
                    {y}年
                  </option>
                ))}
              </select>
              <select
                value={viewMonth}
                onChange={(e) => setViewMonth(Number(e.target.value))}
                className="win98-inset bg-white px-1 py-0.5 font-bold text-xs outline-none"
              >
                {Array.from({ length: 12 }, (_, m) => (
                  <option key={m} value={m}>
                    {m + 1}月
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-1">
              <button type="button" onClick={handleGoToday} className="win98-border px-2 py-0.5 text-[11px] cursor-pointer">
                今日
              </button>
              <button type="button" onClick={handleNextMonth} className="win98-border px-2 py-0.5 font-bold cursor-pointer">
                &gt;
              </button>
            </div>
          </div>

          {/* カレンダーグリッド */}
          <div className="flex-1 win98-inset bg-white p-1 flex flex-col">
            {/* 曜日ヘッダー */}
            <div className="grid grid-cols-7 text-center text-[11px] font-bold border-b border-gray-400 pb-1 mb-1">
              {WEEKDAYS.map((w, idx) => (
                <div
                  key={w}
                  className={idx === 0 ? 'text-[#aa0000]' : idx === 6 ? 'text-[#0000aa]' : 'text-black'}
                >
                  {w}
                </div>
              ))}
            </div>

            {/* 日付マス */}
            <div className="flex-1 grid grid-cols-7 gap-[2px]">
              {calendarCells.map((cell, idx) => {
                if (!cell.day || !cell.dateKey) {
                  return <div key={idx} className="bg-[#f4f4f4]" />;
                }

                const isSelected = cell.dateKey === selectedKey;
                const isToday = cell.dateKey === todayKey;
                const holidayName = holidays[cell.dateKey];
                const hasEvents = (eventsMap[cell.dateKey]?.length || 0) > 0;

                let textColor = 'text-black';
                if (isSelected) {
                  textColor = 'text-white';
                } else if (cell.weekday === 0 || holidayName) {
                  textColor = 'text-[#aa0000]';
                } else if (cell.weekday === 6) {
                  textColor = 'text-[#0000aa]';
                }

                return (
                  <button
                    key={cell.dateKey}
                    type="button"
                    onClick={() => setSelectedKey(cell.dateKey!)}
                    title={holidayName || undefined}
                    className={`relative flex flex-col items-center justify-center text-xs font-mono cursor-pointer ${textColor} ${
                      isSelected
                        ? 'bg-[#000080] font-bold'
                        : isToday
                        ? 'bg-[#ffffcc] border border-[#000080] font-bold'
                        : 'hover:bg-[#e0e0e0]'
                    }`}
                  >
                    <span>{cell.day}</span>
                    {hasEvents && (
                      <span
                        className={`w-1.5 h-1.5 mt-0.5 ${
                          isSelected ? 'bg-[#ffff00]' : 'bg-[#008000]'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 右ペイン：選択日の予定一覧＆追加フォーム */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* 選択日ヘッダー */}
          <div className="win98-border bg-[#dfdfdf] px-2 py-1 mb-1.5 flex items-center justify-between">
            <span className="font-bold text-xs">{selectedDateInfo.label}</span>
            {selectedDateInfo.holidayName && (
              <span className="bg-[#aa0000] text-white text-[10px] font-bold px-1.5 py-0.2">
                {selectedDateInfo.holidayName}
              </span>
            )}
          </div>

          {/* 予定追加フォーム */}
          <form onSubmit={handleAddEvent} className="flex gap-1 mb-1.5 text-xs">
            <input
              type="time"
              value={newTime}
              onChange={(e) => setNewTime(e.target.value)}
              title="時間（任意）"
              className="win98-inset bg-white px-1 py-0.5 text-xs w-[76px] outline-none font-mono"
            />
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="予定・メモを入力..."
              className="flex-1 win98-inset bg-white px-1.5 py-0.5 text-xs outline-none"
            />
            <button type="submit" className="win98-border px-2.5 py-0.5 font-bold cursor-pointer">
              追加
            </button>
          </form>

          {/* 選択日の予定リスト */}
          <div className="flex-1 win98-inset bg-white p-1.5 overflow-y-auto space-y-1">
            {selectedEvents.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-gray-500">
                この日の予定はありません
              </div>
            ) : (
              selectedEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between gap-1.5 px-1.5 py-1 border-b border-dotted border-gray-300 hover:bg-[#efefef] text-xs"
                >
                  <label className="flex items-center gap-1.5 flex-1 cursor-pointer overflow-hidden">
                    <input
                      type="checkbox"
                      checked={ev.done}
                      onChange={() => toggleEventDone(ev.id)}
                      className="cursor-pointer flex-shrink-0"
                    />
                    {ev.time && (
                      <span className="font-mono text-[11px] bg-[#000080] text-white px-1 flex-shrink-0">
                        {ev.time}
                      </span>
                    )}
                    <span className={`truncate ${ev.done ? 'line-through text-gray-400' : 'text-black'}`}>
                      {ev.title}
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => deleteEvent(ev.id)}
                    title="削除"
                    className="text-gray-500 hover:text-red-700 font-bold px-1 cursor-pointer"
                  >
                    ×
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* ステータスバー */}
      <div className="h-5 px-2 flex items-center justify-between text-[11px] text-black border-t border-white">
        <span>選択日: {selectedDateInfo.label}</span>
        <span>
          {viewYear}年{viewMonth + 1}月の予定: {monthEventCount} 件
        </span>
      </div>
    </div>
  );
}