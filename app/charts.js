// HomeLedger charts: small SVG charts drawn from the household's own data.
// No chart library is used, so the first load stays light.

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// A horizontal bar chart: rows of { label, value, display, color }.
export function barChart(rows, options = {}) {
  const width = options.width || 640;
  const rowHeight = options.rowHeight || 34;
  const labelWidth = options.labelWidth || 110;
  const valueWidth = options.valueWidth || 96;
  const height = rows.length * rowHeight + 8;
  const trackWidth = width - labelWidth - valueWidth;
  const max = Math.max(...rows.map((row) => row.value), 1);
  const bars = rows
    .map((row, index) => {
      const y = 8 + index * rowHeight;
      const barWidth = Math.max(2, (row.value / max) * trackWidth);
      const fill = row.color || "#1f4e79";
      return (
        `<text x="0" y="${y + 15}" class="chart-label">${escapeHtml(row.label)}</text>` +
        `<rect x="${labelWidth}" y="${y}" width="${barWidth}" height="20" rx="3" fill="${fill}"></rect>` +
        `<text x="${labelWidth + barWidth + 8}" y="${y + 15}" class="chart-value">${escapeHtml(row.display)}</text>`
      );
    })
    .join("");
  return (
    `<svg class="chart" viewBox="0 0 ${width} ${height}" width="100%" role="img" ` +
    `aria-label="${escapeHtml(options.ariaLabel || "Bar chart")}">` +
    bars +
    `</svg>`
  );
}

// A donut chart: segments of { label, value, display, color }.
// Each segment is a stroked circle arc; the hole in the middle carries the
// total, written in the legend beside it.
export function donutChart(segments, options = {}) {
  const size = 220;
  const radius = 80;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;
  const total = segments.reduce((sum, entry) => sum + entry.value, 0) || 1;
  let offset = 0;
  const arcs = segments
    .filter((entry) => entry.value > 0)
    .map((entry) => {
      const fraction = entry.value / total;
      const dash = fraction * circumference;
      const gap = circumference - dash;
      const arc =
        `<circle cx="${center}" cy="${center}" r="${radius}" fill="none" ` +
        `stroke="${entry.color}" stroke-width="34" ` +
        `stroke-dasharray="${dash.toFixed(2)} ${gap.toFixed(2)}" ` +
        `stroke-dashoffset="${(-offset).toFixed(2)}"></circle>`;
      offset += dash;
      return arc;
    })
    .join("");
  const legend = segments
    .filter((entry) => entry.value > 0)
    .map((entry) => {
      const share = Math.round((entry.value / total) * 100);
      return (
        `<li><span class="swatch" style="background:${entry.color}"></span>` +
        `${escapeHtml(entry.label)} — <b>${escapeHtml(entry.display)}</b> (${share}%)</li>`
      );
    })
    .join("");
  return (
    `<div class="donut-wrap">` +
    `<svg class="donut" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" ` +
    `aria-label="${escapeHtml(options.ariaLabel || "Donut chart")}">` +
    `<circle cx="${center}" cy="${center}" r="${radius}" fill="none" stroke="#eee7d6" stroke-width="34"></circle>` +
    arcs +
    `<text x="${center}" y="${center - 4}" text-anchor="middle" class="donut-total">${escapeHtml(options.totalLabel || "")}</text>` +
    `<text x="${center}" y="${center + 18}" text-anchor="middle" class="donut-caption">${escapeHtml(options.totalCaption || "")}</text>` +
    `</svg>` +
    `<ul class="donut-legend">${legend}</ul>` +
    `</div>`
  );
}
