import { test } from "node:test";
import assert from "node:assert/strict";
import { adaptiveProgram } from "../src/lib/adaptiveProgram.ts";
import { initialData, type AppData, type Session } from "../src/lib/model.ts";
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
