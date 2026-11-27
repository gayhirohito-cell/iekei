// naval-game/components/HexMap.tsx
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { defineHex, Grid, spiral } from 'honeycomb-grid';

const CustomHex = defineHex({ dimensions: 40 });
const grid = new Grid(CustomHex, spiral({ radius: 8 }));

const getHexDistance = (q1: number, r1: number, q2: number, r2: number) => {
  const x1 = q1, z1 = r1, y1 = -q1 - r1;
  const x2 = q2, z2 = r2, y2 = -q2 - r2;
  return Math.max(Math.abs(x1 - x2), Math.abs(y1 - y2), Math.abs(z1 - z2));
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const cubeRound = (frac: { q: number, r: number, s: number }) => {
  let q = Math.round(frac.q), r = Math.round(frac.r), s = Math.round(frac.s);
  const qDiff = Math.abs(q - frac.q), rDiff = Math.abs(r - frac.r), sDiff = Math.abs(s - frac.s);
  if (qDiff > rDiff && qDiff > sDiff) q = -r - s;
  else if (rDiff > sDiff) r = -q - s;
  else s = -q - r;
  return { q, r, s };
};

const getHexLine = (q1: number, r1: number, q2: number, r2: number) => {
  const N = getHexDistance(q1, r1, q2, r2);
  const line = [];
  const s1 = -q1 - r1 - 1e-6, sq1 = q1 + 1e-6, sr1 = r1 + 1e-6;
  const s2 = -q2 - r2 - 1e-6, sq2 = q2 + 1e-6, sr2 = r2 + 1e-6;
  for (let i = 0; i <= N; i++) {
    const t = N === 0 ? 0.0 : i / N;
    const rounded = cubeRound({ q: lerp(sq1, sq2, t), r: lerp(sr1, sr2, t), s: lerp(s1, s2, t) });
    line.push({ q: rounded.q, r: rounded.r });
  }
  return line;
};

const getAngle = (q1: number, r1: number, q2: number, r2: number) => {
  const dq = q2 - q1;
  const dr = r2 - r1;
  const dx = Math.sqrt(3) * (dq + dr / 2);
  const dy = 1.5 * dr;
  let angle = Math.atan2(dy, dx) * (180 / Math.PI);
  if (angle < 0) angle += 360;
  return angle;
};

const ISLANDS = [
  { q: -6, r: -1 }, { q: -5, r: 0 }, { q: -4, r: -1 },
  { q: 4, r: -5 }, { q: 5, r: -4 }, { q: 6, r: -6 },
  { q: 1, r: -2 }, { q: -1, r: 2 }, { q: 0, r: -1 }, { q: 0, r: 1 },
  { q: -2, r: 5 }, { q: -1, r: 6 }, { q: 1, r: 5 }, { q: 2, r: 4 }
];

type FacilityType = 'shipyard' | 'radar';
type Facility = { id: string; type: FacilityType; q: number; r: number; owner: 'neutral' | 'player' | 'enemy'; name: string; currentHp: number; maxHp: number; };
type ModuleType = 'main_gun_L' | 'main_gun_M' | 'main_gun_S' | 'torpedo' | 'torpedo_sub' | 'anti_air' | 'aircraft_C' | 'aircraft_S';

const MODULE_STATS: Record<string, { name: string; damage: number; range: number; cost: number; typeLabel: string }> = {
  '/assets/大口径主砲.png': { name: '大口径主砲', damage: 150, range: 6, cost: 50, typeLabel: '主砲' },
  '/assets/中口径主砲.png': { name: '中口径主砲', damage: 70, range: 4, cost: 25, typeLabel: '主砲' },
  '/assets/小口径主砲.png': { name: '小口径主砲', damage: 30, range: 2, cost: 10, typeLabel: '主砲' },
  '/assets/魚雷発射管.png': { name: '魚雷発射管', damage: 200, range: 3, cost: 30, typeLabel: '雷装' },
  '/assets/特殊魚雷発射管.png': { name: '特殊魚雷', damage: 250, range: 4, cost: 50, typeLabel: '雷装' },
  '/assets/潜水艦用魚雷発射管.png': { name: '潜水艦用魚雷', damage: 220, range: 3, cost: 40, typeLabel: '雷装' },
  '/assets/高角砲.png': { name: '高角砲', damage: 20, range: 3, cost: 15, typeLabel: '対空' },
  '/assets/対空機銃.png': { name: '対空機銃', damage: 10, range: 1, cost: 5, typeLabel: '対空' },
  '/assets/高射装置.png': { name: '高射装置', damage: 0, range: 0, cost: 20, typeLabel: '対空' },
  '/assets/艦上戦闘機.png': { name: '艦上戦闘機', damage: 40, range: 8, cost: 40, typeLabel: '艦載機' },
  '/assets/艦上爆撃機.png': { name: '艦上爆撃機', damage: 100, range: 8, cost: 45, typeLabel: '艦載機' },
  '/assets/艦上攻撃機.png': { name: '艦上攻撃機', damage: 120, range: 8, cost: 50, typeLabel: '艦載機' },
  '/assets/艦上偵察機.png': { name: '艦上偵察機', damage: 0, range: 12, cost: 20, typeLabel: '艦載機' },
  '/assets/水上戦闘機.png': { name: '水上戦闘機', damage: 30, range: 5, cost: 30, typeLabel: '水上機' },
  '/assets/水上爆撃機.png': { name: '水上爆撃機', damage: 60, range: 5, cost: 35, typeLabel: '水上機' },
  '/assets/水上偵察機.png': { name: '水上偵察機', damage: 0, range: 7, cost: 15, typeLabel: '水上機' },
};

type Slot = { id: string; x: number; y: number; size: number; allowedTypes: ModuleType[]; rotation?: number; };
type HullTemplate = { id: string; name: string; imagePath: string; width: number; height: number; maxHp: number; speed: number; cost: number; slots: Slot[]; };

const HULL_TEMPLATES: Record<string, HullTemplate> = {
  battleship: { id: 'battleship', name: '戦艦', imagePath: '/assets/戦艦.png', width: 40, height: 100, maxHp: 1000, speed: 2, cost: 300, slots: [{ id: 'front-1', x: 0, y: -25, size: 20, allowedTypes: ['main_gun_L', 'main_gun_M'] }, { id: 'rear-1', x: 0, y: 15, size: 20, allowedTypes: ['main_gun_L', 'main_gun_M'] }, { id: 'aa-L', x: -4, y: 5, size: 14, allowedTypes: ['anti_air'] }, { id: 'aa-R', x: 4, y: 5, size: 14, allowedTypes: ['anti_air'] }] },
  cruiser: { id: 'cruiser', name: '巡洋艦', imagePath: '/assets/巡洋艦.png', width: 43, height: 113, maxHp: 600, speed: 4, cost: 150, slots: [{ id: 'front-1', x: 0, y: -25, size: 20, allowedTypes: ['main_gun_M', 'main_gun_S'] }, { id: 'torp-L', x: -10, y: 0, size: 16, allowedTypes: ['torpedo'] }, { id: 'torp-R', x: 10, y: 0, size: 16, allowedTypes: ['torpedo'] }] },
  destroyer: { id: 'destroyer', name: '駆逐艦', imagePath: '/assets/駆逐艦.png', width: 44, height: 130, maxHp: 300, speed: 6, cost: 80, slots: [{ id: 'front-1', x: 0, y: -20, size: 16, allowedTypes: ['main_gun_S'] }, { id: 'center-1', x: 0, y: 5, size: 18, allowedTypes: ['torpedo'] }] },
  carrier: { id: 'carrier', name: '空母', imagePath: '/assets/空母.png', width: 60, height: 133, maxHp: 700, speed: 3, cost: 250, slots: [{ id: 'flight-1', x: 0, y: -30, size: 28, allowedTypes: ['aircraft_C'] }, { id: 'flight-2', x: 0, y: 0, size: 28, allowedTypes: ['aircraft_C'] }, { id: 'flight-3', x: 0, y: 30, size: 28, allowedTypes: ['aircraft_C'] }] },
  submarine: { id: 'submarine', name: '潜水艦', imagePath: '/assets/潜水艦.png', width: 36, height: 150, maxHp: 200, speed: 3, cost: 100, slots: [{ id: 'torp-1', x: 0, y: -25, size: 16, allowedTypes: ['torpedo_sub'], rotation: 90 }, { id: 'torp-2', x: 0, y: -10, size: 16, allowedTypes: ['torpedo_sub'], rotation: 90 }] },
};

type Module = { id: string; slotId: string; type: ModuleType; imagePath: string; x: number; y: number; size: number; rotation?: number; };
type Ship = { id: string; team: 'player' | 'enemy'; name: string; q: number; r: number; direction: number; hullId: string; currentHp: number; hasActed: boolean; isFlagship: boolean; modules: Module[]; };
type VisualEffect = { id: string; type: 'explosion' | 'splash' | 'text' | 'heal'; q: number; r: number; text?: string; color?: string; };

export default function HexMap() {
  const hexes = grid.toArray();
  
  // ★ 初期配置：巡洋艦1＋駆逐艦2でスタート
  const [ships, setShips] = useState<Ship[]>([
    { id: 'p1', team: 'player', name: '第一巡洋艦', q: -3, r: 7, direction: 5, hullId: 'cruiser', currentHp: 600, hasActed: false, isFlagship: true, modules: [] },
    { id: 'p2', team: 'player', name: '護衛駆逐艦 甲', q: -4, r: 7, direction: 5, hullId: 'destroyer', currentHp: 300, hasActed: false, isFlagship: false, modules: [] },
    { id: 'p3', team: 'player', name: '護衛駆逐艦 乙', q: -2, r: 7, direction: 5, hullId: 'destroyer', currentHp: 300, hasActed: false, isFlagship: false, modules: [] },
    
    { id: 'e1', team: 'enemy', name: '敵主力巡洋艦', q: 3, r: -7, direction: 2, hullId: 'cruiser', currentHp: 600, hasActed: false, isFlagship: true, modules: [] },
    { id: 'e2', team: 'enemy', name: '敵駆逐艦 A', q: 2, r: -7, direction: 2, hullId: 'destroyer', currentHp: 300, hasActed: false, isFlagship: false, modules: [] },
    { id: 'e3', team: 'enemy', name: '敵駆逐艦 B', q: 4, r: -7, direction: 2, hullId: 'destroyer', currentHp: 300, hasActed: false, isFlagship: false, modules: [] },
  ]);

  const [facilities, setFacilities] = useState<Facility[]>([
    { id: 'f-hq-p', type: 'shipyard', q: -3, r: 7, owner: 'player', name: '自軍造船所', maxHp: 1000, currentHp: 1000 },
    { id: 'f-hq-e', type: 'shipyard', q: 3, r: -7, owner: 'enemy', name: '敵軍造船所', maxHp: 1000, currentHp: 1000 },
    { id: 'f-rad-1', type: 'radar', q: -6, r: -2, owner: 'neutral', name: '北西レーダー', maxHp: 500, currentHp: 500 },
    { id: 'f-rad-2', type: 'radar', q: 6, r: -5, owner: 'neutral', name: '北東レーダー', maxHp: 500, currentHp: 500 },
    { id: 'f-rad-3', type: 'radar', q: 0, r: 5, owner: 'neutral', name: '南部レーダー', maxHp: 500, currentHp: 500 },
  ]);

  // ★ 資源システムと造船所UIのステート
  const [credits, setCredits] = useState<number>(300);
  const [showShipyard, setShowShipyard] = useState<boolean>(true); // 最初はドックを開いて改装させる
  const [phase, setPhase] = useState<'battle' | 'result'>('battle');
  
  const [activeShipId, setActiveShipId] = useState<string>('p1');
  const [battleAction, setBattleAction] = useState<'move' | 'attack'>('move');
  const [winner, setWinner] = useState<'player' | 'enemy' | null>(null);
  
  const [effects, setEffects] = useState<VisualEffect[]>([]);
  const [battleLogs, setBattleLogs] = useState<{id: string; msg: string; color: string}[]>([
    { id: 'init', msg: '司令官、ドックで出撃準備（改装）を整えてください。', color: 'text-yellow-400 font-bold' }
  ]);
  const channelRef = useRef<BroadcastChannel | null>(null);

  // --- 計算系 ---
  const getIncome = () => {
    const base = 100;
    const yards = facilities.filter(f => f.type === 'shipyard' && f.owner === 'player').length;
    return base + (yards * 200); // 造船所1つにつき+200
  };

  const addLog = (msg: string, color: string = 'text-slate-300') => {
    const id = Math.random().toString(36).substring(2, 9);
    setBattleLogs(prev => [{ id, msg, color }, ...prev].slice(0, 8));
  };

  const triggerEffect = (q: number, r: number, type: VisualEffect['type'], text?: string, color?: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setEffects(prev => [...prev, { id, type, q, r, text, color }]);
    setTimeout(() => setEffects(prev => prev.filter(e => e.id !== id)), 1200); 
  };

  const getVisibleHexes = () => {
    const visible = new Set<string>();
    const playerShips = ships.filter(s => s.team === 'player' && s.currentHp > 0);
    const playerRadars = facilities.filter(f => f.type === 'radar' && f.owner === 'player');
    
    playerShips.forEach(ship => {
      let sight = 3; 
      ship.modules.forEach(m => {
        if (m.type === 'aircraft_S' || m.type === 'aircraft_C') sight = Math.max(sight, 6);
      });
      if (playerRadars.length > 0) sight += 2; 

      for (let dq = -sight; dq <= sight; dq++) {
        for (let dr = Math.max(-sight, -dq - sight); dr <= Math.min(sight, -dq + sight); dr++) {
          visible.add(`${ship.q + dq},${ship.r + dr}`);
        }
      }
    });
    facilities.filter(f => f.owner === 'player').forEach(f => {
      const sight = 2;
      for (let dq = -sight; dq <= sight; dq++) {
        for (let dr = Math.max(-sight, -dq - sight); dr <= Math.min(sight, -dq + sight); dr++) {
          visible.add(`${f.q + dq},${f.r + dr}`);
        }
      }
    });
    return visible;
  };
  const visibleHexes = getVisibleHexes();

  const checkLineOfSight = (startQ: number, startR: number, targetQ: number, targetR: number, currentShips: Ship[], currentFacilities: Facility[]) => {
    const line = getHexLine(startQ, startR, targetQ, targetR);
    for (let i = 1; i < line.length - 1; i++) {
      const hex = line[i];
      if (currentShips.some(s => s.q === hex.q && s.r === hex.r && s.currentHp > 0)) return false; 
      if (ISLANDS.some(isl => isl.q === hex.q && isl.r === hex.r)) return false; 
      if (currentFacilities.some(f => f.q === hex.q && f.r === hex.r && f.currentHp > 0)) return false; 
    }
    return true;
  };

  useEffect(() => {
    const channel = new BroadcastChannel('naval-game-room');
    channelRef.current = channel;
    channel.onmessage = (event) => {
      const { type, payload } = event.data;
      if (type === 'SYNC_STATE') {
        setShips(payload.ships); setFacilities(payload.facilities); setPhase(payload.phase); setWinner(payload.winner); setCredits(payload.credits);
      }
    };
    return () => channel.close();
  }, []);

  const broadcastState = (newShips: Ship[], newFacilities: Facility[], newPhase: 'battle'|'result', newWinner: 'player'|'enemy'|null, newCredits: number) => {
    if (channelRef.current) channelRef.current.postMessage({ type: 'SYNC_STATE', payload: { ships: newShips, facilities: newFacilities, phase: newPhase, winner: newWinner, credits: newCredits } });
  };

  const applyFacilityEffectsAndCheckVictory = (currentShips: Ship[], currentFacilities: Facility[]) => {
    let newPhase = phase;
    let newWinner = winner;

    const newFacilities = currentFacilities.map(f => {
      const occupant = currentShips.find(s => s.q === f.q && s.r === f.r && s.currentHp > 0);
      if (occupant && f.currentHp <= 0 && f.owner !== occupant.team) {
        addLog(`🚩 ${occupant.name} が ${f.name} を占拠しました！`, 'text-blue-300 font-bold');
        triggerEffect(f.q, f.r, 'heal'); 
        return { ...f, owner: occupant.team, currentHp: Math.floor(f.maxHp * 0.2) }; 
      }
      return f;
    });

    const playerHQ = newFacilities.find(f => f.id === 'f-hq-p');
    const enemyHQ = newFacilities.find(f => f.id === 'f-hq-e');
    const aliveEnemies = currentShips.filter(s => s.team === 'enemy' && s.currentHp > 0);
    const alivePlayers = currentShips.filter(s => s.team === 'player' && s.currentHp > 0);

    if (enemyHQ?.owner === 'player' || aliveEnemies.length === 0) {
      newWinner = 'player'; newPhase = 'result';
      addLog('🏆 敵軍造船所の制圧を確認。我々の勝利です！', 'text-yellow-400 font-bold');
    } else if (playerHQ?.owner === 'enemy' || alivePlayers.length === 0) {
      newWinner = 'enemy'; newPhase = 'result';
      addLog('💀 自軍造船所が陥落...敗北しました。', 'text-red-500 font-bold');
    }
    return { newFacilities, newPhase, newWinner };
  };

  const handleHexClick = (targetQ: number, targetR: number) => {
    if (phase !== 'battle' || showShipyard) return;

    const activeShip = ships.find(s => s.id === activeShipId);
    if (!activeShip || activeShip.team !== 'player' || activeShip.hasActed) return;

    const distance = getHexDistance(activeShip.q, activeShip.r, targetQ, targetR);
    const isVisible = visibleHexes.has(`${targetQ},${targetR}`);
    const activeShipSpeed = HULL_TEMPLATES[activeShip.hullId].speed;

    if (battleAction === 'move') {
      const deltaQ = targetQ - activeShip.q;
      const deltaR = targetR - activeShip.r;
      const angle = getAngle(activeShip.q, activeShip.r, targetQ, targetR);
      const newDirection = Math.round(angle / 60) % 6;

      let newShips = [...ships];

      if (activeShip.isFlagship) {
        const playerFleet = ships.filter(s => s.team === 'player' && s.currentHp > 0);
        const fleetMinSpeed = Math.min(...playerFleet.map(s => HULL_TEMPLATES[s.hullId].speed));

        if (distance > fleetMinSpeed) return addLog(`艦隊行動中は最大 ${fleetMinSpeed} マスまでしか移動できません。`, 'text-yellow-400');

        const canMoveAll = playerFleet.every(s => {
          const nQ = s.q + deltaQ, nR = s.r + deltaR;
          return !ISLANDS.some(i => i.q === nQ && i.r === nR) && 
                 !facilities.some(f => f.q === nQ && f.r === nR && f.currentHp > 0 && f.owner !== 'player') &&
                 !ships.some(e => e.team === 'enemy' && e.currentHp > 0 && e.q === nQ && e.r === nR);
        });

        if (!canMoveAll) return addLog('移動先に障害物があり、艦隊陣形を維持できません。', 'text-yellow-400');
        
        newShips = ships.map(s => {
          if (s.team === 'player' && s.currentHp > 0) {
            triggerEffect(s.q + deltaQ, s.r + deltaR, 'splash');
            return { ...s, q: s.q + deltaQ, r: s.r + deltaR, direction: newDirection, hasActed: true };
          }
          return s;
        });
        addLog(`艦隊全体が陣形を維持したまま移動しました。`, 'text-blue-300');
      } else {
        if (distance > activeShipSpeed) return addLog(`この艦の速力では最大 ${activeShipSpeed} マスまでしか移動できません。`, 'text-yellow-400');
        if (ships.find(s => s.q === targetQ && s.r === targetR && s.currentHp > 0) || 
            ISLANDS.some(i => i.q === targetQ && i.r === targetR) || 
            facilities.some(f => f.q === targetQ && f.r === targetR && f.currentHp > 0 && f.owner !== 'player')) {
          return addLog('移動先に障害物があります。', 'text-yellow-400');
        }
        triggerEffect(targetQ, targetR, 'splash');
        newShips = ships.map(s => (s.id === activeShipId ? { ...s, q: targetQ, r: targetR, direction: newDirection, hasActed: true } : s));
        addLog(`${activeShip.name} が単独で高速移動しました。`, 'text-blue-300');
      }

      const { newFacilities, newPhase, newWinner } = applyFacilityEffectsAndCheckVictory(newShips, facilities);
      setShips(newShips); setFacilities(newFacilities); setPhase(newPhase); setWinner(newWinner);
      broadcastState(newShips, newFacilities, newPhase, newWinner, credits);
    } 
    else if (battleAction === 'attack') {
      const targetShip = ships.find(s => s.q === targetQ && s.r === targetR && s.currentHp > 0);
      const targetFacility = facilities.find(f => f.q === targetQ && f.r === targetR);
      
      if (!targetShip && !targetFacility) return;
      if (targetShip && targetShip.team === 'player') return addLog('味方は攻撃できません。', 'text-red-400');
      if (!isVisible) return addLog('戦場の霧に覆われており、目標をロックオンできません！', 'text-yellow-400');

      if (!checkLineOfSight(activeShip.q, activeShip.r, targetQ, targetR, ships, facilities)) {
        return addLog('射線上に島や他の艦船、施設があり攻撃できません！', 'text-yellow-400');
      }

      const hasRadar = facilities.some(f => f.type === 'radar' && f.owner === activeShip.team);
      let maxRange = hasRadar ? 1 : 0;
      let baseDamage = 0;
      activeShip.modules.forEach(m => {
        const stat = MODULE_STATS[m.imagePath];
        if (stat) { maxRange = Math.max(maxRange, stat.range); baseDamage += stat.damage; }
      });

      if (distance > maxRange) return addLog(`敵が射程外です！(現在の最大射程: ${maxRange})`, 'text-yellow-400');

      let newShips = [...ships];
      let newFacilities = [...facilities];

      if (targetShip) {
        const attackAngle = getAngle(targetShip.q, targetShip.r, activeShip.q, activeShip.r);
        const targetFacing = targetShip.direction * 60;
        let diff = Math.abs(attackAngle - targetFacing) % 360;
        if (diff > 180) diff = 360 - diff;
        const isSideAttack = diff >= 45 && diff <= 135;
        const finalDamage = isSideAttack ? Math.floor(baseDamage * 1.5) : baseDamage;
        
        if (isSideAttack) addLog('💥 T字有利！敵の側面（腹）を捉えました！ダメージ1.5倍！', 'text-red-400 font-bold');

        triggerEffect(targetQ, targetR, 'explosion');
        triggerEffect(targetQ, targetR, 'text', `-${finalDamage}`, '#ef4444');

        newShips = ships.map(ship => {
          if (ship.id === targetShip.id) {
            const maxHp = HULL_TEMPLATES[ship.hullId].maxHp;
            const newHp = Math.max(0, ship.currentHp - finalDamage);
            let newModules = [...ship.modules];
            if (newHp <= maxHp * 0.5 && ship.currentHp > maxHp * 0.5 && newModules.length > 0) {
              const breakIdx = Math.floor(Math.random() * newModules.length);
              addLog(`⚠️ クリティカル！ ${ship.name} の【${MODULE_STATS[newModules[breakIdx].imagePath]?.name}】が破壊されました！`, 'text-orange-400 font-bold');
              newModules.splice(breakIdx, 1);
            }
            if (newHp === 0) addLog(`☠️ ${ship.name} を撃沈しました！`, 'text-red-500 font-bold');
            return { ...ship, currentHp: newHp, modules: newModules };
          }
          if (ship.id === activeShipId) return { ...ship, hasActed: true };
          return ship;
        });
      } 
      else if (targetFacility) {
        triggerEffect(targetQ, targetR, 'explosion');
        triggerEffect(targetQ, targetR, 'text', `-${baseDamage}`, '#eab308');

        newFacilities = facilities.map(f => {
          if (f.id === targetFacility.id) {
            const newHp = Math.max(0, f.currentHp - baseDamage);
            if (newHp === 0 && f.currentHp > 0) addLog(`🏢 ${f.name} の防衛機能を破壊しました！マスに進入して占拠可能です！`, 'text-green-400 font-bold');
            else addLog(`💥 ${f.name} に砲撃！ (残りHP: ${newHp})`);
            return { ...f, currentHp: newHp };
          }
          return f;
        });
        newShips = ships.map(s => s.id === activeShipId ? { ...s, hasActed: true } : s);
      }

      const result = applyFacilityEffectsAndCheckVictory(newShips, newFacilities);
      setShips(newShips); setFacilities(result.newFacilities); setPhase(result.newPhase); setWinner(result.newWinner);
      broadcastState(newShips, result.newFacilities, result.newPhase, result.newWinner, credits);
    }
  };

  const endTurn = () => {
    const inc = getIncome();
    setCredits(prev => prev + inc);

    let newShips = ships.map(ship => {
      if (ship.team === 'player' && ship.currentHp > 0) {
        const onShipyard = facilities.find(f => f.q === ship.q && f.r === ship.r && f.type === 'shipyard' && f.owner === 'player');
        if (onShipyard) {
          const maxHp = HULL_TEMPLATES[ship.hullId].maxHp;
          triggerEffect(ship.q, ship.r, 'heal');
          triggerEffect(ship.q, ship.r, 'text', '+200', '#22c55e');
          addLog(`🔧 ${ship.name} がドックで修理を受けました (HP+200)`, 'text-green-400');
          return { ...ship, currentHp: Math.min(maxHp, ship.currentHp + 200), hasActed: false };
        }
      }
      return { ...ship, hasActed: false };
    });
    setShips(newShips);
    broadcastState(newShips, facilities, phase, winner, credits + inc);
    addLog(`ターン終了。工場出力により 🟡${inc} 資源を獲得しました。`, 'text-white font-bold mt-2 border-t border-slate-600 pt-2');
  };

  // === 改装・造船所 機能 ===
  const buildNewShip = (hullId: string) => {
    const hull = HULL_TEMPLATES[hullId];
    if (credits < hull.cost) return addLog('資源が足りません！', 'text-red-400');
    
    const pYards = facilities.filter(f => f.type === 'shipyard' && f.owner === 'player');
    if (pYards.length === 0) return addLog('自軍の造船所がありません！', 'text-red-400');
    
    // 最初の造船所のマスにスポーン（既に他の船がいれば少しずらす処理も可能ですが今回は直上に配置）
    const spawnYard = pYards[0];
    const newShip: Ship = {
      id: `ship-${Date.now()}`, team: 'player', name: `新造 ${hull.name}`,
      q: spawnYard.q, r: spawnYard.r, direction: 2, hullId: hullId,
      currentHp: hull.maxHp, hasActed: true, isFlagship: false, modules: []
    };
    
    setCredits(prev => prev - hull.cost);
    setShips([...ships, newShip]);
    setActiveShipId(newShip.id);
    addLog(`🚢 新しい ${hull.name} を建造しました！ (🟡-${hull.cost})`, 'text-green-400');
  };

  const addWeapon = (weaponType: ModuleType, imagePath: string) => {
    const cost = MODULE_STATS[imagePath].cost;
    if (credits < cost) return addLog('資源が足りません！', 'text-red-400');

    setShips(prevShips => prevShips.map(ship => {
      if (ship.id === activeShipId) {
        const usedSlotIds = ship.modules.map(m => m.slotId);
        const emptySlot = HULL_TEMPLATES[ship.hullId].slots.find(slot => !usedSlotIds.includes(slot.id) && slot.allowedTypes.includes(weaponType));
        if (emptySlot) {
          setCredits(c => c - cost);
          const newModule: Module = { id: `mod-${Date.now()}`, slotId: emptySlot.id, type: weaponType, imagePath, x: emptySlot.x, y: emptySlot.y, size: emptySlot.size, rotation: emptySlot.rotation };
          addLog(`🔧 ${MODULE_STATS[imagePath].name} を搭載しました (🟡-${cost})`);
          return { ...ship, modules: [...ship.modules, newModule] };
        } else {
          addLog('これ以上この種類のモジュールを積むスロットがありません！', 'text-red-400');
        }
      }
      return ship;
    }));
  };

  const removeWeapon = (shipId: string, moduleId: string, refundCost: number) => {
    setShips(prev => prev.map(s => {
      if (s.id === shipId) return { ...s, modules: s.modules.filter(m => m.id !== moduleId) };
      return s;
    }));
    setCredits(c => c + refundCost);
    addLog(`🔨 モジュールを取り外し、資源 🟡${refundCost} を回収しました。`);
  };

  const activeShip = ships.find(s => s.id === activeShipId);
  const activeHull = activeShip ? HULL_TEMPLATES[activeShip.hullId] : null;
  let displayMoveRange = activeShip ? (activeShip.isFlagship ? Math.min(...ships.filter(s => s.team === 'player' && s.currentHp > 0).map(s => HULL_TEMPLATES[s.hullId].speed)) : HULL_TEMPLATES[activeShip.hullId].speed) : 0;

  return (
    <div className="w-full h-screen bg-slate-900 overflow-hidden relative flex font-sans">
      
      {/* 画面上部のステータスバー */}
      <div className="absolute top-0 left-0 w-full bg-slate-900/90 border-b border-slate-700 p-2 z-10 flex justify-between items-center text-sm px-6 shadow-md">
        <div className="text-white font-bold">
          【ターン: プレイヤー】 
          <span className="ml-4 text-yellow-400">🟡 資源: {credits}</span>
          <span className="ml-2 text-slate-400">(毎ターン収入: +{getIncome()})</span>
        </div>
        <div>
          <button onClick={() => setShowShipyard(true)} className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-1 px-4 rounded shadow">
            ⚙️ 造船・改装ドックを開く
          </button>
        </div>
      </div>

      <svg className="w-full h-full pt-10" viewBox="-800 -800 1600 1600" preserveAspectRatio="xMidYMid slice">
        <rect x="-2000" y="-2000" width="4000" height="4000" fill="#0f172a" />
        {hexes.map((hex, i) => {
          const polygonPoints = hex.corners.map((c) => `${c.x},${c.y}`).join(' ');
          const isIsland = ISLANDS.find(isl => isl.q === hex.q && isl.r === hex.r);
          const facility = facilities.find(f => f.q === hex.q && f.r === hex.r);
          const shipInThisHex = ships.find(s => s.q === hex.q && s.r === hex.r && s.currentHp > 0);
          const renderTemplate = shipInThisHex ? HULL_TEMPLATES[shipInThisHex.hullId] : null;
          
          const hexEffects = effects.filter(e => e.q === hex.q && e.r === hex.r);
          const isVisible = phase === 'result' || visibleHexes.has(`${hex.q},${hex.r}`);
          const hexFill = isVisible ? "fill-cyan-600/40" : "fill-slate-800/80"; 
          const hexStroke = isVisible ? "stroke-cyan-500/50" : "stroke-slate-700/50";

          let highlightClass = "";
          if (phase === 'battle' && !showShipyard && activeShip && activeShip.team === 'player' && !activeShip.hasActed) {
            const dist = getHexDistance(activeShip.q, activeShip.r, hex.q, hex.r);
            if (battleAction === 'move' && dist > 0 && dist <= displayMoveRange && !shipInThisHex && !isIsland && (!facility || facility.currentHp <= 0 || facility.owner === 'player')) {
              highlightClass = "fill-blue-400/60 stroke-blue-300 cursor-pointer hover:fill-blue-400/80";
            } else if (battleAction === 'attack' && dist > 0 && !isIsland && isVisible) {
              const hasRadar = facilities.some(f => f.type === 'radar' && f.owner === activeShip.team);
              let maxRange = hasRadar ? 1 : 0;
              activeShip.modules.forEach(m => maxRange = Math.max(maxRange, MODULE_STATS[m.imagePath]?.range || 0));
              if (dist <= maxRange && checkLineOfSight(activeShip.q, activeShip.r, hex.q, hex.r, ships, facilities)) {
                highlightClass = "fill-red-500/40 stroke-red-400 cursor-crosshair hover:fill-red-500/60";
              }
            }
          }

          return (
            <g key={`hex-${i}`} onClick={() => handleHexClick(hex.q, hex.r)}>
              <polygon points={polygonPoints} className={`${hexFill} ${hexStroke} ${highlightClass} stroke-[3px] transition-colors`} />
              {isIsland && <image href="/assets/島.png" x="-20" y="-20" width="40" height="40" opacity={isVisible ? 1 : 0.3} preserveAspectRatio="xMidYMid meet" />}
              {facility && !isIsland && (
                <g opacity={isVisible ? 1 : 0.4}>
                  <polygon points={polygonPoints} className={`fill-none stroke-[5px] ${facility.owner === 'player' ? 'stroke-blue-500' : facility.owner === 'enemy' ? 'stroke-red-500' : 'stroke-gray-400'}`} opacity="0.8" />
                  <image href={facility.type === 'shipyard' ? '/assets/造船所.png' : '/assets/レーダー基地.png'} x="-20" y="-20" width="40" height="40" />
                  <rect x="-15" y="25" width="30" height="4" fill="#333" />
                  <rect x="-15" y="25" width={30 * (facility.currentHp / facility.maxHp)} height="4" fill="#eab308" />
                  <text y="-25" textAnchor="middle" className="fill-white font-bold text-[10px] drop-shadow-md pointer-events-none">{facility.name}</text>
                </g>
              )}
              {shipInThisHex && renderTemplate && (isVisible || shipInThisHex.team === 'player') && (
                <g transform={`translate(${hex.x}, ${hex.y}) rotate(${shipInThisHex.direction * 60})`} style={{ transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)' }} onClick={(e) => { e.stopPropagation(); if(!showShipyard) setActiveShipId(shipInThisHex.id); }}>
                  {shipInThisHex.isFlagship && <polygon points="0,-60 5,-50 15,-50 8,-42 10,-32 0,-38 -10,-32 -8,-42 -15,-50 -5,-50" fill="#FFD700" />}
                  {shipInThisHex.id === activeShipId && !showShipyard && <ellipse cx="0" cy="0" rx="35" ry="70" fill="none" stroke={shipInThisHex.team === 'enemy' ? "#FF4444" : "#3b82f6"} strokeWidth="5" opacity="0.9" />}
                  <image href={renderTemplate.imagePath} x={-(renderTemplate.width / 2)} y={-(renderTemplate.height / 2)} width={renderTemplate.width} height={renderTemplate.height} style={shipInThisHex.team === 'enemy' ? { filter: 'sepia(1) hue-rotate(300deg) saturate(3)' } : {}} />
                  {shipInThisHex.modules.map(mod => <image key={mod.id} href={mod.imagePath} x={mod.x - (mod.size / 2)} y={mod.y - (mod.size / 2)} width={mod.size} height={mod.size} transform={mod.rotation ? `rotate(${mod.rotation}, ${mod.x}, ${mod.y})` : undefined} />)}
                  <rect x="-20" y={(renderTemplate.height / 2) + 5} width="40" height="4" fill="#333" />
                  <rect x="-20" y={(renderTemplate.height / 2) + 5} width={40 * (shipInThisHex.currentHp / renderTemplate.maxHp)} height="4" fill={shipInThisHex.team === 'enemy' ? '#ef4444' : '#22c55e'} />
                </g>
              )}
              <g transform={`translate(${hex.x}, ${hex.y})`} className="pointer-events-none">
                {hexEffects.map(effect => {
                  if (effect.type === 'splash') return <circle key={effect.id} cx="0" cy="0" r="0" fill="none" stroke="#67e8f9" strokeWidth="4"><animate attributeName="r" from="0" to="40" dur="0.8s" fill="freeze" /><animate attributeName="opacity" from="1" to="0" dur="0.8s" fill="freeze" /></circle>;
                  if (effect.type === 'explosion') return <g key={effect.id}><circle cx="0" cy="0" r="0" fill="#ef4444"><animate attributeName="r" from="10" to="60" dur="0.6s" fill="freeze" /><animate attributeName="opacity" from="0.9" to="0" dur="0.6s" fill="freeze" /></circle><circle cx="0" cy="0" r="0" fill="#f59e0b"><animate attributeName="r" from="5" to="40" dur="0.4s" fill="freeze" /><animate attributeName="opacity" from="1" to="0" dur="0.4s" fill="freeze" /></circle></g>;
                  if (effect.type === 'heal') return <circle key={effect.id} cx="0" cy="0" r="0" fill="none" stroke="#22c55e" strokeWidth="6"><animate attributeName="r" from="40" to="0" dur="0.6s" fill="freeze" /><animate attributeName="opacity" from="0" to="1" dur="0.3s" /><animate attributeName="opacity" from="1" to="0" begin="0.3s" dur="0.3s" fill="freeze" /></circle>;
                  if (effect.type === 'text') return <text key={effect.id} x="0" y="0" textAnchor="middle" fill={effect.color} fontSize="28" fontWeight="bold" stroke="#0f172a" strokeWidth="2">{effect.text}<animate attributeName="y" from="-10" to="-50" dur="1s" fill="freeze" /><animate attributeName="opacity" from="1" to="0" dur="1s" fill="freeze" /></text>;
                  return null;
                })}
              </g>
            </g>
          );
        })}
      </svg>

      {/* --- バトルログパネル --- */}
      {!showShipyard && (
        <div className="absolute bottom-4 left-4 w-96 bg-slate-900/80 border border-slate-700 rounded-lg p-3 max-h-64 overflow-hidden flex flex-col-reverse shadow-lg pointer-events-none z-10">
          {battleLogs.map((log, i) => <div key={log.id} className={`text-sm py-1 ${log.color} ${i === 0 ? 'animate-pulse font-bold' : 'opacity-80'}`}>{log.msg}</div>)}
          <div className="text-xs text-slate-500 font-bold mb-1 border-b border-slate-700 pb-1">■ 艦隊通信ログ</div>
        </div>
      )}

      {/* --- 専用の造船・改装ドック（オーバーレイ） --- */}
      {showShipyard && (
        <div className="absolute inset-0 bg-slate-900/95 z-50 flex flex-col text-white p-6">
          <div className="flex justify-between items-center border-b border-slate-600 pb-4 mb-6">
            <h1 className="text-3xl font-bold">⚙️ 造船・改装ドック</h1>
            <div className="flex items-center gap-4">
              <div className="text-xl font-bold bg-slate-800 px-4 py-2 rounded border border-slate-600">
                所持資源: <span className="text-yellow-400">🟡 {credits}</span>
              </div>
              <button onClick={() => setShowShipyard(false)} className="bg-red-600 hover:bg-red-500 text-white font-bold py-2 px-6 rounded text-lg">
                ドックを出る (戦場へ)
              </button>
            </div>
          </div>
          
          <div className="flex flex-1 gap-6 overflow-hidden">
            {/* 左パネル: 艦隊リスト ＆ 新造 */}
            <div className="w-1/3 bg-slate-800 rounded-lg border border-slate-700 p-4 flex flex-col">
              <h2 className="text-lg font-bold text-slate-300 mb-4">▼ 所属艦隊一覧</h2>
              <div className="space-y-2 overflow-y-auto flex-1 custom-scrollbar pr-2">
                {ships.filter(s => s.team === 'player' && s.currentHp > 0).map(s => (
                  <div key={s.id} onClick={() => setActiveShipId(s.id)} className={`p-3 rounded cursor-pointer border ${activeShipId === s.id ? 'bg-blue-600 border-blue-400' : 'bg-slate-700 border-slate-600 hover:bg-slate-600'}`}>
                    <div className="font-bold">{s.isFlagship ? '⭐' : ''}{s.name}</div>
                    <div className="text-xs text-slate-300 mt-1">
                      {HULL_TEMPLATES[s.hullId].name} | HP: {s.currentHp}/{HULL_TEMPLATES[s.hullId].maxHp}
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-4 border-t border-slate-600 pt-4">
                <h2 className="text-sm font-bold text-slate-300 mb-2">＋ 新規艦船の建造 (自軍造船所に配備)</h2>
                <div className="grid grid-cols-2 gap-2">
                  {Object.values(HULL_TEMPLATES).map(tmpl => (
                    <button key={tmpl.id} onClick={() => buildNewShip(tmpl.id)} className="bg-emerald-700 hover:bg-emerald-600 p-2 rounded text-xs text-left">
                      <div className="font-bold">{tmpl.name}</div>
                      <div className="text-yellow-400 mt-1">🟡 {tmpl.cost}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 右パネル: 選択中の艦の改装 */}
            {activeShip && activeHull ? (
              <div className="w-2/3 bg-slate-800 rounded-lg border border-slate-700 p-6 flex gap-6 overflow-hidden">
                {/* プレビューと装備中モジュール */}
                <div className="w-1/2 flex flex-col items-center">
                  <h2 className="text-2xl font-bold mb-1">{activeShip.name}</h2>
                  <div className="text-sm text-slate-400 mb-4">{activeHull.name} / 速力: {activeHull.speed} / HP: {activeHull.maxHp}</div>
                  
                  {/* プレビュー SVG */}
                  <div className="bg-slate-900 border border-slate-700 rounded-lg w-full h-64 flex items-center justify-center mb-4">
                    <svg viewBox="-100 -100 200 200" className="w-full h-full">
                      <image href={activeHull.imagePath} x={-(activeHull.width / 2)} y={-(activeHull.height / 2)} width={activeHull.width} height={activeHull.height} preserveAspectRatio="xMidYMid meet" />
                      {activeShip.modules.map(mod => (
                        <image key={mod.id} href={mod.imagePath} x={mod.x - (mod.size / 2)} y={mod.y - (mod.size / 2)} width={mod.size} height={mod.size} transform={mod.rotation ? `rotate(${mod.rotation}, ${mod.x}, ${mod.y})` : undefined} />
                      ))}
                    </svg>
                  </div>

                  {/* 装備モジュールリスト（クリックで売却） */}
                  <div className="w-full bg-slate-900 p-3 rounded h-48 overflow-y-auto">
                    <h3 className="text-sm font-bold text-slate-400 mb-2 border-b border-slate-700 pb-1">搭載モジュール (クリックで取り外し・全額返金)</h3>
                    {activeShip.modules.length === 0 ? <p className="text-slate-500 text-sm">搭載なし</p> : (
                      <div className="space-y-1">
                        {activeShip.modules.map(m => (
                          <button key={m.id} onClick={() => removeWeapon(activeShip.id, m.id, MODULE_STATS[m.imagePath].cost)} className="w-full text-left bg-slate-700 hover:bg-red-900/50 hover:border-red-500 p-2 rounded text-xs flex justify-between border border-transparent transition-colors">
                            <span>{MODULE_STATS[m.imagePath].name}</span>
                            <span className="text-yellow-400">+🟡{MODULE_STATS[m.imagePath].cost}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  {!activeShip.isFlagship && (
                    <button onClick={() => setShips(prev => prev.map(s => s.team === 'player' ? { ...s, isFlagship: s.id === activeShip.id } : s))} className="w-full mt-4 bg-yellow-600 hover:bg-yellow-500 text-white font-bold py-2 rounded shadow">
                      この艦を【旗艦】に設定する
                    </button>
                  )}
                </div>

                {/* 購入カタログ */}
                <div className="w-1/2 bg-slate-900 p-4 rounded overflow-y-auto custom-scrollbar">
                  <h3 className="text-lg font-bold text-blue-300 mb-4 border-b border-slate-700 pb-2">モジュール追加 (ショップ)</h3>
                  
                  {['主砲', '雷装', '対空', '艦載機', '水上機'].map(category => (
                    <div key={category} className="mb-6">
                      <h4 className="text-xs font-bold text-slate-500 mb-2">▼ {category}</h4>
                      <div className="grid grid-cols-2 gap-2">
                        {Object.entries(MODULE_STATS).filter(([_, stat]) => stat.typeLabel === category).map(([path, stat]) => {
                          const typeMatch = path.match(/\/assets\/(.+?)\.png/);
                          const weaponTypeStr = typeMatch ? typeMatch[1] : '';
                          // Reverse map to ModuleType for addWeapon
                          let wType: ModuleType = 'main_gun_M';
                          if(path.includes('大口径')) wType = 'main_gun_L';
                          else if(path.includes('中口径')) wType = 'main_gun_M';
                          else if(path.includes('小口径')) wType = 'main_gun_S';
                          else if(path.includes('潜水艦用')) wType = 'torpedo_sub';
                          else if(path.includes('魚雷')) wType = 'torpedo';
                          else if(path.includes('水上')) wType = 'aircraft_S';
                          else if(path.includes('艦上')) wType = 'aircraft_C';
                          else wType = 'anti_air';

                          const canAfford = credits >= stat.cost;

                          return (
                            <button key={path} onClick={() => addWeapon(wType, path)} disabled={!canAfford} className={`p-2 rounded text-left border ${canAfford ? 'bg-slate-700 border-slate-600 hover:bg-slate-600' : 'bg-slate-800 border-slate-800 opacity-50 cursor-not-allowed'}`}>
                              <div className="text-xs font-bold">{stat.name}</div>
                              <div className="text-[10px] text-slate-400 mt-1">射程:{stat.range} / 威力:{stat.damage}</div>
                              <div className="text-yellow-400 text-xs mt-1 font-bold">🟡 {stat.cost}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="w-2/3 flex items-center justify-center text-slate-500">艦船を選択してください</div>
            )}
          </div>
        </div>
      )}

      {/* --- 戦闘フェーズ UI (右パネル) --- */}
      {!showShipyard && phase === 'battle' && (
        <div className="absolute top-16 right-4 bg-slate-900/95 text-white p-5 rounded-xl shadow-2xl border border-slate-700 w-80 flex flex-col z-10">
          <h2 className="text-xl font-bold mb-3 border-b border-red-500 pb-2">戦闘フェーズ</h2>
          {activeShip ? (
            <div className="mb-4">
              <h3 className="text-lg font-bold text-blue-300">
                {activeShip.isFlagship ? '⭐ ' : ''}{activeShip.name}
              </h3>
              <div className="text-xs text-slate-400 mb-1">
                HP: <span className={activeHull!.maxHp > 600 ? "text-green-400 font-bold" : "text-slate-300"}>{activeShip.currentHp}/{activeHull?.maxHp}</span>
              </div>
              <div className="text-[10px] text-slate-300 mb-2 p-1.5 bg-slate-800 rounded">
                {activeShip.isFlagship 
                  ? `※旗艦移動: 足並みを揃えるため最大【${displayMoveRange}マス】`
                  : `※単独移動: 艦の速力を活かして最大【${displayMoveRange}マス】`
                }
              </div>
              {activeShip.team === 'player' && !activeShip.hasActed ? (
                <div className="flex gap-2 mt-2">
                  <button onClick={() => setBattleAction('move')} className={`flex-1 py-3 rounded font-bold transition-colors ${battleAction === 'move' ? 'bg-blue-500' : 'bg-slate-700 hover:bg-slate-600'}`}>移動</button>
                  <button onClick={() => setBattleAction('attack')} className={`flex-1 py-3 rounded font-bold transition-colors ${battleAction === 'attack' ? 'bg-red-600' : 'bg-slate-700 hover:bg-slate-600'}`}>攻撃</button>
                </div>
              ) : (
                <div className="text-center p-3 bg-slate-800 text-slate-400 rounded mt-4">行動済み / 敵艦</div>
              )}
            </div>
          ) : (
            <div className="text-slate-400 text-sm mb-4">艦船を選択してください</div>
          )}
          <button onClick={endTurn} className="mt-auto w-full bg-slate-700 hover:bg-slate-600 border border-slate-500 font-bold py-2 rounded">ターン終了</button>
        </div>
      )}
    </div>
  );
}