'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Search,
  Users,
  LogOut,
  Trash2,
  ArrowUpRight,
  FolderOpen,
  X,
} from 'lucide-react';
import { projects } from '../lib/api';

interface ProjectItem {
  id: string;
  name: string;
  client_name: string;
  scope?: string;
  status: string;
  created_at: string;
}

interface UserData {
  name?: string;
  email?: string;
}

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<UserData | null>(null);
  const [projectList, setProjectList] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [newProject, setNewProject] = useState({
    name: '',
    client_name: '',
    scope: '',
  });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    const userData = localStorage.getItem('user');
    if (userData) setUser(JSON.parse(userData));
    loadProjects();
  }, [router]);

  const loadProjects = async () => {
    try {
      const res = await projects.list();
      setProjectList(res.data);
    } catch {
      router.push('/login');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (e: React.MouseEvent, projectId: string) => {
    e.stopPropagation();
    if (!confirm('Delete this project and all its findings?')) return;
    try {
      await projects.delete(projectId);
      loadProjects();
    } catch {
      alert('Failed to delete project');
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await projects.create(newProject);
      setShowCreate(false);
      setNewProject({ name: '', client_name: '', scope: '' });
      loadProjects();
    } catch {
      alert('Failed to create project');
    } finally {
      setCreating(false);
    }
  };

  const filtered = projectList.filter((p) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.client_name.toLowerCase().includes(q) ||
      (p.scope || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="rs-grain min-h-screen w-full bg-[#f2ede4] text-[#141413]">
      {/* Liquid Glass Top Navigation */}
      <header className="sticky top-0 z-40 px-4 pt-3 md:px-10 lg:px-14">
        <div className="flex w-full items-center justify-between rounded-2xl border border-white/75 bg-[#f7f4ee]/85 px-5 py-3 shadow-[0_12px_36px_rgba(20,20,19,0.08),inset_0_1.5px_1px_rgba(255,255,255,0.95)] backdrop-blur-2xl backdrop-saturate-[180%] md:px-8">
          <Link
            href="/dashboard"
            className="flex items-center transition-transform duration-300 hover:scale-[1.02]"
          >
            <img
              src="/logo_light_trim.png"
              alt="RedScribe"
              className="h-8 w-auto object-contain sm:h-9"
            />
          </Link>

          <div className="flex items-center gap-2.5 sm:gap-3.5">
            {user?.email && (
              <span className="hidden rounded-md border border-[#141413]/12 bg-white/60 px-3 py-1 font-code text-[11px] text-[#57534b] md:inline-block">
                {user.email}
              </span>
            )}
            <button
              type="button"
              onClick={() => router.push('/settings/team')}
              className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#141413]/18 bg-[#faf8f3] px-3 py-1.5 font-code text-[11px] font-medium text-[#141413] transition-colors hover:border-[#b81d24] hover:text-[#b81d24]"
            >
              <Users className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Team</span>
            </button>
            <button
              type="button"
              onClick={() => {
                localStorage.clear();
                router.push('/login');
              }}
              className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#141413]/18 bg-[#faf8f3] px-3 py-1.5 font-code text-[11px] font-medium text-[#57534b] transition-colors hover:border-[#b81d24] hover:text-[#b81d24]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1380px] px-6 py-10 md:px-12 lg:py-14">
        {/* Editorial Page Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#141413]/15 pb-8 md:flex-row md:items-end">
          <div>
            <div className="mb-3 flex items-center gap-3">
              <span className="font-code text-[11px] font-medium tracking-[0.16em] text-[#b81d24] uppercase">
                01 / ENGAGEMENTS
              </span>
              <span className="h-[1.5px] w-10 bg-[#b81d24]" />
            </div>
            <h1 className="font-sans text-[clamp(2.4rem,4.4vw,3.6rem)] font-bold leading-none tracking-[-0.03em] text-[#141413]">
              Active{' '}
              <span
                className="font-bold italic text-[#b81d24]"
                style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
              >
                Projects.
              </span>
            </h1>
            <p className="mt-3 font-code text-[12px] text-[#57534b]">
              {projectList.length} engagement{projectList.length !== 1 ? 's' : ''} in workspace
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Filter */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6d6961]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter projects..."
                className="rs-paper-input w-56 rounded-[2px] border border-[#141413]/20 bg-[#faf8f3] py-2.5 pl-9 pr-3 font-code text-[12px] text-[#141413] placeholder:text-[#8c877d] focus:border-[#b81d24] focus:outline-none sm:w-64"
              />
            </div>

            {/* Shutter-Wipe New Project CTA */}
            <button
              type="button"
              onClick={() => setShowCreate(true)}
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-[2px] border border-[#141413]/15 bg-[#b81d24] px-5 py-2.5 font-sans text-[13px] font-semibold text-white shadow-[4px_4px_0px_rgba(20,20,19,0.18)] transition-all hover:shadow-[6px_6px_0px_rgba(20,20,19,0.22)] active:scale-[0.98]"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 translate-y-full bg-[#141413] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0"
              />
              <span className="relative z-10 flex items-center gap-2">
                <Plus className="h-4 w-4" />
                <span>New Project</span>
              </span>
            </button>
          </div>
        </div>

        {/* Engagements Grid */}
        {loading ? (
          <div className="py-28 text-center font-code text-[12.5px] text-[#57534b]">
            Loading engagements...
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center rounded-[2px] border border-dashed border-[#141413]/20 bg-[#faf8f3]/70 px-6 py-24 text-center">
            <FolderOpen className="h-10 w-10 text-[#b81d24]/70" />
            <h2
              className="mt-4 text-[26px] font-bold italic text-[#141413]"
              style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
            >
              {query ? 'No matching engagements' : 'No engagements yet'}
            </h2>
            <p className="mt-2 font-code text-[12px] text-[#57534b]">
              {query
                ? 'Try clearing your filter query.'
                : 'Create your first pentest project to start importing scans.'}
            </p>
            {!query && (
              <button
                type="button"
                onClick={() => setShowCreate(true)}
                className="mt-6 rounded-[2px] bg-[#b81d24] px-5 py-2.5 font-sans text-[12.5px] font-semibold text-white shadow-[3px_3px_0px_rgba(20,20,19,0.16)] hover:bg-[#981219]"
              >
                + Create First Project
              </button>
            )}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((project, idx) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.45,
                  delay: Math.min(idx * 0.05, 0.3),
                  ease: [0.16, 1, 0.3, 1],
                }}
                onClick={() => router.push(`/projects/${project.id}`)}
                className="group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-[2px] border border-[#141413]/15 bg-[#faf8f3] p-6 shadow-[4px_4px_0px_rgba(20,20,19,0.08)] transition-all duration-200 hover:-translate-y-1 hover:border-[#141413]/30 hover:shadow-[7px_7px_0px_rgba(184,29,36,0.18)]"
              >
                {/* Crimson Top Hover Wipe */}
                <span
                  aria-hidden="true"
                  className="absolute left-0 right-0 top-0 h-[3px] origin-left scale-x-0 bg-[#b81d24] transition-transform duration-300 group-hover:scale-x-100"
                />

                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-sans text-[18px] font-bold leading-snug tracking-[-0.015em] text-[#141413]">
                        {project.name}
                      </h3>
                      <div className="mt-1 font-code text-[11.5px] text-[#57534b]">
                        {project.client_name}
                      </div>
                    </div>
                    <span className="shrink-0 rounded-[2px] border border-[#b81d24]/30 bg-[#b81d24]/8 px-2.5 py-1 font-code text-[9.5px] font-semibold tracking-[0.12em] text-[#b81d24] uppercase">
                      {project.status}
                    </span>
                  </div>

                  {project.scope && (
                    <div className="mt-4 truncate border-l-2 border-[#141413]/15 pl-3 font-code text-[11px] text-[#57534b]">
                      {project.scope}
                    </div>
                  )}
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#141413]/12 pt-4">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={(e) => handleDelete(e, project.id)}
                      aria-label={`Delete ${project.name}`}
                      className="inline-flex items-center gap-1 rounded-[2px] border border-[#141413]/15 px-2.5 py-1 font-code text-[10.5px] text-[#6d6961] transition-colors hover:border-[#b81d24] hover:bg-[#b81d24]/8 hover:text-[#b81d24]"
                    >
                      <Trash2 className="h-3 w-3" />
                      Delete
                    </button>
                    <span className="font-code text-[10.5px] text-[#6d6961]">
                      {new Date(project.created_at).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1 font-code text-[11px] font-semibold text-[#141413] transition-colors group-hover:text-[#b81d24]">
                    Open
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>

      {/* New Engagement Paper Modal */}
      <AnimatePresence>
        {showCreate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowCreate(false);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/45 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-[460px] rounded-[2px] border border-[#141413]/20 bg-[#faf8f3] p-7 text-[#141413] shadow-[10px_10px_0px_rgba(20,20,19,0.18)] sm:p-8"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-code text-[10px] font-medium tracking-[0.16em] text-[#b81d24] uppercase">
                    NEW ENGAGEMENT
                  </div>
                  <h2
                    className="mt-1 text-[32px] font-bold italic leading-none text-[#141413]"
                    style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                  >
                    Create Project
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  aria-label="Close modal"
                  className="rounded p-1 text-[#57534b] transition-colors hover:bg-[#141413]/8 hover:text-[#141413]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleCreate} className="mt-6 space-y-4">
                <div>
                  <label className="mb-1.5 block font-code text-[10.5px] font-medium tracking-[0.14em] text-[#57534b] uppercase">
                    Project Name
                  </label>
                  <input
                    value={newProject.name}
                    onChange={(e) =>
                      setNewProject({ ...newProject, name: e.target.value })
                    }
                    placeholder="Web App VAPT — Q2 2026"
                    required
                    className="rs-paper-input w-full rounded-[2px] border border-[#141413]/20 bg-white px-4 py-2.5 font-code text-[13px] text-[#141413] placeholder:text-[#9c968b] focus:border-[#b81d24] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block font-code text-[10.5px] font-medium tracking-[0.14em] text-[#57534b] uppercase">
                    Client Name
                  </label>
                  <input
                    value={newProject.client_name}
                    onChange={(e) =>
                      setNewProject({
                        ...newProject,
                        client_name: e.target.value,
                      })
                    }
                    placeholder="Acme Corporation"
                    required
                    className="rs-paper-input w-full rounded-[2px] border border-[#141413]/20 bg-white px-4 py-2.5 font-code text-[13px] text-[#141413] placeholder:text-[#9c968b] focus:border-[#b81d24] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block font-code text-[10.5px] font-medium tracking-[0.14em] text-[#57534b] uppercase">
                    Scope
                  </label>
                  <textarea
                    rows={3}
                    value={newProject.scope}
                    onChange={(e) =>
                      setNewProject({ ...newProject, scope: e.target.value })
                    }
                    placeholder="*.acme.com, 192.168.1.0/24"
                    className="rs-paper-input w-full rounded-[2px] border border-[#141413]/20 bg-white px-4 py-2.5 font-code text-[13px] text-[#141413] placeholder:text-[#9c968b] focus:border-[#b81d24] focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowCreate(false)}
                    className="rounded-[2px] border border-[#141413]/20 bg-white px-4 py-2.5 font-code text-[12px] font-medium text-[#57534b] transition-colors hover:border-[#141413] hover:text-[#141413]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creating}
                    className="rounded-[2px] bg-[#b81d24] px-5 py-2.5 font-sans text-[13px] font-semibold text-white shadow-[3px_3px_0px_rgba(20,20,19,0.18)] transition-colors hover:bg-[#981219] disabled:opacity-50"
                  >
                    {creating ? 'Creating...' : 'Create Project →'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
