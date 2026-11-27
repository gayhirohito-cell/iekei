"use client";

import { useState, useEffect } from "react";

// ==========================================
// 1. 型定義と国家マッピング
// ==========================================
type Vehicle = {
  id: string;
  name: string;
  category: string;
  br: number;
  nation: string;
  unitType: string;
  maxSpeed: number;
  armorThickness: number;
  imageUrl: string;
  // 💡 追加
  rpMul: number;
  slMulArcade: number;
  slMulRealistic: number;
};

// 国の内部IDをきれいな表示名とアイコンに変換する辞書
const NATION_MAP: Record<string, { name: string; icon: string }> = {
  country_usa: { name: "アメリカ", icon: "🇺🇸" },
  country_germany: { name: "ドイツ", icon: "🇩🇪" },
  country_ussr: { name: "ソ連", icon: "🇷🇺" },
  country_britain: { name: "イギリス", icon: "🇬🇧" },
  country_japan: { name: "日本", icon: "🇯🇵" },
  country_china: { name: "中国", icon: "🇨🇳" },
  country_italy: { name: "イタリア", icon: "🇮🇹" },
  country_france: { name: "フランス", icon: "🇫🇷" },
  country_sweden: { name: "スウェーデン", icon: "🇸🇪" },
  country_israel: { name: "イスラエル", icon: "🇮🇱" },
};

// ==========================================
// メインページコンポーネント
// ==========================================
export default function WTToolsPage() {
  const [activeTab, setActiveTab] = useState("search");
  const [vehicleDatabase, setVehicleDatabase] = useState<Vehicle[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/wt_all_vehicles.json')
      .then((res) => res.json())
      .then((data) => {
        setVehicleDatabase(data);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("エラー:", err);
        setIsLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 border-b border-slate-700 pb-4">
          <h1 className="text-3xl font-bold text-white mb-2">WT Tactical Database</h1>
          <p className="text-slate-400 text-sm">War Thunder 車両データ比較・編成構築ツール</p>
        </header>

        {/* 💡 タブを3つに変更 */}
        <div className="flex space-x-2 mb-8 bg-slate-800 p-2 rounded-lg w-fit overflow-x-auto">
          <TabButton id="search" current={activeTab} setTab={setActiveTab} label="特化型検索" />
          <TabButton id="builder" current={activeTab} setTab={setActiveTab} label="編成ビルダー" />
          <TabButton id="calculator" current={activeTab} setTab={setActiveTab} label="RP/SL 計算機" />
        </div>

        <div className="bg-slate-800 rounded-xl p-6 shadow-xl border border-slate-700">
          {isLoading ? (
            <div className="flex justify-center py-20 text-emerald-500 font-bold animate-pulse">データベースを読み込み中...</div>
          ) : (
            <>
              {activeTab === "search" && <AdvancedSearch database={vehicleDatabase} />}
              {activeTab === "builder" && <LineupBuilder database={vehicleDatabase} />}
              {activeTab === "calculator" && <RewardCalculator database={vehicleDatabase}/>}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function TabButton({ id, current, setTab, label }: { id: string, current: string, setTab: (id: string) => void, label: string }) {
  const isActive = current === id;
  return (
    <button onClick={() => setTab(id)} className={`px-6 py-2 rounded-md text-sm font-bold transition-all ${isActive ? "bg-blue-600 text-white shadow-[0_0_10px_rgba(37,99,235,0.5)]" : "text-slate-400 hover:text-white hover:bg-slate-700"}`}>
      {label}
    </button>
  );
}

// ==========================================
// 特化型検索コンポーネント (絞り込み機能)
// ==========================================
function AdvancedSearch({ database }: { database: Vehicle[] }) {
  // フィルター用ステート
  const [minBr, setMinBr] = useState<number>(1.0);
  const [maxBr, setMaxBr] = useState<number>(14.0);
  const [selectedNation, setSelectedNation] = useState<string>("all");
  const [selectedUnitType, setSelectedUnitType] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // 💡 追加: 兵器タイプ（大分類）が変更されたら、詳細カテゴリ（小分類）を「すべて」にリセットする
  const handleUnitTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedUnitType(e.target.value);
    setSelectedCategory("all");
  };

  // 💡 追加: 現在選択されている兵器タイプに紐づく詳細カテゴリの一覧を自動生成
  const availableCategories = Array.from(new Set(
    database
      .filter(v => selectedUnitType === "all" || v.unitType === selectedUnitType)
      .map(v => v.category)
      .filter(Boolean)
  )).sort();

  // フィルタリング処理
  const filteredVehicles = database.filter((v) => {
    if (v.br < minBr || v.br > maxBr) return false;
    if (selectedNation !== "all" && v.nation !== selectedNation) return false;
    if (selectedUnitType !== "all" && v.unitType !== selectedUnitType) return false;
    // 💡 追加: 詳細カテゴリでの絞り込み条件を追加
    if (selectedCategory !== "all" && v.category !== selectedCategory) return false;
    return true;
  });

  return (
    <div className="animate-in fade-in duration-300">
      <h2 className="text-xl font-bold text-white mb-6 border-l-4 border-emerald-500 pl-3">特化型車両データベース</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* 左側: フィルターパネル */}
        <div className="col-span-1 bg-slate-900/80 p-5 rounded-lg border border-slate-700 h-fit space-y-6">
          {/* BR絞り込み */}
          <div>
            <label className="block text-sm font-bold text-slate-300 mb-2">バトルレーティング (BR)</label>
            <div className="flex items-center space-x-2">
              <input type="number" step="0.3" min="1.0" max="14.0" value={minBr} onChange={(e) => setMinBr(Number(e.target.value))} className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-white text-center" />
              <span className="text-slate-400">〜</span>
              <input type="number" step="0.3" min="1.0" max="14.0" value={maxBr} onChange={(e) => setMaxBr(Number(e.target.value))} className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-white text-center" />
            </div>
          </div>

          {/* 兵器カテゴリ絞り込み */}
          <div>
            <label className="block text-sm font-bold text-slate-300 mb-2">兵器カテゴリ</label>
            <select value={selectedUnitType} onChange={handleUnitTypeChange} className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-white">
              <option value="all">すべて</option>
              <option value="陸上兵器">陸上兵器</option>
              <option value="航空機">航空機</option>
              <option value="海上兵器">海上兵器</option>
            </select>
          </div>

          {/* 💡 追加: 詳細カテゴリ絞り込み (兵器カテゴリが選択されている時のみ表示) */}
          {selectedUnitType !== "all" && (
            <div className="animate-in fade-in slide-in-from-top-2 duration-200">
              <label className="block text-sm font-bold text-slate-300 mb-2">詳細カテゴリ</label>
              <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-white">
                <option value="all">すべて</option>
                {availableCategories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          )}

          {/* 国家絞り込み */}
          <div>
            <label className="block text-sm font-bold text-slate-300 mb-2">国家</label>
            <select value={selectedNation} onChange={(e) => setSelectedNation(e.target.value)} className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-white">
              <option value="all">すべての国家</option>
              {Object.entries(NATION_MAP).map(([key, data]) => (
                <option key={key} value={key}>{data.icon} {data.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* 右側: 検索結果エリア */}
        <div className="col-span-1 lg:col-span-3 bg-slate-900/80 p-5 rounded-lg border border-slate-700 min-h-[500px]">
          <p className="text-sm text-slate-400 mb-4 border-b border-slate-700 pb-2">検索結果: <span className="text-white font-bold">{filteredVehicles.length}</span> 輌</p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredVehicles.map((vehicle) => {
              const nationData = NATION_MAP[vehicle.nation] || { name: "Unknown", icon: "🏳️" };
              
              return (
                <div key={vehicle.id} className="bg-[#1e293b] border border-slate-600 rounded-lg overflow-hidden group hover:border-slate-400 transition-colors">
                  {/* 画像とバッジエリア */}
                  <div className="h-32 bg-[#475569] relative flex items-center justify-center p-2">
                    {/* 左上: 国旗アイコン */}
                    <div className="absolute top-2 left-2 text-2xl drop-shadow-md z-10" title={nationData.name}>
                      {nationData.icon}
                    </div>
                    {/* 右上: BRバッジ */}
                    <div className="absolute top-2 right-2 bg-[#0f172a] px-2 py-1 rounded text-xs font-bold text-[#10b981] z-10 shadow-lg border border-slate-700">
                      BR {vehicle.br.toFixed(1)}
                    </div>
                    
                    {/* 車両画像 */}
                    <img src={vehicle.imageUrl} alt={vehicle.name} className="h-full object-contain group-hover:scale-105 transition-transform" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                  </div>
                  
                  {/* テキスト情報エリア */}
                  <div className="p-4">
                    <h3 className="font-bold text-lg text-white mb-1 truncate" title={vehicle.name}>{vehicle.name}</h3>
                    
                    {/* 💡 追加: 車両カテゴリーをバッジとして表示 */}
                    <div className="mb-3">
                      <span className="inline-block bg-slate-700 text-slate-300 text-xs px-2 py-1 rounded font-semibold">
                        {vehicle.category}
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <span className="bg-[#451a1e] text-[#f87171] text-[11px] px-2 py-1 rounded border border-[#7f1d1d]">
                        速度 {vehicle.maxSpeed}km/h
                      </span>
                      <span className="bg-[#334155] text-slate-300 text-[11px] px-2 py-1 rounded border border-slate-600">
                        装甲 {vehicle.armorThickness}mm
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 編成ビルダーコンポーネント
// ==========================================
function LineupBuilder({ database }: { database: Vehicle[] }) {
  const [lineup, setLineup] = useState<Vehicle[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  const maxBr = lineup.length > 0 ? Math.max(...lineup.map(v => v.br)) : 0;

  const addToLineup = (vehicle: Vehicle) => {
    if (lineup.length >= 10) return alert("編成は最大10枠までです");
    if (lineup.some(v => v.id === vehicle.id)) return alert("既に編成に存在します");
    setLineup([...lineup, vehicle]);
  };

  const removeFromLineup = (id: string) => {
    setLineup(lineup.filter(v => v.id !== id));
  };

  const searchResults = searchQuery
    ? database.filter(v => v.name.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 12)
    : [];

  return (
    <div className="animate-in fade-in duration-300">
      <div className="flex justify-between items-end mb-6 border-l-4 border-blue-500 pl-3">
        <h2 className="text-xl font-bold text-white">ラインナップ・編成ビルダー</h2>
        <div className="text-right">
          <span className="text-slate-400 text-sm">最大BR: </span>
          <span className="text-2xl font-bold text-[#10b981]">{maxBr.toFixed(1)}</span>
        </div>
      </div>

      {/* 現在の編成 */}
      <div className="bg-slate-900 p-4 rounded-lg border border-slate-700 min-h-[160px] mb-6">
        {lineup.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-slate-500">下の検索から車両を追加してください</div>
        ) : (
          <div className="flex flex-wrap gap-4">
            {lineup.map(vehicle => (
              <div key={vehicle.id} onClick={() => removeFromLineup(vehicle.id)} className="w-32 bg-slate-800 rounded border border-slate-600 cursor-pointer hover:border-red-500 group relative">
                <div className="absolute inset-0 bg-red-500/20 items-center justify-center hidden group-hover:flex z-20 rounded">
                  <span className="text-white font-bold">外す</span>
                </div>
                <img src={vehicle.imageUrl} alt={vehicle.name} className="w-full h-20 object-contain bg-slate-700 p-1" />
                <div className="p-2 text-center">
                  <div className="text-xs font-bold text-white truncate" title={vehicle.name}>{vehicle.name}</div>
                  <div className="text-xs text-[#10b981]">BR {vehicle.br.toFixed(1)}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 車両検索・追加エリア */}
      <div>
        <input
          type="text"
          placeholder="追加する車両名を検索 (例: Tiger, Sherman)"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white mb-4"
        />
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {searchResults.map(vehicle => (
            <div key={vehicle.id} onClick={() => addToLineup(vehicle)} className="bg-slate-800 rounded border border-slate-600 cursor-pointer hover:border-blue-500 p-2 text-center transition-colors">
              <img src={vehicle.imageUrl} alt={vehicle.name} className="w-full h-16 object-contain mb-1" />
              <div className="text-[10px] font-bold text-white truncate" title={vehicle.name}>{vehicle.name}</div>
              <div className="text-[10px] text-slate-400">BR {vehicle.br.toFixed(1)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// RP/SL 計算機コンポーネント (車両ごとの厳密倍率対応版)
// ==========================================
function RewardCalculator({ database }: { database: Vehicle[] }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [gameMode, setGameMode] = useState<"arcade" | "realistic">("realistic");
  
  const [baseScore, setBaseScore] = useState(1000); // 基礎スコアの仮定値
  const [hasPremium, setHasPremium] = useState(false);
  const [boosterRp, setBoosterRp] = useState(0);
  const [boosterSl, setBoosterSl] = useState(0);

  // 検索結果 (最大6件)
  const searchResults = searchQuery
    ? database.filter(v => v.name.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 6)
    : [];

  // 倍率の取得 (選択されていない場合はデフォルト1.0)
  const vehicleRpMul = selectedVehicle ? selectedVehicle.rpMul : 1.0;
  const vehicleSlMul = selectedVehicle 
    ? (gameMode === "arcade" ? selectedVehicle.slMulArcade : selectedVehicle.slMulRealistic) 
    : 1.0;

  // プレミアム倍率 (WTの仕様に基づく概算: プレアカはRP+100%, SL+50%)
  const premiumMultiplierRp = hasPremium ? 2.0 : 1.0;
  const premiumMultiplierSl = hasPremium ? 1.5 : 1.0;
  
  // 最終計算
  // 基礎値 × 車両倍率 × プレミアム倍率 × (1 + ブースター%)
  const totalRp = Math.floor(baseScore * vehicleRpMul * premiumMultiplierRp * (1 + boosterRp / 100));
  const totalSl = Math.floor(baseScore * vehicleSlMul * premiumMultiplierSl * (1 + boosterSl / 100));

  return (
    <div className="animate-in fade-in duration-300">
      <h2 className="text-xl font-bold text-white mb-6 border-l-4 border-yellow-500 pl-3">RP / SL 報酬シミュレーター</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* 左側: 車両選択とパラメータ入力 */}
        <div className="space-y-6">
          
          {/* 車両選択ブロック */}
          <div className="bg-slate-900 p-5 rounded-lg border border-slate-700">
            <h3 className="font-bold text-slate-300 border-b border-slate-700 pb-2 mb-4">1. 車両とモードを選択</h3>
            <input
              type="text"
              placeholder="車両名を検索 (例: Tiger, Sherman)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-white mb-3"
            />
            {searchResults.length > 0 && (
              <div className="grid grid-cols-2 gap-2 mb-4">
                {searchResults.map(vehicle => (
                  <div key={vehicle.id} onClick={() => { setSelectedVehicle(vehicle); setSearchQuery(""); }} className="bg-slate-800 border border-slate-600 rounded p-2 cursor-pointer hover:border-yellow-500 flex items-center space-x-2">
                    <img src={vehicle.imageUrl} alt={vehicle.name} className="w-10 h-10 object-contain" />
                    <span className="text-xs text-white truncate">{vehicle.name}</span>
                  </div>
                ))}
              </div>
            )}
            
            {/* 選択中の車両情報 */}
            <div className="flex items-center space-x-4 bg-slate-800 p-3 rounded border border-yellow-700/50">
              <div className="w-16 h-16 bg-slate-700 rounded flex-shrink-0 flex items-center justify-center p-1">
                {selectedVehicle ? <img src={selectedVehicle.imageUrl} alt={selectedVehicle.name} className="max-h-full" /> : <span className="text-xs text-slate-500 text-center">未選択</span>}
              </div>
              <div className="flex-1">
                <div className="font-bold text-white mb-1">{selectedVehicle ? selectedVehicle.name : "車両を選択してください"}</div>
                <div className="text-xs text-slate-400 space-x-3">
                  <span>RP倍率: <span className="text-blue-400">×{vehicleRpMul.toFixed(2)}</span></span>
                  <span>SL倍率(AB): <span className="text-slate-300">×{(selectedVehicle?.slMulArcade || 1).toFixed(2)}</span></span>
                  <span>SL倍率(RB): <span className="text-slate-300">×{(selectedVehicle?.slMulRealistic || 1).toFixed(2)}</span></span>
                </div>
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-sm font-bold text-slate-300 mb-2">ゲームモード</label>
              <div className="flex space-x-4">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input type="radio" checked={gameMode === "arcade"} onChange={() => setGameMode("arcade")} className="accent-yellow-500" />
                  <span className="text-slate-300">アーケード (AB)</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input type="radio" checked={gameMode === "realistic"} onChange={() => setGameMode("realistic")} className="accent-yellow-500" />
                  <span className="text-slate-300">リアリスティック (RB)</span>
                </label>
              </div>
            </div>
          </div>

          {/* バフ・ブースターブロック */}
          <div className="bg-slate-900 p-5 rounded-lg border border-slate-700 space-y-4">
            <h3 className="font-bold text-slate-300 border-b border-slate-700 pb-2">2. ブースターとスコア</h3>
            
            <label className="flex items-center space-x-3 cursor-pointer p-3 bg-slate-800 rounded border border-slate-600 hover:bg-slate-700 transition">
              <input type="checkbox" checked={hasPremium} onChange={(e) => setHasPremium(e.target.checked)} className="w-5 h-5 accent-yellow-500" />
              <span className="text-yellow-400 font-bold">プレミアムアカウント有効</span>
            </label>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-blue-400 mb-1">RP ブースター (%)</label>
                <input type="number" step="10" value={boosterRp} onChange={(e) => setBoosterRp(Number(e.target.value))} className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-white" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-300 mb-1">SL ブースター (%)</label>
                <input type="number" step="10" value={boosterSl} onChange={(e) => setBoosterSl(Number(e.target.value))} className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-white" />
              </div>
            </div>

            <div className="pt-2">
              <label className="block text-sm font-bold text-slate-300 mb-1">想定基礎スコア (素点の目安)</label>
              <input type="number" value={baseScore} onChange={(e) => setBaseScore(Number(e.target.value))} className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-white" />
            </div>
          </div>
        </div>

        {/* 右側: 計算結果エリア */}
        <div className="bg-slate-900 p-5 rounded-lg border border-slate-700 flex flex-col justify-center">
          <h3 className="font-bold text-slate-300 border-b border-slate-700 pb-2 mb-6">シミュレーション結果</h3>
          
          <div className="space-y-6">
            <div className="bg-slate-800 p-4 rounded border border-blue-900 shadow-[0_0_15px_rgba(59,130,246,0.15)] relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-blue-900/50 text-blue-300 text-[10px] px-2 py-1 rounded-bl">総合倍率: ×{(vehicleRpMul * premiumMultiplierRp * (1 + boosterRp/100)).toFixed(2)}</div>
              <div className="text-blue-400 font-bold mb-2">獲得リサーチポイント (RP)</div>
              <div className="text-4xl font-bold text-white text-right">{totalRp.toLocaleString()} <span className="text-lg text-blue-400">RP</span></div>
            </div>
            
            <div className="bg-slate-800 p-4 rounded border border-slate-600 shadow-[0_0_15px_rgba(255,255,255,0.05)] relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-slate-700/50 text-slate-300 text-[10px] px-2 py-1 rounded-bl">総合倍率: ×{(vehicleSlMul * premiumMultiplierSl * (1 + boosterSl/100)).toFixed(2)}</div>
              <div className="text-slate-300 font-bold mb-2">獲得シルバーライオン (SL)</div>
              <div className="text-4xl font-bold text-white text-right">{totalSl.toLocaleString()} <span className="text-lg text-slate-400">SL</span></div>
            </div>
          </div>
          
          <div className="mt-8 text-xs text-slate-500 bg-slate-900 border border-slate-800 p-3 rounded">
            ※計算式: 基礎スコア × 車両固有倍率 × プレミアム倍率 × (1 + ブースターボーナス)<br/>
            ※ゲーム内の実際の報酬は、勝敗や滞在時間、活躍行動によってさらに変動するため、この数値は目安としてご利用ください。
          </div>
        </div>
      </div>
    </div>
  );
}