/**
 * CricImpact Phase 2 — Unified Platform Overview Page
 * Unites Batting and Bowling Analytics under the Pink + Blue design system,
 * featuring BCM (BCS, bWPA) and the independent PCS (Pressure Contribution Score) layer.
 */

import { APP_METADATA } from '../config/apiConfig.js';
import { pcsApiService } from '../services/pcsApiService.js';
import { formatNumber } from '../utils/formatting.js';

export class OverviewPage {
  constructor() {
    this.container = null;
  }

  async render(container) {
    this.container = container;
    const meta = APP_METADATA.CORPUS_SUMMARY;

    // Hydrate live PCS summary (Best Career PCS, Highest Pressure Spell, Positive Pressure Trend)
    let pcs = null;
    try {
      const res = await pcsApiService.getDashboard();
      pcs = res?.data || null;
    } catch (_) {
      pcs = null;
    }

    const bestCareer = pcs?.top_career_leaders?.[0];
    const bestSpell = pcs?.highest_spell_pcs;
    const posPct = pcs?.pcs_distribution?.positive_spells_pct;
    const bestCareerTxt = bestCareer ? `${bestCareer.bowler_name} (${bestCareer.pcs_career_shrunk.toFixed(2)})` : 'Jasprit Bumrah (64.14)';
    const bestSpellTxt = bestSpell ? `${bestSpell.pcs_spell.toFixed(2)} (${bestSpell.bowler_name})` : '98.02 Record';
    const posTrendTxt = posPct !== undefined ? `${posPct.toFixed(1)}% Spells > 50` : '50.00 Neutral';

    container.innerHTML = `
      <div class="space-y-6 animate-fade-in">
        <!-- Hero Header — Dark Navy #14213D with Pink #EC4899 Primary Accents -->
        <section class="hero-navy rounded-2xl p-6 md:p-8 shadow-md relative overflow-hidden">
          <div class="relative z-10 max-w-4xl">
            <div class="flex flex-wrap items-center gap-2 mb-3">
              <span class="px-2.5 py-1 text-[10px] font-black uppercase tracking-widest rounded-md bg-[#EC4899] text-white shadow-xs">
                CricImpact 2.0
              </span>
              <span class="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-md bg-white/10 text-[#F8FAFC] border border-white/15">
                Unified Contextual Analytics
              </span>
              <span class="text-xs text-[#CBD5E1] font-mono">
                ${meta.SEASONS} &bull; ${formatNumber(meta.MATCHES)} Standard T20 Matches
              </span>
            </div>

            <h1 id="page-main-heading" tabindex="-1" class="hero-title-fluid font-black text-white tracking-tight leading-tight">
              Cricket Performance Evaluated Beyond Conventional Scorecards.
            </h1>

            <p class="text-sm md:text-[15px] text-[#E2E8F0] mt-3 leading-relaxed max-w-3xl">
              CricImpact Phase 2 unifies independent, statistically validated contribution models for both
              <strong class="text-white">Batting (High-Pressure Player HPC)</strong> and <strong class="text-white">Bowling (BCM Runs/bWPA &amp; PCS Match Pressure)</strong>.
              Evaluate player value calibrated against match leverage, game context, and win probability swing.
            </p>

            <div class="flex flex-wrap items-center gap-3 mt-6">
              <a href="#/bowling/dashboard" class="btn-primary text-xs px-4 py-2.5 shadow-sm">
                Explore Bowling Analytics &rarr;
              </a>
              <a href="#/batting/dashboard" class="px-4 py-2.5 rounded-lg bg-white text-[#14213D] font-bold text-xs hover:bg-[#E8EEF8] shadow-xs transition">
                Explore Batting Analytics &rarr;
              </a>
              <a href="#/bowling/compare" class="px-4 py-2.5 rounded-lg bg-white/10 text-white border border-white/20 font-bold text-xs hover:bg-white/20 transition">
                Head-to-Head Comparison
              </a>
            </div>
          </div>
        </section>

        <!-- Three Pillars: Batting, Bowling Contribution (BCM), and Bowling Pressure (PCS) -->
        <section aria-label="Analytics Pillars" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <!-- Batting Pillar -->
          <div class="card-base p-6 bg-white border border-[#E2E8F0] border-t-4 border-t-[#14213D] rounded-xl shadow-xs hover:shadow-md transition flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-4">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-lg bg-[#E8EEF8] text-[#14213D] flex items-center justify-center font-black border border-[#CBD5E1]">
                    🏏
                  </div>
                  <div>
                    <h2 class="text-base font-black text-[#1E293B]">Batting Contribution</h2>
                    <span class="text-xs text-[#64748B]">High-Pressure Player (HPC)</span>
                  </div>
                </div>
                <span class="badge-navy">Stage 7C</span>
              </div>

              <p class="text-xs text-[#64748B] leading-relaxed mb-4">
                Evaluates batters based on Runs Above Expectation (RAE), pre-delivery match pressure (P&#x209C; &isin; [0, 100]),
                crisis recovery, and situational difficulty. DNB stints are strictly marked Not Batted and excluded from averages.
              </p>

              <div class="grid grid-cols-2 gap-3 text-xs py-3 border-y border-[#E2E8F0] my-4 tabular-nums">
                <div>
                  <span class="text-[10px] font-bold uppercase text-[#64748B] block">Evaluated Stints</span>
                  <span class="text-sm font-black text-[#1E293B]">12,888 Batted</span>
                </div>
                <div>
                  <span class="text-[10px] font-bold uppercase text-[#64748B] block">Unique Batters</span>
                  <span class="text-sm font-black text-[#14213D]">880 Players</span>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-2 pt-2">
              <a href="#/batting/dashboard" class="btn-navy text-xs text-center">HPP Dashboard</a>
              <a href="#/batting/explorer" class="btn-secondary text-xs text-center">HPP Explorer</a>
              <a href="#/batting/compare" class="btn-secondary text-xs text-center">Compare</a>
              <a href="#/batting/worm_graph" class="btn-secondary text-xs text-center">Worm Graph</a>
            </div>
          </div>

          <!-- Bowling Contribution Pillar (BCM) -->
          <div class="card-base p-6 bg-white border border-[#E2E8F0] border-t-4 border-t-[#EC4899] rounded-xl shadow-xs hover:shadow-md transition flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-4">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-lg bg-[#FCE7F3] text-[#BE185D] flex items-center justify-center font-black border border-[#FBCFE8]">
                    🎯
                  </div>
                  <div>
                    <h2 class="text-base font-black text-[#1E293B]">Bowling Contribution</h2>
                    <span class="text-xs text-[#64748B]">BCM Runs &amp; Win Prob</span>
                  </div>
                </div>
                <span class="badge-pink">Stage B5.1</span>
              </div>

              <p class="text-xs text-[#64748B] leading-relaxed mb-4">
                Evaluates Expected Runs Prevented (ERP), Wicket Quality Multipliers (WQM), and Bowler Win Probability Added (bWPA)
                across Powerplay, Middle, and Death overs.
              </p>

              <div class="grid grid-cols-2 gap-3 text-xs py-3 border-y border-[#E2E8F0] my-4 tabular-nums">
                <div>
                  <span class="text-[10px] font-bold uppercase text-[#64748B] block">All-Time Leader</span>
                  <span class="text-sm font-black text-[#BE185D]">Rashid Khan (+1,631)</span>
                </div>
                <div>
                  <span class="text-[10px] font-bold uppercase text-[#64748B] block">Spells Evaluated</span>
                  <span class="text-sm font-black text-[#1E293B]">9,482 Spells</span>
                </div>
              </div>
            </div>

            <div class="flex items-center gap-2 pt-2">
              <a href="#/bowling/dashboard" class="btn-pink text-xs flex-1 text-center">Bowling Dashboard</a>
              <a href="#/bowling/leaderboard" class="btn-secondary text-xs flex-1 text-center">BCM Leaderboard</a>
            </div>
          </div>

          <!-- Bowling Pressure Pillar (PCS) -->
          <div class="card-base p-6 bg-white border border-[#CBD5E1] border-t-4 border-t-[#14213D] rounded-xl shadow-xs hover:shadow-md transition flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-4">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-lg bg-[#14213D] text-[#EC4899] flex items-center justify-center font-black">
                    ⚡
                  </div>
                  <div>
                    <h2 class="text-base font-black text-[#1E293B]">Pressure Contribution</h2>
                    <span class="text-xs text-[#14213D] font-semibold">PCS Bipolar [0–100]</span>
                  </div>
                </div>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#14213D] text-white whitespace-nowrap shrink-0">
                  Stage B8 Live
                </span>
              </div>

              <p class="text-xs text-[#64748B] leading-relaxed mb-4">
                Independent layer quantifying match-context pressure generation. Measures dangerous stand containment (DCI),
                situational wickets (SWI), and suppression without volume tallying.
              </p>

              <div class="grid grid-cols-2 gap-3 text-xs py-3 border-y border-[#E2E8F0] my-4 tabular-nums">
                <div>
                  <span class="text-[10px] font-bold uppercase text-[#64748B] block">Best Career PCS</span>
                  <span class="text-sm font-black text-[#14213D]">${bestCareerTxt}</span>
                </div>
                <div>
                  <span class="text-[10px] font-bold uppercase text-[#64748B] block">Highest Pressure Spell</span>
                  <span class="text-sm font-black text-[#BE185D]">${bestSpellTxt}</span>
                </div>
                <div class="col-span-2 pt-1.5 border-t border-[#F1F5F9] flex items-center justify-between">
                  <span class="text-[10px] font-bold uppercase text-[#64748B]">Positive Pressure Trend</span>
                  <span class="text-xs font-black text-[#16A34A]">${posTrendTxt}</span>
                </div>
              </div>
            </div>

            <div class="flex items-center gap-2 pt-2">
              <a href="#/bowling/dashboard" class="btn-navy text-xs flex-1 text-center">
                Pressure Telemetry
              </a>
              <a href="#/bowling/leaderboard" class="btn-secondary text-xs flex-1 text-center">
                PCS Rankings
              </a>
            </div>
          </div>
        </section>

        <!-- Three Complementary Dimensions of Bowling Analytics Callout -->
        <section class="card-base p-6 bg-white border border-[#E2E8F0] rounded-xl shadow-xs">
          <div class="flex items-center gap-2 mb-3">
            <span class="w-2.5 h-2.5 rounded-full bg-[#EC4899]"></span>
            <h3 class="text-sm font-black uppercase tracking-wider text-[#14213D]">
              The Three Complementary Dimensions of Bowling Analytics
            </h3>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div class="p-3.5 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0]">
              <span class="font-bold text-[#14213D] block mb-1">1. Run Prevention (BCS)</span>
              <p class="text-[#64748B] leading-relaxed">
                Evaluates runs saved above expectation calibrated against venue par, phase dynamics, and situational leverage.
              </p>
            </div>
            <div class="p-3.5 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0]">
              <span class="font-bold text-[#BE185D] block mb-1">2. Win Impact (bWPA)</span>
              <p class="text-[#64748B] leading-relaxed">
                Measures the net percentage swing in match win probability generated directly by the bowler's deliveries.
              </p>
            </div>
            <div class="p-3.5 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0]">
              <span class="font-bold text-[#14213D] block mb-1">3. Match-Context Pressure (PCS)</span>
              <p class="text-[#64748B] leading-relaxed">
                Evaluates continuous pressure dynamics, partnership suppression, and breakthrough wicket leverage on a 0–100 scale.
              </p>
            </div>
          </div>
        </section>

        <!-- Quick Launch Pad -->
        <section class="card-base p-6 bg-white border border-[#E2E8F0] rounded-xl shadow-xs">
          <h3 class="text-sm font-black uppercase tracking-wider text-[#14213D] mb-4">Analytics Quick Launchpad</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <a href="#/bowling/leaderboard" class="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#14213D] hover:bg-[#E8EEF8] transition block">
              <span class="font-bold text-[#1E293B] block mb-1">Bowling Leaderboard</span>
              <span class="text-[#64748B] text-[11px]">Rank 638 career bowlers across BCS, bWPA &amp; PCS</span>
            </a>
            <a href="#/bowling/compare" class="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#EC4899] hover:bg-[#FCE7F3]/50 transition block">
              <span class="font-bold text-[#1E293B] block mb-1">5-Bowler Comparison</span>
              <span class="text-[#64748B] text-[11px]">Side-by-side radar and phase comparison</span>
            </a>
            <a href="#/bowling/matches" class="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#14213D] hover:bg-[#E8EEF8] transition block">
              <span class="font-bold text-[#1E293B] block mb-1">Match &amp; Spell Analysis</span>
              <span class="text-[#64748B] text-[11px]">Explore 798 scorecards and delivery transitions</span>
            </a>
            <a href="#/batting/worm_graph" class="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#EC4899] hover:bg-[#FCE7F3]/50 transition block">
              <span class="font-bold text-[#1E293B] block mb-1">Win Probability Worm</span>
              <span class="text-[#64748B] text-[11px]">Live Win Probability swings per delivery</span>
            </a>
          </div>
        </section>
      </div>
    `;
  }
}

export function renderOverviewPage(container, params) {
  const page = new OverviewPage();
  return page.render(container, params);
}
