import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// 指定したミリ秒(ms)だけ処理を停止する関数
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.join(__dirname, '../public');
const OUTPUT_FILE = path.join(PUBLIC_DIR, 'wt_vehicles.json');
const REPO_BASE = "https://raw.githubusercontent.com/gszabi99/War-Thunder-Datamine/master";

// 1. 正規表現の定義（ファイルごとに分ける）
const armorRegex = /armorThickness:r=([\d.]+)/;
const penRegex = /penetration:r=([\d.]+)/;

// 2. パース処理（機体用と武器用に分割）
function parseVehicle(text) {
  const match = text.match(armorRegex);
  return { armorThickness: match ? parseFloat(match[1]) : 0 };
}

function parseWeapon(text) {
  const match = text.match(penRegex);
  return { maxPenetration: match ? parseFloat(match[1]) : 0 };
}

// 3. 実際のFetch処理（機体データ取得）
async function fetchVehicleData(vehicleId) {
  // Datamine内の戦車モデルが格納されている標準的なパス
  const url = `${REPO_BASE}/aces.vromfs.bin_u/gamedata/units/tankmodels/${vehicleId}.blkx`;
  
  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`HTTP Error: ${res.status}`);
    }
    return await res.text();
  } catch (error) {
    console.warn(`⚠️ 機体データの取得に失敗しました (${vehicleId}):`, error.message);
    return ""; // 失敗時は空文字を返し、正規表現でエラーにならないようにする
  }
}

// 4. 実際のFetch処理（武器データ取得）
async function fetchWeaponData(weaponId) {
  // Datamine内の地上車両用武器が格納されている標準的なパス
  // ※実際のフォルダ構造に合わせて 'groundmodels_weapons' 等は調整が必要です
  const url = `${REPO_BASE}/aces.vromfs.bin_u/gamedata/weapons/groundmodels_weapons/${weaponId}.blkx`;
  
  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`HTTP Error: ${res.status}`);
    }
    return await res.text();
  } catch (error) {
    console.warn(`⚠️ 武器データの取得に失敗しました (${weaponId}):`, error.message);
    return ""; 
  }
}

// 5. メイン処理：複数ファイルを並行取得して合成
async function generateDatabase() {
  try {
    console.log("🚀 複数ファイルからのデータ抽出・合成を開始します...");

    // 基本リスト（主砲のファイル名として weaponId を追加）
    const vehicleBases = [
      { id: "us_m1a2_abrams", weaponId: "120mm_m256", name: "M1A2 Abrams", nation: "USA", br: 11.7, hasThermal: true, hasStabilizer: true, ammo: ["APFSDS", "HEAT-FS"] },
      { id: "ussr_t_90a", weaponId: "125mm_2a46m_5", name: "T-90A", nation: "USSR", br: 10.7, hasThermal: true, hasStabilizer: true, ammo: ["APFSDS", "ATGM", "HE"] },
      { id: "germ_leopard_2a6", weaponId: "120mm_l55", name: "Leopard 2A6", nation: "Germany", br: 11.7, hasThermal: true, hasStabilizer: true, ammo: ["APFSDS", "HEAT-FS"] },
      { id: "jp_type_10", weaponId: "120mm_type10", name: "Type 10", nation: "Japan", br: 11.7, hasThermal: true, hasStabilizer: true, ammo: ["APFSDS"] }
    ];

    const extractedVehicles = [];

for (const base of vehicleBases) {
      console.log(`⏳ ${base.name} のデータを解析中... (機体 & 武器)`);

      // 1つの車両に関する2つのファイルは同時に取得（ここは変更なし）
      const [vehicleText, weaponText] = await Promise.all([
        fetchVehicleData(base.id),
        fetchWeaponData(base.weaponId)
      ]);
      
      const vehicleStats = parseVehicle(vehicleText);
      const weaponStats = parseWeapon(weaponText);
      
      extractedVehicles.push({
        ...base,
        ...vehicleStats,
        ...weaponStats,
        imageUrl: `${REPO_BASE}/gui.vromfs.bin_u/gui/icons/units/${base.id}.png`
      });

      // 💡 次の車両の処理に行く前に1秒待機する
      console.log(`   💤 API制限回避のため1秒待機...`);
      await sleep(1000); 
    }

    const sortedVehicles = extractedVehicles.sort((a, b) => b.br - a.br);

    if (!fs.existsSync(PUBLIC_DIR)) {
      fs.mkdirSync(PUBLIC_DIR, { recursive: true });
    }

    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(sortedVehicles, null, 2), 'utf-8');
    
    console.log(`✅ 処理完了！ ${sortedVehicles.length} 輌のデータを保存しました: ${OUTPUT_FILE}`);

  } catch (error) {
    console.error("❌ エラーが発生しました:", error);
  }
}

generateDatabase();