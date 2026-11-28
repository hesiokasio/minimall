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
  Send,
  Lock,
  Calendar,
} from 'lucide-react';
import { createClient } from '../../../../utils/supabase/client';
import TablePagination from '../../../../components/layout/TablePagination';
import SellerSupportTicketModal from '../../../../components/modals/SellerSupportTicketModal';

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

  useEffect(() => {
    fetchTickets();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, itemsPerPage]);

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

  const renderConversationThread = (ticket: any, messages: any[]) => (
    <div className="p-4 sm:p-6 md:p-8 flex flex-col gap-3.5 sm:gap-4 border-l-[3px] border-l-blue-500 bg-zinc-50/70">
      {messages.map((msg: any) => {
        const isAdmin = msg.sender_role === 'admin';
        return (
          <div
            key={msg.id}
            className={`flex gap-2.5 sm:gap-4 ${isAdmin ? 'pl-2 sm:pl-10' : ''}`}
          >
            <div
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                isAdmin ? 'bg-zinc-900 text-white' : 'bg-zinc-200 text-zinc-600'
              }`}
            >
              {isAdmin ? (
                <CornerDownRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              ) : (
                <User className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              )}
            </div>
            <div
              className={`flex-1 min-w-0 p-3.5 sm:p-4 rounded-2xl rounded-tl-sm shadow-xs border ${
                isAdmin
                  ? 'bg-white border-zinc-200/90'
                  : 'bg-white/90 border-zinc-200/60'
              }`}
            >
              <div className="text-[10px] font-bold uppercase tracking-wider mb-1.5 flex items-center justify-between gap-2">
                <span className={isAdmin ? 'text-zinc-900' : 'text-zinc-400'}>
                  {isAdmin ? 'Admin Reply' : 'Your Message'}
                </span>
                <span className="text-zinc-400 font-normal normal-case shrink-0">
                  {new Date(msg.created_at).toLocaleString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
              <p className="text-zinc-700 text-xs leading-relaxed whitespace-pre-wrap break-words">
                {msg.message}
              </p>
            </div>
          </div>
        );
      })}

      {ticket.status === 'resolved' ? (
        <div className="mt-1 flex items-start sm:items-center gap-2 text-xs text-zinc-500 bg-zinc-100/90 border border-zinc-200/80 rounded-xl px-3.5 py-3">
          <Lock className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5 sm:mt-0" />
          <span className="leading-relaxed">
            This ticket has been marked as resolved. Open a new ticket if you need further assistance.
          </span>
        </div>
      ) : (
        <div className="mt-1 pt-3.5 border-t border-zinc-200/70 flex flex-col sm:flex-row gap-2.5">
          <textarea
            rows={2}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Write a follow-up reply..."
            className="flex-1 p-3 text-sm sm:text-xs bg-white border border-zinc-200 rounded-xl focus:outline-none focus:border-zinc-400 transition-colors resize-none"
          />
          <button
            type="button"
            onClick={() => handleSendReply(ticket.id)}
            disabled={isSendingReply || !replyText.trim()}
            className="w-full sm:w-auto h-10 sm:h-auto sm:self-end inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-900 text-white text-xs font-medium hover:bg-zinc-800 active:bg-zinc-950 transition-colors disabled:opacity-50 cursor-pointer shrink-0"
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
  );

  return (
    <div className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg sm:text-2xl font-semibold text-zinc-900 tracking-tight">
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
          className="w-full sm:w-auto h-10 sm:h-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-900 text-white text-xs font-medium hover:bg-zinc-800 active:bg-zinc-950 transition-colors shadow-sm cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          New Support Ticket
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-zinc-200/80 rounded-xl p-3.5 sm:p-4 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          <div className="lg:col-span-3 relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by subject, description, or reference..."
              className="w-full h-10 sm:h-[38px] pl-9 pr-3 text-sm sm:text-xs bg-zinc-50 border border-zinc-200 rounded-lg focus:bg-white focus:outline-none focus:border-zinc-400 transition-colors"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full h-10 sm:h-[38px] px-3 text-sm sm:text-xs bg-zinc-50 border border-zinc-200 rounded-lg text-zinc-700 focus:outline-none focus:bg-white transition-colors cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>
      </div>

      {/* Tickets Container */}
      <div className="bg-white border border-zinc-200/80 rounded-xl overflow-hidden shadow-sm flex flex-col min-h-[360px]">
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
            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-zinc-100 flex-1">
              {currentTickets.map((ticket) => {
                const messages = ticket.ticket_messages || [];
                const lastMsg = messages[messages.length - 1];
                const hasAdminReply =
                  messages.some((m: any) => m.sender_role === 'admin') ||
                  Boolean(ticket.admin_reply);
                const isExpanded = expandedId === ticket.id;
                const isUnread = hasAdminReply && !ticket.is_read_by_vendor;

                return (
                  <div key={ticket.id} className="bg-white">
                    <button
                      type="button"
                      onClick={() => toggleExpand(ticket.id)}
                      className={`w-full text-left p-4 space-y-2.5 transition-colors cursor-pointer ${
                        isExpanded ? 'bg-zinc-50/90' : 'active:bg-zinc-50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            {isUnread && (
                              <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                            )}
                            <h3 className="text-sm font-semibold text-zinc-900 truncate">
                              {ticket.subject}
                            </h3>
                          </div>
                          {ticket.reference && (
                            <div className="text-[11px] text-zinc-500 font-mono mt-0.5">
                              Ref: {ticket.reference}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <StatusBadge status={ticket.status} />
                          <span className="text-zinc-400">
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed">
                        {lastMsg?.message || ticket.description}
                      </p>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <div className="inline-flex items-center gap-1 text-[11px] text-zinc-400">
                          <Calendar className="w-3 h-3 shrink-0" />
                          <span>
                            {new Date(ticket.created_at).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </span>
                        </div>

                        {hasAdminReply ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-zinc-900 text-white text-[10px] font-medium">
                            Reply Received
                          </span>
                        ) : (
                          <span className="text-[11px] text-zinc-400 font-medium">
                            Awaiting Reply
                          </span>
                        )}
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="border-t border-zinc-200/70">
                        {renderConversationThread(ticket, messages)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto flex-1">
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
                              {renderConversationThread(ticket, messages)}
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

      {/* فراخوانی مودال جداشده */}
      <SellerSupportTicketModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchTickets}
      />
    </div>
  );
}