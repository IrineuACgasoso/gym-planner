export function formatDateBR(str) {
  const [y, m, d] = str.split("-");
  return `${d}/${m}/${y}`;
}

// Data local no formato YYYY-MM-DD (toISOString usaria UTC e, à noite no Brasil, cairia no dia seguinte).
export function localDateStr(value = new Date()) {
  const d = new Date(value);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
