import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Trash2, Copy, Eye, X } from 'lucide-react';
import { toast } from 'sonner';
import { apiRequest } from '../../lib/api';
import { copyText, inr } from '../../lib/utils';

export function LeadsManager({ waitlist = [], enquiries = [], canManageLeads = true, onUpdated }) {
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const updateWaitlistStatus = async (id, status) => {
    try {
      await apiRequest(`/api/admin/waitlist/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      toast.success('Waitlist status updated');
      await onUpdated();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const deleteWaitlist = async (id) => {
    if (!window.confirm('Remove this waitlist entry?')) return;
    try {
      await apiRequest(`/api/admin/waitlist/${id}`, { method: 'DELETE' });
      toast.success('Waitlist entry removed');
      await onUpdated();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const updateEnquiryStatus = async (id, status) => {
    try {
      await apiRequest(`/api/admin/enquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      toast.success('Enquiry status updated');
      await onUpdated();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const deleteEnquiry = async (id) => {
    if (!window.confirm('Delete this portfolio enquiry?')) return;
    try {
      await apiRequest(`/api/admin/enquiries/${id}`, { method: 'DELETE' });
      toast.success('Enquiry deleted');
      await onUpdated();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-8">
      {/* PORTFOLIO BOOKINGS & ENQUIRIES */}
      <div className="rounded-xl border border-[var(--line2)] bg-[var(--panel)] p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow">Portfolio Bookings</p>
            <h2 className="font-disp mt-1 text-xl font-bold">
              Booked Portfolios &amp; Briefs ({enquiries.length})
            </h2>
          </div>
        </div>

        {enquiries.length === 0 ? (
          <p className="m-0 text-sm text-[var(--muted)]">
            No portfolio bookings yet. When someone clicks “Book my portfolio” on the Portfolio
            Service page, their booking appears here.
          </p>
        ) : (
          <div className="space-y-3">
            {enquiries.map((enq) => (
              <div
                key={enq._id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[var(--line)] bg-black/25 p-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <b className="font-disp text-base">{enq.name || 'Unnamed Lead'}</b>
                    {enq.email && (
                      <span className="font-mono-och text-xs text-[var(--muted)]">
                        {enq.email}
                      </span>
                    )}
                    {enq.phone && (
                      <span className="font-mono-och text-xs text-[var(--green)]">
                        {enq.phone}
                      </span>
                    )}
                    <span className="font-mono-och rounded bg-[var(--red-soft)] px-2 py-0.5 text-xs font-bold text-[var(--red2)]">
                      {inr(enq.estimatedLow)} – {inr(enq.estimatedHigh)}
                    </span>
                  </div>
                  <p className="mt-1 mb-1 text-sm text-[var(--muted)]">
                    {enq.role} · {enq.goal || 'No goal specified'}
                  </p>
                  <span className="font-mono-och block text-[0.7rem] text-[var(--dim)]">
                    Booked {enq.createdAt ? new Date(enq.createdAt).toLocaleString() : ''} · Timeline: {enq.timeline} · Sections: {(enq.selectedSections || []).join(', ')}
                  </span>
                  {enq.links && (
                    <span className="font-mono-och mt-0.5 block text-[0.7rem] text-[var(--muted)]">
                      Links: {enq.links}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {canManageLeads ? (
                    <select
                      value={enq.status}
                      onChange={(e) => updateEnquiryStatus(enq._id, e.target.value)}
                      className="rounded-lg border border-[var(--line2)] bg-[#0b0a0f] px-3 py-1.5 text-xs font-bold text-[var(--text)]"
                    >
                      <option value="new">New</option>
                      <option value="quoted">Quoted</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                      <option value="archived">Archived</option>
                    </select>
                  ) : (
                    <span className="font-mono-och rounded bg-white/8 px-2.5 py-1 text-[0.68rem] uppercase text-[var(--muted)]">
                      {enq.status}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedEnquiry(enq);
                      setNoteDraft(enq.adminNotes || '');
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--line2)] px-3 py-1.5 text-xs font-bold hover:bg-white/6"
                  >
                    <Eye className="h-3.5 w-3.5" /> View Booking
                  </button>
                  {canManageLeads && (
                    <button
                      type="button"
                      onClick={() => deleteEnquiry(enq._id)}
                      className="cursor-pointer rounded-full border border-[rgba(255,70,94,0.3)] p-2 text-[var(--red2)] hover:bg-[var(--red-soft)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* DEV BREAKDOWNS WAITLIST */}
      <div className="rounded-xl border border-[var(--line2)] bg-[var(--panel)] p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow">Dev Breakdowns Founding Cohort</p>
            <h2 className="font-disp mt-1 text-xl font-bold">
              Waitlist Signups ({waitlist.length})
            </h2>
          </div>
        </div>

        {waitlist.length === 0 ? (
          <p className="m-0 text-sm text-[var(--muted)]">
            No waitlist signups yet. Waitlist entries submitted on Dev Breakdowns appear here.
          </p>
        ) : (
          <div className="space-y-2.5">
            {waitlist.map((entry) => (
              <div
                key={entry._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--line)] bg-black/25 p-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <b className="font-disp">{entry.name || 'Student'}</b>
                    <span className="font-mono-och text-xs text-[var(--red2)]">{entry.email}</span>
                  </div>
                  <p className="mt-0.5 mb-0 text-xs text-[var(--muted)]">
                    Goal: {entry.goal} · Joined {new Date(entry.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {canManageLeads ? (
                    <select
                      value={entry.status}
                      onChange={(e) => updateWaitlistStatus(entry._id, e.target.value)}
                      className="rounded-lg border border-[var(--line2)] bg-[#0b0a0f] px-3 py-1.5 text-xs font-bold text-[var(--text)]"
                    >
                      <option value="pending">Pending</option>
                      <option value="invited">Invited</option>
                      <option value="active">Active Member</option>
                      <option value="archived">Archived</option>
                    </select>
                  ) : (
                    <span className="font-mono-och rounded bg-white/8 px-2.5 py-1 text-[0.68rem] uppercase text-[var(--muted)]">
                      {entry.status}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={async () => {
                      await copyText(entry.email);
                      toast.success('Email copied');
                    }}
                    className="cursor-pointer rounded-full border border-[var(--line2)] p-2 text-[var(--muted)] hover:text-white"
                    title="Copy email"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  {canManageLeads && (
                    <button
                      type="button"
                      onClick={() => deleteWaitlist(entry._id)}
                      className="cursor-pointer rounded-full border border-[rgba(255,70,94,0.3)] p-2 text-[var(--red2)] hover:bg-[var(--red-soft)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* BRIEF INSPECT DIALOG */}
      <Dialog.Root
        open={!!selectedEnquiry}
        onOpenChange={(open) => !open && setSelectedEnquiry(null)}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[92vw] max-w-xl -translate-x-1/2 -translate-y-1/2 rounded-xl border border-[var(--line2)] bg-[var(--panel)] p-6 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <Dialog.Title className="font-disp text-lg font-bold">
                Brief from {selectedEnquiry?.name || 'Lead'}
              </Dialog.Title>
              <Dialog.Close className="cursor-pointer rounded-full p-1.5 text-[var(--muted)] hover:bg-white/10 hover:text-white">
                <X className="h-4 w-4" />
              </Dialog.Close>
            </div>
            <pre className="font-mono-och max-h-[42vh] overflow-auto rounded-lg border border-[var(--line)] bg-[#0b0a0f] p-4 text-xs leading-relaxed whitespace-pre-wrap text-[#eadfe2]">
              {selectedEnquiry?.generatedMessage}
            </pre>
            {canManageLeads && (
              <div className="mt-4">
                <label className="font-mono-och mb-1 block text-[0.68rem] font-bold tracking-[0.12em] text-[var(--dim)] uppercase">
                  Admin Notes
                </label>
                <div className="flex gap-2">
                  <input
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder="Quote sent, call scheduled, etc."
                    className="flex-1 rounded-lg border border-[var(--line2)] bg-[#0b0a0f] px-3 py-2 text-xs text-[var(--text)] outline-none focus:border-[var(--red2)]"
                  />
                  <button
                    type="button"
                    disabled={savingNote}
                    onClick={async () => {
                      setSavingNote(true);
                      try {
                        await apiRequest(`/api/admin/enquiries/${selectedEnquiry._id}`, {
                          method: 'PATCH',
                          body: JSON.stringify({ adminNotes: noteDraft }),
                        });
                        toast.success('Admin note saved');
                        await onUpdated();
                      } catch (err) {
                        toast.error(err.message);
                      } finally {
                        setSavingNote(false);
                      }
                    }}
                    className="cursor-pointer rounded-full border border-[var(--line2)] px-4 py-2 text-xs font-bold text-white hover:bg-white/10 disabled:opacity-50"
                  >
                    {savingNote ? 'Saving...' : 'Save Note'}
                  </button>
                </div>
              </div>
            )}
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={async () => {
                  await copyText(selectedEnquiry?.generatedMessage || '');
                  toast.success('Message copied');
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--red)] px-4 py-2 text-xs font-extrabold text-white"
              >
                <Copy className="h-3.5 w-3.5" /> Copy Message
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
