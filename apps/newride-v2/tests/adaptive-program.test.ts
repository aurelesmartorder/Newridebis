import { test } from "node:test";
import assert from "node:assert/strict";
import { adaptiveProgram } from "../src/lib/adaptiveProgram.ts";
import { initialData, reducer, parseStoredData, type AppData, type Session } from "../src/lib/model.ts";
const data:AppData={...initialData,horses:[{id:"a",name:"A",breed:"",birthYear:null},{id:"b",name:"B",breed:"",birthYear:null}]};
const profile={goal:"rythme",sessionsPerWeek:2} as const;
const stopped:Session={id:"s",horseId:"a",horseName:"A",exerciseId:"rythme-au-pas",title:"Test",startedAt:1,elapsedMs:1,runningSince:null,status:"finished",outcome:"stop"};
test("unknown horse cannot receive a programme",()=>assert.equal(adaptiveProgram(data,"x",profile),null));
test("programme respects requested frequency",()=>assert.equal(adaptiveProgram(data,"a",profile)?.sessions.length,2));
test("stop prevents new planned sessions and does not affect another horse",()=>{
 const d={...data,sessions:[stopped]};
 assert.equal(adaptiveProgram(d,"a",profile)?.sessions.length,0);
 assert.equal(adaptiveProgram(d,"b",profile)?.sessions.length,2);
});
test("difficulty prevents automatic resumption",()=>assert.equal(adaptiveProgram({...data,sessions:[{...stopped,outcome:"repeat"}]},"a",profile)?.sessions.length,0));

test("horse goals persist through save and load without changing the other horse",()=>{
 const d=reducer(data,{type:"horse/coaching-goal",id:"a",profile});
 const restored=parseStoredData(JSON.stringify(d));
 assert.deepEqual(restored.horses[0].coachingGoal,profile);
 assert.equal(restored.horses[1].coachingGoal,undefined);
 assert.equal(parseStoredData(JSON.stringify(data)).horses[0].coachingGoal,undefined);
});
test("unknown horse cannot receive a saved profile",()=>{
 assert.equal(reducer(data,{type:"horse/coaching-goal",id:"missing",profile}),data);
});
test("corrupt profile does not silently overwrite previous local data",()=>{
 const d={...data,horses:[{...data.horses[0],coachingGoal:{goal:"unknown",sessionsPerWeek:5}}]};
 assert.throws(()=>parseStoredData(JSON.stringify(d)));
});
test("positive reports before a difficulty do not count as consecutive",()=>{
 const report=(id:string,startedAt:number,outcome:Session["outcome"]):Session=>({...stopped,id,startedAt,outcome});
 const d={...data,sessions:[report("1",1,"comfortable"),report("2",2,"repeat"),report("3",3,"comfortable")]};
 const plan=adaptiveProgram(d,"a",profile);
 assert.equal(plan?.comfortable,2);
 assert.equal(plan?.streak,1);
 assert.equal(plan?.phase,"observe");
});
test("an active session prevents additional scheduling",()=>{
 const d:AppData={...data,sessions:[{...stopped,status:"active",outcome:undefined}]};
 assert.equal(adaptiveProgram(d,"a",profile)?.sessions.length,0);
});
