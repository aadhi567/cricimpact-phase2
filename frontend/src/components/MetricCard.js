/**
 * CricImpact Phase 2 — MetricCard Reusable Component
 * Phase 1 structured KPI card architecture in Pink (#EC4899) + Dark Navy (#14213D).
 */

export function renderMetricCard({
  title,
  value,
  unit = '',
  subtitle = '',
  accent = 'navy', // 'navy' (or legacy 'blue'/'deep-blue'), 'pink', 'green', 'amber'
  icon = '',
  tooltip = '',
  badge = '',
}) {
  let borderClass = 'border-t-3 border-t-[#14213D]';
  let badgeClass = 'text-[#14213D] bg-[#E8EEF8] border border-[#CBD5E1]';
  let iconBgClass = 'bg-[#E8EEF8] text-[#14213D]';

  if (accent === 'pink') {
    borderClass = 'border-t-3 border-t-[#EC4899]';
    badgeClass = 'text-[#BE185D] bg-[#FCE7F3] border border-[#FBCFE8]';
    iconBgClass = 'bg-[#FCE7F3] text-[#EC4899]';
  } else if (accent === 'deep-blue' || accent === 'navy') {
    borderClass = 'border-t-3 border-t-[#14213D]';
    badgeClass = 'text-[#14213D] bg-[#E8EEF8] border border-[#CBD5E1]';
    iconBgClass = 'bg-[#E8EEF8] text-[#14213D]';
  } else if (accent === 'blue') {
    borderClass = 'border-t-3 border-t-[#1D2D50]';
    badgeClass = 'text-[#1D2D50] bg-[#E8EEF8] border border-[#CBD5E1]';
    iconBgClass = 'bg-[#E8EEF8] text-[#1D2D50]';
  } else if (accent === 'green') {
    borderClass = 'border-t-3 border-t-[#16A34A]';
    badgeClass = 'text-[#15803D] bg-[#DCFCE7] border border-[#BBF7D0]';
    iconBgClass = 'bg-[#DCFCE7] text-[#16A34A]';
  } else if (accent === 'amber') {
    borderClass = 'border-t-3 border-t-[#D97706]';
    badgeClass = 'text-[#B45309] bg-[#FEF3C7] border border-[#FDE68A]';
    iconBgClass = 'bg-[#FEF3C7] text-[#D97706]';
  }

  return `
    <div class="card-base p-4 bg-white border border-[#E2E8F0] rounded-xl shadow-xs hover:shadow-md transition ${borderClass} relative flex flex-col justify-between min-w-0 overflow-hidden">
      <div class="flex flex-wrap items-start justify-between gap-1.5 mb-2 min-w-0">
        <span class="text-[11px] font-bold uppercase tracking-wider text-[#64748B] flex items-center gap-1.5 min-w-0" title="${tooltip}">
          <span>${title}</span>
          ${tooltip ? `<svg class="w-3.5 h-3.5 text-[#94A3B8] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>` : ''}
        </span>
        <div class="flex items-center gap-1.5 max-w-full min-w-0">
          ${badge ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap max-w-full truncate ${badgeClass}">${badge}</span>` : ''}
          ${icon ? `<div class="w-7 h-7 rounded-lg ${iconBgClass} flex items-center justify-center shrink-0">${icon}</div>` : ''}
        </div>
      </div>

      <div class="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 my-0.5 min-w-0">
        <span class="text-xl xl:text-2xl font-black text-[#1E293B] tracking-tight tabular-nums">${value}</span>
        ${unit ? `<span class="text-xs font-semibold text-[#64748B]">${unit}</span>` : ''}
      </div>

      ${subtitle ? `<div class="text-[11px] text-[#64748B] mt-1.5 leading-snug">${subtitle}</div>` : ''}
    </div>
  `;
}
