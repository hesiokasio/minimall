'use client';

import React, { useState, useEffect } from 'react';
import {
  Search,
  Ticket,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ChevronDown,
  ChevronUp,
  User,
  CornerDownRight,
  Plus,
  X,
  Send,
  Lock,
} from 'lucide-react';
import { createClient } from '../../../../utils/supabase/client';
import TablePagination from '../../../../components/layout/TablePagination';

const StatusBadge = ({ status }: { status: string }) => {
  if (status === 'in_progress') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200/60 text-amber-700 text-[11px] font-medium whitespace-nowrap">
        <Clock className="w-3.5 h-3.5" />
        In Progress
      </span>
    );
  }
  if (status === 'resolved') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/60 text-emerald-700 text-[11px] font-medium whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Resolved
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-100 border border-zinc-200/80 text-zinc-700 text-[11px] font-medium whitespace-nowrap">
      <AlertCircle className="w-3.5 h-3.5" />
      Open
    </span>
  );
};

export default function SellerSupportPage() {
  const supabase = createClient();

  const [tickets, setTickets] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [isSendingReply, setIsSendingReply] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    subject: '',
    reference: '',
    description: '',
  });

  useEffect(() => {
    fetchTickets();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter]);

  const fetchTickets = async () => {
    setIsLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setIsLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('support_tickets')
      .select('*, ticket_messages(*)')
      .eq('vendor_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching tickets:', error);
    } else {
      const normalized = (data || []).map((t: any) => ({
        ...t,
        ticket_messages: (t.ticket_messages || []).sort(
          (a: any, b: any) =>
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        ),
      }));
      setTickets(normalized);
    }

    setIsLoading(false);
  };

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
      setIsModalOpen(false);
      fetchTickets();
    } catch (err: any) {
      alert('Error submitting ticket: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendReply = async (ticketId: string) => {
    if (!replyText.trim() || isSendingReply) return;

    setIsSendingReply(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const messageContent = replyText.trim();

      const { data: newMsg, error: msgError } = await supabase
        .from('ticket_messages')
        .insert([
          {
            ticket_id: ticketId,
            sender_role: 'vendor',
            sender_id: user.id,
            message: messageContent,
          },
        ])
        .select()
        .single();

      if (msgError) throw msgError;

      await supabase
        .from('support_tickets')
        .update({
          status: 'open',
          is_read_by_admin: false,
          is_read_by_vendor: true,
        })
        .eq('id', ticketId);

      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                status: 'open',
                is_read_by_vendor: true,
                ticket_messages: [...(t.ticket_messages || []), newMsg],
              }
            : t
        )
      );
      setReplyText('');
    } catch (err: any) {
      alert('Error sending reply: ' + err.message);
    } finally {
      setIsSendingReply(false);
    }
  };

  const toggleExpand = async (id: string) => {
    const isOpening = expandedId !== id;
    setExpandedId(isOpening ? id : null);
    setReplyText('');

    if (isOpening) {
      const ticket = tickets.find((t) => t.id === id);
      if (ticket?.admin_reply && !ticket.is_read_by_vendor) {
        setTickets((prev) =>
          prev.map((t) => (t.id === id ? { ...t, is_read_by_vendor: true } : t))
        );

        await supabase
          .from('support_tickets')
          .update({ is_read_by_vendor: true })
          .eq('id', id);

        window.dispatchEvent(new Event('vendor-tickets-updated'));
      }
    }
  };

  const filteredTickets = tickets.filter((t) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      (t.subject || '').toLowerCase().includes(q) ||
      (t.description || '').toLowerCase().includes(q) ||
      (t.reference || '').toLowerCase().includes(q);

    const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const currentTickets = filteredTickets.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-semibold text-zinc-900 tracking-tight">
              Support Tickets
            </h1>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-zinc-100 text-zinc-700 border border-zinc-200/80">
              {tickets.length} Total
            </span>
          </div>
          <p className="text-xs sm:text-sm text-zinc-500 mt-1">
            Submit support requests and track official replies from the platform team.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-900 text-white text-xs font-medium hover:bg-zinc-800 transition-colors shadow-sm cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          New Support Ticket
        </button>
      </div>

      <div className="bg-white border border-zinc-200/80 rounded-xl p-4 space-y-3 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="lg:col-span-3 relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by subject, description, or reference..."
              className="w-full h-[38px] pl-9 pr-3 text-xs bg-zinc-50 border border-zinc-200 rounded-lg focus:bg-white focus:outline-none focus:border-zinc-400 transition-colors"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full h-[38px] px-3 text-xs bg-zinc-50 border border-zinc-200 rounded-lg text-zinc-700 focus:outline-none focus:bg-white transition-colors cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>
      </div>

      <div className="bg-white border border-zinc-200/80 rounded-xl overflow-hidden shadow-sm flex flex-col min-h-[400px]">
        {isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center p-12">
            <Loader2 className="w-8 h-8 text-zinc-400 animate-spin mb-3" />
            <p className="text-xs font-medium text-zinc-500">Loading your tickets...</p>
          </div>
        ) : filteredTickets.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center h-full flex-1">
            <Ticket className="w-10 h-10 text-zinc-300 mb-3" />
            <h3 className="text-sm font-semibold text-zinc-900">No tickets found</h3>
            <p className="text-xs text-zinc-500 mt-1 max-w-sm">
              {tickets.length === 0
                ? "You haven't submitted any support requests yet."
                : 'There are no support requests matching your criteria.'}
            </p>
            {tickets.length === 0 && (
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-900 text-white text-xs font-medium hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Submit First Ticket
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200/80 bg-zinc-50/70 text-[10px] font-bold uppercase tracking-wider text-zinc-500 whitespace-nowrap">
                    <th className="py-3 px-5 w-6"></th>
                    <th className="py-3 px-4">Ticket Subject & Ref</th>
                    <th className="py-3 px-4">Message Preview</th>
                    <th className="py-3 px-5">Date</th>
                    <th className="py-3 px-5">Status</th>
                    <th className="py-3 px-5 text-right">Response</th>
                  </tr>
                </thead>
                <tbody className="text-xs">
                  {currentTickets.map((ticket) => {
                    const messages = ticket.ticket_messages || [];
                    const lastMsg = messages[messages.length - 1];
                    const hasAdminReply =
                      messages.some((m: any) => m.sender_role === 'admin') ||
                      Boolean(ticket.admin_reply);

                    return (
                      <React.Fragment key={ticket.id}>
                        <tr
                          onClick={() => toggleExpand(ticket.id)}
                          className={`group border-b border-zinc-100 cursor-pointer transition-colors ${
                            expandedId === ticket.id ? 'bg-zinc-50/80' : 'hover:bg-zinc-50/50'
                          }`}
                        >
                          <td className="py-4 px-5 text-zinc-400 group-hover:text-zinc-600 transition-colors">
                            {expandedId === ticket.id ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </td>

                          <td className="py-4 px-4 min-w-[200px] max-w-[260px]">
                           <div className="font-semibold text-zinc-900 truncate flex items-center gap-2">
                             {hasAdminReply && !ticket.is_read_by_vendor && (
                               <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                             )}
                             <span className="truncate">{ticket.subject}</span>
                           </div>
                           {ticket.reference && (
                             <div className="text-[10px] text-zinc-500 font-mono mt-0.5">
                               Ref: {ticket.reference}
                             </div>
                           )}
                          </td>

                          <td className="py-4 px-4 text-zinc-500 max-w-[300px]">
                            <div className="truncate">
                              {lastMsg?.message || ticket.description}
                            </div>
                          </td>

                          <td className="py-4 px-5 text-zinc-500 whitespace-nowrap">
                            {new Date(ticket.created_at).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </td>

                          <td className="py-4 px-5">
                            <StatusBadge status={ticket.status} />
                          </td>

                          <td className="py-4 px-5 text-right whitespace-nowrap">
                            {hasAdminReply ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-900 text-white text-[11px] font-medium">
                                Reply Received
                              </span>
                            ) : (
                              <span className="text-[11px] text-zinc-400 font-medium">
                                Awaiting Reply
                              </span>
                            )}
                          </td>
                        </tr>

                        {expandedId === ticket.id && (
                          <tr className="border-b border-zinc-200/80 bg-zinc-50/50">
                            <td colSpan={6} className="p-0">
                              <div className="p-6 sm:p-8 animate-in slide-in-from-top-2 duration-200 fade-in flex flex-col gap-4 border-l-[3px] border-l-blue-500">
                                {messages.map((msg: any) => {
                                  const isAdmin = msg.sender_role === 'admin';
                                  return (
                                    <div
                                      key={msg.id}
                                      className={`flex gap-4 ${isAdmin ? 'pl-4 sm:pl-12' : ''}`}
                                    >
                                      <div
                                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1 ${
                                          isAdmin
                                            ? 'bg-zinc-900 text-white'
                                            : 'bg-zinc-200 text-zinc-600'
                                        }`}
                                      >
                                        {isAdmin ? (
                                          <CornerDownRight className="w-4 h-4" />
                                        ) : (
                                          <User className="w-4 h-4" />
                                        )}
                                      </div>
                                      <div className="flex-1 bg-white border border-zinc-200/70 p-4 rounded-2xl rounded-tl-sm shadow-sm">
                                        <div className="text-[10px] font-bold uppercase tracking-wider mb-2 flex items-center justify-between">
                                          <span className={isAdmin ? 'text-zinc-900' : 'text-zinc-400'}>
                                            {isAdmin ? 'Admin Reply' : 'Your Message'}
                                          </span>
                                          <span className="text-zinc-400 font-normal normal-case">
                                            {new Date(msg.created_at).toLocaleString('en-US', {
                                              month: 'short',
                                              day: 'numeric',
                                              hour: '2-digit',
                                              minute: '2-digit',
                                            })}
                                          </span>
                                        </div>
                                        <p className="text-zinc-700 text-xs leading-relaxed whitespace-pre-wrap">
                                          {msg.message}
                                        </p>
                                      </div>
                                    </div>
                                  );
                                })}

                                {ticket.status === 'resolved' ? (
                                  <div className="mt-2 flex items-center gap-2 text-xs text-zinc-500 bg-zinc-100/80 border border-zinc-200/80 rounded-xl px-4 py-3">
                                    <Lock className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                                    <span>
                                      This ticket has been marked as resolved. Open a new ticket if you need further assistance.
                                    </span>
                                  </div>
                                ) : (
                                  <div className="mt-2 pt-4 border-t border-zinc-200/70 flex flex-col sm:flex-row gap-2.5">
                                    <textarea
                                      rows={2}
                                      value={replyText}
                                      onChange={(e) => setReplyText(e.target.value)}
                                      placeholder="Write a follow-up reply..."
                                      className="flex-1 p-3 text-xs bg-white border border-zinc-200 rounded-xl focus:outline-none focus:border-zinc-400 transition-colors resize-none"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => handleSendReply(ticket.id)}
                                      disabled={isSendingReply || !replyText.trim()}
                                      className="self-end inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-900 text-white text-xs font-medium hover:bg-zinc-800 transition-colors disabled:opacity-50 cursor-pointer shrink-0"
                                    >
                                      {isSendingReply ? (
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                      ) : (
                                        <Send className="w-3.5 h-3.5" />
                                      )}
                                      Send Reply
                                    </button>
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <TablePagination
              totalItems={filteredTickets.length}
              currentPage={currentPage}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={setItemsPerPage}
            />
          </>
        )}
      </div>

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => !isSubmitting && setIsModalOpen(false)}
        >
          <div
            className="bg-white border border-zinc-200/80 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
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
                onClick={() => setIsModalOpen(false)}
                disabled={isSubmitting}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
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
                  className="w-full h-[38px] px-3 text-xs bg-zinc-50 border border-zinc-200 rounded-lg focus:bg-white focus:outline-none focus:border-zinc-400 transition-colors"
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
                  className="w-full h-[38px] px-3 text-xs bg-zinc-50 border border-zinc-200 rounded-lg focus:bg-white focus:outline-none focus:border-zinc-400 transition-colors"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-800 mb-1.5 text-xs">
                  Description *
                </label>
                <textarea
                  rows={5}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Explain your issue or request in detail..."
                  className="w-full p-3 text-xs bg-zinc-50 border border-zinc-200 rounded-lg focus:bg-white focus:outline-none focus:border-zinc-400 transition-colors resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-lg bg-white border border-zinc-200 text-zinc-700 text-xs font-medium hover:bg-zinc-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-lg bg-zinc-900 text-white text-xs font-medium hover:bg-zinc-800 transition-colors disabled:opacity-60 flex items-center gap-1.5 cursor-pointer shadow-sm"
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
      )}
    </div>
  );
}