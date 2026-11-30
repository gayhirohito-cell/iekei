'use client';

import React, { useState, useEffect } from 'react';

type Props = {
  onClose: (e: React.MouseEvent) => void;
  onFocus: () => void;
  zIndexClass: string;
  titleBarClass: string;
  onMinimize?: (e: React.MouseEvent) => void;
  onMaximize?: (e: React.MouseEvent) => void;
  isMaximized?: boolean;
};

type Priority = 'high' | 'normal' | 'low';

type TodoItem = {
  id: string;
  text: string;
  completed: boolean;
  priority: Priority;
};

type StickyNote = {
  id: string;
  title: string;
  content: string;
  bgColor: string;
};

const NOTE_COLORS = [
  { name: 'イエロー', value: '#ffffa5' },
  { name: 'ブルー', value: '#ccf2ff' },
  { name: 'ピンク', value: '#ffd6e7' },
  { name: 'グリーン', value: '#d9f7be' },
];

const PRIORITY_BADGE: Record<Priority, { label: string; className: string }> = {
  high: { label: '高', className: 'bg-red-700 text-white' },
  normal: { label: '中', className: 'bg-[#000080] text-white' },
  low: { label: '低', className: 'bg-gray-500 text-white' },
};

const DEFAULT_TODOS: TodoItem[] = [
  { id: '1', text: '集中タイマーで25分作業する', completed: false, priority: 'high' },
  { id: '2', text: 'エクスプローラーのファイル整理', completed: false, priority: 'normal' },
  { id: '3', text: 'メモ帳の内容を保存する', completed: true, priority: 'low' },
];

const DEFAULT_NOTES: StickyNote[] = [
  {
    id: 'note-1',
    title: 'メモ 1',
    content: 'ここに自由なメモを書き込めます。\n内容は自動的に保存されます。',
    bgColor: '#ffffa5',
  },
];

export default function StickyNotesWindow({
  onClose,
  onFocus,
  zIndexClass,
  titleBarClass,
  onMinimize,
  onMaximize,
  isMaximized = false,
}: Props) {
  const [activeTab, setActiveTab] = useState<'todo' | 'notes'>('todo');
  const [isLoaded, setIsLoaded] = useState(false);

  // ToDoリスト用State
  const [todos, setTodos] = useState<TodoItem[]>(DEFAULT_TODOS);
  const [newTodoText, setNewTodoText] = useState('');
  const [newPriority, setNewPriority] = useState<Priority>('normal');
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');

  // 付箋メモ用State
  const [notes, setNotes] = useState<StickyNote[]>(DEFAULT_NOTES);
  const [selectedNoteId, setSelectedNoteId] = useState<string>('note-1');

  // localStorage から読み込み
  useEffect(() => {
    try {
      const savedTodos = localStorage.getItem('win98_todo_items');
      if (savedTodos) {
        const parsed = JSON.parse(savedTodos);
        if (Array.isArray(parsed)) setTodos(parsed);
      }

      const savedNotes = localStorage.getItem('win98_sticky_notes');
      if (savedNotes) {
        const parsed = JSON.parse(savedNotes);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setNotes(parsed);
          setSelectedNoteId(parsed[0].id);
        }
      }
    } catch {
      // 読み込み失敗時はデフォルト値を使用
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // localStorage へ自動保存（ToDo）
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem('win98_todo_items', JSON.stringify(todos));
    } catch {
      // 保存失敗時は無視
    }
  }, [todos, isLoaded]);

  // localStorage へ自動保存（付箋メモ）
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem('win98_sticky_notes', JSON.stringify(notes));
    } catch {
      // 保存失敗時は無視
    }
  }, [notes, isLoaded]);

  // ToDo操作
  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodoText.trim()) return;
    const nextItem: TodoItem = {
      id: String(Date.now()),
      text: newTodoText.trim(),
      completed: false,
      priority: newPriority,
    };
    setTodos([nextItem, ...todos]);
    setNewTodoText('');
  };

  const toggleTodo = (id: string) => {
    setTodos(todos.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter((t) => t.id !== id));
  };

  const clearCompletedTodos = () => {
    setTodos(todos.filter((t) => !t.completed));
  };

  const filteredTodos = todos.filter((t) => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  // 付箋操作
  const activeNote = notes.find((n) => n.id === selectedNoteId) || notes[0];

  const handleAddNote = () => {
    const newId = `note-${Date.now()}`;
    const nextNote: StickyNote = {
      id: newId,
      title: `メモ ${notes.length + 1}`,
      content: '',
      bgColor: NOTE_COLORS[notes.length % NOTE_COLORS.length].value,
    };
    setNotes([...notes, nextNote]);
    setSelectedNoteId(newId);
  };

  const handleDeleteNote = (id: string) => {
    if (notes.length <= 1) {
      setNotes([{ ...notes[0], content: '' }]);
      return;
    }
    const remaining = notes.filter((n) => n.id !== id);
    setNotes(remaining);
    if (selectedNoteId === id) {
      setSelectedNoteId(remaining[0].id);
    }
  };

  const updateActiveNote = (patch: Partial<StickyNote>) => {
    if (!activeNote) return;
    setNotes(notes.map((n) => (n.id === activeNote.id ? { ...n, ...patch } : n)));
  };

  const remainingCount = todos.filter((t) => !t.completed).length;

  return (
    <div
      onClick={onFocus}
      className={`${
        isMaximized ? 'w-full h-full' : 'w-[400px] h-[380px]'
      } win98-border p-[2px] flex flex-col bg-[#c0c0c0] shadow-md ${zIndexClass}`}
    >
      {/* タイトルバー */}
      <div
        onDoubleClick={onMaximize}
        className={`flex justify-between items-center px-1 py-[2px] handle cursor-move ${titleBarClass}`}
      >
        <div className="flex items-center gap-1">
          <img src="https://win98icons.alexmeub.com/icons/png/notepad_file-2.png" className="w-4 h-4" alt="icon" />
          <span className="font-bold text-xs tracking-wider">ToDo ＆ 付箋メモ 98</span>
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

      {/* メインモード切り替えタブ */}
      <div className="flex px-2 pt-1.5 gap-1 text-xs font-bold border-b border-[#808080]">
        <button
          type="button"
          onClick={() => setActiveTab('todo')}
          className={`px-3 py-1 text-black cursor-pointer ${
            activeTab === 'todo' ? 'win98-border-active bg-[#dfdfdf]' : 'win98-border'
          }`}
        >
          ToDoリスト ({remainingCount})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('notes')}
          className={`px-3 py-1 text-black cursor-pointer ${
            activeTab === 'notes' ? 'win98-border-active bg-[#dfdfdf]' : 'win98-border'
          }`}
        >
          付箋メモ ({notes.length})
        </button>
      </div>

      {/* === タブ1：ToDoリスト === */}
      {activeTab === 'todo' && (
        <div className="flex-1 flex flex-col p-2 overflow-hidden text-black">
          {/* タスク追加フォーム */}
          <form onSubmit={handleAddTodo} className="flex gap-1 mb-2 text-xs">
            <select
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value as Priority)}
              className="win98-inset bg-white px-1 py-1 text-xs outline-none"
              title="優先度"
            >
              <option value="high">優先:高</option>
              <option value="normal">優先:中</option>
              <option value="low">優先:低</option>
            </select>
            <input
              type="text"
              value={newTodoText}
              onChange={(e) => setNewTodoText(e.target.value)}
              placeholder="新しいタスクを入力..."
              className="flex-1 win98-inset bg-white px-2 py-1 text-xs outline-none"
            />
            <button type="submit" className="win98-border px-3 py-1 font-bold cursor-pointer">
              追加
            </button>
          </form>

          {/* フィルター＆一括操作バー */}
          <div className="flex justify-between items-center mb-1.5 text-[11px]">
            <div className="flex gap-1">
              {(
                [
                  { id: 'all', label: 'すべて' },
                  { id: 'active', label: '未完了' },
                  { id: 'completed', label: '完了済' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={`px-2 py-0.5 cursor-pointer ${
                    filter === f.id ? 'bg-[#000080] text-white font-bold' : 'win98-border text-black'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={clearCompletedTodos}
              className="win98-border px-2 py-0.5 text-[10px] cursor-pointer"
            >
              完了済を削除
            </button>
          </div>

          {/* タスク一覧エリア */}
          <div className="flex-1 win98-inset bg-white p-1.5 overflow-y-auto space-y-1">
            {filteredTodos.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-gray-500">
                該当するタスクはありません
              </div>
            ) : (
              filteredTodos.map((item) => {
                const badge = PRIORITY_BADGE[item.priority];
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 px-1.5 py-1 border-b border-dotted border-gray-300 hover:bg-[#efefef] text-xs"
                  >
                    <label className="flex items-center gap-2 flex-1 cursor-pointer overflow-hidden">
                      <input
                        type="checkbox"
                        checked={item.completed}
                        onChange={() => toggleTodo(item.id)}
                        className="cursor-pointer flex-shrink-0"
                      />
                      <span className={`text-[10px] px-1 py-0.2 font-bold flex-shrink-0 ${badge.className}`}>
                        {badge.label}
                      </span>
                      <span className={`truncate ${item.completed ? 'line-through text-gray-400' : 'text-black'}`}>
                        {item.text}
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() => deleteTodo(item.id)}
                      title="削除"
                      className="text-gray-500 hover:text-red-700 font-bold px-1 cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* === タブ2：付箋メモ === */}
      {activeTab === 'notes' && activeNote && (
        <div className="flex-1 flex flex-col p-2 overflow-hidden text-black">
          {/* 付箋シート選択バー */}
          <div className="flex items-center gap-1 mb-1.5 overflow-x-auto pb-0.5 text-[11px]">
            {notes.map((note) => (
              <button
                key={note.id}
                type="button"
                onClick={() => setSelectedNoteId(note.id)}
                style={{ backgroundColor: note.bgColor }}
                className={`px-2 py-0.5 border border-gray-600 whitespace-nowrap cursor-pointer ${
                  note.id === activeNote.id ? 'font-bold ring-1 ring-black' : 'opacity-75'
                }`}
              >
                {note.title || '無題'}
              </button>
            ))}
            <button
              type="button"
              onClick={handleAddNote}
              title="新しい付箋を追加"
              className="win98-border px-2 py-0.5 font-bold cursor-pointer flex-shrink-0"
            >
              + 新規
            </button>
          </div>

          {/* 付箋タイトル・カラー・削除ツールバー */}
          <div className="flex items-center justify-between gap-2 mb-1.5 text-xs">
            <input
              type="text"
              value={activeNote.title}
              onChange={(e) => updateActiveNote({ title: e.target.value })}
              placeholder="付箋タイトル"
              className="win98-inset bg-white px-1.5 py-0.5 text-xs w-32 outline-none font-bold"
            />
            <div className="flex items-center gap-1">
              {NOTE_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  title={c.name}
                  onClick={() => updateActiveNote({ bgColor: c.value })}
                  style={{ backgroundColor: c.value }}
                  className={`w-4 h-4 border cursor-pointer ${
                    activeNote.bgColor === c.value ? 'border-black border-2' : 'border-gray-500'
                  }`}
                />
              ))}
              <button
                type="button"
                onClick={() => handleDeleteNote(activeNote.id)}
                className="win98-border px-2 py-0.5 text-[10px] ml-1 cursor-pointer"
              >
                削除
              </button>
            </div>
          </div>

          {/* 付箋テキストエリア */}
          <textarea
            value={activeNote.content}
            onChange={(e) => updateActiveNote({ content: e.target.value })}
            style={{ backgroundColor: activeNote.bgColor }}
            placeholder="付箋にメモを入力..."
            className="flex-1 win98-inset p-2 text-xs text-black font-sans resize-none outline-none leading-relaxed"
          />
        </div>
      )}

      {/* ステータスバー */}
      <div className="h-5 px-2 flex items-center justify-between text-[11px] text-black border-t border-white">
        <span>
          {activeTab === 'todo'
            ? `未完了: ${remainingCount} 件 / 全体: ${todos.length} 件`
            : `${activeNote?.title || ''} (${activeNote?.content.length || 0} 文字)`}
        </span>
        <span>自動保存: ON</span>
      </div>
    </div>
  );
}