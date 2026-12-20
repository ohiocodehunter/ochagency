import { useEffect, useState } from 'react';
import { Save, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { apiRequest } from '../../lib/api';

const inputCls =
  'w-full rounded-lg border border-[var(--line2)] bg-[#0b0a0f] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none focus:border-[var(--red2)]';
const labelCls =
  'font-mono-och mb-1 block text-[0.68rem] font-bold tracking-[0.12em] text-[var(--dim)] uppercase';

export function SiteSettingsManager({ settings, onUpdated }) {
  const [form, setForm] = useState(() => structuredClone(settings || {}));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings) setForm(structuredClone(settings));
  }, [settings]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({
          ...form,
          devMonthlyPrice: Number(form.devMonthlyPrice) || 499,
        }),
      });
      toast.success('Site settings saved to MongoDB');
      await onUpdated();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const updateTickerText = (key, text) => {
    setForm((prev) => ({
      ...prev,
      [key]: text
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    }));
  };

  return (
    <form
      onSubmit={handleSave}
      className="space-y-6 rounded-xl border border-[var(--line2)] bg-[var(--panel)] p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-4">
        <div>
          <p className="eyebrow">Global &amp; Dev Breakdowns Settings</p>
          <h2 className="font-disp mt-1 text-xl font-bold">
            Tickers, Proof Strip, Dev Pricing, FAQs &amp; Bio
          </h2>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[var(--red)] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[var(--red2)] disabled:opacity-50"
        >
          <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className={labelCls}>Brand Name</label>
          <input
            className={inputCls}
            value={form.brandName || ''}
            onChange={(e) => setForm({ ...form, brandName: e.target.value })}
          />
        </div>
        <div>
          <label className={labelCls}>Brand Tagline</label>
          <input
            className={inputCls}
            value={form.brandTagline || ''}
            onChange={(e) => setForm({ ...form, brandTagline: e.target.value })}
          />
        </div>
        <div>
          <label className={labelCls}>Dev Breakdowns Monthly Price (INR)</label>
          <input
            type="number"
            className={inputCls}
            value={form.devMonthlyPrice ?? 499}
            onChange={(e) => setForm({ ...form, devMonthlyPrice: Number(e.target.value) })}
          />
        </div>
      </div>

      <div className="rounded-lg border border-[var(--line)] bg-black/25 p-4">
        <span className={labelCls}>Direct Buyer Contact &amp; Social Links</span>
        <div className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className={labelCls}>Contact Email</label>
            <input
              type="email"
              className={inputCls}
              placeholder="you@gmail.com"
              value={form.contactEmail || ''}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>LinkedIn URL</label>
            <input
              className={inputCls}
              placeholder="https://www.linkedin.com/in/..."
              value={form.linkedinUrl || ''}
              onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>WhatsApp Number (with country code)</label>
            <input
              className={inputCls}
              placeholder="e.g. 919876543210"
              value={form.whatsappNumber || ''}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>X / Twitter URL</label>
            <input
              className={inputCls}
              placeholder="https://x.com/..."
              value={form.twitterUrl || ''}
              onChange={(e) => setForm({ ...form, twitterUrl: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>GitHub URL</label>
            <input
              className={inputCls}
              placeholder="https://github.com/ohiocodehunter"
              value={form.githubUrl || ''}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className={labelCls}>Home Tickers (one per line)</label>
          <textarea
            rows={4}
            className={inputCls}
            value={(form.homeTickers || []).join('\n')}
            onChange={(e) => updateTickerText('homeTickers', e.target.value)}
          />
        </div>
        <div>
          <label className={labelCls}>Dev Breakdowns Tickers (one per line)</label>
          <textarea
            rows={4}
            className={inputCls}
            value={(form.devTickers || []).join('\n')}
            onChange={(e) => updateTickerText('devTickers', e.target.value)}
          />
        </div>
        <div>
          <label className={labelCls}>Portfolio Tickers (one per line)</label>
          <textarea
            rows={4}
            className={inputCls}
            value={(form.portfolioTickers || []).join('\n')}
            onChange={(e) => updateTickerText('portfolioTickers', e.target.value)}
          />
        </div>
      </div>

      {/* Dev Breakdowns FAQs */}
      <div className="rounded-lg border border-[var(--line)] bg-black/25 p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className={labelCls}>Dev Breakdowns FAQs</span>
          <button
            type="button"
            onClick={() =>
              setForm((prev) => ({
                ...prev,
                devFaqs: [...(prev.devFaqs || []), { question: '', answer: '' }],
              }))
            }
            className="cursor-pointer text-xs font-bold text-[var(--red2)] hover:underline"
          >
            + Add FAQ
          </button>
        </div>
        <div className="space-y-3">
          {(form.devFaqs || []).map((faq, idx) => (
            <div key={idx} className="space-y-2 rounded border border-[var(--line)] p-3">
              <div className="flex gap-2">
                <input
                  className={inputCls}
                  placeholder="Question"
                  value={faq.question}
                  onChange={(e) => {
                    const next = [...form.devFaqs];
                    next[idx] = { ...next[idx], question: e.target.value };
                    setForm({ ...form, devFaqs: next });
                  }}
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      devFaqs: form.devFaqs.filter((_, i) => i !== idx),
                    })
                  }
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
                onChange={(e) => {
                  const next = [...form.devFaqs];
                  next[idx] = { ...next[idx], answer: e.target.value };
                  setForm({ ...form, devFaqs: next });
                }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Founder Bio */}
      <div className="rounded-lg border border-[var(--line)] bg-black/25 p-4">
        <span className={labelCls}>Founder Bio</span>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          <input
            className={inputCls}
            placeholder="Headline"
            value={form.founderBio?.headline || ''}
            onChange={(e) =>
              setForm({
                ...form,
                founderBio: { ...form.founderBio, headline: e.target.value },
              })
            }
          />
          <input
            className={inputCls}
            placeholder="Status line"
            value={form.founderBio?.statusLine || ''}
            onChange={(e) =>
              setForm({
                ...form,
                founderBio: { ...form.founderBio, statusLine: e.target.value },
              })
            }
          />
        </div>
        <textarea
          rows={2}
          className={`${inputCls} mt-3`}
          placeholder="Quote"
          value={form.founderBio?.quote || ''}
          onChange={(e) =>
            setForm({
              ...form,
              founderBio: { ...form.founderBio, quote: e.target.value },
            })
          }
        />
      </div>

      {/* Advanced SEO Settings */}
      <div className="rounded-lg border border-[var(--line)] bg-black/25 p-4">
        <span className={labelCls}>Advanced SEO &amp; Social Metadata</span>
        <div className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className={labelCls}>Canonical Site URL</label>
            <input
              className={inputCls}
              placeholder="https://yourstudio.netlify.app"
              value={form.seo?.siteUrl || ''}
              onChange={(e) =>
                setForm({ ...form, seo: { ...form.seo, siteUrl: e.target.value } })
              }
            />
          </div>
          <div>
            <label className={labelCls}>OG Share Image URL</label>
            <input
              className={inputCls}
              placeholder="/og-card.png"
              value={form.seo?.ogImageUrl || '/og-card.png'}
              onChange={(e) =>
                setForm({ ...form, seo: { ...form.seo, ogImageUrl: e.target.value } })
              }
            />
          </div>
          <div>
            <label className={labelCls}>Google Search Console Token</label>
            <input
              className={inputCls}
              placeholder="google-site-verification code"
              value={form.seo?.googleVerification || ''}
              onChange={(e) =>
                setForm({ ...form, seo: { ...form.seo, googleVerification: e.target.value } })
              }
            />
          </div>
        </div>

        <div className="mt-3">
          <label className={labelCls}>SEO Keywords</label>
          <input
            className={inputCls}
            value={form.seo?.keywords || ''}
            onChange={(e) =>
              setForm({ ...form, seo: { ...form.seo, keywords: e.target.value } })
            }
          />
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Home Page Title</label>
            <input
              className={inputCls}
              value={form.seo?.homeTitle || ''}
              onChange={(e) =>
                setForm({ ...form, seo: { ...form.seo, homeTitle: e.target.value } })
              }
            />
          </div>
          <div>
            <label className={labelCls}>Home Page Meta Description</label>
            <input
              className={inputCls}
              value={form.seo?.homeDescription || ''}
              onChange={(e) =>
                setForm({ ...form, seo: { ...form.seo, homeDescription: e.target.value } })
              }
            />
          </div>
          <div>
            <label className={labelCls}>Dev Breakdowns Title</label>
            <input
              className={inputCls}
              value={form.seo?.devTitle || ''}
              onChange={(e) =>
                setForm({ ...form, seo: { ...form.seo, devTitle: e.target.value } })
              }
            />
          </div>
          <div>
            <label className={labelCls}>Dev Breakdowns Meta Description</label>
            <input
              className={inputCls}
              value={form.seo?.devDescription || ''}
              onChange={(e) =>
                setForm({ ...form, seo: { ...form.seo, devDescription: e.target.value } })
              }
            />
          </div>
          <div>
            <label className={labelCls}>Portfolio Service Title</label>
            <input
              className={inputCls}
              value={form.seo?.portfolioTitle || ''}
              onChange={(e) =>
                setForm({ ...form, seo: { ...form.seo, portfolioTitle: e.target.value } })
              }
            />
          </div>
          <div>
            <label className={labelCls}>Portfolio Service Meta Description</label>
            <input
              className={inputCls}
              value={form.seo?.portfolioDescription || ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  seo: { ...form.seo, portfolioDescription: e.target.value },
                })
              }
            />
          </div>
        </div>
      </div>
    </form>
  );
}
