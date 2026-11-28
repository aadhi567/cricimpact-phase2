/**
 * CricImpact Phase 2 — Match & Spell Analysis Page
 * Match listing/browsing and in-depth match spell scorecard
 * with ball-by-ball delivery-level transition explorer, BCS and PCS pressure explainability.
 */

import { bowlingApiService } from '../services/bowlingApiService.js';
import { pcsApiService } from '../services/pcsApiService.js';
import {
  formatOvers,
  formatEconomy,
  formatBCS,
  formatBWPA,
  formatPercent,
  formatNumber,
  formatRate,
  formatPCS,
  getPCSBadgeClass,
} from '../utils/formatting.js';
import { renderLoadingSkeleton } from '../components/LoadingSkeleton.js';
import { renderErrorState } from '../components/ErrorState.js';

export async function renderMatchAnalysis(container, params = {}) {
  if (params.id) {
    // Render specific match detail and spells view
    await renderMatchDetailView(container, parseInt(params.id, 10));
  } else {
    // Render match browser / list view
    await renderMatchListView(container, params);
  }
}

// -------------------------------------------------------------
// 1. MATCH LIST VIEW (#/bowling/matches)
// -------------------------------------------------------------
async function renderMatchListView(container, params) {
  const page = parseInt(params.page || '1', 10);
  const season = params.season || '';

  container.innerHTML = `
    <div class="space-y-6">
      <div class="flex items-center space-x-2 text-sm text-[#64748B] mb-2">
        <a href="#/bowling/dashboard" class="hover:text-[#EC4899]">Bowling</a>
        <span>/</span>
        <span class="text-[#14213D] font-medium">Match Explorer</span>
      </div>
      ${renderLoadingSkeleton('table')}
    </div>
  `;

  try {
    const response = await bowlingApiService.getMatches({ page, page_size: 15, season: season || undefined });
    if (!response || !response.success || !response.data) {
      throw new Error(response?.error?.message || 'Failed to fetch match list');
    }

    const { items, pagination } = response.data;

    container.innerHTML = `
      <div class="space-y-6 animate-fadeIn">
        <!-- Header -->
        <section class="hero-navy rounded-2xl p-5 sm:p-6 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div class="flex items-center space-x-2 text-[10px] font-black uppercase tracking-wider mb-1.5">
              <span class="px-2.5 py-0.5 rounded-full bg-[#EC4899] text-white">Match-Level Analytics</span>
              <span class="text-[#CBD5E1] font-mono">${pagination.total_items} Verified Matches</span>
            </div>
            <h1 id="page-main-heading" tabindex="-1" class="text-2xl sm:text-3xl font-black text-white tracking-tight">Bowling Match Explorer</h1>
            <p class="text-[#E2E8F0] text-xs sm:text-sm mt-1">
              Explore match scorecards, leverage contexts, and ball-by-ball delivery contributions across BCM and PCS.
            </p>
          </div>

          <!-- Season Filter -->
          <div class="flex items-center space-x-2 shrink-0">
            <label for="match-season-filter" class="text-xs font-bold text-[#CBD5E1] uppercase">Season:</label>
            <select id="match-season-filter" class="text-sm bg-white text-[#1E293B] font-semibold border-0 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-[#EC4899] focus:outline-none">
              <option value="">All Seasons</option>
              ${['2026', '2025', '2024', '2023', '2022'].map((s) => `
                <option value="${s}" ${season === s ? 'selected' : ''}>${s}</option>
              `).join('')}
            </select>
          </div>
        </section>

        <!-- Matches Table -->
        <div class="card-base bg-white rounded-xl border border-[#E2E8F0] shadow-xs overflow-hidden">
          <div class="table-wrapper" tabindex="0" role="region" aria-label="Verified Bowling Matches">
            <table class="text-left text-xs text-[#1E293B]">
              <thead class="table-navy-head">
                <tr>
                  <th scope="col" class="px-5 py-3.5">Match ID &amp; Date</th>
                  <th scope="col" class="px-4 py-3.5">Teams</th>
                  <th scope="col" class="px-4 py-3.5">Venue</th>
                  <th scope="col" class="px-4 py-3.5 text-center">Spells</th>
                  <th scope="col" class="px-4 py-3.5 text-center">Wickets</th>
                  <th scope="col" class="px-4 py-3.5">Top Impact Bowler</th>
                  <th scope="col" class="px-4 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#E2E8F0] tabular-nums">
                ${items.map((m) => `
                  <tr class="hover:bg-[#FCE7F3]/35 transition-colors">
                    <td class="px-5 py-3 whitespace-nowrap">
                      <div class="font-bold text-[#14213D]">Match #${m.match_id}</div>
                      <div class="text-[11px] text-[#64748B]">${m.match_date} (${m.season})</div>
                    </td>
                    <td class="px-4 py-3 font-semibold text-[#1E293B]">
                      ${m.teams && m.teams.length >= 2 ? `${m.teams[0]} vs ${m.teams[1]}` : 'T20 Match'}
                    </td>
                    <td class="px-4 py-3 text-[#64748B] truncate max-w-xs" title="${m.venue || ''}">
                      ${m.venue || 'Standard T20 Venue'}
                    </td>
                    <td class="px-4 py-3 text-center font-medium">${m.total_spells}</td>
                    <td class="px-4 py-3 text-center font-bold text-[#14213D]">${m.total_wickets}</td>
                    <td class="px-4 py-3">
                      ${m.top_bowler ? `
                        <div class="font-bold text-[#14213D]">${m.top_bowler.bowler_name}</div>
                        <div class="text-[11px] text-[#64748B]">${m.top_bowler.wickets} wkts &bull; <strong class="text-[#BE185D]">${formatBCS(m.top_bowler.bcs)} BCS</strong></div>
                      ` : '<span class="text-[#94A3B8]">N/A</span>'}
                    </td>
                    <td class="px-4 py-3 text-right">
                      <a href="#/bowling/match/${m.match_id}" class="btn-pink text-xs px-3 py-1.5 inline-block">
                        Scorecard &rarr;
                      </a>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <!-- Pagination -->
          <div class="p-4 bg-[#F8FAFC] border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#64748B]">
            <div>
              Showing page <strong class="text-[#14213D]">${pagination.current_page}</strong> of <strong class="text-[#14213D]">${pagination.total_pages}</strong> (${pagination.total_items} matches)
            </div>
            <div class="flex items-center space-x-2">
              <button id="prev-page-btn" class="px-3 py-1.5 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#E8EEF8] text-[#14213D] font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition" ${page <= 1 ? 'disabled' : ''}>
                &larr; Previous
              </button>
              <button id="next-page-btn" class="px-3 py-1.5 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#E8EEF8] text-[#14213D] font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition" ${page >= pagination.total_pages ? 'disabled' : ''}>
                Next &rarr;
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    // Filter and Pagination Listeners
    const seasonSelect = container.querySelector('#match-season-filter');
    if (seasonSelect) {
      seasonSelect.addEventListener('change', (e) => {
        window.location.hash = `#/bowling/matches?season=${e.target.value}&page=1`;
      });
    }

    const prevBtn = container.querySelector('#prev-page-btn');
    if (prevBtn && page > 1) {
      prevBtn.addEventListener('click', () => {
        window.location.hash = `#/bowling/matches?season=${season}&page=${page - 1}`;
      });
    }

    const nextBtn = container.querySelector('#next-page-btn');
    if (nextBtn && page < pagination.total_pages) {
      nextBtn.addEventListener('click', () => {
        window.location.hash = `#/bowling/matches?season=${season}&page=${page + 1}`;
      });
    }

  } catch (error) {
    container.innerHTML = renderErrorState({
      title: 'Unable to load matches',
      message: error.message || 'An error occurred while fetching matches.',
      onRetry: `window.location.reload()`,
    });
  }
}

// -------------------------------------------------------------
// 2. MATCH DETAIL & SPELL VIEW (#/bowling/match/:id)
// -------------------------------------------------------------
async function renderMatchDetailView(container, matchId) {
  container.innerHTML = `
    <div class="space-y-6">
      <div class="flex items-center space-x-2 text-sm text-[#64748B] mb-2">
        <a href="#/bowling/matches" class="hover:text-[#EC4899]">Match Explorer</a>
        <span>/</span>
        <span class="text-[#14213D] font-medium">Match #${matchId}</span>
      </div>
      ${renderLoadingSkeleton('table')}
    </div>
  `;

  try {
    const [bcmRes, pcsRes] = await Promise.all([
      bowlingApiService.getMatchSpells(matchId),
      pcsApiService.getMatchDetail(matchId).then((r) => r.data).catch((err) => {
        console.warn('[MatchAnalysis] PCS match detail warning:', err);
        return null;
      }),
    ]);

    if (!bcmRes || !bcmRes.success || !bcmRes.data) {
      throw new Error(bcmRes?.error?.message || 'Failed to load match spells');
    }

    const { match_date, venue, spells } = bcmRes.data;

    // Create PCS spell lookup by bowler_id and innings
    const pcsSpellMap = {};
    const pcsSpells = pcsRes?.bowler_spells || pcsRes?.spells || [];
    pcsSpells.forEach((ps) => {
      const key = `${ps.innings}_${ps.bowler_id}`;
      pcsSpellMap[key] = ps;
    });

    // Group spells by Innings
    const inn1Spells = spells.filter((s) => s.innings === 1);
    const inn2Spells = spells.filter((s) => s.innings === 2);

    container.innerHTML = `
      <div class="space-y-6 animate-fadeIn">
        <!-- Match Header -->
        <section class="hero-navy rounded-2xl p-6 sm:p-7 shadow-md relative overflow-hidden">
          <div class="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div class="flex items-center space-x-2 text-[10px] font-black uppercase tracking-wider mb-1.5">
                <span class="px-2.5 py-0.5 rounded-full bg-[#EC4899] text-white">Match Scorecard &amp; Spells</span>
                <span class="text-[#CBD5E1] font-mono">BCM + PCS Telemetry</span>
              </div>
              <h1 id="page-main-heading" tabindex="-1" class="text-2xl sm:text-3xl font-black text-white tracking-tight">Match #${matchId}</h1>
              <p class="text-[#E2E8F0] text-sm mt-1">
                ${match_date} &bull; <span class="font-semibold text-white">${venue}</span>
              </p>
            </div>

            <div class="flex items-center gap-2 self-start sm:self-auto">
              <a href="#/batting/worm_graph?match=${encodeURIComponent(matchId)}" class="btn-pink text-xs">
                Match Worm Graph &rarr;
              </a>
              <a href="#/bowling/matches" class="px-3.5 py-2 text-xs font-bold text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg transition-colors">
                &larr; Back to Matches
              </a>
            </div>
          </div>
        </section>

        <!-- Innings 1 Spells -->
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <h2 class="text-base font-black text-[#14213D] flex items-center space-x-2">
              <span class="w-3 h-3 rounded-full bg-[#14213D]"></span>
              <span>Innings 1 Bowling Spells</span>
            </h2>
            <span class="badge-navy">${inn1Spells.length} Bowlers</span>
          </div>
          ${renderSpellsTable(inn1Spells, matchId, pcsSpellMap)}
        </div>

        <!-- Innings 2 Spells -->
        ${inn2Spells.length > 0 ? `
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <h2 class="text-base font-black text-[#14213D] flex items-center space-x-2">
                <span class="w-3 h-3 rounded-full bg-[#EC4899]"></span>
                <span>Innings 2 Bowling Spells</span>
              </h2>
              <span class="badge-pink">${inn2Spells.length} Bowlers</span>
            </div>
            ${renderSpellsTable(inn2Spells, matchId, pcsSpellMap)}
          </div>
        ` : ''}

        <!-- Delivery Transition Viewer Container (Populated dynamically) -->
        <div id="delivery-viewer-section" class="hidden space-y-4 pt-4 border-t border-[#E2E8F0]">
          <div class="flex items-center justify-between">
            <div>
              <h3 id="delivery-viewer-title" class="text-base font-bold text-[#14213D]">Spell Deliveries</h3>
              <p id="delivery-viewer-subtitle" class="text-xs text-[#64748B]">Ball-by-ball delivery transitions with context, leverage, and PCS pressure metrics</p>
            </div>
            <button id="close-delivery-viewer" class="btn-secondary text-xs px-3 py-1">
              Close &times;
            </button>
          </div>
          <div id="delivery-table-container"></div>
        </div>
      </div>
    `;

    // Attach listeners for "View Deliveries" buttons
    container.querySelectorAll('.view-deliveries-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const spellId = btn.getAttribute('data-spell-id');
        const bowlerName = btn.getAttribute('data-bowler-name');
        await loadAndRenderDeliveries(container, spellId, bowlerName);
      });
    });

  } catch (error) {
    container.innerHTML = renderErrorState({
      title: 'Unable to load match scorecard',
      message: error.message || 'An error occurred while loading this match.',
      onRetry: `window.location.reload()`,
    });
  }
}

function renderSpellsTable(spells, matchId, pcsSpellMap) {
  if (!spells || spells.length === 0) {
    return `<div class="p-6 bg-white rounded-xl border border-slate-200 text-center text-xs text-slate-500">No spells recorded for this innings.</div>`;
  }

  return `
    <div class="card-base bg-white rounded-xl border border-[#E2E8F0] shadow-xs overflow-hidden">
      <div class="table-wrapper" tabindex="0" role="region" aria-label="Innings Bowling Spells Table">
        <table class="text-left text-xs text-[#1E293B]">
          <thead class="table-navy-head">
            <tr>
              <th scope="col" class="px-5 py-3">Bowler</th>
              <th scope="col" class="px-3 py-3 text-center">Overs</th>
              <th scope="col" class="px-3 py-3 text-center">M</th>
              <th scope="col" class="px-3 py-3 text-center">R</th>
              <th scope="col" class="px-3 py-3 text-center font-black">W</th>
              <th scope="col" class="px-3 py-3 text-right">Econ</th>
              <th scope="col" class="px-3 py-3 text-center">Dots</th>
              <th scope="col" class="px-3 py-3 text-right text-[#F9A8D4] font-bold">BCS</th>
              <th scope="col" class="px-3 py-3 text-right">bWPA</th>
              <th scope="col" class="px-3 py-3 text-right">ERP</th>
              <th scope="col" class="px-3 py-3 text-center">Leverage</th>
              <th scope="col" class="px-3 py-3 text-right font-mono">RPE</th>
              <th scope="col" class="px-3 py-3 text-right font-black text-[#F9A8D4]">Spell PCS</th>
              <th scope="col" class="px-4 py-3 text-center">Deliveries</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#E2E8F0] font-mono text-[11px] tabular-nums">
            ${spells.map((s) => {
              const pcsKey = `${s.innings}_${s.bowler_id}`;
              const ps = pcsSpellMap ? pcsSpellMap[pcsKey] : null;
              const pcsVal = ps ? ps.pcs_spell : null;

              return `
                <tr class="hover:bg-[#FCE7F3]/35 transition-colors">
                  <td class="px-5 py-3 whitespace-nowrap font-sans">
                    <a href="#/bowling/players/${s.bowler_id}" class="font-bold text-[#14213D] hover:text-[#EC4899] transition-colors">
                      ${s.bowler_name}
                    </a>
                    <div class="text-[10px] text-[#64748B]">${s.team || ''}</div>
                  </td>
                  <td class="px-3 py-3 text-center font-medium">${s.overs_formatted || formatOvers(s.legal_balls)}</td>
                  <td class="px-3 py-3 text-center text-[#64748B]">${s.maidens}</td>
                  <td class="px-3 py-3 text-center font-medium">${s.bowler_runs}</td>
                  <td class="px-3 py-3 text-center font-black text-[#14213D] text-sm">${s.wickets}</td>
                  <td class="px-3 py-3 text-right font-medium">${formatEconomy(s.economy)}</td>
                  <td class="px-3 py-3 text-center text-[#14213D] font-medium">${s.dot_balls}</td>
                  <td class="px-3 py-3 text-right font-black text-[#14213D] text-sm">${formatBCS(s.total_bcs)}</td>
                  <td class="px-3 py-3 text-right font-bold ${s.total_bwpa >= 0 ? 'text-emerald-600' : 'text-rose-600'}">
                    ${formatBWPA(s.total_bwpa)}
                  </td>
                  <td class="px-3 py-3 text-right text-[#14213D] font-medium">${formatBCS(s.total_erp)}</td>
                  <td class="px-3 py-3 text-center text-[#64748B]">${s.mean_leverage ? s.mean_leverage.toFixed(2) + 'x' : '1.00x'}</td>
                  <td class="px-3 py-3 text-right font-mono font-bold ${ps && ps.total_rpe >= 0 ? 'text-[#14213D]' : 'text-rose-600'}">
                    ${ps && ps.total_rpe !== null && ps.total_rpe !== undefined ? `${ps.total_rpe >= 0 ? '+' : ''}${ps.total_rpe.toFixed(2)}` : '—'}
                  </td>
                  <td class="px-3 py-3 text-right font-sans">
                    ${pcsVal !== null && pcsVal !== undefined ? `
                      <span class="inline-flex items-center px-2 py-0.5 rounded font-black text-xs ${getPCSBadgeClass(pcsVal)}">
                        ${formatPCS(pcsVal)}
                      </span>
                    ` : '<span class="text-[#94A3B8]">—</span>'}
                  </td>
                  <td class="px-4 py-3 text-center font-sans">
                    <button data-spell-id="${s.spell_id}" data-bowler-name="${s.bowler_name}" class="view-deliveries-btn px-2.5 py-1 text-[11px] font-bold text-[#BE185D] bg-[#FCE7F3] hover:bg-[#FBCFE8] rounded-md border border-[#FBCFE8] transition-colors">
                      Balls (${s.legal_balls}) &darr;
                    </button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// -------------------------------------------------------------
// 3. DELIVERY LEVEL TRANSITION EXPLORER (BCM + PCS Telemetry)
// -------------------------------------------------------------
async function loadAndRenderDeliveries(container, spellId, bowlerName) {
  const viewer = container.querySelector('#delivery-viewer-section');
  const title = container.querySelector('#delivery-viewer-title');
  const subtitle = container.querySelector('#delivery-viewer-subtitle');
  const tableContainer = container.querySelector('#delivery-table-container');

  if (!viewer || !tableContainer) return;

  viewer.classList.remove('hidden');
  title.textContent = `${bowlerName} - Ball-by-Ball Spell Analysis (BCM + PCS)`;
  subtitle.textContent = `Detailed delivery transitions for Spell ID: ${spellId}`;
  tableContainer.innerHTML = renderLoadingSkeleton('table');

  viewer.scrollIntoView({ behavior: 'smooth' });

  const closeBtn = container.querySelector('#close-delivery-viewer');
  if (closeBtn) {
    closeBtn.onclick = () => viewer.classList.add('hidden');
  }

  try {
    const [bcmDelivRes, pcsDelivRes] = await Promise.all([
      bowlingApiService.getSpellDeliveries(spellId),
      pcsApiService.getSpellDeliveries(spellId).then((r) => r.data).catch((err) => {
        console.warn('[MatchAnalysis] PCS deliveries warning:', err);
        return null;
      }),
    ]);

    if (!bcmDelivRes || !bcmDelivRes.success || !bcmDelivRes.data) {
      throw new Error(bcmDelivRes?.error?.message || 'Failed to fetch spell deliveries');
    }

    const { deliveries } = bcmDelivRes.data;

    // Create PCS delivery lookup by delivery_id or over.ball
    const pcsDelivMap = {};
    const pcsDeliveries = pcsDelivRes?.deliveries || pcsDelivRes?.delivery_timeline || [];
    pcsDeliveries.forEach((pd) => {
      const key = `${pd.overid}_${pd.over_ball_num}`;
      pcsDelivMap[key] = pd;
    });

    // Build Sequential Multi-Wicket State Transition Panel (Section 10)
    const wicketEvents = deliveries
      .map((d) => {
        const pd = pcsDelivMap[`${d.overid}_${d.over_ball_num}`] || {};
        const isAnyWkt = Boolean(d.is_wicket_event || d.is_bowler_wkt || pd.is_wicket);
        const isBowlerWkt = Boolean(d.is_bowler_wkt || pd.is_bowler_wkt);
        return isAnyWkt ? { d, pd, isBowlerWkt } : null;
      })
      .filter(Boolean);

    let sequentialPanelHtml = '';
    if (wicketEvents.length > 0) {
      let stateIdx = 0;
      const chainItems = [];
      wicketEvents.forEach((ev, idx) => {
        const sBefore = `${ev.d.score_before}/${ev.d.wickets_lost_before}`;
        const sAfter = `${ev.d.score_before + (ev.d.bowler_runs || 0)}/${ev.d.wickets_lost_before + 1}`;
        const swiTxt = ev.pd.swi !== undefined ? `+${Number(ev.pd.swi).toFixed(2)} SWI` : '';
        const rpeTxt = ev.pd.rpe !== undefined ? `${ev.pd.rpe >= 0 ? '+' : ''}${Number(ev.pd.rpe).toFixed(2)} RPE` : '';
        if (idx === 0) {
          chainItems.push(`
            <div class="px-2.5 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-[11px] font-mono">
              <div class="text-[9px] font-bold uppercase text-slate-500">S${stateIdx}</div>
              <div class="font-black text-slate-800">${sBefore}</div>
            </div>
          `);
        }
        stateIdx += 1;
        chainItems.push(`
          <span class="text-[#64748B] font-black">&rarr;</span>
          <div class="px-2.5 py-1.5 rounded-lg border text-[11px] ${ev.isBowlerWkt ? 'bg-[#E8EEF8] border-[#CBD5E1] text-[#14213D]' : 'bg-amber-50 border-amber-200 text-amber-900'}">
            <div class="font-bold">${ev.isBowlerWkt ? `Wicket ${idx + 1} (${ev.d.dismissal_type || 'Out'})` : `Run-Out (Team Event)`} &bull; Ov ${ev.d.overid}.${ev.d.over_ball_num}</div>
            <div class="text-[10px] font-mono">${ev.isBowlerWkt ? `${swiTxt} | ${rpeTxt}` : 'No individual bowler wicket credit'}</div>
          </div>
          <span class="text-[#64748B] font-black">&rarr;</span>
          <div class="px-2.5 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] font-mono">
            <div class="text-[9px] font-bold uppercase text-[#64748B]">S${stateIdx}</div>
            <div class="font-black text-[#14213D]">${sAfter}</div>
          </div>
        `);
      });

      sequentialPanelHtml = `
        <div class="mb-4 p-4 rounded-xl bg-white border border-[#CBD5E1] shadow-xs space-y-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h4 class="text-xs font-black uppercase tracking-wider text-[#14213D]">
              Sequential Wicket State Transitions (${wicketEvents.length} Dismissal Event${wicketEvents.length > 1 ? 's' : ''})
            </h4>
            <span class="text-[11px] text-[#64748B]">Incremental bowler SWI credit per transition &bull; Run-outs excluded from individual credit</span>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            ${chainItems.join('')}
          </div>
        </div>
      `;
    }

    tableContainer.innerHTML = `
      ${sequentialPanelHtml}
      <div class="card-base bg-white rounded-xl border border-[#E2E8F0] shadow-xs overflow-hidden">
        <div class="table-wrapper" tabindex="0" role="region" aria-label="Ball-by-Ball Delivery Transitions">
          <table class="text-left text-xs text-[#1E293B]">
            <thead class="table-navy-head">
              <tr>
                <th scope="col" class="px-3 py-2.5 text-center">Over.Ball</th>
                <th scope="col" class="px-3 py-2.5">Phase</th>
                <th scope="col" class="px-4 py-2.5">Striker</th>
                <th scope="col" class="px-3 py-2.5 text-center">Score</th>
                <th scope="col" class="px-3 py-2.5 text-center">Runs</th>
                <th scope="col" class="px-3 py-2.5 text-center">Outcome</th>
                <th scope="col" class="px-3 py-2.5 text-right text-[#F9A8D4] font-bold">BCS</th>
                <th scope="col" class="px-3 py-2.5 text-right font-medium">bWPA</th>
                <th scope="col" class="px-3 py-2.5 text-right">ERP</th>
                <th scope="col" class="px-3 py-2.5 text-center font-mono">Lev</th>
                <th scope="col" class="px-3 py-2.5 text-center font-mono">PTI</th>
                <th scope="col" class="px-3 py-2.5 text-center font-mono">SWI</th>
                <th scope="col" class="px-3 py-2.5 text-right font-mono">RPE</th>
                <th scope="col" class="px-3 py-2.5 text-right font-mono font-bold text-[#F9A8D4]">PCS</th>
                <th scope="col" class="px-3 py-2.5 text-center">Explain</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#E2E8F0] font-mono text-[11px] tabular-nums">
              ${deliveries.map((d, idx) => {
                const pdKey = `${d.overid}_${d.over_ball_num}`;
                const pd = pcsDelivMap[pdKey] || {};

                return `
                  <tr class="hover:bg-[#FCE7F3]/25 transition-colors ${d.is_wicket_event ? 'bg-amber-50/50' : ''}">
                    <td class="px-3 py-2 text-center font-bold text-[#14213D]">${d.overid}.${d.over_ball_num}</td>
                    <td class="px-3 py-2 font-sans font-medium text-[#64748B]">${d.innings_phase}</td>
                    <td class="px-4 py-2 font-sans font-medium text-[#1E293B]">${d.striker_name}</td>
                    <td class="px-3 py-2 text-center text-[#64748B]">${d.score_before}/${d.wickets_lost_before}</td>
                    <td class="px-3 py-2 text-center font-bold text-[#14213D]">${d.bowler_runs}</td>
                    <td class="px-3 py-2 text-center font-sans">
                      ${d.is_bowler_wkt ? `
                        <span class="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800">
                          WICKET (${d.dismissal_type || 'out'})
                        </span>
                      ` : (d.is_wicket_event || pd.is_wicket) ? `
                        <span class="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300" title="Team-state dismissal without individual bowler wicket credit">
                          RUN OUT (Team Event)
                        </span>
                      ` : d.is_dot_ball ? `
                        <span class="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#E8EEF8] text-[#14213D]">
                          DOT
                        </span>
                      ` : d.is_boundary ? `
                        <span class="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-800">
                          BOUNDARY (${d.bowler_runs})
                        </span>
                      ` : `
                        <span class="text-[#64748B]">${d.bowler_runs}r</span>
                      `}
                    </td>
                    <td class="px-3 py-2 text-right font-black text-[#14213D]">${formatBCS(d.bcs)}</td>
                    <td class="px-3 py-2 text-right font-medium ${d.bwpa >= 0 ? 'text-emerald-600' : 'text-rose-600'}">
                      ${formatBWPA(d.bwpa)}
                    </td>
                    <td class="px-3 py-2 text-right text-[#334155]">${formatBCS(d.erp)}</td>
                    <td class="px-3 py-2 text-center text-[#64748B]">${d.leverage ? d.leverage.toFixed(2) + 'x' : '1.00x'}</td>
                    <td class="px-3 py-2 text-center font-bold text-[#334155]">${pd.pti !== undefined ? pd.pti.toFixed(2) : '—'}</td>
                    <td class="px-3 py-2 text-center font-bold ${pd.swi > 0 ? 'text-emerald-600' : 'text-[#94A3B8]'}">${pd.swi !== undefined ? pd.swi.toFixed(1) : '—'}</td>
                    <td class="px-3 py-2 text-right ${pd.rpe >= 0 ? 'text-[#14213D] font-bold' : 'text-rose-600'}">${pd.rpe !== undefined ? (pd.rpe >= 0 ? '+' : '') + pd.rpe.toFixed(2) : '—'}</td>
                    <td class="px-3 py-2 text-right font-black text-[#14213D]">${pd.pcs_delivery !== undefined ? formatPCS(pd.pcs_delivery) : '—'}</td>
                    <td class="px-3 py-2 text-center font-sans">
                      <button class="explain-ball-btn text-[10px] font-bold text-[#BE185D] hover:underline" data-idx="${idx}">
                        Info
                      </button>
                    </td>
                  </tr>
                  <!-- Expandable row explanation -->
                  <tr id="ball-explain-${idx}" class="hidden bg-[#F8FAFC] font-sans text-xs">
                    <td colspan="15" class="p-3 border-t border-[#E2E8F0]">
                      <div class="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-[#334155]">
                        <div class="p-2 bg-white rounded border border-[#E2E8F0]">
                          <span class="text-[10px] font-bold uppercase text-[#64748B] block">Runs Prevention (BCM)</span>
                          <div><strong>Exp Runs:</strong> ${d.exp_bowler_runs ? d.exp_bowler_runs.toFixed(2) : '0.00'}</div>
                          <div><strong>Wicket Value (V_wkt):</strong> ${d.V_wkt ? d.V_wkt.toFixed(2) : '0.00'} runs</div>
                          <div><strong>bWPA:</strong> ${(d.delta_wp_bowl * 100).toFixed(2)}% win swing</div>
                        </div>

                        <div class="p-2 bg-white rounded border border-[#E2E8F0]">
                          <span class="text-[10px] font-bold uppercase text-[#14213D] block">Threat &amp; Containment (PCS)</span>
                          <div><strong>PTI (Partnership Threat):</strong> ${pd.pti !== undefined ? pd.pti.toFixed(2) : '—'}</div>
                          <div><strong>DCI (Dangerous Containment):</strong> ${pd.dci !== undefined ? pd.dci.toFixed(2) : '—'}</div>
                          <div><strong>Suppression (Sup):</strong> ${pd.sup !== undefined ? pd.sup.toFixed(2) : '—'}</div>
                        </div>

                        <div class="p-2 bg-white rounded border border-[#E2E8F0]">
                          <span class="text-[10px] font-bold uppercase text-rose-600 block">Wicket &amp; Leakage (PCS)</span>
                          <div><strong>SWI (Situational Wicket):</strong> ${pd.swi !== undefined ? pd.swi.toFixed(2) : '0.00'}</div>
                          <div><strong>Leakage:</strong> ${pd.leakage !== undefined ? pd.leakage.toFixed(2) : '0.00'}</div>
                          <div><strong>Net RPE:</strong> ${pd.rpe !== undefined ? (pd.rpe >= 0 ? '+' : '') + pd.rpe.toFixed(2) : '0.00'} runs</div>
                          ${pd.sequential_event_note ? `<div class="mt-1 text-[10px] font-semibold text-[#14213D]">${pd.sequential_event_note}</div>` : ''}
                        </div>

                        <div class="p-2 bg-white rounded border border-[#E2E8F0]">
                          <span class="text-[10px] font-bold uppercase text-[#64748B] block">Match Situation</span>
                          <div><strong>Balls Left:</strong> ${d.legal_balls_remaining_before}</div>
                          <div><strong>Score:</strong> ${d.score_before}/${d.wickets_lost_before}</div>
                          <div><strong>Leverage:</strong> ${d.leverage ? d.leverage.toFixed(2) : '1.00'}x</div>
                        </div>

                        <div class="p-2 bg-white rounded border border-[#E2E8F0]">
                          <span class="text-[10px] font-bold uppercase text-[#14213D] block">Delivery Pressure Impact</span>
                          <div class="text-sm font-black text-[#14213D]">${pd.pcs_delivery !== undefined ? formatPCS(pd.pcs_delivery) : '—'}</div>
                          <span class="text-[10px] ${pd.pcs_delivery > 50 ? 'text-emerald-700' : pd.pcs_delivery < 50 ? 'text-rose-700' : 'text-[#64748B]'}">
                            ${pd.pcs_delivery > 50 ? 'Generated net pressure' : pd.pcs_delivery < 50 ? 'Relieved pressure (leakage)' : 'Neutral baseline ball'}
                          </span>
                        </div>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    // Attach row expand listeners
    tableContainer.querySelectorAll('.explain-ball-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = btn.getAttribute('data-idx');
        const row = tableContainer.querySelector(`#ball-explain-${idx}`);
        if (row) row.classList.toggle('hidden');
      });
    });

  } catch (error) {
    tableContainer.innerHTML = renderErrorState({
      title: 'Unable to load deliveries',
      message: error.message || 'An error occurred while loading deliveries for this spell.',
      onRetry: `window.location.reload()`,
    });
  }
}
