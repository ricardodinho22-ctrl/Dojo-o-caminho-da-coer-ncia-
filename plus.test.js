import test from "node:test";
import assert from "node:assert/strict";
import { validateBackup } from "./backup.js";
import {
  emptyPlusData, normalizePlusData, commitPlusMutation, createRoutine, createWorkout,
  createPractice, createProject, toggleProjectTask, summarizePlus
} from "./plus.js";

test("Plus routines validate and preserve exercise targets", () => {
  const routine = createRoutine({name:"Treino inicial",exercises:[
    {name:"Flexão",sets:3,target:8,unit:"reps"},
    {name:"Prancha",sets:2,target:30,unit:"seconds"}
  ]});
  assert.equal(routine.exercises.length,2);
  assert.equal(routine.exercises[1].unit,"seconds");
  assert.throws(()=>createRoutine({name:"",exercises:[{name:"X",sets:2,target:5,unit:"reps"}]}),/Nome da rotina/);
  assert.throws(()=>createRoutine({name:"Sem exercícios",exercises:[]}),/ao menos um exercício/);
  assert.throws(()=>createRoutine({name:"Unidade inválida",exercises:[{name:"X",sets:2,target:5,unit:"meters"}]}),/Unidade/);
  assert.throws(()=>createRoutine({name:"Inválida",exercises:[{name:"X",sets:0,target:5,unit:"reps"}]}),/séries/);
});

test("workout logs accept only series from the selected routine", () => {
  const routine=createRoutine({name:"A",exercises:[{name:"Agachamento",sets:2,target:10,unit:"reps"}]});
  const log=createWorkout({routine,date:"2026-12-25",completed:[routine.exercises[0].id+":0"]});
  assert.equal(log.completed.length,1);
  assert.throws(()=>createWorkout({routine,date:"2026-12-25",completed:["unknown:0"]}),/não pertence/);
  assert.throws(()=>createWorkout({routine,date:"2026-02-30"}),/data inválidos/);
});

test("meditation, breathing and mantra practices validate duration and date", () => {
  for(const kind of ["meditation","breathing","mantra"]){
    const practice=createPractice({kind,minutes:5,date:"2026-12-25",note:"Atenção tranquila"});
    assert.equal(practice.kind,kind);
    assert.equal(practice.minutes,5);
  }
  assert.throws(()=>createPractice({kind:"breathing",minutes:0}),/duração/);
  assert.throws(()=>createPractice({kind:"unknown",minutes:5}),/Tipo ou data/);
});

test("projects create steps and toggle progress immutably", () => {
  const project=createProject({title:"Aprender repertório",tasks:["Escolher músicas","Praticar"]});
  const changed=toggleProjectTask(project,project.tasks[0].id);
  assert.equal(project.tasks[0].done,false);
  assert.equal(changed.tasks[0].done,true);
  assert.equal(changed.tasks[1].done,false);
  assert.throws(()=>toggleProjectTask(project,"missing"),/não encontrada/);
  assert.throws(()=>createProject({title:"Projeto",dueDate:"2026-02-30"}),/Prazo/);
});

test("Plus reports summarize only recorded activity in a bounded period", () => {
  const routine=createRoutine({name:"Treino",exercises:[{name:"Flexão",sets:2,target:10,unit:"reps"}]});
  const workout=createWorkout({routine,date:"2026-12-25",completed:[routine.exercises[0].id+":0",routine.exercises[0].id+":1"]});
  const practice=createPractice({kind:"meditation",minutes:8,date:"2026-12-25"});
  const project=createProject({title:"Projeto",tasks:["Etapa"]});
  const done=toggleProjectTask(project,project.tasks[0].id);
  const data=normalizePlusData({...emptyPlusData(),routines:[routine],workouts:[workout],practices:[practice],projects:[done]});
  const summary=summarizePlus(data,7,"2026-12-25");
  assert.equal(summary.workouts,1);
  assert.equal(summary.setsCompleted,2);
  assert.equal(summary.practiceMinutes,8);
  assert.equal(summary.activeProjects,1);
  assert.equal(summarizePlus(data,30,"2026-12-25").workouts,1);
  assert.equal(summarizePlus(data,90,"2026-12-25").practiceMinutes,8);
  assert.throws(()=>normalizePlusData({...emptyPlusData(),practices:[{id:"p",kind:"meditation",minutes:999,date:"2026-12-25"}]}),/Duração/);
});

test("backup v5 validates Plus records and retains legacy backups without Plus data", () => {
  const base = {
    formatVersion: 5,
    habits: [{ id: "h0", name: "Hábito", custom: false }],
    checks: {}, journal: [], goals: [], reviews: [],
    plusData: {
      version: 1,
      routines: [],
      workouts: [],
      practices: [{ id: "p1", kind: "meditation", minutes: 5, date: "2026-12-25", note: "" }],
      projects: []
    }
  };
  const restored = validateBackup(base);
  assert.equal(restored.plusData.practices[0].minutes, 5);
  const legacy = validateBackup({ ...base, formatVersion: 4, plusData: undefined });
  assert.deepEqual(legacy.plusData, emptyPlusData());
  assert.throws(() => validateBackup({
    ...base,
    plusData: { ...base.plusData, practices: [{ id: "bad", kind: "meditation", minutes: 0, date: "2026-12-25" }] }
  }), /Duração/);
});


test("Plus mutations roll back when local persistence fails", () => {
  const previous = emptyPlusData();
  previous.routines.push({id:"existing",name:"Rotina existente",exercises:[{id:"e1",name:"Flexão",sets:2,target:8,unit:"reps"}]});
  const state = { plusData: previous };
  const next = {...previous, practices:[{id:"p1",kind:"meditation",minutes:5,date:"2026-12-25",note:""}]};
  const saved = commitPlusMutation(state,next,()=>false);
  assert.equal(saved,false);
  assert.equal(state.plusData,previous);
  assert.equal(state.plusData.practices.length,0);
  assert.throws(()=>commitPlusMutation(state,next,()=>{throw new Error("storage failed");}),/storage failed/);
  assert.equal(state.plusData,previous);
  assert.equal(commitPlusMutation(state,next,()=>true),true);
  assert.equal(state.plusData.practices.length,1);
});
