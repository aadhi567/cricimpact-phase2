/**
 * CricImpact Phase 2 - Platform Settings & Architecture Reference
 * Stage B6: Integrated Batting & Bowling Analytics Frontend
 * 
 * Provides platform metadata, live backend health status, verified model parameters,
 * and design system documentation.
 */

import { bowlingApiService } from '../services/bowlingApiService.js';
import { priApiService } from '../services/priApiService.js';

export async function renderSettingsPage(container, params = {}) {
  container.innerHTML = `
    <div class="space-y-6 animate-fadeIn max-w-5xl">
      <!-- Header -->
      <section class="hero-navy rounded-2xl p-6 shadow-md">
        <div class="flex items-center space-x-2 text-[10px] font-black uppercase tracking-wider mb-1.5">
          <span class="px-2.5 py-0.5 rounded-full bg-[#EC4899] text-white">System Architecture &amp; Verification</span>
        </div>
        <h1 id="page-main-heading" tabindex="-1" class="text-2xl sm:text-3xl font-black text-white tracking-tight">Platform Settings &amp; Methodology</h1>
        <p class="text-[#E2E8F0] text-sm mt-1">
          CricImpact Phase 2 unified contribution platform configuration, API connectivity, and model parameters.
        </p>
      </section>

      <!-- Health & Connectivity Status -->
      <div class="card-base bg-white rounded-xl p-6 border border-[#E2E8F0] shadow-xs space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-base font-bold text-[#14213D] flex items-center space-x-2">
            <span id="health-indicator" class="w-3 h-3 rounded-full bg-amber-400 animate-pulse"></span>
            <span>API Connectivity Status</span>
          </h2>
          <button id="check-health-btn" class="btn-secondary text-xs px-3 py-1.5">
            Ping Backend
          </button>
        </div>

        <div id="health-details" class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[#64748B]">
          <div class="p-3 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0]">
            <div class="font-bold text-[#14213D]">Bowling API Service:</div>
            <div id="api-status-text" class="text-[#64748B] mt-1">Connecting...</div>
          </div>
          <div class="p-3 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0]">
            <div class="font-bold text-[#14213D]">Production Records:</div>
            <div class="text-[#1E293B] font-semibold mt-1">798 Matches &bull; 190,575 Deliveries</div>
          </div>
          <div class="p-3 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0]">
            <div class="font-bold text-[#14213D]">Protected Integrity:</div>
            <div class="text-emerald-600 font-bold mt-1">100% SHA-256 Verified</div>
          </div>
        </div>
      </div>

      <!-- Pressure Reliability Index (PRI) Metric Guide -->
      <section id="pri-metric-guide" class="card-base bg-white rounded-xl p-6 border border-[#CBD5E1] border-t-4 border-t-[#14213D] shadow-xs space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
          <div>
            <span class="text-[10px] font-black uppercase tracking-wider text-[#EC4899]">Metric Guide &bull; Stage PRI-3</span>
            <h2 class="text-lg font-black text-[#14213D] mt-0.5">Pressure Reliability Index (PRI) Explained</h2>
            <p class="text-xs text-[#64748B] mt-0.5">Simple, transparent definitions of how CricImpact identifies consistent performers under match pressure.</p>
          </div>
          <a href="#/pressure-reliability" class="btn-navy text-xs">
            Open Pressure Reliability &rarr;
          </a>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#1E293B]">
          <div class="p-4 rounded-xl bg-[#E8EEF8]/70 border border-[#CBD5E1] space-y-1.5">
            <div class="font-black text-[#14213D] text-sm">Batting PRI (T10)</div>
            <p class="leading-relaxed">
              Measures how consistently a batter produces <strong>positive HPC (HPC &gt; 0)</strong> in qualifying pressure innings.
              Neutral innings (HPC = 0) are never counted as positive, and Did Not Bat (DNB) appearances are strictly excluded.
            </p>
            <code class="block p-2 mt-2 bg-white rounded border border-[#CBD5E1] text-[#14213D] font-mono text-[11px]">
              Qualifying Innings (T10): mean_p &ge; 40 OR peak_p &ge; 60
            </code>
          </div>

          <div class="p-4 rounded-xl bg-[#FCE7F3]/70 border border-[#FBCFE8] space-y-1.5">
            <div class="font-black text-[#BE185D] text-sm">Bowling PRI (EXO_2)</div>
            <p class="leading-relaxed">
              Measures how consistently a bowler produces <strong>positive PCS (PCS &gt; 50)</strong> in qualifying pressure spells.
              Evaluated strictly before each over begins so bowlers who break a dangerous partnership early remain credited. Neutral spells (PCS = 50) are never counted as positive.
            </p>
            <code class="block p-2 mt-2 bg-white rounded border border-[#FBCFE8] text-[#BE185D] font-mono text-[11px]">
              Qualifying Spells (EXO_2): max_over_entry_pti &ge; 35 AND legal_balls &ge; 12
            </code>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div class="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
            <div class="font-black text-[#16A34A]">Positive Reliability %</div>
            <p class="text-[#64748B] leading-relaxed">
              Percentage of qualifying pressure opportunities where the player produced a strictly positive contribution (<code>Positive / Qualifying &times; 100</code>). Never shrunk or adjusted.
            </p>
          </div>
          <div class="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
            <div class="font-black text-[#14213D]">Pressure Quality</div>
            <p class="text-[#64748B] leading-relaxed">
              Average contribution magnitude within qualifying pressure opportunities (<strong>Average HPC</strong> for batters, <strong>Average PCS</strong> for bowlers).
            </p>
          </div>
          <div class="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
            <div class="font-black text-[#BE185D]">Min Pressure Innings / Spells</div>
            <p class="text-[#64748B] leading-relaxed">
              A custom whole-number filter controlled directly by you (enter <code>0</code> for no minimum, or any threshold like <code>12</code> or <code>18</code>) without changing any player's stats.
            </p>
          </div>
        </div>

        <!-- Important Distinction Callout -->
        <div class="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-1.5">
          <div class="font-black text-amber-900">Important Distinction: Consistency vs Contribution Quality vs Career Greatness</div>
          <ul class="list-disc list-inside space-y-1 text-amber-900/90 leading-relaxed">
            <li><strong>PRI does not measure total career greatness.</strong> It specifically identifies who consistently delivers in difficult match situations.</li>
            <li><strong>Reliability Rate and Pressure Quality are separate dimensions:</strong> a player with high reliability may produce steady, moderate contributions, while an explosive match-winner may have high average contribution quality with lower consistency.</li>
            <li><strong>No Shrinkage &amp; No Composite Score:</strong> PRI never blends reliability and quality into a single opaque number and never pulls small samples toward a prior.</li>
          </ul>
        </div>
      </section>

      <!-- Bowling Contribution Model (BCM) Specification -->
      <div class="card-base bg-white rounded-xl p-6 border border-[#E2E8F0] shadow-xs space-y-4">
        <div class="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
          <div>
            <h2 class="text-base font-bold text-[#14213D]">Bowling Contribution Model (BCM) Architecture C</h2>
            <p class="text-xs text-[#64748B]">Statistically validated production parameters implemented in Stage B4</p>
          </div>
          <span class="badge-navy">Verified</span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#1E293B]">
          <div class="p-4 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] space-y-2">
            <div class="font-bold text-[#14213D] text-sm">1. Core Delivery Equation</div>
            <code class="block p-2 bg-white rounded border border-[#E2E8F0] text-[#BE185D] font-mono text-[11px]">
              BCS = L_d &times; [ERP + WQM &times; V_wkt] + Dot_Adj + RRR_Adj
            </code>
            <ul class="list-disc list-inside space-y-1 text-[#64748B] text-[11px]">
              <li><strong>ERP:</strong> Expected Runs Prevented (baseline venue/state runs minus actual runs).</li>
              <li><strong>WQM:</strong> Wicket Quality Multiplier based on dismissed batter career &amp; recent threat.</li>
              <li><strong>V_wkt:</strong> Context-dependent wicket resource value (innings 1 par curve vs innings 2 chase).</li>
              <li><strong>L_d:</strong> Match leverage multiplier (Approach D: scaled delivery leverage).</li>
            </ul>
          </div>

          <div class="p-4 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] space-y-2">
            <div class="font-bold text-[#14213D] text-sm">2. Career Normalization (Bayes Shrinkage)</div>
            <code class="block p-2 bg-white rounded border border-[#E2E8F0] text-[#14213D] font-mono text-[11px]">
              BCS_shrunk = (B &times; BCS_rate + M0 &times; &mu;_prior) / (B + M0) &times; B
            </code>
            <ul class="list-disc list-inside space-y-1 text-[#64748B] text-[11px]">
              <li><strong>Prior M0:</strong> 48 balls (equivalent to 8 T20 overs).</li>
              <li><strong>Population Mean &mu;_prior:</strong> 0.00 runs/over neutral baseline.</li>
              <li><strong>Sample Size B:</strong> Bowler's total career legal balls bowled.</li>
              <li><strong>Total BCS vs Shrunk BCS:</strong> Preserved as distinct metrics in API and UI.</li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Visual Identity & Color Palette -->
      <div class="card-base bg-white rounded-xl p-6 border border-[#E2E8F0] shadow-xs space-y-4">
        <div>
          <h2 class="text-base font-bold text-[#14213D]">Visual Identity Design System: Pink + Dark Navy Blue</h2>
          <p class="text-xs text-[#64748B]">Accessible, high-contrast Phase 1 inspired palette calibrated for CricImpact Phase 2</p>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 text-center text-xs">
          <div class="p-3 rounded-xl border border-[#FBCFE8] bg-[#EC4899] text-white font-bold">
            <div>Primary Pink</div>
            <div class="font-mono text-[10px] mt-1">#EC4899</div>
          </div>
          <div class="p-3 rounded-xl border border-[#9D174D] bg-[#BE185D] text-white font-bold">
            <div>Deep Pink</div>
            <div class="font-mono text-[10px] mt-1">#BE185D</div>
          </div>
          <div class="p-3 rounded-xl border border-[#0E172B] bg-[#14213D] text-white font-bold">
            <div>Dark Navy</div>
            <div class="font-mono text-[10px] mt-1">#14213D</div>
          </div>
          <div class="p-3 rounded-xl border border-[#1D2D50] bg-[#1D2D50] text-white font-bold">
            <div>Deep Slate Navy</div>
            <div class="font-mono text-[10px] mt-1">#1D2D50</div>
          </div>
          <div class="p-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#1E293B] font-bold">
            <div>Light Slate BG</div>
            <div class="font-mono text-[10px] mt-1">#F8FAFC</div>
          </div>
          <div class="p-3 rounded-xl border border-[#CBD5E1] bg-white text-[#1E293B] font-bold">
            <div>Card Surface</div>
            <div class="font-mono text-[10px] mt-1">#FFFFFF</div>
          </div>
        </div>
      </div>
    </div>
  `;

  // Attach ping health handler
  const pingBtn = container.querySelector('#check-health-btn');
  const indicator = container.querySelector('#health-indicator');
  const statusText = container.querySelector('#api-status-text');

  async function checkHealth() {
    try {
      const [res, priRes] = await Promise.all([
        bowlingApiService.getDashboard(),
        priApiService.checkHealth().catch(() => null),
      ]);
      if (res && res.success) {
        indicator.className = 'w-3 h-3 rounded-full bg-emerald-500 shadow-sm';
        const priLabel = priRes?.service_initialized ? ` &bull; PRI (${priRes.artifacts_loaded}/10 artifacts) live` : '';
        statusText.innerHTML = `<span class="text-emerald-600 font-bold">Healthy &bull; ${res.data.total_matches} matches${priLabel}</span>`;
      } else {
        throw new Error('API reported unready state');
      }
    } catch (e) {
      indicator.className = 'w-3 h-3 rounded-full bg-rose-500';
      statusText.innerHTML = `<span class="text-rose-600 font-bold">Error: ${e.message}</span>`;
    }
  }

  if (pingBtn) {
    pingBtn.onclick = checkHealth;
  }
  checkHealth();

  if (params && params.section === 'pri-metric-guide') {
    const target = container.querySelector('#pri-metric-guide');
    if (target) {
      setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    }
  }
}
