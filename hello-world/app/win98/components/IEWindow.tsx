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

type SiteItem = {
  id: string;
  title: string;
  url: string;
  category: string;
  description: string;
  keywords: string[];
};

type BookmarkItem = {
  title: string;
  url: string;
};

// 検索候補になるレトロサイト一覧（全14サイト）
const RETRO_SITES: SiteItem[] = [
  {
    id: 'homepage',
    title: '=== 管理人のホームページへようこそ ===',
    url: 'http://www.geocities.jp/win98_master/',
    category: '個人サイト・掲示板',
    description: 'キリ番踏み逃げ厳禁！管理人の日記や、誰でも書き込めるレトロ掲示板があります。',
    keywords: ['ホームページ', '掲示板', '日記', 'キリ番', 'bbs', '個人'],
  },
  {
    id: 'number-guess',
    title: '【ミニゲーム】1〜100 数当てハイ＆ロー98',
    url: 'http://www.retro-games.co.jp/number-guess/',
    category: 'ゲーム・パズル',
    description: 'コンピュータが思い浮かべた1〜100の数字を推理しよう！少ない回数でのクリアを目指せ。',
    keywords: ['ゲーム', '数当て', '数字', 'パズル', 'ハイアンドロー', '遊び'],
  },
  {
    id: 'janken',
    title: '【ミニゲーム】電脳じゃんけん道場',
    url: 'http://www.retro-games.co.jp/janken/',
    category: 'ゲーム・対戦',
    description: 'グー・チョキ・パーを選んでコンピュータと真剣勝負！連勝記録にチャレンジ。',
    keywords: ['ゲーム', 'じゃんけん', '勝負', '対戦', '遊び'],
  },
  {
    id: 'mogura',
    title: '【ミニゲーム】バグ虫たたき98',
    url: 'http://www.retro-games.co.jp/mogura/',
    category: 'ゲーム・アクション',
    description: '画面に現れるバグ虫を素早くクリックして駆除しよう！15秒間のハイスコアに挑戦。',
    keywords: ['ゲーム', 'モグラ', 'もぐらたたき', 'バグ', 'アクション', 'クリック', '遊び'],
  },
  {
    id: 'typing',
    title: '【ミニゲーム】90年代ネット用語タイピング道場',
    url: 'http://www.retro-games.co.jp/typing/',
    category: 'ゲーム・タイピング',
    description: 'テレホーダイ、キリ番、フロッピーなど懐かしのIT用語を素早くタイプしよう！',
    keywords: ['ゲーム', 'タイピング', 'キーボード', '練習', '用語', '遊び'],
  },
  {
    id: 'midi',
    title: '電脳MIDI音楽館＆効果音サンプラー',
    url: 'http://www.midi-sound98.ne.jp/',
    category: '音楽・サウンド',
    description: 'ブラウザ内蔵音源で懐かしい電子音やファンファーレ、ドレミ演奏が楽しめます！',
    keywords: ['音楽', 'midi', '音', 'サウンド', 'ピアノ', '効果音', 'beep'],
  },
  {
    id: 'akiba',
    title: '秋葉原電脳パーツ通販 〜自作PCパーツ激安特価〜',
    url: 'http://www.akiba-parts98.co.jp/',
    category: 'ショッピング・PC',
    description: 'Pentium II、メモリ64MB、17インチCRTモニターなど最新（1998年当時）パーツを取り揃え！',
    keywords: ['通販', '買い物', 'ショッピング', '秋葉原', 'pc', 'パーツ', 'メモリ', 'cpu'],
  },
  {
    id: 'shindan',
    title: '【診断】あなたのパソコンオタク度チェック98',
    url: 'http://www.shindan-98.com/pc-check/',
    category: '診断・テスト',
    description: '3つの質問に答えるだけで、あなたのパソコン歴とネット廃人レベルを判定します。',
    keywords: ['診断', 'テスト', '占い', 'オタク', 'チェック', '性格'],
  },
  {
    id: 'thread',
    title: 'あやしいわーるど＠Win98 総合スレッド',
    url: 'http://www.2ch-98.net/win98/1.html',
    category: '掲示板・コミュニティ',
    description: '90年代末のアンダーグラウンドな雰囲気漂うテキスト掲示板スレッド。書き込み可能！',
    keywords: ['掲示板', 'スレッド', '2ch', 'チャット', '書き込み', '雑談'],
  },
  {
    id: 'dic',
    title: '90年代インターネット用語辞典',
    url: 'http://www.net-yougo.jp/dic98.html',
    category: '資料・辞書',
    description: '「テレホーダイ」「キリ番」「カキコ」「ネチケット」など当時の必須用語を解説。',
    keywords: ['辞書', '辞典', '用語', '意味', '解説', '歴史', 'テレホーダイ', 'キリ番'],
  },
  {
    id: 'news',
    title: '電脳ニュース速報 1998年11月号',
    url: 'http://www.cyber-news.co.jp/1998/',
    category: 'ニュース・記事',
    description: '次世代OSの話題や、フロッピーディスクに代わる大容量メディアの最新記事を掲載。',
    keywords: ['ニュース', '記事', '速報', '1998', '新聞', '話題'],
  },
  {
    id: 'tips',
    title: 'Windows 98 裏技・隠し機能データベース',
    url: 'http://www.win98-ura.net/tips.html',
    category: 'コンピュータ・技術',
    description: '関数電卓の微分機能や、スタートメニューに隠されたシステムエラーの秘密を大公開！',
    keywords: ['裏技', '攻略', '電卓', '微分', 'エラー', 'ブルースクリーン', 'win98', '技術'],
  },
  {
    id: 'fortune',
    title: '電脳おみくじ館 〜今日のあなたの運勢は？〜',
    url: 'http://www.cyber-uranai.ne.jp/omikuji/',
    category: 'エンターテインメント・占い',
    description: 'クリックひとつで今日の運勢とラッキーアイテムを占います。大吉が出るまで引ける！',
    keywords: ['占い', 'おみくじ', '運勢', '遊び', '大吉'],
  },
  {
    id: 'wiki',
    title: 'Wikipedia (外部サイト接続テスト)',
    url: 'https://ja.wikipedia.org/wiki/Windows_98',
    category: '外部リンク',
    description: '実際のインターネット上のWikipedia（Windows 98のページ）をフレーム内に表示します。',
    keywords: ['wikipedia', 'ウィキペディア', '外部', '歴史', '百科事典'],
  },
  {
    id: 'communist-net',
    title: '★遊撃電脳空間★ 〜万国の労働者よ、Internet Explorerで団結せよ！〜',
    url: 'http://www.red-internet98.su/',
    category: '思想・歴史アーカイブ',
    description: '電脳機関紙「プラウダ98」。マルクス・レーニン・スターリン・毛沢東の語録集、ソ連歴史年表、人民掲示板を掲載。',
    keywords: ['共産', '遊撃', 'マルクス', 'レーニン', 'スターリン', '毛沢東', 'ソ連', '歴史', '名言', '掲示板'],
  },
  {
    id: 'capitalist-net',
    title: '$$ WALL STREET NET 98 $$ 〜見えざる手が導く自由市場ポータル〜',
    url: 'http://www.wallstreet-98.com/',
    category: '金融・経済・投資',
    description: 'ドットコムバブル最前線！資本主義の巨頭名言集、市場経済の歴史年表、投資家掲示板を掲載。',
    keywords: ['資本主義', '株', '投資', 'お金', 'アダムスミス', 'ロックフェラー', 'フォード', 'バフェット', '経済'],
  },
];

const PORTAL_URL = 'http://www.yahoo-win98.co.jp/';

const DEFAULT_BOOKMARKS: BookmarkItem[] = [
  { title: 'YAHOO! JAPAN 98風（検索ホーム）', url: PORTAL_URL },
  { title: '管理人のホームページ（掲示板）', url: 'http://www.geocities.jp/win98_master/' },
  { title: '1〜100 数当てハイ＆ロー98', url: 'http://www.retro-games.co.jp/number-guess/' },
  { title: '電脳じゃんけん道場', url: 'http://www.retro-games.co.jp/janken/' },
  { title: 'バグ虫たたき98', url: 'http://www.retro-games.co.jp/mogura/' },
  { title: '90年代ネット用語タイピング道場', url: 'http://www.retro-games.co.jp/typing/' },
  { title: '電脳MIDI音楽館＆サンプラー', url: 'http://www.midi-sound98.ne.jp/' },
  { title: '秋葉原電脳パーツ通販', url: 'http://www.akiba-parts98.co.jp/' },
  { title: 'パソコンオタク度チェック98', url: 'http://www.shindan-98.com/pc-check/' },
  { title: 'あやしいわーるど＠Win98 スレ', url: 'http://www.2ch-98.net/win98/1.html' },
  { title: '90年代インターネット用語辞典', url: 'http://www.net-yougo.jp/dic98.html' },
  { title: '電脳ニュース速報 1998', url: 'http://www.cyber-news.co.jp/1998/' },
  { title: '電脳おみくじ館', url: 'http://www.cyber-uranai.ne.jp/omikuji/' },
  { title: 'Win98 裏技データベース', url: 'http://www.win98-ura.net/tips.html' },
  { title: '★遊撃電脳空間★（共産インターネット）', url: 'http://www.red-internet98.su/' },
  { title: '$$ WALL STREET NET 98 $$（資本主義）', url: 'http://www.wallstreet-98.com/' },
];

type JankenHand = 'グー' | 'チョキ' | 'パー';

export default function IEWindow({
  onClose,
  onFocus,
  zIndexClass,
  titleBarClass,
  onMinimize,
  onMaximize,
  isMaximized = false,
}: Props) {
  const [history, setHistory] = useState<string[]>([PORTAL_URL]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [inputUrl, setInputUrl] = useState(PORTAL_URL);

  // お気に入り（ブックマーク）用のState
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(DEFAULT_BOOKMARKS);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);

  // 検索ポータル用のState
  const [searchInput, setSearchInput] = useState('');
  const [activeQuery, setActiveQuery] = useState('');

  // 架空サイト①：掲示板用のState
  const [bbsPosts, setBbsPosts] = useState([
    { name: '名無しさん＠98', text: 'キリ番10000GETしました！カキコ記念！', date: '1998/11/29 20:15' },
    { name: '管理人', text: 'おめでとうございます！ゆっくりしていってね〜', date: '1998/11/29 20:22' },
  ]);
  const [bbsName, setBbsName] = useState('');
  const [bbsText, setBbsText] = useState('');

// 共産インターネット（遊撃電脳空間）用のState
  const [redTab, setRedTab] = useState<'top' | 'quotes' | 'history' | 'bbs'>('top');
  const [pickedQuote, setPickedQuote] = useState<{ author: string; quote: string; source: string } | null>(null);
  const [redBbsPosts, setRedBbsPosts] = useState([
    { name: '同志K', text: 'インターネットの生産手段を人民の手に！カキコ一番乗り！', date: '1998/11/30 23:05' },
    { name: '書記長', text: 'キリ番を踏んだ同志は必ず報告すること。電脳五カ年計画は順調である。', date: '1998/11/30 23:12' },
    { name: 'スプートニク1号', text: 'テレホーダイの時間帯は回線が混雑するため計画的に接続せよ。', date: '1998/11/30 23:20' },
  ]);
  const [redBbsName, setRedBbsName] = useState('');
  const [redBbsText, setRedBbsText] = useState('');

// 資本主義インターネット（WALL STREET NET 98）用のState
  const [capTab, setCapTab] = useState<'top' | 'quotes' | 'history' | 'bbs'>('top');
  const [pickedCapQuote, setPickedCapQuote] = useState<{ author: string; quote: string; source: string } | null>(null);
  const [stockIndex, setStockIndex] = useState<number>(9181); // 1998年当時のダウ平均株価ベース
  const [capBbsPosts, setCapBbsPosts] = useState([
    { name: '投資家A', text: 'IT関連株がストップ高！今すぐモデムを繋いで買い注文だ！', date: '1998/11/30 23:10' },
    { name: 'ウォール街の狼', text: 'すべては神の見えざる手が解決する。規制緩和万歳！', date: '1998/11/30 23:18' },
    { name: 'ベンチャー社長', text: 'ガレージから世界一の企業を目指す！IPO準備中！', date: '1998/11/30 23:25' },
  ]);
  const [capBbsName, setCapBbsName] = useState('');
  const [capBbsText, setCapBbsText] = useState('');

  // 架空サイト③：おみくじ用のState
  const [fortuneResult, setFortuneResult] = useState<{ rank: string; item: string; comment: string } | null>(null);

  // ミニゲーム①：数当てゲーム用のState
  const [targetNumber, setTargetNumber] = useState<number>(() => Math.floor(Math.random() * 100) + 1);
  const [guessInput, setGuessInput] = useState('');
  const [guessHistory, setGuessHistory] = useState<{ guess: number; hint: string }[]>([]);
  const [isNumberCleared, setIsNumberCleared] = useState(false);

  // ミニゲーム②：じゃんけんゲーム用のState
  const [jankenResult, setJankenResult] = useState<{
    player: JankenHand;
    cpu: JankenHand;
    outcome: '勝ち！' | '負け...' | 'あいこ';
  } | null>(null);
  const [jankenScore, setJankenScore] = useState({ win: 0, lose: 0, draw: 0, streak: 0 });

  // ミニゲーム③：バグ虫たたき98用のState
  const [moleIndex, setMoleIndex] = useState<number | null>(null);
  const [moleScore, setMoleScore] = useState(0);
  const [moleTimeLeft, setMoleTimeLeft] = useState(0);
  const [isMolePlaying, setIsMolePlaying] = useState(false);

  useEffect(() => {
    if (!isMolePlaying) return;
    const moveTimer = setInterval(() => {
      setMoleIndex(Math.floor(Math.random() * 9));
    }, 650);
    const countTimer = setInterval(() => {
      setMoleTimeLeft((prev) => {
        if (prev <= 1) {
          setIsMolePlaying(false);
          setMoleIndex(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      clearInterval(moveTimer);
      clearInterval(countTimer);
    };
  }, [isMolePlaying]);

  const startMoleGame = () => {
    setMoleScore(0);
    setMoleTimeLeft(15);
    setIsMolePlaying(true);
    setMoleIndex(Math.floor(Math.random() * 9));
  };

  const hitMole = (idx: number) => {
    if (!isMolePlaying || idx !== moleIndex) return;
    setMoleScore((prev) => prev + 10);
    setMoleIndex(null);
  };

  // ミニゲーム④：タイピング道場用のState
  const typingWords = [
    { word: 'windows98', label: 'ウィンドウズ98' },
    { word: 'telehodai', label: 'テレホーダイ（夜11時〜）' },
    { word: 'kiriban', label: 'キリ番踏み逃げ厳禁' },
    { word: 'floppy', label: '3.5インチフロッピー' },
    { word: 'isdn64k', label: 'ISDN回線 64kbps' },
    { word: 'kakiko', label: '掲示板にカキコ' },
    { word: 'bluescreen', label: '恐怖のブルースクリーン' },
    { word: 'pentium2', label: 'インテル Pentium II' },
  ];
  const [typingIdx, setTypingIdx] = useState(0);
  const [typingInput, setTypingInput] = useState('');
  const [typingCleared, setTypingCleared] = useState(0);

  const handleTypingChange = (val: string) => {
    setTypingInput(val);
    if (val.toLowerCase() === typingWords[typingIdx].word) {
      setTypingCleared((prev) => prev + 1);
      setTypingInput('');
      setTypingIdx((prev) => (prev + 1) % typingWords.length);
    }
  };

  // MIDI音楽館：Web Audio API で電子音を鳴らす関数
  const playBeepNote = (freq: number, duration = 0.25, type: OscillatorType = 'square') => {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  };

  const playFanfare = () => {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      setTimeout(() => playBeepNote(n, 0.22, 'square'), i * 140);
    });
  };

  // 秋葉原パーツ通販用のState
  const [pcCart, setPcCart] = useState<{ name: string; price: number }[]>([]);

  // パソコンオタク度診断用のState
  const [shindanAnswers, setShindanAnswers] = useState<Record<number, number>>({});

  // スレッド掲示板用のState
  const [threadPosts, setThreadPosts] = useState([
    { no: 1, name: '管理人＠Win98', text: 'ここはWindows98ユーザーの憩いの場です。荒らしはスルーで。' },
    { no: 2, name: '名無しのシスオペ', text: '23時になったからテレホタイム突入！みんな繋がってる？' },
    { no: 3, name: '通りすがり', text: 'マウスのボールにホコリが溜まって動きがカクカクするｗｗｗ' },
  ]);
  const [threadInput, setThreadInput] = useState('');

  const currentUrl = history[historyIndex];

  // 保存済みのお気に入りを読み込む
  useEffect(() => {
    try {
      const saved = localStorage.getItem('win98_ie_bookmarks');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setBookmarks(parsed);
        }
      }
    } catch {
      // 読み込み失敗時はデフォルトを使用
    }
  }, []);

  const saveBookmarks = (next: BookmarkItem[]) => {
    setBookmarks(next);
    try {
      localStorage.setItem('win98_ie_bookmarks', JSON.stringify(next));
    } catch {
      // 保存失敗時は無視
    }
  };

  const handleAddBookmark = () => {
    if (bookmarks.some((b) => b.url === currentUrl)) {
      alert('このページはすでにお気に入りに登録されています。');
      return;
    }
    const matchedSite = RETRO_SITES.find((s) => s.url === currentUrl);
    const defaultTitle =
      currentUrl === PORTAL_URL
        ? 'YAHOO! JAPAN 98風（検索ホーム）'
        : matchedSite
        ? matchedSite.title
        : currentUrl;

    const customTitle = window.prompt('お気に入りに登録する名前を入力してください:', defaultTitle);
    if (!customTitle || !customTitle.trim()) return;

    saveBookmarks([...bookmarks, { title: customTitle.trim(), url: currentUrl }]);
  };

  const handleRemoveBookmark = (e: React.MouseEvent, urlToRemove: string) => {
    e.stopPropagation();
    saveBookmarks(bookmarks.filter((b) => b.url !== urlToRemove));
  };

  const navigateTo = (url: string) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(url);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setInputUrl(url);
    setIsFavoritesOpen(false);
  };

  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let target = inputUrl.trim();
    if (!target) return;
    if (!target.startsWith('http://') && !target.startsWith('https://')) {
      target = 'https://' + target;
    }
    navigateTo(target);
  };

  const goBack = () => {
    if (historyIndex > 0) {
      const nextIdx = historyIndex - 1;
      setHistoryIndex(nextIdx);
      setInputUrl(history[nextIdx]);
      setIsFavoritesOpen(false);
    }
  };

  const goForward = () => {
    if (historyIndex < history.length - 1) {
      const nextIdx = historyIndex + 1;
      setHistoryIndex(nextIdx);
      setInputUrl(history[nextIdx]);
      setIsFavoritesOpen(false);
    }
  };

  const goHome = () => {
    setSearchInput('');
    setActiveQuery('');
    navigateTo(PORTAL_URL);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveQuery(searchInput.trim());
  };

  const filteredSites = RETRO_SITES.filter((site) => {
    if (!activeQuery) return true;
    const q = activeQuery.toLowerCase();
    return (
      site.title.toLowerCase().includes(q) ||
      site.description.toLowerCase().includes(q) ||
      site.category.toLowerCase().includes(q) ||
      site.keywords.some((k) => k.toLowerCase().includes(q))
    );
  });

  const handleBbsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bbsText.trim()) return;
    const now = new Date();
    const dateStr = `${now.getFullYear()}/${now.getMonth() + 1}/${now.getDate()} ${now.getHours()}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    setBbsPosts([{ name: bbsName.trim() || '通りすがり', text: bbsText.trim(), date: dateStr }, ...bbsPosts]);
    setBbsText('');
  };

  const drawFortune = () => {
    const list = [
      { rank: '超大吉', item: '3.5インチ フロッピーディスク', comment: '最高の1日！ペイントで神絵が描ける予感。' },
      { rank: '大吉', item: 'ボール式マウス', comment: '作業がサクサク進みます。マウスの玉の掃除をするとさらに吉。' },
      { rank: '中吉', item: 'ISDN回線', comment: 'テレホーダイの時間帯に良いことがあるかも。' },
      { rank: '小吉', item: '関数電卓', comment: '落ち着いて行動すればエラーを回避できます。' },
      { rank: '凶', item: 'ブルースクリーン', comment: 'Ctrl+Alt+Del の準備をしておくと安心です。' },
    ];
    const picked = list[Math.floor(Math.random() * list.length)];
    setFortuneResult(picked);
  };

  const handleGuessSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isNumberCleared) return;
    const num = parseInt(guessInput, 10);
    if (isNaN(num) || num < 1 || num > 100) return;

    let hint = '';
    if (num === targetNumber) {
      hint = '[大正解！]';
      setIsNumberCleared(true);
    } else if (num < targetNumber) {
      hint = '[HIGH] もっと大きい数字です';
    } else {
      hint = '[LOW] もっと小さい数字です';
    }

    setGuessHistory([{ guess: num, hint }, ...guessHistory]);
    setGuessInput('');
  };

  const resetNumberGame = () => {
    setTargetNumber(Math.floor(Math.random() * 100) + 1);
    setGuessHistory([]);
    setGuessInput('');
    setIsNumberCleared(false);
  };

  const playJanken = (playerHand: JankenHand) => {
    const hands: JankenHand[] = ['グー', 'チョキ', 'パー'];
    const cpuHand = hands[Math.floor(Math.random() * hands.length)];

    let outcome: '勝ち！' | '負け...' | 'あいこ' = 'あいこ';
    if (playerHand === cpuHand) {
      outcome = 'あいこ';
      setJankenScore((prev) => ({ ...prev, draw: prev.draw + 1 }));
    } else if (
      (playerHand === 'グー' && cpuHand === 'チョキ') ||
      (playerHand === 'チョキ' && cpuHand === 'パー') ||
      (playerHand === 'パー' && cpuHand === 'グー')
    ) {
      outcome = '勝ち！';
      setJankenScore((prev) => ({ ...prev, win: prev.win + 1, streak: prev.streak + 1 }));
    } else {
      outcome = '負け...';
      setJankenScore((prev) => ({ ...prev, lose: prev.lose + 1, streak: 0 }));
    }

    setJankenResult({ player: playerHand, cpu: cpuHand, outcome });
  };

  const handCode: Record<JankenHand, string> = {
    グー: '[ ROCK ]',
    チョキ: '[ SCISSORS ]',
    パー: '[ PAPER ]',
  };

  // URLに応じた画面のレンダリング
  const renderPageContent = () => {
    // 1. 検索ポータルトップ
    if (currentUrl === PORTAL_URL) {
      return (
        <div className="p-4 text-black font-sans">
          <div className="text-center mb-4">
            <h1
              className="text-3xl font-extrabold text-red-600 tracking-tighter"
              style={{ fontFamily: 'Times New Roman, serif' }}
            >
              YAHOO! <span className="text-sm text-black font-normal">JAPAN 98風</span>
            </h1>
            <p className="text-[11px] text-gray-600 mt-1">〜 インターネットの入り口・レトロ検索ディレクトリ 〜</p>
          </div>

          <form
            onSubmit={handleSearch}
            className="bg-[#eeeeee] border border-gray-400 p-3 flex flex-col items-center gap-2 mb-4"
          >
            <div className="flex w-full max-w-[420px] gap-1">
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="例: ゲーム、音楽、通販、診断、辞書、掲示板..."
                className="flex-1 border border-gray-600 bg-white px-2 py-1 text-xs outline-none"
              />
              <button type="submit" className="win98-border px-3 py-1 text-xs font-bold">
                検索
              </button>
              {activeQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    setActiveQuery('');
                  }}
                  className="win98-border px-2 py-1 text-xs"
                >
                  全表示
                </button>
              )}
            </div>
            <div className="flex flex-wrap justify-center gap-2 text-[11px]">
              <span className="text-gray-600">おすすめ検索語:</span>
              {['ゲーム', '音楽', '通販', '診断', '掲示板', '辞書', 'ニュース', '占い', '裏技'].map((word) => (
                <button
                  key={word}
                  type="button"
                  onClick={() => {
                    setSearchInput(word);
                    setActiveQuery(word);
                  }}
                  className="text-blue-700 underline hover:text-red-600 cursor-pointer"
                >
                  {word}
                </button>
              ))}
            </div>
          </form>

          <div>
            <div className="bg-[#000080] text-white text-xs font-bold px-2 py-1 mb-2 flex justify-between">
              <span>{activeQuery ? `「${activeQuery}」の検索結果` : '登録サイト一覧（クリックで移動）'}</span>
              <span>{filteredSites.length} 件ヒット</span>
            </div>

            {filteredSites.length === 0 ? (
              <div className="p-4 text-center text-xs text-gray-600 border border-dashed border-gray-400">
                一致するページが見つかりませんでした。別のキーワード（例: ゲーム、音楽、通販、掲示板）で試してください。
              </div>
            ) : (
              <div className="space-y-3">
                {filteredSites.map((site) => (
                  <div key={site.id} className="border-b border-gray-300 pb-2">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => navigateTo(site.url)}
                        className="text-blue-700 underline font-bold text-sm hover:text-red-600 text-left cursor-pointer"
                      >
                        {site.title}
                      </button>
                      <span className="text-[10px] bg-gray-200 px-1.5 py-0.5 text-gray-700 border border-gray-400">
                        {site.category}
                      </span>
                    </div>
                    <p className="text-xs text-gray-800 mt-0.5">{site.description}</p>
                    <p className="text-[10px] text-green-700 font-mono">{site.url}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      );
    }

    // 2. ミニゲーム①：数当てハイ＆ロー98
    if (currentUrl === 'http://www.retro-games.co.jp/number-guess/') {
      return (
        <div className="p-4 bg-[#e8f4e8] min-h-full text-black flex flex-col items-center">
          <h2 className="text-base font-bold bg-[#006400] text-white px-4 py-1 mb-2">
            1〜100 数当てハイ＆ロー98
          </h2>
          <p className="text-xs text-gray-700 mb-3">
            コンピュータが隠した <strong>1〜100</strong> の数字を当ててください！
          </p>

          {!isNumberCleared ? (
            <form onSubmit={handleGuessSubmit} className="flex items-center gap-2 mb-3">
              <input
                type="number"
                min={1}
                max={100}
                value={guessInput}
                onChange={(e) => setGuessInput(e.target.value)}
                placeholder="1〜100"
                className="w-24 border border-gray-600 bg-white px-2 py-1 text-sm font-mono text-center outline-none"
                required
              />
              <button type="submit" className="win98-border px-4 py-1 text-xs font-bold">
                予想する！
              </button>
            </form>
          ) : (
            <div className="bg-yellow-100 border-2 border-red-600 p-3 text-center mb-3">
              <p className="text-sm font-extrabold text-red-600">
                おめでとう！正解は「{targetNumber}」でした！（{guessHistory.length}回目でクリア）
              </p>
              <button onClick={resetNumberGame} className="win98-border px-4 py-1 text-xs font-bold mt-2">
                もう一度遊ぶ
              </button>
            </div>
          )}

          <div className="w-full max-w-[360px] bg-white border border-gray-500 p-2">
            <div className="text-[11px] font-bold border-b border-gray-300 pb-1 mb-1 flex justify-between">
              <span>入力履歴</span>
              <span>挑戦回数: {guessHistory.length} 回</span>
            </div>
            {guessHistory.length === 0 ? (
              <p className="text-xs text-gray-500 text-center py-4">まだ予想が入力されていません</p>
            ) : (
              <div className="max-h-[140px] overflow-y-auto space-y-1">
                {guessHistory.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between text-xs px-2 py-1 bg-gray-50 border-b border-dotted border-gray-300 font-mono"
                  >
                    <span>
                      #{guessHistory.length - idx}: <strong>{item.guess}</strong>
                    </span>
                    <span className="font-bold text-blue-800">{item.hint}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button onClick={goHome} className="mt-4 text-xs text-blue-700 underline cursor-pointer">
            ← 検索ポータルへ戻る
          </button>
        </div>
      );
    }

    // 3. ミニゲーム②：電脳じゃんけん道場
    if (currentUrl === 'http://www.retro-games.co.jp/janken/') {
      return (
        <div className="p-4 bg-[#fff5ee] min-h-full text-black flex flex-col items-center">
          <h2 className="text-base font-bold bg-[#8b0000] text-white px-4 py-1 mb-2">
            電脳じゃんけん道場
          </h2>

          <div className="bg-white border border-gray-500 px-4 py-1.5 text-xs font-mono mb-3 flex gap-4">
            <span>勝ち: <strong>{jankenScore.win}</strong></span>
            <span>負け: <strong>{jankenScore.lose}</strong></span>
            <span>あいこ: <strong>{jankenScore.draw}</strong></span>
            <span className="text-red-600 font-bold">現在 {jankenScore.streak} 連勝中！</span>
          </div>

          <div className="w-full max-w-[380px] bg-white border-2 border-gray-600 p-4 mb-4 text-center">
            {jankenResult ? (
              <div>
                <div className="flex justify-around items-center mb-2">
                  <div>
                    <div className="text-[11px] text-gray-600">あなた</div>
                    <div className="text-xs font-mono text-gray-500 my-1">{handCode[jankenResult.player]}</div>
                    <div className="text-base font-bold">{jankenResult.player}</div>
                  </div>
                  <div className="text-sm font-bold text-gray-500">VS</div>
                  <div>
                    <div className="text-[11px] text-gray-600">コンピュータ</div>
                    <div className="text-xs font-mono text-gray-500 my-1">{handCode[jankenResult.cpu]}</div>
                    <div className="text-base font-bold">{jankenResult.cpu}</div>
                  </div>
                </div>
                <div
                  className={`text-lg font-extrabold mt-2 ${
                    jankenResult.outcome === '勝ち！'
                      ? 'text-red-600'
                      : jankenResult.outcome === '負け...'
                      ? 'text-blue-700'
                      : 'text-gray-700'
                  }`}
                >
                  結果：{jankenResult.outcome}
                </div>
              </div>
            ) : (
              <p className="text-xs text-gray-600 py-6">下のボタンから出す手を選んで勝負！</p>
            )}
          </div>

          <div className="flex gap-3">
            {(['グー', 'チョキ', 'パー'] as JankenHand[]).map((hand) => (
              <button
                key={hand}
                onClick={() => playJanken(hand)}
                className="win98-border px-4 py-2 text-xs font-bold flex flex-col items-center gap-1 min-w-[80px]"
              >
                <span className="text-[10px] font-mono text-gray-600">{handCode[hand]}</span>
                <span>{hand}</span>
              </button>
            ))}
          </div>

          <button onClick={goHome} className="mt-4 text-xs text-blue-700 underline cursor-pointer">
            ← 検索ポータルへ戻る
          </button>
        </div>
      );
    }

    // 4. 架空サイト①：個人ホームページ＆掲示板
    if (currentUrl === 'http://www.geocities.jp/win98_master/') {
      return (
        <div className="p-4 bg-[#ffffe0] min-h-full text-black font-mono">
          <div className="text-center border-b-2 border-purple-700 pb-3 mb-3">
            <h2 className="text-lg font-bold text-purple-800">=== 管理人のホームページへようこそ ===</h2>
            <p className="text-xs mt-1">
              あなたは <span className="bg-black text-[#00ff00] px-2 py-0.5 font-bold">010002</span> 人目の訪問者です！
            </p>
          </div>

          <div className="bg-white border border-gray-500 p-3 mb-4">
            <h3 className="text-xs font-bold bg-purple-700 text-white px-2 py-1 mb-2">■ 一言掲示板（BBS）</h3>
            <form onSubmit={handleBbsSubmit} className="flex flex-col gap-1.5 mb-3 text-xs">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="お名前"
                  value={bbsName}
                  onChange={(e) => setBbsName(e.target.value)}
                  className="border border-gray-500 px-1.5 py-0.5 w-32"
                />
                <input
                  type="text"
                  placeholder="メッセージを入力してカキコ！"
                  value={bbsText}
                  onChange={(e) => setBbsText(e.target.value)}
                  className="border border-gray-500 px-1.5 py-0.5 flex-1"
                />
                <button type="submit" className="win98-border px-3 py-0.5 font-bold">
                  投稿
                </button>
              </div>
            </form>

            <div className="space-y-2 max-h-[160px] overflow-y-auto border-t border-gray-300 pt-2">
              {bbsPosts.map((post, idx) => (
                <div key={idx} className="text-xs border-b border-dotted border-gray-400 pb-1">
                  <div className="text-[11px] text-gray-600">
                    <span className="font-bold text-blue-800">{post.name}</span> ({post.date})
                  </div>
                  <div className="mt-0.5">{post.text}</div>
                </div>
              ))}
            </div>
          </div>

          <button onClick={goHome} className="text-xs text-blue-700 underline cursor-pointer">
            ← 検索ポータルへ戻る
          </button>
        </div>
      );
    }

    // 5. 架空サイト②：Win98裏技ページ
    if (currentUrl === 'http://www.win98-ura.net/tips.html') {
      return (
        <div className="p-4 bg-white min-h-full text-black">
          <h2 className="text-base font-bold border-l-4 border-[#000080] pl-2 mb-3">
            Windows 98 裏技・隠し機能データベース
          </h2>
          <div className="space-y-3 text-xs">
            <div className="border border-gray-400 p-2 bg-gray-50">
              <p className="font-bold text-[#000080]">1. 関数電卓で「微分」ができる！</p>
              <p className="mt-1">
                デスクトップの「電卓」を開き、「3x^2 + 5x - 2」と入力してから「d/dx」ボタンを押すと、一瞬で微分計算が行われます。
              </p>
            </div>
            <div className="border border-gray-400 p-2 bg-gray-50">
              <p className="font-bold text-[#000080]">2. 禁断の「システムエラー」コマンド</p>
              <p className="mt-1">
                左下の「スタート」メニュー内にある赤い文字の「システムエラー...」をクリックすると、懐かしいブルースクリーンが発動します（画面クリックで復帰可能）。
              </p>
            </div>
            <div className="border border-gray-400 p-2 bg-gray-50">
              <p className="font-bold text-[#000080]">3. ペイントで描いた絵の保存</p>
              <p className="mt-1">
                ペイント左上の「保存」ボタンを押すと、描いたイラストをPNG画像として自分のパソコンにダウンロードできます。
              </p>
            </div>
          </div>
          <button onClick={goHome} className="mt-4 text-xs text-blue-700 underline cursor-pointer block">
            ← 検索ポータルへ戻る
          </button>
        </div>
      );
    }

    // 6. 架空サイト③：電脳おみくじ館
    if (currentUrl === 'http://www.cyber-uranai.ne.jp/omikuji/') {
      return (
        <div className="p-4 bg-[#f0f8ff] min-h-full text-black text-center flex flex-col items-center justify-center">
          <h2 className="text-lg font-bold text-indigo-900 mb-2">【 電脳おみくじ館 】</h2>
          <p className="text-xs text-gray-700 mb-4">下のボタンを押して、今日のパソコン運を占おう！</p>

          <button onClick={drawFortune} className="win98-border px-6 py-2 text-sm font-bold mb-4">
            おみくじを引く！
          </button>

          {fortuneResult && (
            <div className="bg-white border-2 border-indigo-800 p-4 max-w-[360px] w-full shadow">
              <div className="text-2xl font-extrabold text-red-600 mb-1">{fortuneResult.rank}</div>
              <div className="text-xs font-bold text-gray-800 mb-2">
                ラッキーアイテム：{fortuneResult.item}
              </div>
              <p className="text-xs text-gray-700">{fortuneResult.comment}</p>
            </div>
          )}

          <button onClick={goHome} className="mt-6 text-xs text-blue-700 underline cursor-pointer">
            ← 検索ポータルへ戻る
          </button>
        </div>
      );
    }

    // 7. ミニゲーム③：バグ虫たたき98
    if (currentUrl === 'http://www.retro-games.co.jp/mogura/') {
      return (
        <div className="p-4 bg-[#f5f5dc] min-h-full text-black flex flex-col items-center">
          <h2 className="text-base font-bold bg-[#000080] text-white px-4 py-1 mb-2">
            バグ虫たたき98
          </h2>
          <div className="flex gap-4 text-xs font-mono bg-white border border-gray-500 px-4 py-1 mb-3">
            <span>スコア: <strong className="text-red-600">{moleScore} 点</strong></span>
            <span>残り時間: <strong>{moleTimeLeft} 秒</strong></span>
          </div>

          <div className="grid grid-cols-3 gap-2 bg-[#808080] p-2 border-2 border-gray-700 mb-3">
            {Array.from({ length: 9 }).map((_, idx) => {
              const hasBug = moleIndex === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => hitMole(idx)}
                  className="w-16 h-16 win98-border bg-[#c0c0c0] flex items-center justify-center font-mono font-bold text-xs cursor-pointer active:bg-yellow-200"
                >
                  {hasBug ? (
                    <span className="bg-red-700 text-white px-1.5 py-0.5 border border-black">[BUG!]</span>
                  ) : (
                    ''
                  )}
                </button>
              );
            })}
          </div>

          {!isMolePlaying && (
            <button onClick={startMoleGame} className="win98-border px-4 py-1.5 text-xs font-bold">
              {moleScore > 0 ? 'もう一度スタート！' : 'ゲームスタート（15秒）'}
            </button>
          )}

          <button onClick={goHome} className="mt-4 text-xs text-blue-700 underline cursor-pointer">
            ← 検索ポータルへ戻る
          </button>
        </div>
      );
    }

    // 8. ミニゲーム④：タイピング道場
    if (currentUrl === 'http://www.retro-games.co.jp/typing/') {
      const currentTarget = typingWords[typingIdx];
      return (
        <div className="p-4 bg-[#eef7ff] min-h-full text-black flex flex-col items-center">
          <h2 className="text-base font-bold bg-[#004080] text-white px-4 py-1 mb-2">
            90年代ネット用語タイピング道場
          </h2>
          <p className="text-xs text-gray-700 mb-3">
            クリア数: <strong className="text-red-600">{typingCleared} 問</strong>
          </p>

          <div className="bg-white border-2 border-gray-600 p-4 w-full max-w-[380px] text-center mb-3">
            <div className="text-xs text-gray-600 mb-1">{currentTarget.label}</div>
            <div className="text-2xl font-mono font-extrabold tracking-widest text-[#000080] mb-3">
              {currentTarget.word}
            </div>
            <input
              type="text"
              value={typingInput}
              onChange={(e) => handleTypingChange(e.target.value)}
              placeholder="ここにローマ字で入力"
              className="w-full border border-gray-600 px-2 py-1 text-center font-mono text-sm outline-none bg-[#fffff0]"
              autoFocus
            />
          </div>

          <button onClick={goHome} className="mt-3 text-xs text-blue-700 underline cursor-pointer">
            ← 検索ポータルへ戻る
          </button>
        </div>
      );
    }

    // 9. 電脳MIDI音楽館＆効果音サンプラー
    if (currentUrl === 'http://www.midi-sound98.ne.jp/') {
      const scale = [
        { note: 'ド', freq: 261.63 },
        { note: 'レ', freq: 293.66 },
        { note: 'ミ', freq: 329.63 },
        { note: 'ファ', freq: 349.23 },
        { note: 'ソ', freq: 392.0 },
        { note: 'ラ', freq: 440.0 },
        { note: 'シ', freq: 493.88 },
        { note: 'ド↑', freq: 523.25 },
      ];
      return (
        <div className="p-4 bg-[#191970] min-h-full text-white flex flex-col items-center">
          <h2 className="text-base font-bold text-yellow-300 mb-1">電脳MIDI音楽館＆効果音サンプラー</h2>
          <p className="text-[11px] text-gray-300 mb-4">ボタンを押すとレトロな矩形波サウンドが鳴ります</p>

          <div className="flex gap-1 mb-4">
            {scale.map((s) => (
              <button
                key={s.note}
                onClick={() => playBeepNote(s.freq, 0.3, 'square')}
                className="win98-border text-black w-10 h-20 flex items-end justify-center pb-2 text-xs font-bold"
              >
                {s.note}
              </button>
            ))}
          </div>

          <div className="flex gap-2 mb-4">
            <button onClick={playFanfare} className="win98-border text-black px-3 py-1 text-xs font-bold">
              レベルアップ音
            </button>
            <button
              onClick={() => playBeepNote(150, 0.4, 'sawtooth')}
              className="win98-border text-black px-3 py-1 text-xs font-bold"
            >
              エラー警告音
            </button>
            <button
              onClick={() => playBeepNote(880, 0.15, 'sine')}
              className="win98-border text-black px-3 py-1 text-xs font-bold"
            >
              ピポッ（起動音）
            </button>
          </div>

          <button onClick={goHome} className="mt-2 text-xs text-yellow-200 underline cursor-pointer">
            ← 検索ポータルへ戻る
          </button>
        </div>
      );
    }

    // 10. 秋葉原電脳パーツ通販
    if (currentUrl === 'http://www.akiba-parts98.co.jp/') {
      const catalog = [
        { name: 'Intel Pentium II 400MHz (Slot1)', price: 49800 },
        { name: 'SDRAM PC100 64MB メモリ', price: 12800 },
        { name: '17インチ CRTディスプレイ (重量20kg)', price: 39800 },
        { name: '3.5インチ フロッピーディスク 10枚組', price: 980 },
        { name: 'PS/2 ボール式 2ボタンマウス', price: 1480 },
      ];
      const total = pcCart.reduce((sum, item) => sum + item.price, 0);
      return (
        <div className="p-4 bg-white min-h-full text-black">
          <h2 className="text-base font-bold bg-red-700 text-white px-2 py-1 mb-2">
            秋葉原電脳パーツ通販（1998年特価表）
          </h2>
          <div className="space-y-1.5 mb-3">
            {catalog.map((item) => (
              <div key={item.name} className="flex justify-between items-center border-b border-gray-300 pb-1 text-xs">
                <span>{item.name}</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold">¥{item.price.toLocaleString()}</span>
                  <button
                    onClick={() => setPcCart([...pcCart, item])}
                    className="win98-border px-2 py-0.5 text-[11px]"
                  >
                    カートへ
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-gray-100 border border-gray-500 p-2 text-xs flex justify-between items-center">
            <div>
              カート内: <strong>{pcCart.length}点</strong> / 合計:{' '}
              <strong className="text-red-600">¥{total.toLocaleString()}</strong>
            </div>
            <div className="flex gap-1">
              <button onClick={() => setPcCart([])} className="win98-border px-2 py-0.5">
                空にする
              </button>
              <button
                onClick={() => {
                  if (pcCart.length === 0) return;
                  alert(`合計 ¥${total.toLocaleString()} の注文を受け付けました！（お支払いは現金書留または代引き）`);
                  setPcCart([]);
                }}
                className="win98-border px-2 py-0.5 font-bold"
              >
                注文する
              </button>
            </div>
          </div>

          <button onClick={goHome} className="mt-3 text-xs text-blue-700 underline cursor-pointer block">
            ← 検索ポータルへ戻る
          </button>
        </div>
      );
    }

    // 11. パソコンオタク度チェック98
    if (currentUrl === 'http://www.shindan-98.com/pc-check/') {
      const questions = [
        { q: 'Q1. 23時になるとインターネットに繋ぎたくなる？', opts: ['もちろん（テレホタイム！）', '時々ある', '関係ない'] },
        { q: 'Q2. フロッピーディスクの保存アイコンの意味を知っている？', opts: ['実物を使ったことがある', '知っている', '知らない'] },
        { q: 'Q3. 画面が真っ青になっても落ち着いて対処できる？', opts: ['Ctrl+Alt+Delが反射で出る', '少し焦る', '泣く'] },
      ];
      const answeredCount = Object.keys(shindanAnswers).length;
      const totalScore = Object.values(shindanAnswers).reduce((a, b) => a + b, 0);

      return (
        <div className="p-4 bg-[#fff0f5] min-h-full text-black">
          <h2 className="text-base font-bold text-pink-800 border-b border-pink-400 pb-1 mb-3">
            あなたのパソコンオタク度チェック98
          </h2>
          <div className="space-y-3 text-xs mb-4">
            {questions.map((item, qIdx) => (
              <div key={qIdx} className="bg-white border border-gray-400 p-2">
                <p className="font-bold mb-1">{item.q}</p>
                <div className="flex gap-3">
                  {item.opts.map((opt, oIdx) => {
                    const score = (2 - oIdx) * 30 + 10;
                    return (
                      <label key={opt} className="flex items-center gap-1 cursor-pointer">
                        <input
                          type="radio"
                          name={`shindan-${qIdx}`}
                          checked={shindanAnswers[qIdx] === score}
                          onChange={() => setShindanAnswers({ ...shindanAnswers, [qIdx]: score })}
                        />
                        {opt}
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {answeredCount === questions.length && (
            <div className="bg-yellow-100 border-2 border-pink-700 p-3 text-xs text-center mb-3">
              <div className="font-bold text-sm text-pink-800">
                診断結果：
                {totalScore >= 180
                  ? '【S級】伝説のシスオペ級（オタク度100%）'
                  : totalScore >= 110
                  ? '【A級】ベテランネットサーファー級'
                  : '【C級】フレッシュ初心者級'}
              </div>
            </div>
          )}

          <button onClick={goHome} className="text-xs text-blue-700 underline cursor-pointer">
            ← 検索ポータルへ戻る
          </button>
        </div>
      );
    }

    // 12. テキスト掲示板スレッド
    if (currentUrl === 'http://www.2ch-98.net/win98/1.html') {
      return (
        <div className="p-4 bg-[#efefef] min-h-full text-black font-mono">
          <h2 className="text-sm font-bold text-red-700 mb-2">あやしいわーるど＠Win98 総合スレッド</h2>
          <div className="space-y-2 mb-3 max-h-[210px] overflow-y-auto bg-white border border-gray-400 p-2 text-xs">
            {threadPosts.map((p) => (
              <div key={p.no} className="border-b border-gray-200 pb-1">
                <div className="text-[11px] text-green-800 font-bold">
                  {p.no} ：{p.name}
                </div>
                <div className="pl-2 mt-0.5">{p.text}</div>
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!threadInput.trim()) return;
              setThreadPosts([
                ...threadPosts,
                { no: threadPosts.length + 1, name: '名無しさん＠98', text: threadInput.trim() },
              ]);
              setThreadInput('');
            }}
            className="flex gap-1 text-xs"
          >
            <input
              type="text"
              value={threadInput}
              onChange={(e) => setThreadInput(e.target.value)}
              placeholder="レスを書き込む..."
              className="flex-1 border border-gray-500 bg-white px-2 py-0.5"
            />
            <button type="submit" className="win98-border px-3 py-0.5 font-bold">
              書き込む
            </button>
          </form>
          <button onClick={goHome} className="mt-3 text-xs text-blue-700 underline cursor-pointer block">
            ← 検索ポータルへ戻る
          </button>
        </div>
      );
    }

    // 13. 90年代インターネット用語辞典
    if (currentUrl === 'http://www.net-yougo.jp/dic98.html') {
      const terms = [
        {
          word: 'テレホーダイ',
          desc: '夜23時〜翌朝8時まで定額でインターネットに接続できたNTTのサービス。23時直前は回線が混み合った。',
        },
        {
          word: 'キリ番',
          desc: 'アクセスカウンターが「10000」などのキリの良い数字になること。踏んだ人は掲示板に報告するのがマナーとされた。',
        },
        { word: 'カキコ', desc: '掲示板にメッセージを書き込むこと。' },
        {
          word: 'ネチケット',
          desc: 'ネットワーク上のエチケット。半角カタカナを使わない、機種依存文字を避けるなどが重視された。',
        },
      ];
      return (
        <div className="p-4 bg-white min-h-full text-black">
          <h2 className="text-base font-bold border-b-2 border-[#000080] pb-1 mb-3">90年代インターネット用語辞典</h2>
          <dl className="space-y-2 text-xs">
            {terms.map((t) => (
              <div key={t.word} className="bg-gray-50 border border-gray-300 p-2">
                <dt className="font-bold text-[#000080]">■ {t.word}</dt>
                <dd className="mt-0.5 text-gray-800">{t.desc}</dd>
              </div>
            ))}
          </dl>
          <button onClick={goHome} className="mt-4 text-xs text-blue-700 underline cursor-pointer block">
            ← 検索ポータルへ戻る
          </button>
        </div>
      );
    }

    // 14. 電脳ニュース速報 1998
    if (currentUrl === 'http://www.cyber-news.co.jp/1998/') {
      return (
        <div className="p-4 bg-white min-h-full text-black">
          <div className="border-b-2 border-black pb-1 mb-3 flex justify-between items-end">
            <h2 className="text-lg font-serif font-extrabold">電脳ニュース速報</h2>
            <span className="text-[11px] text-gray-600">1998年11月29日号</span>
          </div>
          <div className="space-y-3 text-xs">
            <article className="border-b border-gray-300 pb-2">
              <h3 className="font-bold text-sm text-[#000080]">USB機器の普及が加速、プラグ＆プレイが身近に</h3>
              <p className="mt-1 text-gray-800">
                Windows 98の登場により、電源を入れたまま周辺機器を抜き差しできるUSB規格への注目が高まっている。
              </p>
            </article>
            <article className="border-b border-gray-300 pb-2">
              <h3 className="font-bold text-sm text-[#000080]">大容量640MB「MOディスク」がクリエイターに人気</h3>
              <p className="mt-1 text-gray-800">
                1.44MBのフロッピーディスク約440枚分のデータを保存できるMOドライブが、画像や音楽データの持ち運びに重宝されている。
              </p>
            </article>
          </div>
          <button onClick={goHome} className="mt-4 text-xs text-blue-700 underline cursor-pointer block">
            ← 検索ポータルへ戻る
          </button>
        </div>
      );
    }

// 14.5 共産インターネット（遊撃電脳空間）
    if (currentUrl === 'http://www.red-internet98.su/') {
      const leaders = [
        {
          name: 'カール・マルクス',
          years: '1818 - 1883',
          role: '科学的社会主義の創始者',
          img: '/win98/communist/マルクス.png',
          quote: '万国の労働者よ、団結せよ！',
          source: '『共産党宣言』（1848年）',
        },
        {
          name: 'ウラジーミル・レーニン',
          years: '1870 - 1924',
          role: 'ソビエト連邦 建国の父',
          img: '/win98/communist/レーニン.png',
          quote: '学ぶこと、学ぶこと、そしてまた学ぶこと。',
          source: 'ロシア共産党大会演説より',
        },
        {
          name: 'ヨシフ・スターリン',
          years: '1878 - 1953',
          role: 'ソ連共産党中央委員会書記長',
          img: '/win98/communist/スターリン.png',
          quote: '技術がすべてを決定する。幹部がすべてを決定する。',
          source: '赤軍アカデミー卒業生への演説（1935年）',
        },
        {
          name: '毛沢東',
          years: '1893 - 1976',
          role: '中華人民共和国 主席',
          img: '/win98/communist/毛沢東.png',
          quote: '人民に奉仕する（為人民服務）。調査なくして発言権なし。',
          source: '『毛主席語録』より',
        },
      ];

      const allQuotes = [
        { author: 'カール・マルクス', quote: '万国の労働者よ、団結せよ！', source: '『共産党宣言』' },
        {
          author: 'カール・マルクス',
          quote: '哲学者たちは世界をさまざまに解釈してきたにすぎない。大切なのはそれを変革することである。',
          source: '『フォイエルバッハに関するテーゼ』',
        },
        { author: 'ウラジーミル・レーニン', quote: '学ぶこと、学ぶこと、そしてまた学ぶこと。', source: '演説録' },
        {
          author: 'ウラジーミル・レーニン',
          quote: '共産主義とは、ソビエト権力プラス全国の電化である。',
          source: '第8回全ロシア・ソビエト大会報告（1920年）',
        },
        { author: 'ヨシフ・スターリン', quote: '技術がすべてを決定する。', source: '1935年 演説' },
        { author: 'ヨシフ・スターリン', quote: '幹部がすべてを決定する。', source: '1935年 演説' },
        {
          author: 'ヨシフ・スターリン',
          quote: '歴史は、新しいものが古いものに打ち勝つことを教えている。',
          source: '政治報告',
        },
        { author: '毛沢東', quote: '人民に奉仕する（為人民服務）。', source: '『毛主席語録』' },
        { author: '毛沢東', quote: '実事求是（事実に基づいて真理を求める）。', source: '延安整風運動' },
        { author: '毛沢東', quote: '星火燎原（小さな火花も広野を焼き尽くす）。', source: '書簡（1930年）' },
      ];

      const sovietHistory = [
        {
          year: '1917年',
          title: 'ロシア革命（十月革命）',
          detail: 'レーニン率いるボリシェヴィキが臨時政府を打倒し、世界初の社会主義政権（ソビエト政権）が樹立された。',
        },
        {
          year: '1922年',
          title: 'ソビエト社会主義共和国連邦（ソ連）成立',
          detail: 'ロシア・ウクライナ・ベラルーシ・ザカフカースの4共和国が連邦条約を締結し、正式にソ連が誕生。',
        },
        {
          year: '1928年',
          title: '第一次五カ年計画の開始',
          detail: 'スターリン体制のもと、重工業の急速な発展と農業の集団化（コルホーズ・ソフホーズ）が推進された。',
        },
        {
          year: '1945年',
          title: '大祖国戦争（第二次世界大戦）の勝利',
          detail: '独ソ戦を戦い抜き、ベルリンを陥落させて連合国の一員として勝利。戦後は冷戦構造の一極を担う超大国となる。',
        },
        {
          year: '1957年',
          title: '世界初の人工衛星「スプートニク1号」打上げ成功',
          detail: '人類史上初の人工衛星打ち上げに成功。1961年にはガガーリンが人類初の有人宇宙飛行を達成した。',
        },
        {
          year: '1985年',
          title: 'ペレストロイカとグラスノスチ',
          detail: 'ゴルバチョフ書記長が政治・経済の立て直し（ペレストロイカ）と情報公開（グラスノスチ）を開始。',
        },
        {
          year: '1991年',
          title: 'ソビエト連邦の解体',
          detail: '12月25日にゴルバチョフ大統領が辞任し、69年間にわたるソビエト連邦の歴史に幕を下ろした。',
        },
      ];

      const handlePickRandomQuote = () => {
        const next = allQuotes[Math.floor(Math.random() * allQuotes.length)];
        setPickedQuote(next);
      };

      const handleRedBbsSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!redBbsText.trim()) return;
        const now = new Date();
        const dateStr = `${now.getFullYear()}/${now.getMonth() + 1}/${now.getDate()} ${now.getHours()}:${String(
          now.getMinutes()
        ).padStart(2, '0')}`;
        setRedBbsPosts([
          { name: `同志 ${redBbsName.trim() || '名無し'}`, text: redBbsText.trim(), date: dateStr },
          ...redBbsPosts,
        ]);
        setRedBbsText('');
      };

      return (
        <div className="p-3 bg-[#7f0000] min-h-full text-[#ffd700] font-mono">
          {/* 機関紙風トップヘッダー */}
          <div className="border-4 border-double border-[#ffd700] bg-[#5a0000] p-2.5 mb-3">
            <div className="flex justify-between items-center text-[10px] text-yellow-200 border-b border-[#ffd700] pb-1 mb-1.5">
              <span>電脳機関紙『プラウダ98』電子版</span>
              <span>【万国の労働者よ、団結せよ！】</span>
              <span>第1917号</span>
            </div>

            <div className="text-center">
              <h1 className="text-xl font-extrabold tracking-widest text-[#ffd700] drop-shadow-[2px_2px_0_#000]">
                ★ 遊撃電脳空間 〜共産インターネット98〜 ★
              </h1>
              <p className="text-[11px] text-white mt-1">
                あなたは{' '}
                <span className="bg-black text-[#ff3333] border border-[#ffd700] px-2 py-0.5 font-bold">001917</span>{' '}
                人目の同志です（キリ番踏み逃げ厳禁）
              </p>
            </div>

            {/* 90年代風流れる電光スローガン */}
            <div className="mt-2 bg-black border border-[#ffd700] px-2 py-0.5 overflow-hidden whitespace-nowrap text-xs text-[#ffff00]">
              <div className="inline-block animate-pulse">
                ■ 速報：電脳五カ年計画達成に向け全同志はホームページを閲覧せよ ■ 人民掲示板へのカキコ歓迎 ■
              </div>
            </div>
          </div>

          {/* ナビゲーションメニュー（タブ切り替え） */}
          <div className="grid grid-cols-4 gap-1 mb-3 text-xs font-bold">
            <button
              type="button"
              onClick={() => setRedTab('top')}
              className={`py-1.5 border border-[#ffd700] cursor-pointer ${
                redTab === 'top' ? 'bg-[#ffd700] text-[#7f0000]' : 'bg-[#4d0000] text-[#ffd700] hover:bg-[#990000]'
              }`}
            >
              [1] 指導者・総本部
            </button>
            <button
              type="button"
              onClick={() => setRedTab('quotes')}
              className={`py-1.5 border border-[#ffd700] cursor-pointer ${
                redTab === 'quotes' ? 'bg-[#ffd700] text-[#7f0000]' : 'bg-[#4d0000] text-[#ffd700] hover:bg-[#990000]'
              }`}
            >
              [2] 革命名言語録集
            </button>
            <button
              type="button"
              onClick={() => setRedTab('history')}
              className={`py-1.5 border border-[#ffd700] cursor-pointer ${
                redTab === 'history' ? 'bg-[#ffd700] text-[#7f0000]' : 'bg-[#4d0000] text-[#ffd700] hover:bg-[#990000]'
              }`}
            >
              [3] ソ連歴史年表
            </button>
            <button
              type="button"
              onClick={() => setRedTab('bbs')}
              className={`py-1.5 border border-[#ffd700] cursor-pointer ${
                redTab === 'bbs' ? 'bg-[#ffd700] text-[#7f0000]' : 'bg-[#4d0000] text-[#ffd700] hover:bg-[#990000]'
              }`}
            >
              [4] 人民掲示板
            </button>
          </div>

          {/* === タブ1：指導者紹介＆総本部 === */}
          {redTab === 'top' && (
            <div className="space-y-3">
              {/* 4人の指導者カード */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {leaders.map((leader) => (
                  <div
                    key={leader.name}
                    className="border-2 border-[#ffd700] bg-[#550000] p-2 flex flex-col items-center text-center"
                  >
                    <div className="w-20 h-20 bg-[#990000] border border-[#ffd700] flex items-center justify-center p-1 mb-1.5">
                      <img src={leader.img} alt={leader.name} className="w-full h-full object-contain" />
                    </div>
                    <div className="text-xs font-bold text-[#ffd700]">{leader.name}</div>
                    <div className="text-[10px] text-yellow-200">{leader.years}</div>
                    <div className="text-[10px] text-white bg-[#800000] px-1 py-0.5 my-1 w-full">
                      {leader.role}
                    </div>
                    <p className="text-[11px] text-white leading-snug border-t border-yellow-700 pt-1 mt-auto">
                      「{leader.quote}」
                    </p>
                  </div>
                ))}
              </div>

              {/* 今日の最高指導者語録ガチャ */}
              <div className="border-2 border-[#ffd700] bg-[#4d0000] p-3 text-center">
                <div className="text-xs font-bold text-[#ffd700] mb-1.5">
                  ■ 本日の思想学習（クリックで名言を表示） ■
                </div>
                <button
                  type="button"
                  onClick={handlePickRandomQuote}
                  className="bg-[#ffd700] text-[#7f0000] font-extrabold text-xs px-4 py-1.5 border-2 border-white cursor-pointer active:translate-y-[1px]"
                >
                  ★ 語録を一節引く ★
                </button>
                {pickedQuote && (
                  <div className="mt-2.5 bg-black border border-[#ffd700] p-2.5 text-left">
                    <div className="text-sm font-bold text-[#ffd700]">「{pickedQuote.quote}」</div>
                    <div className="text-[11px] text-white mt-1 text-right">
                      —— {pickedQuote.author}（{pickedQuote.source}）
                    </div>
                  </div>
                )}
              </div>

              {/* 関連リンク集 */}
              <div className="border border-[#ffd700] bg-[#5a0000] p-2 text-xs flex flex-wrap justify-between items-center gap-2">
                <span className="font-bold text-[#ffd700]">■ 同盟サイト：</span>
                <button
                  type="button"
                  onClick={() => navigateTo('http://www.midi-sound98.ne.jp/')}
                  className="text-white underline hover:text-[#ffd700] cursor-pointer"
                >
                  [革命MIDI音楽館]
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('http://www.net-yougo.jp/dic98.html')}
                  className="text-white underline hover:text-[#ffd700] cursor-pointer"
                >
                  [90年代ネット用語辞典]
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('http://www.win98-ura.net/tips.html')}
                  className="text-white underline hover:text-[#ffd700] cursor-pointer"
                >
                  [機密裏技文書]
                </button>
              </div>
            </div>
          )}

          {/* === タブ2：革命名言語録集 === */}
          {redTab === 'quotes' && (
            <div className="border-2 border-[#ffd700] bg-[#4d0000] p-3">
              <h2 className="bg-[#ffd700] text-[#7f0000] font-bold text-xs px-2 py-1 mb-2">
                ■ 革命指導者・思想家 名言語録アーカイブ
              </h2>
              <div className="space-y-2 text-xs">
                {allQuotes.map((q, idx) => (
                  <div key={idx} className="bg-[#660000] border border-yellow-600 p-2">
                    <div className="font-bold text-[#ffd700] text-sm">「{q.quote}」</div>
                    <div className="text-[11px] text-white mt-1 flex justify-between">
                      <span>著：{q.author}</span>
                      <span className="text-yellow-200">出典：{q.source}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* === タブ3：ソ連歴史年表 === */}
          {redTab === 'history' && (
            <div className="border-2 border-[#ffd700] bg-[#4d0000] p-3">
              <h2 className="bg-[#ffd700] text-[#7f0000] font-bold text-xs px-2 py-1 mb-2">
                ■ ソビエト社会主義共和国連邦（CCCP）歴史年表（1917 - 1991）
              </h2>
              <p className="text-[11px] text-yellow-100 mb-3">
                1917年のロシア革命による誕生から、宇宙開発競争を経て1991年に解体されるまでの歩み。
              </p>
              <div className="space-y-2 text-xs">
                {sovietHistory.map((item) => (
                  <div key={item.year} className="border-l-4 border-[#ffd700] bg-[#660000] pl-2.5 pr-2 py-1.5">
                    <div className="font-bold text-[#ffd700]">
                      【{item.year}】 {item.title}
                    </div>
                    <p className="text-white text-[11px] mt-0.5 leading-relaxed">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* === タブ4：人民掲示板 === */}
          {redTab === 'bbs' && (
            <div className="border-2 border-[#ffd700] bg-[#4d0000] p-3">
              <h2 className="bg-[#ffd700] text-[#7f0000] font-bold text-xs px-2 py-1 mb-2">
                ■ 人民掲示板（同志たちの意見交換所）
              </h2>
              <form onSubmit={handleRedBbsSubmit} className="flex flex-col gap-1.5 mb-3 text-xs text-black">
                <div className="flex gap-1">
                  <input
                    type="text"
                    placeholder="同志名"
                    value={redBbsName}
                    onChange={(e) => setRedBbsName(e.target.value)}
                    className="border border-[#ffd700] bg-white px-1.5 py-0.5 w-28 outline-none"
                  />
                  <input
                    type="text"
                    placeholder="スローガンや感想をカキコ..."
                    value={redBbsText}
                    onChange={(e) => setRedBbsText(e.target.value)}
                    className="border border-[#ffd700] bg-white px-1.5 py-0.5 flex-1 outline-none"
                  />
                  <button type="submit" className="win98-border px-3 py-0.5 font-bold text-black cursor-pointer">
                    投稿
                  </button>
                </div>
              </form>

              <div className="space-y-2 max-h-[210px] overflow-y-auto border-t border-[#ffd700] pt-2">
                {redBbsPosts.map((post, idx) => (
                  <div key={idx} className="text-xs border-b border-dotted border-yellow-600 pb-1.5">
                    <div className="text-[11px] text-[#ffd700]">
                      ★ <span className="font-bold">{post.name}</span> ({post.date})
                    </div>
                    <div className="text-white mt-0.5 pl-2">{post.text}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* フッター */}
          <div className="mt-4 pt-2 border-t border-[#ffd700] flex justify-between items-center text-xs">
            <span className="text-[10px] text-yellow-200">CCCP-NET 1998 / リンクフリー</span>
            <button onClick={goHome} className="text-[#ffd700] underline cursor-pointer">
              ← 検索ポータル（YAHOO! 98風）へ戻る
            </button>
          </div>
        </div>
      );
    }

    // 14.6 資本主義インターネット（WALL STREET NET 98）
    if (currentUrl === 'http://www.wallstreet-98.com/') {
      const tycoons = [
        {
          name: 'アダム・スミス',
          years: '1723 - 1790',
          role: '近代経済学の父',
          img: '/win98/capitalist/アダムスミス.png',
          quote: '各自が自己の利益を追求することで、見えざる手に導かれ社会全体の利益が実現する。',
          source: '『国富論』（1776年）',
        },
        {
          name: 'J・D・ロックフェラー',
          years: '1839 - 1937',
          role: '石油王・巨大資本の象徴',
          img: '/win98/capitalist/ロックフェラー.png',
          quote: '成功の秘訣は、平凡なことを非凡なほど上手くやることだ。',
          source: '回想録より',
        },
        {
          name: 'ヘンリー・フォード',
          years: '1863 - 1947',
          role: '自動車王・大量生産の父',
          img: '/win98/capitalist/フォード.png',
          quote: '失敗とは、より賢く再挑戦するための絶好の機会にすぎない。',
          source: '『わが人生と仕事』',
        },
        {
          name: 'ウォーレン・バフェット',
          years: '1930 - ',
          role: '投資の神様・オマハの賢人',
          img: '/win98/capitalist/バフェット.png',
          quote: 'ルールその1：絶対に損をするな。ルールその2：絶対にルールその1を忘れるな。',
          source: '株主への手紙',
        },
      ];

      const capQuotes = [
        {
          author: 'アダム・スミス',
          quote: '私たちが夕食を期待できるのは、肉屋やパン屋の慈悲心ではなく、彼らの自愛心のおかげである。',
          source: '『国富論』（1776年）',
        },
        {
          author: 'ジョン・D・ロックフェラー',
          quote: '競争は罪である。ゆえに我々は競争を排除し、巨大企業へと統合するのだ。',
          source: 'スタンダード・オイル社訓',
        },
        {
          author: 'ヘンリー・フォード',
          quote: '私が人々に何が欲しいかと尋ねていたら、彼らは「もっと速い馬が欲しい」と答えていただろう。',
          source: '語録より',
        },
        {
          author: 'ウォーレン・バフェット',
          quote: '他人が貪欲になっているときは恐れ、他人が恐れているときこそ貪欲になれ。',
          source: 'バークシャー・ハサウェイ年次書簡',
        },
        {
          author: 'ベンジャミン・フランクリン',
          quote: '時は金なり（Time is money）。',
          source: '『若き商人への助言』（1748年）',
        },
        {
          author: 'ミルトン・フリードマン',
          quote: 'タダ飯などというものはない（There is no such thing as a free lunch）。',
          source: '経済学講義',
        },
      ];

      const capitalismHistory = [
        {
          year: '1602年',
          title: 'オランダ東インド会社設立・世界初の株式会社',
          detail: '不特定多数の投資家から資本を集め、アムステルダム証券取引所で株式の売買が開始された。',
        },
        {
          year: '1776年',
          title: 'アダム・スミス『国富論』刊行と産業革命',
          detail: '自由競争と分業による富の増大を説き、イギリスの蒸気機関・機械化による産業資本主義が幕を開ける。',
        },
        {
          year: '1913年',
          title: 'フォード・モーターによるベルトコンベア大量生産',
          detail: '組み立て作業の分業化によって製造コストを劇的に下げ、大衆が消費の主役となる大量生産・大量消費社会が到来。',
        },
        {
          year: '1929年',
          title: 'ウォール街大暴落（世界恐慌）と修正資本主義',
          detail: 'ニューヨーク株式市場の暴落を機に世界恐慌が発生。その後、ケインズ経済学による政府の市場介入（ニューディール政策）が導入された。',
        },
        {
          year: '1980年代',
          title: '新自由主義と金融ビッグバン',
          detail: 'サッチャー政権・レーガン政権のもとで規制緩和・民営化・自由競争が推進され、グローバル金融市場が急拡大。',
        },
        {
          year: '1990年代末',
          title: 'インターネットの商業化とITバブル',
          detail: 'Windows 95/98の普及とともにWebビジネスが爆発的に成長。シリコンバレーから新興IT企業が次々と誕生した。',
        },
      ];

      const handlePickCapQuote = () => {
        const next = capQuotes[Math.floor(Math.random() * capQuotes.length)];
        setPickedCapQuote(next);
        setStockIndex((prev) => prev + Math.floor(Math.random() * 180) - 40);
      };

      const handleCapBbsSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!capBbsText.trim()) return;
        const now = new Date();
        const dateStr = `${now.getFullYear()}/${now.getMonth() + 1}/${now.getDate()} ${now.getHours()}:${String(
          now.getMinutes()
        ).padStart(2, '0')}`;
        setCapBbsPosts([
          { name: `${capBbsName.trim() || '匿名投資家'} (CEO)`, text: capBbsText.trim(), date: dateStr },
          ...capBbsPosts,
        ]);
        setCapBbsText('');
        setStockIndex((prev) => prev + 50);
      };

      return (
        <div className="p-3 bg-[#001a33] min-h-full text-[#ffd700] font-mono">
          {/* ウォール街経済紙風トップヘッダー */}
          <div className="border-4 border-double border-[#ffd700] bg-[#002b4d] p-2.5 mb-3">
            <div className="flex justify-between items-center text-[10px] text-[#7fff00] border-b border-[#ffd700] pb-1 mb-1.5">
              <span>THE WALL STREET ONLINE 98</span>
              <span>【自由市場・自己責任・無限成長】</span>
              <span>NY DOW: ${stockIndex.toLocaleString()}</span>
            </div>

            <div className="text-center">
              <h1 className="text-xl font-extrabold tracking-widest text-[#ffd700] drop-shadow-[2px_2px_0_#000]">
                $$ WALL STREET NET 98 〜資本主義インターネット〜 $$
              </h1>
              <p className="text-[11px] text-white mt-1">
                あなたの推定総資産：
                <span className="bg-black text-[#00ff00] border border-[#00ff00] px-2 py-0.5 font-bold ml-1">
                  $1,998,000,000
                </span>
              </p>
            </div>

            {/* 株式ティッカー風速報バー */}
            <div className="mt-2 bg-black border border-[#00ff00] px-2 py-0.5 overflow-hidden whitespace-nowrap text-xs text-[#00ff00]">
              <div className="inline-block">
                [MARKET TICKER] MSFT +12.5% ▲ / STD-OIL +8.2% ▲ / FORD +4.7% ▲ / BRK-A +15.0% ▲ / DOTCOM-IPO +99.9% ▲
              </div>
            </div>
          </div>

          {/* ナビゲーションメニュー（タブ切り替え） */}
          <div className="grid grid-cols-4 gap-1 mb-3 text-xs font-bold">
            <button
              type="button"
              onClick={() => setCapTab('top')}
              className={`py-1.5 border border-[#ffd700] cursor-pointer ${
                capTab === 'top' ? 'bg-[#ffd700] text-[#001a33]' : 'bg-[#002244] text-[#ffd700] hover:bg-[#003366]'
              }`}
            >
              [1] 資本主義の巨頭
            </button>
            <button
              type="button"
              onClick={() => setCapTab('quotes')}
              className={`py-1.5 border border-[#ffd700] cursor-pointer ${
                capTab === 'quotes' ? 'bg-[#ffd700] text-[#001a33]' : 'bg-[#002244] text-[#ffd700] hover:bg-[#003366]'
              }`}
            >
              [2] 富豪・経済学名言
            </button>
            <button
              type="button"
              onClick={() => setCapTab('history')}
              className={`py-1.5 border border-[#ffd700] cursor-pointer ${
                capTab === 'history' ? 'bg-[#ffd700] text-[#001a33]' : 'bg-[#002244] text-[#ffd700] hover:bg-[#003366]'
              }`}
            >
              [3] 資本主義の歴史
            </button>
            <button
              type="button"
              onClick={() => setCapTab('bbs')}
              className={`py-1.5 border border-[#ffd700] cursor-pointer ${
                capTab === 'bbs' ? 'bg-[#ffd700] text-[#001a33]' : 'bg-[#002244] text-[#ffd700] hover:bg-[#003366]'
              }`}
            >
              [4] 投資家掲示板
            </button>
          </div>

          {/* === タブ1：資本主義の巨頭＆マーケット === */}
          {capTab === 'top' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {tycoons.map((person) => (
                  <div
                    key={person.name}
                    className="border-2 border-[#ffd700] bg-[#00264d] p-2 flex flex-col items-center text-center"
                  >
                    <div className="w-20 h-20 bg-[#003b73] border border-[#ffd700] flex items-center justify-center p-1 mb-1.5">
                      <img src={person.img} alt={person.name} className="w-full h-full object-contain" />
                    </div>
                    <div className="text-xs font-bold text-[#ffd700]">{person.name}</div>
                    <div className="text-[10px] text-gray-300">{person.years}</div>
                    <div className="text-[10px] text-[#00ff00] bg-black px-1 py-0.5 my-1 w-full">
                      {person.role}
                    </div>
                    <p className="text-[11px] text-white leading-snug border-t border-blue-700 pt-1 mt-auto">
                      「{person.quote}」
                    </p>
                  </div>
                ))}
              </div>

              {/* 今日の投資格言・株価変動ボタン */}
              <div className="border-2 border-[#00ff00] bg-[#001f3f] p-3 text-center">
                <div className="text-xs font-bold text-[#00ff00] mb-1.5">
                  $$ 市場の格言を引く（クリックで株価更新） $$
                </div>
                <button
                  type="button"
                  onClick={handlePickCapQuote}
                  className="bg-[#008000] text-white font-extrabold text-xs px-4 py-1.5 border-2 border-[#ffd700] cursor-pointer active:translate-y-[1px]"
                >
                  $ マーケット格言を表示 $
                </button>
                {pickedCapQuote && (
                  <div className="mt-2.5 bg-black border border-[#ffd700] p-2.5 text-left">
                    <div className="text-sm font-bold text-[#ffd700]">「{pickedCapQuote.quote}」</div>
                    <div className="text-[11px] text-[#00ff00] mt-1 text-right">
                      —— {pickedCapQuote.author}（{pickedCapQuote.source}）
                    </div>
                  </div>
                )}
              </div>

              {/* 関連リンク */}
              <div className="border border-[#ffd700] bg-[#002b4d] p-2 text-xs flex flex-wrap justify-between items-center gap-2">
                <span className="font-bold text-[#ffd700]">$$ 提携ビジネス：</span>
                <button
                  type="button"
                  onClick={() => navigateTo('http://www.akiba-parts98.co.jp/')}
                  className="text-[#00ff00] underline hover:text-[#ffd700] cursor-pointer"
                >
                  [秋葉原電脳パーツ通販]
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('http://www.cyber-news.co.jp/1998/')}
                  className="text-[#00ff00] underline hover:text-[#ffd700] cursor-pointer"
                >
                  [電脳経済ニュース]
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('http://www.red-internet98.su/')}
                  className="text-red-400 underline hover:text-red-300 cursor-pointer"
                >
                  [対立サイト：遊撃電脳空間へ]
                </button>
              </div>
            </div>
          )}

          {/* === タブ2：富豪・経済学名言集 === */}
          {capTab === 'quotes' && (
            <div className="border-2 border-[#ffd700] bg-[#002244] p-3">
              <h2 className="bg-[#ffd700] text-[#001a33] font-bold text-xs px-2 py-1 mb-2">
                $$ 資本主義の巨頭・経済学者 名言アーカイブ
              </h2>
              <div className="space-y-2 text-xs">
                {capQuotes.map((q, idx) => (
                  <div key={idx} className="bg-[#002e5d] border border-[#ffd700] p-2">
                    <div className="font-bold text-[#ffd700] text-sm">「{q.quote}」</div>
                    <div className="text-[11px] text-white mt-1 flex justify-between">
                      <span>著：{q.author}</span>
                      <span className="text-[#00ff00]">出典：{q.source}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* === タブ3：資本主義の歴史年表 === */}
          {capTab === 'history' && (
            <div className="border-2 border-[#ffd700] bg-[#002244] p-3">
              <h2 className="bg-[#ffd700] text-[#001a33] font-bold text-xs px-2 py-1 mb-2">
                $$ 自由市場と資本主義の歴史年表（1602 - 1998）
              </h2>
              <p className="text-[11px] text-gray-200 mb-3">
                株式会社の誕生から産業革命、大量生産時代を経てインターネット商業化へ至る歴史。
              </p>
              <div className="space-y-2 text-xs">
                {capitalismHistory.map((item) => (
                  <div key={item.year} className="border-l-4 border-[#00ff00] bg-[#002e5d] pl-2.5 pr-2 py-1.5">
                    <div className="font-bold text-[#ffd700]">
                      【{item.year}】 {item.title}
                    </div>
                    <p className="text-white text-[11px] mt-0.5 leading-relaxed">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* === タブ4：投資家掲示板 === */}
          {capTab === 'bbs' && (
            <div className="border-2 border-[#ffd700] bg-[#002244] p-3">
              <h2 className="bg-[#ffd700] text-[#001a33] font-bold text-xs px-2 py-1 mb-2">
                $$ 投資家・起業家掲示板（投稿すると株価が上昇します）
              </h2>
              <form onSubmit={handleCapBbsSubmit} className="flex flex-col gap-1.5 mb-3 text-xs text-black">
                <div className="flex gap-1">
                  <input
                    type="text"
                    placeholder="ハンドル名"
                    value={capBbsName}
                    onChange={(e) => setCapBbsName(e.target.value)}
                    className="border border-[#ffd700] bg-white px-1.5 py-0.5 w-28 outline-none"
                  />
                  <input
                    type="text"
                    placeholder="注目銘柄やビジネス構想を投稿..."
                    value={capBbsText}
                    onChange={(e) => setCapBbsText(e.target.value)}
                    className="border border-[#ffd700] bg-white px-1.5 py-0.5 flex-1 outline-none"
                  />
                  <button type="submit" className="win98-border px-3 py-0.5 font-bold text-black cursor-pointer">
                    発注(投稿)
                  </button>
                </div>
              </form>

              <div className="space-y-2 max-h-[210px] overflow-y-auto border-t border-[#ffd700] pt-2">
                {capBbsPosts.map((post, idx) => (
                  <div key={idx} className="text-xs border-b border-dotted border-blue-400 pb-1.5">
                    <div className="text-[11px] text-[#00ff00]">
                      $ <span className="font-bold">{post.name}</span> ({post.date})
                    </div>
                    <div className="text-white mt-0.5 pl-2">{post.text}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* フッター */}
          <div className="mt-4 pt-2 border-t border-[#ffd700] flex justify-between items-center text-xs">
            <span className="text-[10px] text-gray-300">WALL STREET NET 1998 / All Rights Reserved.</span>
            <button onClick={goHome} className="text-[#ffd700] underline cursor-pointer">
              ← 検索ポータル（YAHOO! 98風）へ戻る
            </button>
          </div>
        </div>
      );
    }

    // 15. それ以外の外部URL（iframe表示）
    return <iframe src={currentUrl} className="w-full h-full border-none bg-white" title="Internet Explorer" />;
  };

  return (
    <div
      onClick={() => {
        onFocus();
        if (isFavoritesOpen) setIsFavoritesOpen(false);
      }}
      className={`${
        isMaximized ? 'w-full h-full' : 'w-[620px] h-[460px]'
      } win98-border p-[2px] flex flex-col bg-[#c0c0c0] shadow-md ${zIndexClass}`}
    >
      {/* タイトルバー（ドラッグハンドル・ダブルクリックで全画面切替） */}
      <div
        onDoubleClick={onMaximize}
        className={`flex justify-between items-center px-1 py-[2px] handle cursor-move ${titleBarClass}`}
      >
        <div className="flex items-center gap-1">
          <img src="https://win98icons.alexmeub.com/icons/png/msie1-2.png" className="w-4 h-4" alt="icon" />
          <span className="font-bold text-xs tracking-wider">Microsoft Internet Explorer</span>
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

      {/* メニューバー */}
      <div className="flex text-[11px] text-black px-2 py-[2px] gap-4 border-b border-[#808080] shadow-[0_1px_0_#fff] relative">
        <span className="cursor-default"><span className="underline">F</span>ile</span>
        <span className="cursor-default"><span className="underline">E</span>dit</span>
        <span className="cursor-default"><span className="underline">V</span>iew</span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsFavoritesOpen((prev) => !prev);
          }}
          className={`px-1 cursor-pointer ${
            isFavoritesOpen ? 'bg-[#000080] text-white' : 'hover:bg-[#000080] hover:text-white'
          }`}
        >
          <span className="underline">A</span> お気に入り
        </button>
        <span className="cursor-default"><span className="underline">H</span>elp</span>

        {/* お気に入りドロップダウンメニュー */}
        {isFavoritesOpen && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute top-full left-[105px] mt-[1px] w-[270px] win98-border bg-[#c0c0c0] p-[2px] z-50 shadow-md text-xs text-black"
          >
            <button
              type="button"
              onClick={() => {
                setIsFavoritesOpen(false);
                handleAddBookmark();
              }}
              className="w-full text-left px-2 py-1 hover:bg-[#000080] hover:text-white flex items-center gap-1.5 font-bold"
            >
              <span>[+]</span>
              <span>現在のページをお気に入りに追加...</span>
            </button>

            <div className="border-t border-[#808080] border-b border-b-white my-1"></div>

            {bookmarks.length === 0 ? (
              <div className="px-2 py-2 text-[11px] text-gray-600 text-center">登録されたお気に入りはありません</div>
            ) : (
              <div className="max-h-[210px] overflow-y-auto">
                {bookmarks.map((bm) => (
                  <div
                    key={bm.url}
                    onClick={() => navigateTo(bm.url)}
                    className="group flex items-center justify-between px-2 py-1 hover:bg-[#000080] hover:text-white cursor-pointer"
                  >
                    <div className="flex items-center gap-1.5 truncate pr-2">
                      <img
                        src="https://win98icons.alexmeub.com/icons/png/html-2.png"
                        className="w-3.5 h-3.5 flex-shrink-0"
                        alt=""
                      />
                      <span className="truncate">{bm.title}</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleRemoveBookmark(e, bm.url)}
                      title="お気に入りから削除"
                      className="text-[10px] px-1 text-gray-500 group-hover:text-white hover:bg-red-600"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ツールバー（戻る・進む・ホーム・お気に入り） */}
      <div className="flex items-center gap-1 px-2 py-1 border-b border-[#808080] shadow-[0_1px_0_#fff] text-black text-xs">
        <button
          onClick={goBack}
          disabled={historyIndex === 0}
          className={`win98-border px-2 py-0.5 ${historyIndex === 0 ? 'text-gray-400' : 'text-black'}`}
        >
          ← 戻る
        </button>
        <button
          onClick={goForward}
          disabled={historyIndex === history.length - 1}
          className={`win98-border px-2 py-0.5 ${historyIndex === history.length - 1 ? 'text-gray-400' : 'text-black'}`}
        >
          進む →
        </button>
        <button onClick={goHome} className="win98-border px-2 py-0.5 font-bold">
          ホーム（検索）
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsFavoritesOpen((prev) => !prev);
          }}
          className={`win98-border px-2 py-0.5 font-bold ${isFavoritesOpen ? 'win98-border-active' : ''}`}
        >
          お気に入り
        </button>
      </div>

      {/* アドレスバー */}
      <form onSubmit={handleAddressSubmit} className="flex items-center gap-2 px-2 py-1 border-b border-[#808080] text-black">
        <span className="text-xs">アドレス(D):</span>
        <input
          type="text"
          value={inputUrl}
          onChange={(e) => setInputUrl(e.target.value)}
          className="flex-1 win98-inset bg-white px-1.5 py-0.5 text-xs font-mono outline-none"
        />
        <button type="submit" className="win98-border px-2 py-0.5 text-xs">
          移動
        </button>
      </form>

      {/* ブラウザ表示領域 */}
      <div className="flex-1 win98-inset bg-white m-1 overflow-y-auto relative">{renderPageContent()}</div>

      {/* ステータスバー */}
      <div className="h-5 px-2 flex items-center justify-between text-[11px] text-black border-t border-white">
        <span>ページが表示されました</span>
        <span>インターネット ゾーン</span>
      </div>
    </div>
  );
}