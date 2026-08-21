import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Plus, Trash2, GripVertical, FolderKanban, CheckCircle2, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Spinner, Badge } from "@/components/shared";
import Modal from "@/components/shared/Modal";
import TaskForm from "@/components/eng/TaskForm";
import Select from "@/components/shared/SelectBase";
import { PROJECT_STATUS, PROJECT_ACTIVITY_STATUS, TASK_STATUS, TASK_PRIORITY, formatDate } from "@/lib/constants";

export default function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = () => {
    base44.entities.EngProject.get(id).then((d) => { if (!d) setNotFound(true); else setProject(d); }).catch(() => setNotFound(true));
    base44.entities.ProjectTask.filter({ project_id: id }).then(setTasks).catch(() => setTasks([]));
  };
  useEffect(() => { load(); }, [id]);

  const updateProject = async (data) => {
    await base44.entities.EngProject.update(id, data);
    load();
  };

  const handleSaveTask = async (data) => {
    if (editing) {
      await base44.entities.ProjectTask.update(editing.id, data);
    } else {
      await base44.entities.ProjectTask.create({ ...data, project_id: id });
    }
    setOpen(false);
    setEditing(null);
    load();
  };

  const quickUpdate = async (task, patch) => {
    await base44.entities.ProjectTask.update(task.id, patch);
    load();
  };

  const removeTask = async (task) => {
    if (confirm("Remover esta tarefa?")) {
      await base44.entities.ProjectTask.delete(task.id);
      load();
    }
  };

  const computedProgress = () => {
    if (!tasks || !tasks.length) return 0;
    const done = tasks.filter((t) => t.status === "concluido").length;
    return Math.round((done / tasks.length) * 100);
  };

  if (notFound) return (
    <div className="px-5 py-20 text-center">
      <p className="text-muted-foreground">Projeto não encontrado.</p>
      <Link to="/engenharia" className="mt-4 inline-block text-primary font-semibold">Voltar aos projetos</Link>
    </div>
  );
  if (!project || tasks === null) return <Spinner label="Carregando projeto..." />;

  const progress = computedProgress();

  return (
    <div>
      <div className="px-5 lg:px-8 pt-6 pb-2">
        <Link to="/engenharia" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4" /> Projetos
        </Link>
      </div>

      {/* Header */}
      <div className="px-5 lg:px-8 pt-4 pb-6 border-b border-border bg-card">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-3 mb-2 flex-wrap">
                <Badge item={project.status} list={PROJECT_STATUS} />
                {project.activity_status && <Badge item={project.activity_status} list={PROJECT_ACTIVITY_STATUS} />}
                <span className="text-sm text-muted-foreground">{project.company_name || "—"}</span>
              </div>
              <h1 className="text-2xl lg:text-3xl font-black tracking-tight">{project.title}</h1>
              {project.manager && <p className="mt-1.5 text-sm text-muted-foreground">Gerente: {project.manager}</p>}
            </div>
            <div className="flex items-center gap-2">
              <Select value={project.status} onChange={(e) => updateProject({ status: e.target.value })} className="w-44">
                {PROJECT_STATUS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
              </Select>
              <Select value={project.activity_status || "nao_iniciado"} onChange={(e) => updateProject({ activity_status: e.target.value })} className="w-52">
                {PROJECT_ACTIVITY_STATUS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
              </Select>
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-5">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
              <span>Progresso geral</span>
              <span className="font-semibold text-foreground">{progress}% · {tasks.filter((t) => t.status === "concluido").length}/{tasks.length} tarefas</span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Task grid (Smartsheet-style) */}
      <div className="px-5 lg:px-8 py-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-lg flex items-center gap-2"><FolderKanban className="w-5 h-5 text-primary" /> Tarefas do projeto</h2>
          <button onClick={() => { setEditing(null); setOpen(true); }} className="inline-flex items-center gap-2 px-4 h-10 rounded-full bg-primary text-white font-semibold text-sm hover:bg-orange-600 transition-colors">
            <Plus className="w-4 h-4" /> Nova tarefa
          </button>
        </div>

        {tasks.length === 0 ? (
          <div className="text-center py-16 border-2 border-dashed border-border rounded-2xl">
            <p className="text-muted-foreground">Nenhuma tarefa ainda. Adicione a primeira para começar a planejar.</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="text-left font-semibold px-3 py-3 w-8"></th>
                  <th className="text-left font-semibold px-3 py-3 min-w-[220px]">Tarefa</th>
                  <th className="text-left font-semibold px-3 py-3 w-40">Responsável</th>
                  <th className="text-left font-semibold px-3 py-3 w-36">Status</th>
                  <th className="text-left font-semibold px-3 py-3 w-32">Prioridade</th>
                  <th className="text-left font-semibold px-3 py-3 w-28">Prazo</th>
                  <th className="text-left font-semibold px-3 py-3 w-28">Progresso</th>
                  <th className="w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {tasks.map((t) => (
                  <tr key={t.id} className="group hover:bg-muted/30 transition-colors">
                    <td className="px-3 py-3 text-muted-foreground/40"><GripVertical className="w-4 h-4" /></td>
                    <td className="px-3 py-3">
                      <button onClick={() => { setEditing(t); setOpen(true); }} className="text-left">
                        <div className="font-medium text-foreground hover:text-primary transition-colors">{t.title}</div>
                        {t.start_date && <div className="text-xs text-muted-foreground">{formatDate(t.start_date)} → {formatDate(t.due_date)}</div>}
                      </button>
                    </td>
                    <td className="px-3 py-3 text-muted-foreground">{t.owner || "—"}</td>
                    <td className="px-3 py-3">
                      <Select value={t.status} onChange={(e) => quickUpdate(t, { status: e.target.value })} className="h-8 text-xs">
                        {TASK_STATUS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                      </Select>
                    </td>
                    <td className="px-3 py-3">
                      <Badge item={t.priority} list={TASK_PRIORITY} />
                    </td>
                    <td className="px-3 py-3 text-muted-foreground whitespace-nowrap">{formatDate(t.due_date)}</td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                          <div className="h-full bg-primary" style={{ width: `${t.progress || 0}%` }} />
                        </div>
                        <span className="text-xs text-muted-foreground w-8 text-right">{t.progress || 0}%</span>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <button onClick={() => removeTask(t)} className="p-1.5 rounded-lg text-muted-foreground hover:bg-rose-50 hover:text-rose-600 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                <tr>
                  <td colSpan={8} className="px-3 py-3">
                    <button onClick={() => { setEditing(null); setOpen(true); }} className="w-full py-2 rounded-lg text-sm text-muted-foreground hover:text-primary hover:bg-muted/40 transition-colors flex items-center justify-center gap-1.5">
                      <Plus className="w-4 h-4" /> Adicionar tarefa
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={open} onClose={() => { setOpen(false); setEditing(null); }} title={editing ? "Editar tarefa" : "Nova tarefa"}>
        <TaskForm open={open} task={editing} onSave={handleSaveTask} onClose={() => { setOpen(false); setEditing(null); }} />
      </Modal>
    </div>
  );
}