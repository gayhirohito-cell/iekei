import fs from 'fs';
import path from 'path';

const BASE_GAMEDATA_DIR = './WT-Datamine-Lite/aces.vromfs.bin_u/gamedata';
const LANG_CSV_PATH = './WT-Datamine-Lite/lang.vromfs.bin_u/lang/units.csv';
const WPCOST_PATH = './WT-Datamine-Lite/char.vromfs.bin_u/config/wpcost.blkx';
const SHOP_PATH = './WT-Datamine-Lite/char.vromfs.bin_u/config/shop.blkx';
const OUTPUT_FILE = './public/wt_all_vehicles.json';

const targetFolders = [
  { dirPath: path.join(BASE_GAMEDATA_DIR, 'units/tankmodels'), typeName: 'tankmodels' },
  { dirPath: path.join(BASE_GAMEDATA_DIR, 'flightmodels'), typeName: 'flightmodels' },
  { dirPath: path.join(BASE_GAMEDATA_DIR, 'units/ships'), typeName: 'ships' }
];

const typeRegex = /(?:type:t=|"type"\s*:)\s*"([^"]+)"/;
const speedRegex = /(?:maxSpeed:r=|"maxSpeed"\s*:)\s*([\d.]+)/;
const armorRegex = /(?:armorThickness:r=|"armorThickness"\s*:)\s*([\d.]+)/;

const categoryMap = {
  typeFighter: "戦闘機", typeAssault: "攻撃機", typeStrikeFighter: "戦闘攻撃機", typeBomber: "爆撃機",
  typeDiveBomber: "急降下爆撃機", typeFrontlineBomber: "前線爆撃機", typeTorpedoBomber: "雷撃機", 
  typeInterceptor: "迎撃機", typeTransport: "輸送機", typeHelicopter: "ヘリコプター",
  fighter: "戦闘機", assault: "攻撃機", bomber: "爆撃機", diveBomber: "急降下爆撃機",
  frontlineBomber: "前線爆撃機", torpedoBomber: "雷撃機", interceptor: "迎撃機", helicopter: "ヘリコプター",
  
  typeLightTank: "軽戦車", typeMediumTank: "中戦車", typeHeavyTank: "重戦車", typeSPG: "駆逐戦車/自走砲",
  typeSBAA: "対空車両", typeInfantryTank: "歩兵戦車", typeSpecialTank: "特殊戦車", typeTankDestroyer: "駆逐戦車",
  lightTank: "軽戦車", mediumTank: "中戦車", heavyTank: "重戦車", spg: "駆逐戦車/自走砲",
  sbaa: "対空車両", infantryTank: "歩兵戦車", specialTank: "特殊戦車", tankDestroyer: "駆逐戦車",
  
  typeBoat: "沿岸哨戒艇", typeGunBoat: "砲艇", typeTorpedoBoat: "魚雷艇", typeSubmarine_chaser: "駆潜艇",
  typeDestroyer: "駆逐艦", typeFrigate: "フリゲート", typeCruiser: "巡洋艦", typeLightCruiser: "軽巡洋艦",
  typeHeavyCruiser: "重巡洋艦", typeBattlecruiser: "巡洋戦艦", typeBattleship: "戦艦", typeNavalVessel: "艦艇",
  boat: "沿岸哨戒艇", gunBoat: "砲艇", torpedoBoat: "魚雷艇", submarine_chaser: "駆潜艇",
  destroyer: "駆逐艦", frigate: "フリゲート", cruiser: "巡洋艦", lightCruiser: "軽巡洋艦",
  heavyCruiser: "重巡洋艦", battlecruiser: "巡洋戦艦", battleship: "戦艦", navalVessel: "艦艇"
};

function loadLocalization(csvPath) {
  const langMap = new Map();
  if (!fs.existsSync(csvPath)) return langMap;
  const lines = fs.readFileSync(csvPath, 'utf-8').split('\n');
  for (let i = 1; i < lines.length; i++) {
    const row = lines[i].split(';');
    if (row.length >= 2) langMap.set(row[0].replace(/"/g, '').trim(), row[1].replace(/"/g, '').trim());
  }
  return langMap;
}

function loadEcoData(filePath) {
  const ecoMap = new Map();
  if (!fs.existsSync(filePath)) return ecoMap;
  const lines = fs.readFileSync(filePath, 'utf-8').split('\n');
  
  let depth = 0;
  let currentVehicle = null;
  let vehicleDepth = -1;
  let ecoData = null;

  for (const line of lines) {
    const openCount = (line.match(/\{/g) || []).length;
    const closeCount = (line.match(/\}/g) || []).length;

    const blockMatch = line.match(/^\s*"([a-zA-Z0-9_-]+)"\s*:\s*\{/);
    
    if (blockMatch && currentVehicle === null) {
      currentVehicle = blockMatch[1];
      vehicleDepth = depth;
      ecoData = { br: 0, rpMul: 1.0, slMulArcade: 1.0, slMulRealistic: 1.0 };
      ecoMap.set(currentVehicle, ecoData);
    } 
    else if (currentVehicle && ecoData) {
      const rankMatch = line.match(/"economicRankHistorical"\s*:\s*(\d+)/);
      if (rankMatch) {
        const ecoRank = parseInt(rankMatch[1], 10);
        const brBase = Math.floor(ecoRank / 3) + 1;
        const remainder = ecoRank % 3;
        ecoData.br = brBase + (remainder === 1 ? 0.3 : (remainder === 2 ? 0.7 : 0.0));
      }
      
      const rpMatch = line.match(/"(?:expClassBonus|rewardRpMultiplier)"\s*:\s*([\d.]+)/);
      if (rpMatch) ecoData.rpMul = parseFloat(rpMatch[1]);
      
      const slAbMatch = line.match(/"rewardMultiplier"\s*:\s*([\d.]+)/);
      if (slAbMatch) ecoData.slMulArcade = parseFloat(slAbMatch[1]);
      
      const slRbMatch = line.match(/"rewardMultiplier2"\s*:\s*([\d.]+)/);
      if (slRbMatch) ecoData.slMulRealistic = parseFloat(slRbMatch[1]);
    }

    depth += openCount;
    depth -= closeCount;

    if (currentVehicle !== null && depth <= vehicleDepth) {
      currentVehicle = null;
      vehicleDepth = -1;
      ecoData = null;
    }
  }
  return ecoMap;
}

function loadNationData(filePath) {
  const nationMap = new Map();
  if (!fs.existsSync(filePath)) return nationMap;
  const lines = fs.readFileSync(filePath, 'utf-8').split('\n');
  let currentNation = "unknown";
  const ignoreKeys = ["tree", "shop_info", "custom_class_ico", "repair_override", "table", "layout"];

  for (const line of lines) {
    const nationMatch = line.match(/^\s*"?(country_)?(usa|germany|ussr|britain|japan|china|italy|france|sweden|israel)"?\s*:\s*\{/i);
    if (nationMatch) { currentNation = `country_${nationMatch[2].toLowerCase()}`; continue; }
    if (currentNation !== "unknown") {
      const vehicleMatch = line.match(/^\s*"([a-zA-Z0-9_-]+)"\s*:\s*\{/);
      if (vehicleMatch) {
        const v = vehicleMatch[1];
        if (!v.includes("tier") && !ignoreKeys.includes(v)) nationMap.set(v, currentNation);
      }
    }
  }
  return nationMap;
}

function parseVehicle(filePath, fileName, langMap, ecoMap, nationMap, folderName) {
  const text = fs.readFileSync(filePath, 'utf-8');
  const vehicleId = fileName.replace('.blkx', '');
  const typeMatch = text.match(typeRegex);
  const rawType = typeMatch ? typeMatch[1] : "unknown";
  const categoryName = categoryMap[rawType] || rawType;
  
  let imgFolder = "tanks";
  let unitType = "陸上兵器";
  if (folderName === "flightmodels") { imgFolder = "aircrafts"; unitType = "航空機"; }
  if (folderName === "ships") { imgFolder = "ships"; unitType = "海上兵器"; }
  
  const eco = ecoMap.get(vehicleId) || { br: 0, rpMul: 1.0, slMulArcade: 1.0, slMulRealistic: 1.0 };
  
  // 💡 修正: getLocalizedName を使わず、直接 langMap から取得するように変更
  const vehicleName = langMap.get(vehicleId) || vehicleId;
  
  return {
    id: vehicleId,
    name: vehicleName,
    category: categoryName,
    br: eco.br,
    nation: nationMap.get(vehicleId) || "unknown",
    unitType: unitType,
    maxSpeed: (text.match(speedRegex) ? parseFloat(text.match(speedRegex)[1]) : 0),
    armorThickness: (text.match(armorRegex) ? parseFloat(text.match(armorRegex)[1]) : 0),
    imageUrl: `https://raw.githubusercontent.com/gszabi99/War-Thunder-Datamine/master/tex.vromfs.bin_u/${imgFolder}/${vehicleId}.png`,
    rpMul: eco.rpMul,
    slMulArcade: eco.slMulArcade,
    slMulRealistic: eco.slMulRealistic
  };
}

function generateDatabase() {
  console.log("🚀 全兵器データの抽出を開始します...");
  const langMap = loadLocalization(LANG_CSV_PATH);
  const ecoMap = loadEcoData(WPCOST_PATH);
  const nationMap = loadNationData(SHOP_PATH);
  
  const allVehicles = [];

  for (const target of targetFolders) {
    const folderPath = target.dirPath;
    if (!fs.existsSync(folderPath)) continue;
    
    const files = fs.readdirSync(folderPath).filter(file => file.endsWith('.blkx'));
    console.log(`📁 [${target.typeName}] のblkxファイル数: ${files.length} 件`);
    
    for (const file of files) {
      try {
        const vehicleData = parseVehicle(path.join(folderPath, file), file, langMap, ecoMap, nationMap, target.typeName);
        if (vehicleData.id.includes("dummy") || vehicleData.br === 0) continue; 
        allVehicles.push(vehicleData);
      } catch (error) {
        // 💡 修正: 万が一エラーが出た場合、何が原因かコンソールに出力するようにしました
        console.error(`❌ エラー (${file}):`, error.message);
      }
    }
  }

  const sortedVehicles = allVehicles.sort((a, b) => b.br - a.br);
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(sortedVehicles, null, 2), 'utf-8');
  console.log(`✅ 処理完了！ ${sortedVehicles.length} 輌のデータを保存しました`);
}

generateDatabase();