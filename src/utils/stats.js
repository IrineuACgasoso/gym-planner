import { calcPace, formatMeters, formatTime, matchResult, parseTime, toNumber } from "./cardio";
import { getSeriesCount } from "./workout";

// Agrupa o histórico por treino (rotina + treino), do mais feito para o menos feito.
// Usa os nomes atuais quando o treino ainda existe; senão, os do registro mais recente.
export function groupByWorkout(history, routines) {
  const groups = new Map();
  const sorted = [...history].sort((a, b) => b.date.localeCompare(a.date));

  sorted.forEach(session => {
    const key = `${session.routineId}|${session.workoutId}`;
    if (!groups.has(key)) {
      const routine = routines.find(r => r.id === session.routineId);
      const workout = routine?.workouts?.find(w => w.id === session.workoutId);
      groups.set(key, {
        key,
        title: workout?.title ?? session.workoutTitle,
        routineName: routine?.name ?? session.routineName,
        sessions: [],
      });
    }
    groups.get(key).sessions.push(session);
  });

  return [...groups.values()].sort((a, b) => b.sessions.length - a.sessions.length);
}

// Totais por exercício concluído nas sessões (que já vêm da mais recente para a mais antiga).
export function summarizeExercises(sessions) {
  const byId = new Map();
  sessions.forEach(session => session.exercises.filter(e => e.done).forEach(e => {
    const id = e.exId ?? e.name;
    if (!byId.has(id)) byId.set(id, { id, name: e.name, isCardio: !!e.isCardio, times: 0, series: 0, records: [] });
    const item = byId.get(id);
    item.times++;
    item.series += getSeriesCount(e);
    if (e.cardio) item.records.push({ date: session.date, cardio: e.cardio });
  }));
  return [...byId.values()].sort((a, b) => b.times - a.times);
}

// Resumo de cardio como pares [rótulo, valor].
export function summarizeCardio(records) {
  const all = records.map(r => r.cardio);
  const stats = [];

  const matches = all.flatMap(c => c.jogos || []);
  if (matches.length) {
    const results = matches.map(matchResult);
    stats.push(
      ["Jogos", matches.length],
      ["Vitórias", results.filter(r => r > 0).length],
      ["Derrotas", results.filter(r => r < 0).length],
    );
  }

  const jumps = all.map(c => Number(c.pulos) || 0).filter(Boolean);
  if (jumps.length) {
    stats.push(
      ["Total de pulos", sum(jumps).toLocaleString("pt-BR")],
      ["Recorde", Math.max(...jumps).toLocaleString("pt-BR")],
    );
  }

  const swims = all.flatMap(c => c.nados || []).filter(n => Number(n.metros));
  if (swims.length) {
    const byStyle = {};
    swims.forEach(n => { if (n.estilo) byStyle[n.estilo] = (byStyle[n.estilo] || 0) + Number(n.metros); });
    stats.push(
      ["Distância total", formatMeters(sum(swims.map(n => Number(n.metros))))],
      ...Object.entries(byStyle).sort((a, b) => b[1] - a[1]).map(([style, meters]) => [style, formatMeters(meters)]),
    );
  }

  const km = sum(all.map(c => toNumber(c.km)));
  const time = sum(all.map(c => parseTime(c.tempo)));
  const paces = all.map(c => parseTime(c.pace || calcPace(c))).filter(Boolean);
  if (km) stats.push(["Distância", `${km.toLocaleString("pt-BR", { maximumFractionDigits: 2 })} km`]);
  if (time) stats.push(["Duração", formatTime(time)]);
  if (paces.length) {
    // Média ponderada pela distância; sem km e tempo, média simples dos paces informados.
    const timed = all.filter(c => toNumber(c.km) && parseTime(c.tempo));
    const average = timed.length
      ? sum(timed.map(c => parseTime(c.tempo))) / sum(timed.map(c => toNumber(c.km)))
      : sum(paces) / paces.length;
    stats.push(["Pace médio", `${formatTime(average)}/km`], ["Melhor pace", `${formatTime(Math.min(...paces))}/km`]);
  }
  return stats;
}

const sum = list => list.reduce((a, b) => a + b, 0);
