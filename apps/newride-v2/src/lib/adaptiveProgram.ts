import { coachingGoals, type AppData, type CoachingGoal, type DuoGoal } from "./model.ts";
import { exercises } from "../content/exercises.ts";
export const goals = coachingGoals;
export type Goal = CoachingGoal;
export type { DuoGoal } from "./model.ts";
const exerciseIds: Record<Goal,string> = { rythme:"rythme-au-pas", transitions:"transitions-preparees", direction:"lignes-et-courbes" };
export function adaptiveProgram(data: AppData, horseId: string, profile: DuoGoal) {
  const horse = data.horses.find(h => h.id === horseId);
  if (!horse) return null;
  const history = data.sessions.filter(s => s.horseId === horseId && s.status === "finished").sort((a,b)=>(b.finishedAt ?? b.startedAt)-(a.finishedAt ?? a.startedAt));
  const last = history[0];
  const exercise = exercises.find(e=>e.id===exerciseIds[profile.goal]);
  if (!exercise) return null;
  const matching = [...new Map(history.filter(s=>s.exerciseId===exercise.id).map(s=>[s.id,s])).values()];
  const comfortable = matching.filter(s=>s.outcome==="comfortable").length;
  let streak=0;
  for (const session of matching) {
    if (session.outcome !== "comfortable") break;
    streak++;
  }
  const blocked = last?.outcome === "stop";
  const repeat = last?.outcome === "repeat";
  const hasActive = data.sessions.some(s=>s.status!=="finished");
  const recent = matching.slice(0,5).map(s=>({id:s.id, date:s.finishedAt??s.startedAt, outcome:s.outcome}));
  const phase = blocked ? "pause" : repeat ? "review" : streak>=2 ? "consolidate" : streak===1 ? "observe" : "start";
  return { horseName:horse.name, exercise, comfortable, streak, recent, blocked, repeat, hasActive, phase,
    sessions: blocked || repeat || hasActive ? [] : Array.from({length:profile.sessionsPerWeek},(_,i)=>({number:i+1, title:exercise.title, minutes:exercise.duration, focus:streak>=2?"Consolider le même critère sans augmenter la difficulté":i===0?"Observer le point de départ":"Répéter le même objectif dans les conditions habituelles"})),
    next:blocked?"Suspendre le programme et faire le point avec un enseignant ; avis vétérinaire si douleur ou irrégularité suspectée.":repeat?"Revoir la difficulté avec votre enseignant avant de reprendre le programme.":hasActive?"Terminez et renseignez le bilan de la séance en cours avant de planifier la suivante.":streak>=2?"Plusieurs retours positifs consécutifs : consolider avec votre enseignant.":streak===1?"Reprendre le même critère observable lors d’une autre séance.":"Noter un critère observable après chaque séance."
  };
}
