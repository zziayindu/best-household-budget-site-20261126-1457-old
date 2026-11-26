// HomeLedger charts: small SVG/HTML charts drawn from live numbers, no
// library, no network. Both functions return plain strings the views drop
// into the page.

import { CATEGORY_COLORS } from './data.js';

// A donut of spending by category. `parts` is [{ category, spent }] in
// display order. Segments are SVG circles with dash arrays, so the chart is
// crisp at any size and costs nothing to load.
export function donutChart(parts, size = 220) {
  const total = parts.reduce((sum, p) => sum + p.spent, 0);
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const cx = size / 2;
  const cy = size / 2;
  let offset = 0;
  const segments = parts
    .filter((p) => p.spent > 0)
    .map((p) => {
      const frac = total > 0 ? p.spent / total : 0;
      const length = frac * circumference;
      const dash = length.toFixed(2) + ' ' + (circumference - length).toFixed(2);
      const rotate = (offset / circumference) * 360 - 90;
      offset += length;
      return (
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + radius + '" fill="none" ' +
        'stroke="' + CATEGORY_COLORS[p.category] + '" stroke-width="34" ' +
        'stroke-dasharray="' + dash + '" transform="rotate(' + rotate.toFixed(1) + ' ' + cx + ' ' + cy + ')" />'
      );
    })
    .join('');
  return (
    '<svg class="donut" viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size +
    '" role="img" aria-label="Spending by category, total $' + total.toLocaleString('en-US') + '">' +
    segments +
    '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" class="donut-total">$' +
    total.toLocaleString('en-US') + '</text>' +
    '<text x="' + cx + '" y="' + (cy + 20) + '" text-anchor="middle" class="donut-label">spent in Nov</text>' +
    '</svg>'
  );
}

// Grouped bars: for each month, an income bar and a spending bar side by
// side, with the values printed on top. Pure HTML, heights in percent.
export function monthBars(months) {
  const max = Math.max(...months.map((m) => Math.max(m.income, m.spending)), 1);
  const groups = months
    .map((m) => {
      const incomeH = Math.max(2, Math.round((m.income / max) * 100));
      const spendH = Math.max(2, Math.round((m.spending / max) * 100));
      return (
        '<div class="bar-group">' +
        '<div class="bars">' +
        '<div class="bar-col"><span class="bar-value">$' + m.income.toLocaleString('en-US') +
        '</span><div class="bar bar-income" style="height:' + incomeH + '%"></div><span class="bar-kind">Income</span></div>' +
        '<div class="bar-col"><span class="bar-value">$' + m.spending.toLocaleString('en-US') +
        '</span><div class="bar bar-spending" style="height:' + spendH + '%"></div><span class="bar-kind">Spent</span></div>' +
        '</div>' +
        '<div class="bar-month">' + m.month + '</div>' +
        '</div>'
      );
    })
    .join('');
  return '<div class="bar-chart" role="img" aria-label="Income and spending, September to November 2026">' + groups + '</div>';
}
