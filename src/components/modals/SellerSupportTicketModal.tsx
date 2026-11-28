'use client';

import React, { useState, useEffect } from 'react';
import { X, Loader2, Send } from 'lucide-react';
import { createClient } from '../../utils/supabase/client';

interface SellerSupportTicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function SellerSupportTicketModal({
  isOpen,
  onClose,
  onSuccess,
}: SellerSupportTicketModalProps) {
  const supabase = createClient();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    subject: '',
    reference: '',
    description: '',
  });

  useEffect(() => {
    if (!isOpen) {
      setForm({ subject: '', reference: '', description: '' });
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.description.trim()) {
      return alert('Subject and description are required.');
    }

    setIsSubmitting(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        alert('You must be logged in to submit a ticket.');
        return;
      }

      const { data: newTicket, error: ticketError } = await supabase
        .from('support_tickets')
        .insert([
          {
            vendor_id: user.id,
            subject: form.subject.trim(),
            reference: form.reference.trim(),
            description: form.description.trim(),
            status: 'open',
            is_read_by_admin: false,
            is_read_by_vendor: true,
          },
        ])
        .select()
        .single();

      if (ticketError) throw ticketError;

      const { error: msgError } = await supabase.from('ticket_messages').insert([
        {
          ticket_id: newTicket.id,
          sender_role: 'vendor',
          sender_id: user.id,
          message: form.description.trim(),
        },
      ]);

      if (msgError) throw msgError;

      setForm({ subject: '', reference: '', description: '' });
      onClose();
      onSuccess();
    } catch (err: any) {
      alert('Error submitting ticket: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      aria-hidden={!isOpen}
      className={`fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4 transition-opacity duration-300 ${
        isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      onClick={() => !isSubmitting && onClose()}
    >
      <div
        className={`bg-white border border-zinc-200/80 rounded-t-2xl sm:rounded-2xl w-full max-w-lg max-h-[90dvh] flex flex-col shadow-xl overflow-hidden transform transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
          isOpen
            ? 'translate-y-0 sm:scale-100 sm:opacity-100'
            : 'translate-y-full sm:translate-y-4 sm:scale-95 sm:opacity-0'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* دستگیره بصری Bottom Sheet در موبایل */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-0.5 bg-white shrink-0">
          <div className="w-10 h-1 rounded-full bg-zinc-200" />
        </div>

        <div className="px-5 sm:px-6 py-4 border-b border-zinc-100 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-sm font-semibold text-zinc-900">
              Submit a Seller Support Ticket
            </h2>
            <p className="text-[11px] text-zinc-500 mt-0.5">
              Describe your issue and our team will respond as soon as possible.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="p-2 -mr-1 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 overflow-y-auto">
          <div>
            <label className="block font-semibold text-zinc-800 mb-1.5 text-xs">
              Subject *
            </label>
            <input
              type="text"
              required
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="Brief summary of issue..."
              className="w-full h-10 sm:h-[38px] px-3 text-sm sm:text-xs bg-zinc-50 border border-zinc-200 rounded-lg focus:bg-white focus:outline-none focus:border-zinc-400 transition-colors"
            />
          </div>

          <div>
            <label className="block font-semibold text-zinc-800 mb-1.5 text-xs">
              Order or SKU Reference (Optional)
            </label>
            <input
              type="text"
              value={form.reference}
              onChange={(e) => setForm({ ...form, reference: e.target.value })}
              placeholder="e.g. VNG-2025-8841 or AES-HB-500"
              className="w-full h-10 sm:h-[38px] px-3 text-sm sm:text-xs bg-zinc-50 border border-zinc-200 rounded-lg focus:bg-white focus:outline-none focus:border-zinc-400 transition-colors"
            />
          </div>

          <div>
            <label className="block font-semibold text-zinc-800 mb-1.5 text-xs">
              Description *
            </label>
            <textarea
              rows={4}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Explain your issue or request in detail..."
              className="w-full p-3 text-sm sm:text-xs bg-zinc-50 border border-zinc-200 rounded-lg focus:bg-white focus:outline-none focus:border-zinc-400 transition-colors resize-none"
            />
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2 pt-3 border-t border-zinc-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="w-full sm:w-auto h-10 sm:h-auto px-4 py-2 rounded-xl sm:rounded-lg bg-white border border-zinc-200 text-zinc-700 text-xs font-medium hover:bg-zinc-50 transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto h-11 sm:h-auto px-4 py-2 rounded-xl sm:rounded-lg bg-zinc-900 text-white text-xs font-medium hover:bg-zinc-800 active:bg-zinc-950 transition-colors disabled:opacity-60 flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
            >
              {isSubmitting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              {isSubmitting ? 'Submitting...' : 'Submit Support Ticket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}