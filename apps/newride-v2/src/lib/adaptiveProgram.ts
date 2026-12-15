import type { AppData } from "./model.ts";
import { exercises } from "../content/exercises.ts";
export const goals = ["rythme", "transitions", "direction"] as const;
export type Goal = typeof goals[number];
export type DuoGoal = { goal: Goal; sessionsPerWeek: 1 | 2 | 3 };
const exerciseIds: Record<Goal,string> = { rythme:"rythme-au-pas", transitions:"transitions-preparees", direction:"lignes-et-courbes" };
export function adaptiveProgram(data: AppData, horseId: string, profile: DuoGoal) {
  const horse = data.horses.find(h => h.id === horseId);
  if (!horse) return null;
  const history = data.sessions.filter(s => s.horseId === horseId && s.status === "finished").sort((a,b)=>(b.finishedAt ?? b.startedAt)-(a.finishedAt ?? a.startedAt));
  const last = history[0];
  const exercise = exercises.find(e=>e.id===exerciseIds[profile.goal]);
  if (!exercise) return null;
  const matching = history.filter(s=>s.exerciseId===exercise.id);
  const comfortable = [...new Set(matching.filter(s=>s.outcome==="comfortable").map(s=>s.id))].length;
  const blocked = last?.outcome === "stop";
  const repeat = last?.outcome === "repeat";
  return { horseName:horse.name, exercise, comfortable, blocked, repeat,
    sessions: blocked || repeat ? [] : Array.from({length:profile.sessionsPerWeek},(_,i)=>({number:i+1, title:exercise.title, minutes:exercise.duration, focus:i===0?"Observer le point de départ":"Consolider sans augmenter la difficulté"})),
    next:blocked?"Suspendre le programme et faire le point avec un enseignant ; avis vétérinaire si douleur ou irrégularité suspectée.":repeat?"Revoir la difficulté avec votre enseignant avant de reprendre le programme.":comfortable>=2?"Deux retours positifs ou plus : consolider avec votre enseignant.":"Noter un critère observable après chaque séance."
  };
}
