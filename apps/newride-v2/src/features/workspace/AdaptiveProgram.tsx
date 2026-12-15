import { Link } from "react-router-dom";
import { useStore } from "../../app/Store";
import { adaptiveProgram, goals, type Goal, type DuoGoal } from "../../lib/adaptiveProgram";
const labels: Record<Goal,string> = {rythme:"Régularité au pas",transitions:"Transitions pas–arrêt",direction:"Direction et trajectoires"};
export function AdaptiveProgram(){
  const {data,dispatch,storageError}=useStore();
  const id=data.selectedHorseId;
  const profile:DuoGoal=data.horses.find(h=>h.id===id)?.coachingGoal ?? {goal:"rythme",sessionsPerWeek:2};
  const plan=adaptiveProgram(data,id,profile);
  function update(p:DuoGoal){dispatch({type:"horse/coaching-goal",id,profile:p});}
  return <section className="studio-panel">
    <span className="ride-kicker">ALI ADAPTIVE · PROTOTYPE</span>
    <h2>Mon programme personnalisé</h2>
    {!plan?<p>Ajoutez et sélectionnez un cheval dans votre écurie pour commencer.</p>:<>
      <p>Votre partenaire : <strong>{plan.horseName}</strong></p>
      <label>Mon objectif <select value={profile.goal} onChange={e=>update({...profile,goal:e.target.value as Goal})}>{goals.map(g=><option key={g} value={g}>{labels[g]}</option>)}</select></label>
      <label>Séances envisagées par semaine <select value={profile.sessionsPerWeek} onChange={e=>update({...profile,sessionsPerWeek:Number(e.target.value) as DuoGoal["sessionsPerWeek"]})}>{[1,2,3].map(n=><option key={n}>{n}</option>)}</select></label>
      <p>{plan.next}</p>
      <p>{plan.comfortable} bilan(s) positif(s) déclaré(s) sur cet exercice, dont {plan.streak} consécutif(s).</p>
      {plan.recent.length>0&&<div><h3>Mes derniers bilans</h3><ul>{plan.recent.map(b=><li key={b.id}>{new Date(b.date).toLocaleDateString("fr-FR")} — {b.outcome==="comfortable"?"À l’aise":b.outcome==="repeat"?"À reprendre":b.outcome==="stop"?"Interrompu":"Non renseigné"}</li>)}</ul></div>}
      {storageError&&<p role="alert">{storageError}</p>}
      {!plan.blocked&&!plan.repeat&&!plan.hasActive&&<><p>Prérequis : {plan.exercise.prerequisite}</p>{plan.sessions.map(s=><article className="program-day" key={s.number}><span>SÉANCE {s.number} · {s.minutes} MIN</span><h3>{s.title}</h3><p>{s.focus}</p><Link className="studio-text-link" to={`/live?exercice=${encodeURIComponent(plan.exercise.id)}`}>Préparer la séance</Link></article>)}<p>{plan.exercise.stop}</p></>}
      <small>Objectifs enregistrés dans ce navigateur uniquement, avec les données locales de votre écurie. Ils ne sont pas synchronisés avec votre compte. Sur un appareil partagé, ces données peuvent être visibles par les autres utilisateurs du même navigateur. Bilans déclaratifs, programme indicatif à valider avec un enseignant.</small>
    </>}
  </section>;
}
