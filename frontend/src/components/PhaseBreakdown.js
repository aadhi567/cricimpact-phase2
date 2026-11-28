/**
 * CricImpact Phase 2 — PhaseBreakdown Component
 * Phase 1 structured split panels for Powerplay (Dark Navy), Middle (Pink), and Death (Deep Indigo-Navy) overs.
 */

import { formatBCS, formatBWPA, formatEconomy, formatPercent, formatNumber } from '../utils/formatting.js';

export function renderPhasePanels(phaseList = []) {
  const phaseMap = {};
  phaseList.forEach((p) => {
    phaseMap[p.phase.toLowerCase()] = p;
  });

  const pp = phaseMap['powerplay'] || {};
  const mid = phaseMap['middle'] || {};
  const death = phaseMap['death'] || {};

  return `
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <!-- Powerplay (Overs 1-6) -->
      <div class="card-base bg-white border border-[#E2E8F0] border-t-3 border-t-[#14213D] rounded-xl p-4 shadow-xs">
        <div class="flex items-center justify-between mb-3">
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-[#14213D]"></span>
            <span class="text-xs font-black uppercase tracking-wider text-[#1E293B]">Powerplay (Ov 1–6)</span>
          </div>
          <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E8EEF8] text-[#14213D] border border-[#CBD5E1]">Field Restrictions</span>
        </div>

        <div class="grid grid-cols-2 gap-3 py-2.5 border-y border-[#E2E8F0] my-2 tabular-nums">
          <div>
            <span class="text-[10px] font-bold uppercase text-[#64748B] block">Total BCS</span>
            <span class="text-base font-black text-[#14213D]">${formatBCS(pp.total_bcs)}</span>
          </div>
          <div>
            <span class="text-[10px] font-bold uppercase text-[#64748B] block">Total bWPA</span>
            <span class="text-base font-black text-[#1E293B]">${formatBWPA(pp.total_bwpa)}</span>
          </div>
          <div>
            <span class="text-[10px] font-bold uppercase text-[#64748B] block">Economy</span>
            <span class="text-sm font-bold text-[#1E293B]">${formatEconomy(pp.economy)}</span>
          </div>
          <div>
            <span class="text-[10px] font-bold uppercase text-[#64748B] block">Wickets</span>
            <span class="text-sm font-bold text-[#1E293B]">${formatNumber(pp.wickets)}</span>
          </div>
        </div>

        <div class="flex items-center justify-between text-[11px] text-[#64748B] pt-1 tabular-nums">
          <span>Legal Deliveries: <strong class="text-[#1E293B]">${formatNumber(pp.legal_balls)}</strong></span>
          <span>Dot Ball %: <strong class="text-[#1E293B]">${formatPercent(pp.dot_pct)}</strong></span>
        </div>
      </div>

      <!-- Middle Overs (Overs 7-16) -->
      <div class="card-base bg-white border border-[#E2E8F0] border-t-3 border-t-[#EC4899] rounded-xl p-4 shadow-xs">
        <div class="flex items-center justify-between mb-3">
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-[#EC4899]"></span>
            <span class="text-xs font-black uppercase tracking-wider text-[#1E293B]">Middle Overs (Ov 7–16)</span>
          </div>
          <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FCE7F3] text-[#BE185D] border border-[#FBCFE8]">Run Control &amp; Spin</span>
        </div>

        <div class="grid grid-cols-2 gap-3 py-2.5 border-y border-[#E2E8F0] my-2 tabular-nums">
          <div>
            <span class="text-[10px] font-bold uppercase text-[#64748B] block">Total BCS</span>
            <span class="text-base font-black text-[#BE185D]">${formatBCS(mid.total_bcs)}</span>
          </div>
          <div>
            <span class="text-[10px] font-bold uppercase text-[#64748B] block">Total bWPA</span>
            <span class="text-base font-black text-[#1E293B]">${formatBWPA(mid.total_bwpa)}</span>
          </div>
          <div>
            <span class="text-[10px] font-bold uppercase text-[#64748B] block">Economy</span>
            <span class="text-sm font-bold text-[#1E293B]">${formatEconomy(mid.economy)}</span>
          </div>
          <div>
            <span class="text-[10px] font-bold uppercase text-[#64748B] block">Wickets</span>
            <span class="text-sm font-bold text-[#1E293B]">${formatNumber(mid.wickets)}</span>
          </div>
        </div>

        <div class="flex items-center justify-between text-[11px] text-[#64748B] pt-1 tabular-nums">
          <span>Legal Deliveries: <strong class="text-[#1E293B]">${formatNumber(mid.legal_balls)}</strong></span>
          <span>Dot Ball %: <strong class="text-[#1E293B]">${formatPercent(mid.dot_pct)}</strong></span>
        </div>
      </div>

      <!-- Death Overs (Overs 17-20) -->
      <div class="card-base bg-white border border-[#E2E8F0] border-t-3 border-t-[#1D2D50] rounded-xl p-4 shadow-xs">
        <div class="flex items-center justify-between mb-3">
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-[#1D2D50]"></span>
            <span class="text-xs font-black uppercase tracking-wider text-[#1E293B]">Death Overs (Ov 17–20)</span>
          </div>
          <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E8EEF8] text-[#1D2D50] border border-[#CBD5E1]">High Leverage Surge</span>
        </div>

        <div class="grid grid-cols-2 gap-3 py-2.5 border-y border-[#E2E8F0] my-2 tabular-nums">
          <div>
            <span class="text-[10px] font-bold uppercase text-[#64748B] block">Total BCS</span>
            <span class="text-base font-black text-[#1D2D50]">${formatBCS(death.total_bcs)}</span>
          </div>
          <div>
            <span class="text-[10px] font-bold uppercase text-[#64748B] block">Total bWPA</span>
            <span class="text-base font-black text-[#1E293B]">${formatBWPA(death.total_bwpa)}</span>
          </div>
          <div>
            <span class="text-[10px] font-bold uppercase text-[#64748B] block">Economy</span>
            <span class="text-sm font-bold text-[#1E293B]">${formatEconomy(death.economy)}</span>
          </div>
          <div>
            <span class="text-[10px] font-bold uppercase text-[#64748B] block">Wickets</span>
            <span class="text-sm font-bold text-[#1E293B]">${formatNumber(death.wickets)}</span>
          </div>
        </div>

        <div class="flex items-center justify-between text-[11px] text-[#64748B] pt-1 tabular-nums">
          <span>Legal Deliveries: <strong class="text-[#1E293B]">${formatNumber(death.legal_balls)}</strong></span>
          <span>Dot Ball %: <strong class="text-[#1E293B]">${formatPercent(death.dot_pct)}</strong></span>
        </div>
      </div>
    </div>
  `;
}

export const renderPhaseBreakdown = renderPhasePanels;
