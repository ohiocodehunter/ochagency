import { useEffect, useState } from 'react';
import * as Switch from '@radix-ui/react-switch';
import { Save, ShieldAlert, UserCheck } from 'lucide-react';
import { toast } from 'sonner';
import { apiRequest } from '../../lib/api';
import { cn } from '../../lib/utils';

const PERMISSION_ITEMS = [
  {
    key: 'manageBreakdowns',
    title: 'Manage Dev Breakdowns',
    description: 'Create, edit, publish, feature, and delete Dev Breakdown issues.',
  },
  {
    key: 'managePortfolioService',
    title: 'Manage Portfolio Service',
    description: 'Edit base price, estimator add-ons, rush fees, included features, and FAQs.',
  },
  {
    key: 'manageProjects',
    title: 'Manage Showcase Projects',
    description: 'Add, hide/show, or delete featured projects (pulseFitX, KenOS, XORA, Cara).',
  },
  {
    key: 'viewLeads',
    title: 'View Waitlist & Client Briefs',
    description: 'See waitlist signups and submitted portfolio enquiry briefs.',
  },
  {
    key: 'manageLeads',
    title: 'Edit & Delete Waitlist / Briefs',
    description: 'Change lead status (invited/quoted/completed) or delete entries.',
  },
  {
    key: 'manageSettings',
    title: 'Manage Site Settings',
    description: 'Change brand text, tickers, contact links, Dev monthly price, and founder bio.',
  },
];

function ToggleRow({ checked, onCheckedChange, title, description }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-[var(--line)] bg-black/25 p-4">
      <div>
        <div className="font-disp text-base font-bold text-[var(--text)]">{title}</div>
        <p className="mt-0.5 mb-0 text-xs text-[var(--muted)]">{description}</p>
      </div>
      <Switch.Root
        checked={!!checked}
        onCheckedChange={onCheckedChange}
        className={cn(
          'relative h-7 w-12 flex-none cursor-pointer rounded-full border border-[var(--line2)] transition-colors',
          checked ? 'bg-[var(--red)]' : 'bg-white/10'
        )}
      >
        <Switch.Thumb className="block h-5 w-5 translate-x-1 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-6" />
      </Switch.Root>
    </div>
  );
}

export function SubAdminAccessManager({ subAdminConfig, onUpdated }) {
  const [form, setForm] = useState({
    enabled: true,
    allowedEmail: '',
    permissions: {
      manageBreakdowns: true,
      managePortfolioService: false,
      manageProjects: false,
      viewLeads: true,
      manageLeads: false,
      manageSettings: false,
    },
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (subAdminConfig) {
      setForm({
        enabled: subAdminConfig.enabled ?? true,
        allowedEmail: subAdminConfig.allowedEmail || '',
        permissions: {
          manageBreakdowns: !!subAdminConfig.permissions?.manageBreakdowns,
          managePortfolioService: !!subAdminConfig.permissions?.managePortfolioService,
          manageProjects: !!subAdminConfig.permissions?.manageProjects,
          viewLeads: !!subAdminConfig.permissions?.viewLeads,
          manageLeads: !!subAdminConfig.permissions?.manageLeads,
          manageSettings: !!subAdminConfig.permissions?.manageSettings,
        },
      });
    }
  }, [subAdminConfig]);

  const setPerm = (key, val) => {
    setForm((prev) => {
      const nextPerms = { ...prev.permissions, [key]: val };
      if (key === 'manageLeads' && val) nextPerms.viewLeads = true;
      if (key === 'viewLeads' && !val) nextPerms.manageLeads = false;
      return { ...prev, permissions: nextPerms };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest('/api/admin/sub-admin', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      toast.success('Sub-Admin permissions saved to MongoDB');
      await onUpdated();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="space-y-6 rounded-xl border border-[var(--line2)] bg-[var(--panel)] p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-4">
        <div>
          <p className="eyebrow">Super Admin Control</p>
          <h2 className="font-disp mt-1 text-xl font-bold">
            Sub-Admin Access &amp; Permissions
          </h2>
          <p className="mt-1 mb-0 text-sm text-[var(--muted)]">
            Choose what the Sub-Admin (signing in with <code className="text-[var(--text)]">SUB_ADMIN_PASSWORD</code>) can see and edit.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[var(--red)] px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-[var(--red2)] disabled:opacity-50"
        >
          <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Permissions'}
        </button>
      </div>

      <ToggleRow
        checked={form.enabled}
        onCheckedChange={(val) => setForm({ ...form, enabled: val })}
        title="Enable Sub-Admin Login"
        description="Turn this off anytime to lock out the Sub-Admin immediately."
      />

      <div className="rounded-lg border border-[var(--line)] bg-black/25 p-4">
        <label
          htmlFor="subadmin-email-lock"
          className="font-mono-och mb-1 block text-[0.68rem] font-bold tracking-[0.12em] text-[var(--dim)] uppercase"
        >
          Optional Sub-Admin Email Lock
        </label>
        <input
          id="subadmin-email-lock"
          type="email"
          value={form.allowedEmail}
          onChange={(e) => setForm({ ...form, allowedEmail: e.target.value })}
          placeholder="Leave blank to allow login with SUB_ADMIN_PASSWORD only"
          className="w-full rounded-lg border border-[var(--line2)] bg-[#0b0a0f] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none placeholder:text-[#5c5563] focus:border-[var(--red2)]"
        />
      </div>

      <div>
        <div className="mb-3 flex items-center gap-2">
          <UserCheck className="h-4 w-4 text-[var(--red2)]" />
          <span className="font-mono-och text-xs font-bold tracking-[0.12em] text-[var(--dim)] uppercase">
            Authorized Sections
          </span>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {PERMISSION_ITEMS.map((item) => (
            <ToggleRow
              key={item.key}
              checked={form.permissions[item.key]}
              onCheckedChange={(val) => setPerm(item.key, val)}
              title={item.title}
              description={item.description}
            />
          ))}
        </div>
      </div>

      <div className="flex items-start gap-2.5 rounded-lg border border-[var(--line)] bg-white/[0.02] p-4 text-xs text-[var(--muted)]">
        <ShieldAlert className="mt-0.5 h-4 w-4 flex-none text-[var(--amber)]" />
        <span>
          Only the <strong>Super Admin</strong> can open this permissions tab or reset database
          defaults. All rules above are enforced on the backend API routes, not just in the UI.
        </span>
      </div>
    </form>
  );
}
