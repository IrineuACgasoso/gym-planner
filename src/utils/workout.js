import { uid } from "./uid";
import { localDateStr } from "./date";

// Regras de treino, sem React nem Firebase.
//
// Treino (dentro da rotina): { id, title, exerciseIds: [exId], series: { [exId]: number } }
// Sessão em andamento:       { routineId, routineName, workoutId, workoutTitle, startedAt,
//                              exercises: [{ exId, name, grupo, isCardio, series, done, cardio? }] }

export const DEFAULT_SERIES = 3;
export const MAX_SERIES = 20;

const isCardio = exercise => exercise.grupo === "Cardio";

// Exercícios do treino, na ordem configurada, com suas séries (null para cardio).
// Ids de exercícios já excluídos do banco são ignorados.
export function getWorkoutExercises(workout, allExercises) {
  const byId = new Map(allExercises.map(e => [e.id, e]));
  return (workout.exerciseIds || [])
    .map(id => byId.get(id))
    .filter(Boolean)
    .map(e => ({ ...e, series: isCardio(e) ? null : workout.series?.[e.id] ?? DEFAULT_SERIES }));
}

export function createSession(routine, workout, allExercises) {
  return {
    routineId: routine.id,
    routineName: routine.name,
    workoutId: workout.id,
    workoutTitle: workout.title,
    startedAt: new Date().toISOString(),
    exercises: getWorkoutExercises(workout, allExercises).map(e => ({
      exId: e.id, name: e.name, grupo: e.grupo, isCardio: isCardio(e), series: e.series, done: false,
    })),
  };
}

export function toHistoryEntry(session) {
  const { startedAt, ...rest } = session;
  return { ...rest, id: uid("session"), date: localDateStr(startedAt), finishedAt: new Date().toISOString() };
}

// Treino pulado: entra no histórico só para a sequência avançar, não conta nas estatísticas.
export function createSkippedEntry(routine, workout) {
  return {
    id: uid("session"),
    routineId: routine.id,
    routineName: routine.name,
    workoutId: workout.id,
    workoutTitle: workout.title,
    date: localDateStr(),
    finishedAt: new Date().toISOString(),
    exercises: [],
    skipped: true,
  };
}

// Próximo da sequência: o treino seguinte ao último feito (ou pulado) nesta rotina,
// ignorando os que não têm exercícios.
export function getNextWorkout(routine, history, allExercises) {
  const workouts = routine?.workouts || [];
  const last = history
    .filter(h => h.routineId === routine?.id)
    .reduce((a, b) => (!a || new Date(b.finishedAt || b.date) > new Date(a.finishedAt || a.date) ? b : a), null);
  const lastIndex = workouts.findIndex(w => w.id === last?.workoutId);

  for (let step = 1; step <= workouts.length; step++) {
    const candidate = workouts[(lastIndex + step) % workouts.length];
    if (getWorkoutExercises(candidate, allExercises).length) return candidate;
  }
  return null;
}

// Registros antigos guardavam um array `sets` em vez do número `series`.
export function getSeriesCount(exercise) {
  return exercise.isCardio ? 0 : exercise.series ?? exercise.sets?.length ?? 0;
}

export function formatSeries(exercise) {
  const n = getSeriesCount(exercise);
  if (!n) return "";
  return `${n} série${n === 1 ? "" : "s"}`;
}
