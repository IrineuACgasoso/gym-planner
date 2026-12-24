// Estatísticas de cardio preenchidas ao concluir o treino. Ficam em `exercise.cardio`:
//  - distance: { km, tempo, pace }   (tempo "h:mm:ss" ou "mm:ss"; pace "mm:ss" por km)
//  - rope:     { pulos }
//  - tennis:   { jogos: [{ adversario, sets: [{ eu, ele }] }] }
//  - swim:     { nados: [{ metros, estilo }] }

const TYPES = [
  [/corrida|esteira|biciclet|\bbike\b|\bremo\b|eliptico/, "distance"],
  [/pular corda|\bcorda\b/, "rope"],
  [/\btenis\b/, "tennis"],
  [/\bnatacao\b/, "swim"],
];

export function getCardioType(exercise) {
  if (!exercise.isCardio && exercise.grupo !== "Cardio") return null;
  const name = exercise.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  return TYPES.find(([pattern]) => pattern.test(name))?.[1] ?? null;
}

export const SWIM_STYLES = ["Crawl", "Costas", "Peito", "Borboleta", "Medley"];

export const newSwim = () => ({ metros: "", estilo: "" });
export const newSet = () => ({ eu: "", ele: "" });
export const newMatch = () => ({ adversario: "", sets: [newSet()] });

export const toNumber = value => parseFloat(String(value ?? "").replace(",", ".")) || 0;

// Máscara de tempo digitada da direita para a esquerda: 530 -> 5:30, 10530 -> 1:05:30
export function maskTime(raw) {
  const digits = raw.replace(/\D/g, "").replace(/^0+/, "").slice(0, 6);
  if (!digits) return "";
  const p = digits.padStart(3, "0");
  const minutes = p.slice(0, -2);
  const time = minutes.length > 2 ? `${minutes.slice(0, -2)}:${minutes.slice(-2)}` : minutes;
  return `${time}:${p.slice(-2)}`;
}

// Registros antigos podiam ter só um número, exibido como minutos.
export function parseTime(value) {
  if (!value) return 0;
  const parts = String(value).split(":").map(Number);
  if (parts.some(Number.isNaN)) return 0;
  return parts.length === 1 ? parts[0] * 60 : parts.reduce((total, n) => total * 60 + n, 0);
}

export function formatTime(seconds) {
  const s = Math.round(seconds);
  const pad = n => String(n).padStart(2, "0");
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h ? `${h}:${pad(m)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`;
}

export const formatMeters = meters => `${Number(meters).toLocaleString("pt-BR")} m`;

export function calcPace(cardio) {
  const km = toNumber(cardio?.km);
  const time = parseTime(cardio?.tempo);
  return km && time ? formatTime(time / km) : "";
}

// Remove campos vazios e completa o pace. Retorna null se nada foi preenchido.
export function cleanCardio(type, cardio) {
  if (type === "distance") {
    const clean = { km: cardio?.km || "", tempo: cardio?.tempo || "", pace: cardio?.pace || calcPace(cardio) };
    return clean.km || clean.tempo || clean.pace ? clean : null;
  }
  if (type === "rope") return cardio?.pulos ? { pulos: cardio.pulos } : null;
  if (type === "tennis") {
    const jogos = (cardio?.jogos || [])
      .map(j => ({ adversario: j.adversario.trim(), sets: j.sets.filter(s => s.eu !== "" && s.ele !== "") }))
      .filter(j => j.adversario || j.sets.length);
    return jogos.length ? { jogos } : null;
  }
  if (type === "swim") {
    const nados = (cardio?.nados || []).filter(n => Number(n.metros) || n.estilo);
    return nados.length ? { nados } : null;
  }
  return null;
}

// 1 = vitória, -1 = derrota, 0 = empate ou sem placar
export function matchResult(match) {
  return Math.sign(match.sets.reduce((total, s) => total + Math.sign(Number(s.eu) - Number(s.ele)), 0));
}

// Linhas de texto que descrevem um registro de cardio.
export function formatCardio(cardio) {
  if (!cardio) return [];
  if (cardio.jogos) {
    return cardio.jogos.map(j =>
      [`vs ${j.adversario || "?"}`, j.sets.map(s => `${s.eu}-${s.ele}`).join("  ")].filter(Boolean).join(" · "));
  }
  if (cardio.nados) {
    return cardio.nados.map(n => [n.estilo, Number(n.metros) > 0 && formatMeters(n.metros)].filter(Boolean).join(" · "));
  }
  if (cardio.pulos) return [`${Number(cardio.pulos).toLocaleString("pt-BR")} pulos`];
  const line = [
    cardio.km && `${cardio.km} km`,
    cardio.tempo && (String(cardio.tempo).includes(":") ? cardio.tempo : `${cardio.tempo} min`),
    cardio.pace && `${cardio.pace}/km`,
  ].filter(Boolean).join(" · ");
  return line ? [line] : [];
}
