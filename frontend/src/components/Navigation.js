/**
 * CricImpact Phase 2 — Integrated Navigation Component
 * Recreates Phase 1 sidebar hierarchy & active indicator geometry in Dark Navy Blue (#14213D) + Pink (#EC4899).
 */

export class Navigation {
  constructor(containerId = 'sidebar-container') {
    this.container = document.getElementById(containerId);
    this.currentHash = window.location.hash || '#/overview';
    this.isCollapsed = false;
  }

  render() {
    if (!this.container) return;

    this.container.innerHTML = `
      <aside id="main-sidebar" class="w-64 bg-[#14213D] border-r border-[#24355B] text-white min-h-screen h-full flex flex-col justify-between shadow-lg z-30 transition-all duration-200">
        <div class="flex flex-col flex-1 min-h-0">
          <!-- Brand Header Area (Phase 1 Sidebar.jsx Inspired) -->
          <div class="pt-4 pb-3.5 px-4 border-b border-[#24355B] bg-[#0E172B]/70">
            <div class="flex items-center justify-between gap-2 mb-2.5">
              <a href="#/overview" class="flex items-center gap-2 no-underline group">
                <div class="w-7 h-7 rounded-md bg-[#EC4899] text-white flex items-center justify-center font-black text-xs shrink-0 shadow-xs">
                  C2
                </div>
                <span class="nav-brand-text text-[10.5px] uppercase tracking-wider text-slate-300 font-semibold whitespace-nowrap">
                  Analytics Terminal
                </span>
              </a>
              <button
                type="button"
                id="sidebar-collapse-btn"
                class="hidden md:inline-flex p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-[#1D2D50] transition-colors cursor-pointer"
                title="Toggle sidebar width"
                aria-label="Toggle sidebar width"
                aria-expanded="true"
              >
                <svg aria-hidden="true" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7"/>
                </svg>
              </button>
            </div>

            <a href="#/overview" class="nav-brand-text block no-underline">
              <div class="text-[14px] font-bold text-white tracking-wider leading-tight whitespace-nowrap">
                CRICIMPACT
              </div>
              <div class="text-[14px] font-bold text-[#EC4899] tracking-wider leading-tight whitespace-nowrap">
                PHASE 2 ANALYTICS
              </div>
              <div class="text-[11px] text-slate-300 mt-1 font-normal leading-tight whitespace-nowrap">
                Contextual Batting &amp; Bowling
              </div>
            </a>
          </div>

          <!-- Navigation Links -->
          <nav class="flex-1 overflow-y-auto p-3 space-y-5 text-[13px] font-medium" id="nav-links-container" aria-label="Primary">
            <!-- MAIN -->
            <div>
              <div class="nav-section-header px-3 mb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">Main</div>
              <ul class="space-y-0.5 list-none p-0 m-0">
                <li>
                  <a href="#/overview" data-route="#/overview" class="nav-item relative flex items-center gap-3 px-3 py-2.5 rounded-md text-slate-200 hover:text-white hover:bg-[#1D2D50] transition-colors">
                    <span class="nav-active-bar hidden absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[#EC4899] rounded-r-full" aria-hidden="true"></span>
                    <svg aria-hidden="true" class="nav-icon w-[18px] h-[18px] text-slate-400 shrink-0 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
                    <span class="nav-label truncate">Overview</span>
                  </a>
                </li>
                <li>
                  <a href="#/pressure-reliability" data-route="#/pressure-reliability" class="nav-item relative flex items-center justify-between gap-2 px-3 py-2.5 rounded-md text-slate-200 hover:text-white hover:bg-[#1D2D50] transition-colors">
                    <span class="nav-active-bar hidden absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[#EC4899] rounded-r-full" aria-hidden="true"></span>
                    <span class="flex items-center gap-3 min-w-0">
                      <svg aria-hidden="true" class="nav-icon w-[18px] h-[18px] text-slate-400 shrink-0 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
                      <span class="nav-label truncate">Pressure Reliability</span>
                    </span>
                    <span class="nav-label px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#EC4899]/20 text-[#FCE7F3] border border-[#EC4899]/40 shrink-0">PRI</span>
                  </a>
                </li>
              </ul>
            </div>

            <!-- BATTING ANALYTICS -->
            <div>
              <div class="nav-section-header px-3 mb-1.5 flex items-center justify-between">
                <span class="text-[10px] font-bold uppercase tracking-widest text-slate-400">Batting Analytics</span>
                <span class="px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#1D2D50] text-[#E8EEF8] border border-[#2D4270]">HPP + HPC</span>
              </div>
              <ul class="space-y-0.5 list-none p-0 m-0">
                <li>
                  <a href="#/batting/dashboard" data-route="#/batting/dashboard" class="nav-item relative flex items-center gap-3 px-3 py-2.5 rounded-md text-slate-200 hover:text-white hover:bg-[#1D2D50] transition-colors">
                    <span class="nav-active-bar hidden absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[#EC4899] rounded-r-full" aria-hidden="true"></span>
                    <svg aria-hidden="true" class="nav-icon w-[18px] h-[18px] text-slate-400 shrink-0 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>
                    <span class="nav-label truncate">HPP Dashboard</span>
                  </a>
                </li>
                <li>
                  <a href="#/batting/explorer" data-route="#/batting/explorer" class="nav-item relative flex items-center gap-3 px-3 py-2.5 rounded-md text-slate-200 hover:text-white hover:bg-[#1D2D50] transition-colors">
                    <span class="nav-active-bar hidden absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[#EC4899] rounded-r-full" aria-hidden="true"></span>
                    <svg aria-hidden="true" class="nav-icon w-[18px] h-[18px] text-slate-400 shrink-0 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
                    <span class="nav-label truncate">HPP Explorer</span>
                  </a>
                </li>
                <li>
                  <a href="#/batting/players/Abhishek%20Sharma" data-route="#/batting/players" class="nav-item relative flex items-center gap-3 px-3 py-2.5 rounded-md text-slate-200 hover:text-white hover:bg-[#1D2D50] transition-colors">
                    <span class="nav-active-bar hidden absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[#EC4899] rounded-r-full" aria-hidden="true"></span>
                    <svg aria-hidden="true" class="nav-icon w-[18px] h-[18px] text-slate-400 shrink-0 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                    <span class="nav-label truncate">Batter Profiles</span>
                  </a>
                </li>
                <li>
                  <a href="#/batting/compare" data-route="#/batting/compare" class="nav-item relative flex items-center gap-3 px-3 py-2.5 rounded-md text-slate-200 hover:text-white hover:bg-[#1D2D50] transition-colors">
                    <span class="nav-active-bar hidden absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[#EC4899] rounded-r-full" aria-hidden="true"></span>
                    <svg aria-hidden="true" class="nav-icon w-[18px] h-[18px] text-slate-400 shrink-0 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"/></svg>
                    <span class="nav-label truncate">Batter Comparison</span>
                  </a>
                </li>
                <li>
                  <a href="#/batting/worm_graph" data-route="#/batting/worm_graph" class="nav-item relative flex items-center gap-3 px-3 py-2.5 rounded-md text-slate-200 hover:text-white hover:bg-[#1D2D50] transition-colors">
                    <span class="nav-active-bar hidden absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[#EC4899] rounded-r-full" aria-hidden="true"></span>
                    <svg aria-hidden="true" class="nav-icon w-[18px] h-[18px] text-slate-400 shrink-0 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"/></svg>
                    <span class="nav-label truncate">Match Worm Graph</span>
                  </a>
                </li>
              </ul>
            </div>

            <!-- BOWLING ANALYTICS -->
            <div>
              <div class="nav-section-header px-3 mb-1.5 flex items-center justify-between">
                <span class="text-[10px] font-bold uppercase tracking-widest text-slate-400">Bowling Analytics</span>
                <span class="px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#EC4899]/20 text-[#FCE7F3] border border-[#EC4899]/40">BCM + PCS</span>
              </div>
              <ul class="space-y-0.5 list-none p-0 m-0">
                <li>
                  <a href="#/bowling/dashboard" data-route="#/bowling/dashboard" class="nav-item relative flex items-center gap-3 px-3 py-2.5 rounded-md text-slate-200 hover:text-white hover:bg-[#1D2D50] transition-colors">
                    <span class="nav-active-bar hidden absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[#EC4899] rounded-r-full" aria-hidden="true"></span>
                    <svg aria-hidden="true" class="nav-icon w-[18px] h-[18px] text-slate-400 shrink-0 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"/></svg>
                    <span class="nav-label truncate">Bowling Dashboard</span>
                  </a>
                </li>
                <li>
                  <a href="#/bowling/leaderboard" data-route="#/bowling/leaderboard" class="nav-item relative flex items-center gap-3 px-3 py-2.5 rounded-md text-slate-200 hover:text-white hover:bg-[#1D2D50] transition-colors">
                    <span class="nav-active-bar hidden absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[#EC4899] rounded-r-full" aria-hidden="true"></span>
                    <svg aria-hidden="true" class="nav-icon w-[18px] h-[18px] text-slate-400 shrink-0 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"/></svg>
                    <span class="nav-label truncate">Bowling Leaderboard</span>
                  </a>
                </li>
                <li>
                  <a href="#/bowling/players/4722" data-route="#/bowling/players" class="nav-item relative flex items-center gap-3 px-3 py-2.5 rounded-md text-slate-200 hover:text-white hover:bg-[#1D2D50] transition-colors">
                    <span class="nav-active-bar hidden absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[#EC4899] rounded-r-full" aria-hidden="true"></span>
                    <svg aria-hidden="true" class="nav-icon w-[18px] h-[18px] text-slate-400 shrink-0 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                    <span class="nav-label truncate">Bowler Profiles</span>
                  </a>
                </li>
                <li>
                  <a href="#/bowling/compare" data-route="#/bowling/compare" class="nav-item relative flex items-center gap-3 px-3 py-2.5 rounded-md text-slate-200 hover:text-white hover:bg-[#1D2D50] transition-colors">
                    <span class="nav-active-bar hidden absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[#EC4899] rounded-r-full" aria-hidden="true"></span>
                    <svg aria-hidden="true" class="nav-icon w-[18px] h-[18px] text-slate-400 shrink-0 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"/></svg>
                    <span class="nav-label truncate">Bowler Comparison</span>
                  </a>
                </li>
                <li>
                  <a href="#/bowling/matches" data-route="#/bowling/matches" class="nav-item relative flex items-center gap-3 px-3 py-2.5 rounded-md text-slate-200 hover:text-white hover:bg-[#1D2D50] transition-colors">
                    <span class="nav-active-bar hidden absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[#EC4899] rounded-r-full" aria-hidden="true"></span>
                    <svg aria-hidden="true" class="nav-icon w-[18px] h-[18px] text-slate-400 shrink-0 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/></svg>
                    <span class="nav-label truncate">Match &amp; Spell Analysis</span>
                  </a>
                </li>
              </ul>
            </div>

            <!-- PLATFORM -->
            <div>
              <div class="nav-section-header px-3 mb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">Platform</div>
              <ul class="space-y-0.5 list-none p-0 m-0">
                <li>
                  <a href="#/settings" data-route="#/settings" class="nav-item relative flex items-center gap-3 px-3 py-2.5 rounded-md text-slate-200 hover:text-white hover:bg-[#1D2D50] transition-colors">
                    <span class="nav-active-bar hidden absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[#EC4899] rounded-r-full" aria-hidden="true"></span>
                    <svg aria-hidden="true" class="nav-icon w-[18px] h-[18px] text-slate-400 shrink-0 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                    <span class="nav-label truncate">System Settings &amp; Meta</span>
                  </a>
                </li>
              </ul>
            </div>
          </nav>
        </div>

        <!-- Footer / Model Attribution Status (Phase 1 Dark Navy Strip) -->
        <div class="p-3.5 border-t border-[#24355B] bg-[#0E172B]">
          <div class="flex items-center gap-2">
            <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
            <span class="nav-footer-text text-[11px] font-semibold text-white whitespace-nowrap">HPP + BCM + PCS + PRI</span>
          </div>
          <p class="nav-footer-text text-[10px] text-slate-400 mt-1 leading-tight">
            798 Matches &bull; 12,888 Batting Stints<br>190,575 Bowling Deliveries Live
          </p>
        </div>
      </aside>
    `;

    const collapseBtn = document.getElementById('sidebar-collapse-btn');
    const sidebarEl = document.getElementById('main-sidebar');
    if (collapseBtn && sidebarEl) {
      collapseBtn.addEventListener('click', () => {
        this.isCollapsed = !this.isCollapsed;
        sidebarEl.classList.toggle('sidebar-collapsed', this.isCollapsed);
        collapseBtn.setAttribute('aria-expanded', this.isCollapsed ? 'false' : 'true');
        const svg = collapseBtn.querySelector('svg');
        if (svg) svg.style.transform = this.isCollapsed ? 'rotate(180deg)' : '';
      });
    }

    this.updateActiveLink(window.location.hash || '#/overview');
  }

  updateActiveLink(hash) {
    this.currentHash = hash;
    const items = document.querySelectorAll('.nav-item');
    items.forEach((item) => {
      const routeAttr = item.getAttribute('data-route');
      const isMatch =
        hash.startsWith(routeAttr) ||
        (routeAttr === '#/batting/explorer' && hash.startsWith('#/batting/leaderboard')) ||
        (routeAttr === '#/batting/worm_graph' && hash.startsWith('#/batting/worm'));

      const bar = item.querySelector('.nav-active-bar');
      const icon = item.querySelector('.nav-icon');

      if (isMatch) {
        item.classList.add('bg-[#1D2D50]', 'text-white', 'font-semibold');
        item.classList.remove('text-slate-200');
        if (bar) bar.classList.remove('hidden');
        if (icon) {
          icon.classList.add('text-[#EC4899]');
          icon.classList.remove('text-slate-400');
        }
        item.setAttribute('aria-current', 'page');
      } else {
        item.classList.remove('bg-[#1D2D50]', 'text-white', 'font-semibold');
        item.classList.add('text-slate-200');
        if (bar) bar.classList.add('hidden');
        if (icon) {
          icon.classList.remove('text-[#EC4899]');
          icon.classList.add('text-slate-400');
        }
        item.removeAttribute('aria-current');
      }
    });
  }
}
