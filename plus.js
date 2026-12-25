// DOJO Plus — modelos locais e validação. Sem billing ou bloqueio comercial.
const record = value => value !== null && typeof value === "object" && !Array.isArray(value);
const text = (value, label, max, required = true) => {
  if (typeof value !== "string" || value.length > max || (required && !value.trim())) {
    throw new TypeError(label + " inválido.");
  }
  return value.trim();
};
const date = value => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y,m,d] = value.split("-").map(Number);
  const v = new Date(Date.UTC(y,m-1,d));
  return v.getUTCFullYear() === y && v.getUTCMonth() === m-1 && v.getUTCDate() === d;
};
const id = () => globalThis.crypto?.randomUUID?.() || "plus-" + Date.now().toString(36) + Math.random().toString(36).slice(2,8);

export function emptyPlusData() {
  return { version: 1, routines: [], workouts: [], practices: [], projects: [] };
}

export function normalizePlusData(input) {
  if (input === undefined || input === null) return emptyPlusData();
  if (!record(input) || ![1].includes(input.version)) throw new TypeError("Dados DOJO Plus incompatíveis.");
  const data = emptyPlusData();
  for (const key of ["routines","workouts","practices","projects"]) {
    if (input[key] !== undefined && !Array.isArray(input[key])) throw new TypeError("Lista Plus inválida: " + key);
    data[key] = (input[key] || []).map(item => ({...item}));
  }
  if (data.routines.length > 300 || data.workouts.length > 20000 || data.practices.length > 20000 || data.projects.length > 2000) {
    throw new TypeError("O histórico DOJO Plus ultrapassa o limite permitido.");
  }
  const routineIds = new Set();
  for (const routine of data.routines) {
    if (!record(routine) || typeof routine.id !== "string" || routineIds.has(routine.id)) throw new TypeError("Rotina inválida.");
    routineIds.add(routine.id);
    text(routine.name,"Nome da rotina",80);
    if (!Array.isArray(routine.exercises) || routine.exercises.length > 50) throw new TypeError("Exercícios da rotina inválidos.");
    for (const exercise of routine.exercises) {
      if (!record(exercise)) throw new TypeError("Exercício inválido.");
      text(exercise.id,"ID do exercício",120);
      text(exercise.name,"Nome do exercício",80);
      if (!Number.isInteger(exercise.sets) || exercise.sets < 1 || exercise.sets > 20) throw new TypeError("Número de séries inválido.");
      if (!Number.isInteger(exercise.target) || exercise.target < 1 || exercise.target > 1000) throw new TypeError("Meta do exercício inválida.");
      if (!["reps","seconds"].includes(exercise.unit)) throw new TypeError("Unidade do exercício inválida.");
    }
  }
  for (const workout of data.workouts) {
    if (!record(workout) || !date(workout.date) || typeof workout.routineId !== "string" || !Array.isArray(workout.completed)) throw new TypeError("Registro de treino inválido.");
    if (workout.completed.length > 1000 || workout.completed.some(value => typeof value !== "string")) throw new TypeError("Séries concluídas inválidas.");
  }
  for (const practice of data.practices) {
    if (!record(practice) || !date(practice.date) || !["meditation","breathing","mantra"].includes(practice.kind)) throw new TypeError("Prática mental inválida.");
    if (!Number.isInteger(practice.minutes) || practice.minutes < 1 || practice.minutes > 180) throw new TypeError("Duração da prática inválida.");
    text(practice.id,"ID da prática",120);
    text(practice.note || "","Nota da prática",500,false);
  }
  for (const project of data.projects) {
    if (!record(project) || typeof project.id !== "string") throw new TypeError("Projeto inválido.");
    text(project.title,"Título do projeto",100);
    text(project.intent || "","Intenção do projeto",500,false);
    if (project.dueDate && !date(project.dueDate)) throw new TypeError("Prazo do projeto inválido.");
    if (!Array.isArray(project.tasks) || project.tasks.length > 100) throw new TypeError("Etapas do projeto inválidas.");
    for (const task of project.tasks) {
      if (!record(task)) throw new TypeError("Etapa do projeto inválida.");
      text(task.id,"ID da etapa",120);
      text(task.title,"Etapa",160);
      if (typeof task.done !== "boolean") throw new TypeError("Estado da etapa inválido.");
    }
    if (typeof project.paused !== "boolean") project.paused = false;
  }
  return data;
}


// Apply a Plus mutation only when the local snapshot was persisted successfully.
// A failed write must never leave the in-memory state looking saved.
export function commitPlusMutation(state, nextData, persist) {
  if (!record(state) || typeof persist !== "function") {
    throw new TypeError("Operação de persistência Plus inválida.");
  }
  const previous = state.plusData;
  state.plusData = normalizePlusData(nextData);
  try {
    if (persist() !== true) {
      state.plusData = previous;
      return false;
    }
    return true;
  } catch (error) {
    state.plusData = previous;
    throw error;
  }
}

export function createRoutine({ name, exercises = [], now = new Date().toISOString() }) {
  const title = text(name,"Nome da rotina",80);
  if (!Array.isArray(exercises) || exercises.length > 50 || !exercises.length) throw new TypeError("Adicione ao menos um exercício.");
  const normalized = exercises.map((exercise,index) => ({
    id: exercise.id || id(),
    name: text(exercise.name,"Exercício " + (index+1),80),
    sets: Number(exercise.sets),
    target: Number(exercise.target),
    unit: exercise.unit || "reps"
  }));
  const routine = { id:id(), name:title, exercises:normalized, createdAt:now };
  return normalizePlusData({ ...emptyPlusData(), routines:[routine] }).routines[0];
}

export function createWorkout({ routine, date:workoutDate, completed = [], note = "" }) {
  if (!record(routine) || !date(workoutDate)) throw new TypeError("Treino ou data inválidos.");
  const allowed = routine.exercises.flatMap(exercise => Array.from({length:exercise.sets},(_,index)=>exercise.id+":"+index));
  if (!Array.isArray(completed) || completed.some(key=>!allowed.includes(key))) throw new TypeError("Série concluída não pertence à rotina.");
  return { id:id(), routineId:routine.id, routineName:routine.name, date:workoutDate, completed:[...new Set(completed)], note:text(note,"Observação",500,false) };
}

export function createPractice({ kind, minutes, note = "", date:practiceDate = new Date().toISOString().slice(0,10) }) {
  if (!["meditation","breathing","mantra"].includes(kind) || !date(practiceDate)) throw new TypeError("Tipo ou data de prática inválidos.");
  const duration = Number(minutes);
  if (!Number.isInteger(duration) || duration < 1 || duration > 180) throw new TypeError("Escolha uma duração entre 1 e 180 minutos.");
  return { id:id(), kind, minutes:duration, note:text(note,"Nota da prática",500,false), date:practiceDate };
}

export function createProject({ title, intent = "", dueDate = null, tasks = [] }) {
  const project = {
    id:id(), title:text(title,"Título do projeto",100), intent:text(intent,"Intenção",500,false),
    dueDate:dueDate || null, paused:false, createdAt:new Date().toISOString(),
    tasks:tasks.map(value=>({id:id(),title:text(value,"Etapa",160),done:false}))
  };
  if (project.dueDate && !date(project.dueDate)) throw new TypeError("Prazo do projeto inválido.");
  if (project.tasks.length > 100) throw new TypeError("O projeto ultrapassa 100 etapas.");
  return project;
}

export function toggleProjectTask(project, taskId) {
  if (!record(project) || !Array.isArray(project.tasks)) throw new TypeError("Projeto inválido.");
  let found = false;
  const tasks = project.tasks.map(task => {
    if (task.id !== taskId) return task;
    found = true;
    return {...task, done:!task.done, completedAt:!task.done ? new Date().toISOString() : null};
  });
  if (!found) throw new TypeError("Etapa não encontrada.");
  return {...project,tasks};
}

export function summarizePlus(data, days = 7, endDate = new Date().toISOString().slice(0,10)) {
  const normalized = normalizePlusData(data);
  if (!date(endDate) || !Number.isInteger(days) || days < 1 || days > 366) throw new TypeError("Período inválido.");
  const end = new Date(endDate+"T12:00:00Z");
  const start = new Date(end); start.setUTCDate(start.getUTCDate()-days+1);
  const inPeriod = value => {
    if (!date(value)) return false;
    const current = new Date(value+"T12:00:00Z");
    return current >= start && current <= end;
  };
  const workouts = normalized.workouts.filter(item=>inPeriod(item.date));
  const practices = normalized.practices.filter(item=>inPeriod(item.date));
  const tasksCompleted = normalized.projects.flatMap(project=>project.tasks).filter(task=>task.done && inPeriod((task.completedAt||"").slice(0,10))).length;
  return {
    days, workouts:workouts.length, setsCompleted:workouts.reduce((sum,item)=>sum+item.completed.length,0),
    practices:practices.length, practiceMinutes:practices.reduce((sum,item)=>sum+item.minutes,0),
    activeProjects:normalized.projects.filter(project=>!project.paused).length, tasksCompleted
  };
}
