import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  Star,
  Pencil,
  Trash2,
  Save,
  X,
  CheckCircle2,
  Clock,
  FileEdit,
} from 'lucide-react';
import { toast } from 'sonner';
import { apiRequest } from '../../lib/api';
import { cn } from '../../lib/utils';

const EMPTY_BREAKDOWN = {
  issueNumber: '#008',
  slug: '',
  title: '',
  headline: '',
  summary: '',
  personName: '',
  company: '',
  category: 'internship',
  categoryLabel: 'Internship win',
  metaTag: 'Template + script',
  source: 'LinkedIn post',
  status: 'published',
  isFeatured: false,
  order: 10,
  stats: [
    { value: '', label: '' },
  ],
  storyTimeline: [
    { stepNumber: 1, when: 'The setup', title: '', description: '' },
  ],
  whyItMatters: [''],
  patternFormula: [
    { number: '01', title: '', description: '' },
  ],
  honestCaveat: '',
  actionPlan: [
    { day: 1, title: '', description: '' },
  ],
  templates: [
    {
      title: '',
      description: '',
      previewSnippet: '',
      fullContent: '',
      isLocked: true,
    },
  ],
};

const inputCls =
  'w-full rounded-lg border border-[var(--line2)] bg-[#0b0a0f] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none focus:border-[var(--red2)]';
const labelCls =
  'font-mono-och mb-1 block text-[0.68rem] font-bold tracking-[0.12em] text-[var(--dim)] uppercase';

export function BreakdownsManager({ breakdowns, onUpdated }) {
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const startNew = () => {
    setEditing(structuredClone(EMPTY_BREAKDOWN));
  };

  const startEdit = (item) => {
    setEditing(structuredClone(item));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editing.title.trim() || !editing.summary.trim()) {
      toast.error('Title and summary are required.');
      return;
    }

    const categoryMap = {
      internship: 'Internship win',
      linkedin: 'LinkedIn growth',
      projects: 'Projects & portfolio',
    };

    const payload = {
      ...editing,
      categoryLabel: editing.categoryLabel || categoryMap[editing.category] || 'Internship win',
      stats: (editing.stats || []).filter((s) => s.value.trim() || s.label.trim()),
      storyTimeline: (editing.storyTimeline || []).filter((s) => s.title.trim() || s.description.trim()),
      whyItMatters: (editing.whyItMatters || []).map((s) => s.trim()).filter(Boolean),
      patternFormula: (editing.patternFormula || []).filter((p) => p.title.trim() || p.description.trim()),
      actionPlan: (editing.actionPlan || []).filter((d) => d.title.trim() || d.description.trim()),
      templates: (editing.templates || []).filter((t) => t.title.trim() || t.description.trim()),
    };

    setSaving(true);
    try {
      if (editing._id) {
        await apiRequest(`/api/admin/breakdowns/${editing._id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        toast.success('Breakdown updated in MongoDB');
      } else {
        await apiRequest('/api/admin/breakdowns', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        toast.success('New breakdown created in MongoDB');
      }
      setEditing(null);
      await onUpdated();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleFeature = async (id) => {
    try {
      await apiRequest(`/api/admin/breakdowns/${id}/feature`, { method: 'PATCH' });
      toast.success('Featured breakdown updated');
      await onUpdated();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    try {
      await apiRequest(`/api/admin/breakdowns/${item._id}`, { method: 'DELETE' });
      toast.success('Breakdown deleted');
      await onUpdated();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const updateArrayItem = (field, idx, key, val) => {
    setEditing((prev) => {
      const next = [...(prev[field] || [])];
      if (key === null) next[idx] = val;
      else next[idx] = { ...next[idx], [key]: val };
      return { ...prev, [field]: next };
    });
  };

  const addArrayItem = (field, template) => {
    setEditing((prev) => ({
      ...prev,
      [field]: [...(prev[field] || []), template],
    }));
  };

  const removeArrayItem = (field, idx) => {
    setEditing((prev) => ({
      ...prev,
      [field]: (prev[field] || []).filter((_, i) => i !== idx),
    }));
  };

  if (editing) {
    return (
      <form
        onSubmit={handleSave}
        className="space-y-6 rounded-xl border border-[var(--line2)] bg-[var(--panel)] p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-4">
          <div>
            <p className="eyebrow">{editing._id ? 'Edit Breakdown' : 'New Breakdown'}</p>
            <h3 className="font-disp mt-1 text-xl font-bold">
              {editing.title || 'Untitled Breakdown'}
            </h3>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--line2)] px-4 py-2 text-sm font-bold text-[var(--muted)] hover:text-white"
            >
              <X className="h-4 w-4" /> Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--red)] px-5 py-2 text-sm font-extrabold text-white hover:bg-[var(--red2)] disabled:opacity-50"
            >
              <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save to MongoDB'}
            </button>
          </div>
        </div>

        {/* Basic Info */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className={labelCls}>Issue Number</label>
            <input
              className={inputCls}
              value={editing.issueNumber}
              onChange={(e) => setEditing({ ...editing, issueNumber: e.target.value })}
              placeholder="#001 or DB-008"
            />
          </div>
          <div>
            <label className={labelCls}>Category</label>
            <select
              className={inputCls}
              value={editing.category}
              onChange={(e) => {
                const cat = e.target.value;
                const labels = {
                  internship: 'Internship win',
                  linkedin: 'LinkedIn growth',
                  projects: 'Projects & portfolio',
                };
                setEditing({ ...editing, category: cat, categoryLabel: labels[cat] });
              }}
            >
              <option value="internship">Internship wins</option>
              <option value="linkedin">LinkedIn growth</option>
              <option value="projects">Projects &amp; portfolio</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Status</label>
            <select
              className={inputCls}
              value={editing.status}
              onChange={(e) => setEditing({ ...editing, status: e.target.value })}
            >
              <option value="published">Published (readable)</option>
              <option value="upcoming">Upcoming (Founding library)</option>
              <option value="draft">Draft (hidden from public)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Title *</label>
            <input
              className={inputCls}
              required
              value={editing.title}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              placeholder='e.g. Ninad Naik: "Proof beats follow-up."'
            />
          </div>
          <div>
            <label className={labelCls}>Headline</label>
            <input
              className={inputCls}
              value={editing.headline}
              onChange={(e) => setEditing({ ...editing, headline: e.target.value })}
              placeholder="e.g. 100 messages. 3 days silence. One night of building."
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div>
            <label className={labelCls}>Person Name</label>
            <input
              className={inputCls}
              value={editing.personName}
              onChange={(e) => setEditing({ ...editing, personName: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Company / Platform</label>
            <input
              className={inputCls}
              value={editing.company}
              onChange={(e) => setEditing({ ...editing, company: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Meta Tag</label>
            <input
              className={inputCls}
              value={editing.metaTag}
              onChange={(e) => setEditing({ ...editing, metaTag: e.target.value })}
              placeholder="Template + script"
            />
          </div>
          <div>
            <label className={labelCls}>Display Order</label>
            <input
              type="number"
              className={inputCls}
              value={editing.order}
              onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Source</label>
            <input
              className={inputCls}
              value={editing.source}
              onChange={(e) => setEditing({ ...editing, source: e.target.value })}
            />
          </div>
          <div className="flex items-end pb-2">
            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-bold">
              <input
                type="checkbox"
                checked={!!editing.isFeatured}
                onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })}
                className="h-4 w-4 accent-[var(--red)]"
              />
              Set as Featured Issue on Home &amp; Dev Breakdowns Hero
            </label>
          </div>
        </div>

        <div>
          <label className={labelCls}>Summary *</label>
          <textarea
            rows={3}
            required
            className={inputCls}
            value={editing.summary}
            onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
          />
        </div>

        {/* Stats */}
        <div className="rounded-lg border border-[var(--line)] bg-black/25 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className={labelCls}>Dossier Stats (up to 4)</span>
            <button
              type="button"
              onClick={() => addArrayItem('stats', { value: '', label: '' })}
              className="cursor-pointer text-xs font-bold text-[var(--red2)] hover:underline"
            >
              + Add stat
            </button>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {(editing.stats || []).map((st, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  className={cn(inputCls, 'w-24')}
                  placeholder="100+"
                  value={st.value}
                  onChange={(e) => updateArrayItem('stats', idx, 'value', e.target.value)}
                />
                <input
                  className={inputCls}
                  placeholder="Label"
                  value={st.label}
                  onChange={(e) => updateArrayItem('stats', idx, 'label', e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => removeArrayItem('stats', idx)}
                  className="cursor-pointer px-2 text-[var(--dim)] hover:text-[var(--red2)]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Story Timeline */}
        <div className="rounded-lg border border-[var(--line)] bg-black/25 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className={labelCls}>Story Timeline Steps (Tab 01)</span>
            <button
              type="button"
              onClick={() =>
                addArrayItem('storyTimeline', {
                  stepNumber: (editing.storyTimeline?.length || 0) + 1,
                  when: '',
                  title: '',
                  description: '',
                })
              }
              className="cursor-pointer text-xs font-bold text-[var(--red2)] hover:underline"
            >
              + Add step
            </button>
          </div>
          <div className="space-y-3">
            {(editing.storyTimeline || []).map((step, idx) => (
              <div key={idx} className="grid gap-2 rounded border border-[var(--line)] p-3 sm:grid-cols-[70px_140px_1fr_auto]">
                <input
                  type="number"
                  className={inputCls}
                  value={step.stepNumber}
                  onChange={(e) =>
                    updateArrayItem('storyTimeline', idx, 'stepNumber', Number(e.target.value))
                  }
                />
                <input
                  className={inputCls}
                  placeholder="When"
                  value={step.when}
                  onChange={(e) => updateArrayItem('storyTimeline', idx, 'when', e.target.value)}
                />
                <input
                  className={inputCls}
                  placeholder="Step title"
                  value={step.title}
                  onChange={(e) => updateArrayItem('storyTimeline', idx, 'title', e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => removeArrayItem('storyTimeline', idx)}
                  className="cursor-pointer px-2 text-[var(--dim)] hover:text-[var(--red2)]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <textarea
                  rows={2}
                  className={cn(inputCls, 'sm:col-span-4')}
                  placeholder="Step description"
                  value={step.description}
                  onChange={(e) =>
                    updateArrayItem('storyTimeline', idx, 'description', e.target.value)
                  }
                />
              </div>
            ))}
          </div>
        </div>

        {/* Why It Matters */}
        <div className="rounded-lg border border-[var(--line)] bg-black/25 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className={labelCls}>Why This Story Matters (Side card bullets)</span>
            <button
              type="button"
              onClick={() => addArrayItem('whyItMatters', '')}
              className="cursor-pointer text-xs font-bold text-[var(--red2)] hover:underline"
            >
              + Add bullet
            </button>
          </div>
          <div className="space-y-2">
            {(editing.whyItMatters || []).map((pt, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  className={inputCls}
                  value={pt}
                  onChange={(e) => updateArrayItem('whyItMatters', idx, null, e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => removeArrayItem('whyItMatters', idx)}
                  className="cursor-pointer px-2 text-[var(--dim)] hover:text-[var(--red2)]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Pattern Formula + Caveat */}
        <div className="rounded-lg border border-[var(--line)] bg-black/25 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className={labelCls}>Pattern Formula (Tab 02)</span>
            <button
              type="button"
              onClick={() =>
                addArrayItem('patternFormula', {
                  number: String((editing.patternFormula?.length || 0) + 1).padStart(2, '0'),
                  title: '',
                  description: '',
                })
              }
              className="cursor-pointer text-xs font-bold text-[var(--red2)] hover:underline"
            >
              + Add rule
            </button>
          </div>
          <div className="space-y-3">
            {(editing.patternFormula || []).map((p, idx) => (
              <div key={idx} className="grid gap-2 rounded border border-[var(--line)] p-3 sm:grid-cols-[70px_1fr_auto]">
                <input
                  className={inputCls}
                  value={p.number}
                  onChange={(e) => updateArrayItem('patternFormula', idx, 'number', e.target.value)}
                />
                <input
                  className={inputCls}
                  placeholder="Rule title"
                  value={p.title}
                  onChange={(e) => updateArrayItem('patternFormula', idx, 'title', e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => removeArrayItem('patternFormula', idx)}
                  className="cursor-pointer px-2 text-[var(--dim)] hover:text-[var(--red2)]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <textarea
                  rows={2}
                  className={cn(inputCls, 'sm:col-span-3')}
                  placeholder="Rule explanation"
                  value={p.description}
                  onChange={(e) =>
                    updateArrayItem('patternFormula', idx, 'description', e.target.value)
                  }
                />
              </div>
            ))}
          </div>
          <div className="mt-4">
            <label className={labelCls}>Honest Caveat</label>
            <textarea
              rows={2}
              className={inputCls}
              value={editing.honestCaveat}
              onChange={(e) => setEditing({ ...editing, honestCaveat: e.target.value })}
            />
          </div>
        </div>

        {/* 7-Day Action Plan */}
        <div className="rounded-lg border border-[var(--line)] bg-black/25 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className={labelCls}>7-Day Action Plan (Tab 03)</span>
            <button
              type="button"
              onClick={() =>
                addArrayItem('actionPlan', {
                  day: (editing.actionPlan?.length || 0) + 1,
                  title: '',
                  description: '',
                })
              }
              className="cursor-pointer text-xs font-bold text-[var(--red2)] hover:underline"
            >
              + Add day
            </button>
          </div>
          <div className="space-y-2">
            {(editing.actionPlan || []).map((d, idx) => (
              <div key={idx} className="grid gap-2 rounded border border-[var(--line)] p-3 sm:grid-cols-[75px_1fr_auto]">
                <input
                  type="number"
                  className={inputCls}
                  value={d.day}
                  onChange={(e) =>
                    updateArrayItem('actionPlan', idx, 'day', Number(e.target.value))
                  }
                />
                <input
                  className={inputCls}
                  placeholder="Day title"
                  value={d.title}
                  onChange={(e) => updateArrayItem('actionPlan', idx, 'title', e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => removeArrayItem('actionPlan', idx)}
                  className="cursor-pointer px-2 text-[var(--dim)] hover:text-[var(--red2)]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <input
                  className={cn(inputCls, 'sm:col-span-3')}
                  placeholder="Day description"
                  value={d.description}
                  onChange={(e) =>
                    updateArrayItem('actionPlan', idx, 'description', e.target.value)
                  }
                />
              </div>
            ))}
          </div>
        </div>

        {/* Templates */}
        <div className="rounded-lg border border-[var(--line)] bg-black/25 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className={labelCls}>Templates (Tab 04)</span>
            <button
              type="button"
              onClick={() =>
                addArrayItem('templates', {
                  title: '',
                  description: '',
                  previewSnippet: '',
                  fullContent: '',
                  isLocked: true,
                })
              }
              className="cursor-pointer text-xs font-bold text-[var(--red2)] hover:underline"
            >
              + Add template
            </button>
          </div>
          <div className="space-y-3">
            {(editing.templates || []).map((tpl, idx) => (
              <div key={idx} className="space-y-2 rounded border border-[var(--line)] p-3">
                <div className="flex gap-2">
                  <input
                    className={inputCls}
                    placeholder="Template title"
                    value={tpl.title}
                    onChange={(e) => updateArrayItem('templates', idx, 'title', e.target.value)}
                  />
                  <label className="flex items-center gap-1.5 px-2 text-xs whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={!!tpl.isLocked}
                      onChange={(e) =>
                        updateArrayItem('templates', idx, 'isLocked', e.target.checked)
                      }
                    />
                    Locked
                  </label>
                  <button
                    type="button"
                    onClick={() => removeArrayItem('templates', idx)}
                    className="cursor-pointer px-2 text-[var(--dim)] hover:text-[var(--red2)]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <input
                  className={inputCls}
                  placeholder="Short description"
                  value={tpl.description}
                  onChange={(e) =>
                    updateArrayItem('templates', idx, 'description', e.target.value)
                  }
                />
                <input
                  className={inputCls}
                  placeholder="Blurred preview snippet"
                  value={tpl.previewSnippet}
                  onChange={(e) =>
                    updateArrayItem('templates', idx, 'previewSnippet', e.target.value)
                  }
                />
              </div>
            ))}
          </div>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-disp text-xl font-bold">Dev Breakdowns ({breakdowns.length})</h2>
          <p className="m-0 text-sm text-[var(--muted)]">
            Create, edit, publish, or feature any breakdown stored in MongoDB.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[var(--red)] px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-[var(--red2)]"
        >
          <Plus className="h-4 w-4" /> Add Breakdown
        </button>
      </div>

      <div className="grid gap-3">
        {breakdowns.map((item) => (
          <motion.div
            key={item._id}
            layout
            className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--line)] bg-[var(--panel)] p-5"
          >
            <div className="min-w-0 flex-1">
              <div className="mb-1.5 flex flex-wrap items-center gap-2">
                <span className="font-mono-och rounded bg-white/8 px-2 py-0.5 text-xs font-bold text-[var(--text)]">
                  {item.issueNumber}
                </span>
                <span className="font-mono-och text-xs font-bold text-[var(--red2)] uppercase">
                  {item.categoryLabel}
                </span>
                {item.status === 'published' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[rgba(47,212,140,0.12)] px-2.5 py-0.5 text-xs font-bold text-[var(--green)]">
                    <CheckCircle2 className="h-3 w-3" /> Published
                  </span>
                )}
                {item.status === 'upcoming' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/12 px-2.5 py-0.5 text-xs font-bold text-[var(--amber)]">
                    <Clock className="h-3 w-3" /> Upcoming
                  </span>
                )}
                {item.status === 'draft' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-bold text-[var(--muted)]">
                    <FileEdit className="h-3 w-3" /> Draft
                  </span>
                )}
                {item.isFeatured && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--red-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--red2)]">
                    <Star className="h-3 w-3 fill-current" /> Featured Hero
                  </span>
                )}
              </div>
              <h3 className="font-disp m-0 text-lg font-bold">{item.title}</h3>
              <p className="mt-1 mb-0 line-clamp-2 text-sm text-[var(--muted)]">{item.summary}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!item.isFeatured && (
                <button
                  type="button"
                  onClick={() => handleFeature(item._id)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--line2)] px-3.5 py-2 text-xs font-bold text-[var(--muted)] hover:border-[var(--red2)] hover:text-white"
                  title="Feature this breakdown on Home and Hero"
                >
                  <Star className="h-3.5 w-3.5" /> Feature
                </button>
              )}
              <button
                type="button"
                onClick={() => startEdit(item)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--line2)] px-3.5 py-2 text-xs font-bold text-[var(--text)] hover:bg-white/6"
              >
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[rgba(255,70,94,0.3)] px-3.5 py-2 text-xs font-bold text-[var(--red2)] hover:bg-[var(--red-soft)]"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
