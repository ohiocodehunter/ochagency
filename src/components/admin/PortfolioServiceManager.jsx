import { useEffect, useState } from 'react';
import { Save, Plus, Trash2, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { apiRequest } from '../../lib/api';

const inputCls =
  'w-full rounded-lg border border-[var(--line2)] bg-[#0b0a0f] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none focus:border-[var(--red2)]';
const labelCls =
  'font-mono-och mb-1 block text-[0.68rem] font-bold tracking-[0.12em] text-[var(--dim)] uppercase';

export function PortfolioServiceManager({
  portfolioService,
  projects = [],
  canManageService = true,
  canManageProjects = true,
  onUpdated,
}) {
  const [form, setForm] = useState(() => structuredClone(portfolioService || {}));
  const [saving, setSaving] = useState(false);

  const [newProject, setNewProject] = useState({
    title: '',
    tag: 'Featured build',
    ghostCode: '',
    description: '',
    liveUrl: 'https://ohiocodehunter.com',
    repoUrl: 'https://github.com/ohiocodehunter',
    techStackText: 'React, Node.js, MongoDB',
    order: (projects?.length || 0) + 1,
    isVisible: true,
  });

  useEffect(() => {
    if (portfolioService) setForm(structuredClone(portfolioService));
  }, [portfolioService]);

  const handleSaveService = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest('/api/admin/portfolio-service', {
        method: 'PUT',
        body: JSON.stringify({
          ...form,
          basePrice: form.basePrice != null ? Number(form.basePrice) : 7999,
        }),
      });
      toast.success('Portfolio Service settings saved to MongoDB');
      await onUpdated();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const updateList = (field, idx, key, val) => {
    setForm((prev) => {
      const next = [...(prev[field] || [])];
      next[idx] = { ...next[idx], [key]: val };
      return { ...prev, [field]: next };
    });
  };

  const addListItem = (field, item) => {
    setForm((prev) => ({
      ...prev,
      [field]: [...(prev[field] || []), item],
    }));
  };

  const removeListItem = (field, idx) => {
    setForm((prev) => ({
      ...prev,
      [field]: (prev[field] || []).filter((_, i) => i !== idx),
    }));
  };

  const handleAddProject = async (e) => {
    e.preventDefault();
    if (!newProject.title.trim() || !newProject.description.trim()) {
      toast.error('Project title and description are required.');
      return;
    }
    try {
      await apiRequest('/api/admin/projects', {
        method: 'POST',
        body: JSON.stringify({
          ...newProject,
          ghostCode: newProject.ghostCode || newProject.title.slice(0, 2),
          techStack: newProject.techStackText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        }),
      });
      setNewProject({
        title: '',
        tag: 'Featured build',
        ghostCode: '',
        description: '',
        liveUrl: 'https://ohiocodehunter.com',
        repoUrl: 'https://github.com/ohiocodehunter',
        techStackText: 'React, Node.js, MongoDB',
        order: (projects?.length || 0) + 2,
        isVisible: true,
      });
      toast.success('Project added to MongoDB');
      await onUpdated();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const toggleProjectVisibility = async (proj) => {
    try {
      await apiRequest(`/api/admin/projects/${proj._id}`, {
        method: 'PUT',
        body: JSON.stringify({ isVisible: !proj.isVisible }),
      });
      toast.success(`Project ${!proj.isVisible ? 'shown' : 'hidden'}`);
      await onUpdated();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const deleteProject = async (proj) => {
    if (!window.confirm(`Delete project "${proj.title}"?`)) return;
    try {
      await apiRequest(`/api/admin/projects/${proj._id}`, { method: 'DELETE' });
      toast.success('Project deleted');
      await onUpdated();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-8">
      {canManageService && (
      <form
        onSubmit={handleSaveService}
        className="space-y-6 rounded-xl border border-[var(--line2)] bg-[var(--panel)] p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-4">
          <div>
            <p className="eyebrow">Portfolio Service Config</p>
            <h2 className="font-disp mt-1 text-xl font-bold">
              Manage Pricing, Estimator, Process &amp; FAQs
            </h2>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[var(--red)] px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-[var(--red2)] disabled:opacity-50"
          >
            <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Service Config'}
          </button>
        </div>

        {/* Hero & Pricing */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div>
            <label className={labelCls}>Status Chip Text</label>
            <input
              className={inputCls}
              value={form.chipText || ''}
              onChange={(e) => setForm({ ...form, chipText: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Currency Symbol</label>
            <input
              className={inputCls}
              value={form.currencySymbol || '₹'}
              onChange={(e) => setForm({ ...form, currencySymbol: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Base Price</label>
            <input
              type="number"
              className={inputCls}
              value={form.basePrice ?? 7999}
              onChange={(e) => setForm({ ...form, basePrice: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className={labelCls}>Showcase URL</label>
            <input
              className={inputCls}
              value={form.showcaseUrl || ''}
              onChange={(e) => setForm({ ...form, showcaseUrl: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Hero Headline Prefix</label>
            <input
              className={inputCls}
              value={form.heroTitlePrefix || ''}
              onChange={(e) => setForm({ ...form, heroTitlePrefix: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Hero Highlight (Italic Red)</label>
            <input
              className={inputCls}
              value={form.heroTitleHighlight || ''}
              onChange={(e) => setForm({ ...form, heroTitleHighlight: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className={labelCls}>Hero Lede</label>
          <textarea
            rows={2}
            className={inputCls}
            value={form.heroLede || ''}
            onChange={(e) => setForm({ ...form, heroLede: e.target.value })}
          />
        </div>

        <div>
          <label className={labelCls}>Pricing Note</label>
          <textarea
            rows={2}
            className={inputCls}
            value={form.pricingNote || ''}
            onChange={(e) => setForm({ ...form, pricingNote: e.target.value })}
          />
        </div>

        {/* Estimator Sections & Add-on Pricing */}
        <div className="rounded-lg border border-[var(--line)] bg-black/25 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className={labelCls}>Estimator Sections &amp; Add-on Prices</span>
            <button
              type="button"
              onClick={() =>
                addListItem('estimatorSections', {
                  label: '',
                  value: '',
                  price: 999,
                  defaultSelected: false,
                })
              }
              className="cursor-pointer text-xs font-bold text-[var(--red2)] hover:underline"
            >
              + Add section
            </button>
          </div>
          <div className="space-y-2">
            {(form.estimatorSections || []).map((sec, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 items-center gap-2 rounded border border-[var(--line)] p-2.5 sm:grid-cols-[1fr_1fr_120px_110px_auto]"
              >
                <input
                  className={inputCls}
                  placeholder="Chip label (e.g. Blog)"
                  value={sec.label}
                  onChange={(e) => updateList('estimatorSections', idx, 'label', e.target.value)}
                />
                <input
                  className={inputCls}
                  placeholder="Brief value (e.g. Blog / writing)"
                  value={sec.value}
                  onChange={(e) => updateList('estimatorSections', idx, 'value', e.target.value)}
                />
                <input
                  type="number"
                  className={inputCls}
                  placeholder="Add-on ₹"
                  value={sec.price}
                  onChange={(e) =>
                    updateList('estimatorSections', idx, 'price', Number(e.target.value))
                  }
                />
                <label className="flex items-center gap-1.5 text-xs">
                  <input
                    type="checkbox"
                    checked={!!sec.defaultSelected}
                    onChange={(e) =>
                      updateList('estimatorSections', idx, 'defaultSelected', e.target.checked)
                    }
                  />
                  Default on
                </label>
                <button
                  type="button"
                  onClick={() => removeListItem('estimatorSections', idx)}
                  className="cursor-pointer px-2 text-[var(--dim)] hover:text-[var(--red2)]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Timeline / Rush Options */}
        <div className="rounded-lg border border-[var(--line)] bg-black/25 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className={labelCls}>Timeline &amp; Rush Fees</span>
            <button
              type="button"
              onClick={() =>
                addListItem('timelineOptions', { label: '', rushFee: 0 })
              }
              className="cursor-pointer text-xs font-bold text-[var(--red2)] hover:underline"
            >
              + Add timeline option
            </button>
          </div>
          <div className="space-y-2">
            {(form.timelineOptions || []).map((opt, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  className={inputCls}
                  placeholder="Label"
                  value={opt.label}
                  onChange={(e) => updateList('timelineOptions', idx, 'label', e.target.value)}
                />
                <input
                  type="number"
                  className="w-36 rounded-lg border border-[var(--line2)] bg-[#0b0a0f] px-3 py-2 text-sm text-[var(--text)]"
                  placeholder="Rush ₹"
                  value={opt.rushFee}
                  onChange={(e) =>
                    updateList('timelineOptions', idx, 'rushFee', Number(e.target.value))
                  }
                />
                <button
                  type="button"
                  onClick={() => removeListItem('timelineOptions', idx)}
                  className="cursor-pointer px-2 text-[var(--dim)] hover:text-[var(--red2)]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Included Features */}
        <div className="rounded-lg border border-[var(--line)] bg-black/25 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className={labelCls}>Included in Every Build</span>
            <button
              type="button"
              onClick={() =>
                addListItem('includedFeatures', { title: '', description: '' })
              }
              className="cursor-pointer text-xs font-bold text-[var(--red2)] hover:underline"
            >
              + Add feature
            </button>
          </div>
          <div className="space-y-2">
            {(form.includedFeatures || []).map((feat, idx) => (
              <div key={idx} className="grid gap-2 sm:grid-cols-[1fr_1.4fr_auto]">
                <input
                  className={inputCls}
                  placeholder="Feature title"
                  value={feat.title}
                  onChange={(e) => updateList('includedFeatures', idx, 'title', e.target.value)}
                />
                <input
                  className={inputCls}
                  placeholder="Description"
                  value={feat.description}
                  onChange={(e) =>
                    updateList('includedFeatures', idx, 'description', e.target.value)
                  }
                />
                <button
                  type="button"
                  onClick={() => removeListItem('includedFeatures', idx)}
                  className="cursor-pointer px-2 text-[var(--dim)] hover:text-[var(--red2)]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* FAQs */}
        <div className="rounded-lg border border-[var(--line)] bg-black/25 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className={labelCls}>Portfolio Service FAQs</span>
            <button
              type="button"
              onClick={() => addListItem('faqs', { question: '', answer: '' })}
              className="cursor-pointer text-xs font-bold text-[var(--red2)] hover:underline"
            >
              + Add FAQ
            </button>
          </div>
          <div className="space-y-3">
            {(form.faqs || []).map((faq, idx) => (
              <div key={idx} className="space-y-2 rounded border border-[var(--line)] p-3">
                <div className="flex gap-2">
                  <input
                    className={inputCls}
                    placeholder="Question"
                    value={faq.question}
                    onChange={(e) => updateList('faqs', idx, 'question', e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => removeListItem('faqs', idx)}
                    className="cursor-pointer px-2 text-[var(--dim)] hover:text-[var(--red2)]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  className={inputCls}
                  placeholder="Answer"
                  value={faq.answer}
                  onChange={(e) => updateList('faqs', idx, 'answer', e.target.value)}
                />
              </div>
            ))}
          </div>
        </div>
      </form>
      )}

      {/* FEATURED PROJECTS CRUD */}
      {canManageProjects && (
      <div className="rounded-xl border border-[var(--line2)] bg-[var(--panel)] p-6">
        <p className="eyebrow">Featured Proof Projects</p>
        <h3 className="font-disp mt-1 mb-4 text-xl font-bold">
          Portfolio Showcase Cards ({projects.length})
        </h3>

        <div className="mb-6 grid gap-3 sm:grid-cols-2">
          {projects.map((proj) => (
            <div
              key={proj._id}
              className="flex items-start justify-between gap-3 rounded-lg border border-[var(--line)] bg-black/25 p-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <b className="font-disp text-base">{proj.title}</b>
                  <span className="font-mono-och rounded bg-white/8 px-1.5 py-0.5 text-[0.68rem] text-[var(--muted)]">
                    {proj.ghostCode}
                  </span>
                  {!proj.isVisible && (
                    <span className="text-xs text-amber-400">(Hidden)</span>
                  )}
                </div>
                <p className="mt-1 mb-1.5 text-xs text-[var(--muted)]">{proj.description}</p>
                <span className="font-mono-och text-[0.68rem] text-[var(--dim)]">
                  {(proj.techStack || []).join(' · ')}
                </span>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleProjectVisibility(proj)}
                  className="cursor-pointer rounded border border-[var(--line2)] p-2 text-[var(--muted)] hover:text-white"
                  title={proj.isVisible ? 'Hide project' : 'Show project'}
                >
                  {proj.isVisible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => deleteProject(proj)}
                  className="cursor-pointer rounded border border-[rgba(255,70,94,0.3)] p-2 text-[var(--red2)] hover:bg-[var(--red-soft)]"
                  title="Delete project"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddProject} className="space-y-3 rounded-lg border border-[var(--line)] bg-black/25 p-4">
          <span className={labelCls}>Add New Showcase Project</span>
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              className={inputCls}
              placeholder="Project title *"
              value={newProject.title}
              onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
            />
            <input
              className={inputCls}
              placeholder="Ghost watermark (e.g. pF)"
              value={newProject.ghostCode}
              onChange={(e) => setNewProject({ ...newProject, ghostCode: e.target.value })}
            />
            <input
              className={inputCls}
              placeholder="Tech stack (comma separated)"
              value={newProject.techStackText}
              onChange={(e) => setNewProject({ ...newProject, techStackText: e.target.value })}
            />
          </div>
          <input
            className={inputCls}
            placeholder="Short description *"
            value={newProject.description}
            onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
          />
          <button
            type="submit"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--red)] px-5 py-2 text-sm font-extrabold text-white hover:bg-[var(--red2)]"
          >
            <Plus className="h-4 w-4" /> Add Project
          </button>
        </form>
      </div>
      )}
    </div>
  );
}
