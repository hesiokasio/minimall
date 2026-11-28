'use client';

import React, { useState, useEffect } from 'react';
import {
  Search,
  Ticket,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  MessageSquareReply,
  ChevronDown,
  ChevronUp,
  User,
  CornerDownRight,
  Check,
  Store,
  MapPin,
  Calendar,
  Phone,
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

export default function AdminTicketsPage() {
  const supabase = createClient();

  const [tickets, setTickets] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [isSavingReply, setIsSavingReply] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    fetchTickets();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, itemsPerPage]);

  const fetchTickets = async () => {
    setIsLoading(true);

    const { data: ticketsData, error: ticketsError } = await supabase
      .from('support_tickets')
      .select('*, ticket_messages(*)')
      .order('created_at', { ascending: false });

    if (ticketsError) {
      console.error('Error fetching tickets:', ticketsError);
      setIsLoading(false);
      return;
    }

    if (ticketsData && ticketsData.length > 0) {
      const vendorIds = [...new Set(ticketsData.map((t) => t.vendor_id))];

      const { data: storesData } = await supabase
        .from('stores')
        .select('owner_id, name, phone, mall_id, floor, floor_level, unit_number')
        .in('owner_id', vendorIds);

      let mallsData: any[] = [];
      if (storesData && storesData.length > 0) {
        const mallIds = [...new Set(storesData.map((s) => s.mall_id).filter(Boolean))];
        if (mallIds.length > 0) {
          const { data: mData } = await supabase
            .from('malls')
            .select('id, name')
            .in('id', mallIds);
          mallsData = mData || [];
        }
      }

      const enrichedTickets = ticketsData.map((ticket) => {
        const store = storesData?.find((s) => s.owner_id === ticket.vendor_id);
        const mall = mallsData?.find((m) => m.id === store?.mall_id);
        const sortedMessages = (ticket.ticket_messages || []).sort(
          (a: any, b: any) =>
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );

        return {
          ...ticket,
          ticket_messages: sortedMessages,
          storeName: store?.name || 'Unknown Store',
          storePhone: store?.phone || 'No Phone',
          storeMall: mall?.name || 'Unknown Mall',
          storeFloor: store?.floor_level || (store?.floor === 0 ? 'GF' : store?.floor) || '-',
          storeUnit: store?.unit_number || '-',
        };
      });

      setTickets(enrichedTickets);
    } else {
      setTickets([]);
    }

    setIsLoading(false);
  };

  const handleUpdateStatus = async (ticketId: string, newStatus: string) => {
    const originalTickets = [...tickets];
    setTickets(tickets.map((t) => (t.id === ticketId ? { ...t, status: newStatus } : t)));

    const { error } = await supabase
      .from('support_tickets')
      .update({ status: newStatus })
      .eq('id', ticketId);

    if (error) {
      alert('Error updating ticket status.');
      setTickets(originalTickets);
    } else {
      window.dispatchEvent(new Event('tickets-updated'));
    }
  };

  const handleSaveReply = async (ticketId: string, resolveTicket = false) => {
    if (!replyText.trim() || isSavingReply) return;
    setIsSavingReply(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const messageContent = replyText.trim();
      const nextStatus = resolveTicket ? 'resolved' : 'in_progress';

      const { data: newMsg, error: msgError } = await supabase
        .from('ticket_messages')
        .insert([
          {
            ticket_id: ticketId,
            sender_role: 'admin',
            sender_id: user?.id || null,
            message: messageContent,
          },
        ])
        .select()
        .single();

      if (msgError) throw msgError;

      const { error: updateError } = await supabase
        .from('support_tickets')
        .update({
          admin_reply: messageContent,
          status: nextStatus,
          is_read_by_admin: true,
          is_read_by_vendor: false,
        })
        .eq('id', ticketId);

      if (updateError) throw updateError;

      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                admin_reply: messageContent,
                status: nextStatus,
                is_read_by_admin: true,
                is_read_by_vendor: false,
                ticket_messages: [...(t.ticket_messages || []), newMsg],
              }
            : t
        )
      );
      setReplyText('');
      window.dispatchEvent(new Event('tickets-updated'));
    } catch (err: any) {
      alert('Error sending reply: ' + err.message);
    } finally {
      setIsSavingReply(false);
    }
  };

  const toggleExpand = async (ticket: any) => {
    if (expandedId === ticket.id) {
      setExpandedId(null);
      setReplyText('');
    } else {
      setExpandedId(ticket.id);
      setReplyText('');

      if (!ticket.is_read_by_admin) {
        setTickets((prev) =>
          prev.map((t) => (t.id === ticket.id ? { ...t, is_read_by_admin: true } : t))
        );

        await supabase
          .from('support_tickets')
          .update({ is_read_by_admin: true })
          .eq('id', ticket.id);

        window.dispatchEvent(new Event('tickets-updated'));
      }
    }
  };

  const filteredTickets = tickets.filter((t) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      (t.subject || '').toLowerCase().includes(q) ||
      (t.description || '').toLowerCase().includes(q) ||
      (t.storeName && t.storeName.toLowerCase().includes(q)) ||
      (t.reference && t.reference.toLowerCase().includes(q));

    const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const currentTickets = filteredTickets.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // بخش مشترک نمایش رشته‌گفت‌وگو و کادر پاسخ ادمین (موبایل و دسکتاپ)
  const renderConversationThread = (ticket: any, messages: any[]) => (
    <div className="p-4 sm:p-6 md:p-8 flex flex-col gap-3.5 sm:gap-4 border-l-[3px] border-l-blue-500 bg-zinc-50/70">
      {messages.map((msg: any, idx: number) => {
        const isAdmin = msg.sender_role === 'admin';
        return (
          <div
            key={msg.id}
            className={`flex gap-2.5 sm:gap-4 ${isAdmin ? 'pl-2 sm:pl-10' : ''}`}
          >
            <div
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                isAdmin ? 'bg-zinc-900 text-white' : 'bg-zinc-200 text-zinc-500'
              }`}
            >
              {isAdmin ? (
                <CornerDownRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              ) : (
                <User className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              )}
            </div>
            <div className="flex-1 min-w-0 bg-white border border-zinc-200/70 p-3.5 sm:p-4 rounded-2xl rounded-tl-sm shadow-xs">
              <div className="text-[10px] font-bold uppercase tracking-wider mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <span className={isAdmin ? 'text-zinc-900' : 'text-zinc-400'}>
                  {isAdmin ? 'Admin Reply' : 'Vendor Message'}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {!isAdmin && idx === 0 && ticket.storePhone !== 'No Phone' && (
                    <a
                      href={`tel:${ticket.storePhone}`}
                      className="inline-flex items-center gap-1 font-mono bg-zinc-100 hover:bg-zinc-200/70 px-1.5 py-0.5 rounded text-zinc-600 normal-case transition-colors"
                      dir="ltr"
                    >
                      <Phone className="w-2.5 h-2.5" />
                      {ticket.storePhone}
                    </a>
                  )}
                  <span className="text-zinc-400 font-normal normal-case">
                    {new Date(msg.created_at).toLocaleString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>
              <p className="text-zinc-700 text-xs leading-relaxed whitespace-pre-wrap break-words">
                {msg.message}
              </p>
            </div>
          </div>
        );
      })}

      {/* Admin Reply Box */}
      <div className="flex gap-2.5 sm:gap-4 pl-0 sm:pl-10 pt-1">
        <div className="hidden sm:flex w-8 h-8 rounded-full bg-zinc-900 items-center justify-center shrink-0 mt-2">
          <CornerDownRight className="w-4 h-4 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="bg-white border border-zinc-200/80 p-3.5 sm:p-4 rounded-2xl sm:rounded-tl-sm shadow-xs focus-within:border-zinc-400 focus-within:ring-1 focus-within:ring-zinc-400 transition-all">
            <div className="text-[10px] font-bold text-zinc-900 uppercase tracking-wider mb-2">
              New Admin Reply
            </div>
            <textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Type your reply here. The vendor will be notified..."
              className="w-full bg-transparent border-none p-0 text-sm sm:text-xs text-zinc-700 focus:outline-none focus:ring-0 resize-none min-h-[72px]"
            />
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-end gap-2 mt-3 pt-3 border-t border-zinc-100">
              <button
                type="button"
                onClick={() => handleSaveReply(ticket.id, false)}
                disabled={isSavingReply || !replyText.trim()}
                className="h-10 sm:h-auto px-3 sm:px-3.5 py-2 rounded-xl sm:rounded-lg bg-white border border-zinc-200 text-zinc-800 text-xs sm:text-[11px] font-medium hover:bg-zinc-50 active:bg-zinc-100 transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {isSavingReply ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <MessageSquareReply className="w-3.5 h-3.5" />
                )}
                <span>Send Reply</span>
              </button>
              <button
                type="button"
                onClick={() => handleSaveReply(ticket.id, true)}
                disabled={isSavingReply || !replyText.trim()}
                className="h-10 sm:h-auto px-3 sm:px-3.5 py-2 rounded-xl sm:rounded-lg bg-zinc-900 text-white text-xs sm:text-[11px] font-medium hover:bg-zinc-800 active:bg-zinc-950 transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm cursor-pointer"
              >
                {isSavingReply ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
                <span>Send & Resolve</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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
            Manage and resolve all vendor support requests across the platform.
          </p>
        </div>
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
              placeholder="Search by store name, subject, or reference..."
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
            <p className="text-xs font-medium text-zinc-500">Loading tickets and store data...</p>
          </div>
        ) : filteredTickets.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center h-full flex-1">
            <Ticket className="w-10 h-10 text-zinc-300 mb-3" />
            <h3 className="text-sm font-semibold text-zinc-900">No tickets found</h3>
            <p className="text-xs text-zinc-500 mt-1 max-w-sm">
              There are no support requests matching your criteria.
            </p>
            {(searchQuery || statusFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                }}
                className="mt-4 px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-medium rounded-lg transition-colors cursor-pointer"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Mobile Card List (فقط در موبایل) */}
            <div className="md:hidden divide-y divide-zinc-100 flex-1">
              {currentTickets.map((ticket) => {
                const messages = ticket.ticket_messages || [];
                const isExpanded = expandedId === ticket.id;

                return (
                  <div key={ticket.id} className="bg-white">
                    <div
                      className={`p-4 space-y-3 transition-colors ${
                        isExpanded ? 'bg-zinc-50/90' : ''
                      }`}
                    >
                      {/* Clickable Top Area */}
                      <button
                        type="button"
                        onClick={() => toggleExpand(ticket)}
                        className="w-full text-left space-y-2.5 cursor-pointer"
                      >
                        <div className="flex items-start justify-between gap-2.5">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              {!ticket.is_read_by_admin && (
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

                        {/* Store & Location Box */}
                        <div className="px-3 py-2 rounded-lg bg-zinc-50 border border-zinc-100 space-y-1">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-900 truncate">
                            <Store className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                            <span className="truncate">{ticket.storeName}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 truncate">
                            <MapPin className="w-3 h-3 text-zinc-400 shrink-0" />
                            <span className="truncate">
                              {ticket.storeMall} • Fl {ticket.storeFloor} • Unit {ticket.storeUnit}
                            </span>
                          </div>
                        </div>
                      </button>

                      {/* Bottom Row: Date + Quick Status Select */}
                      <div className="flex items-center justify-between gap-2 pt-0.5">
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

                        <select
                          value={ticket.status}
                          onChange={(e) => handleUpdateStatus(ticket.id, e.target.value)}
                          aria-label="Update ticket status"
                          className="h-9 bg-white border border-zinc-200 text-zinc-700 text-xs font-medium rounded-lg px-2.5 focus:outline-none focus:border-zinc-400 cursor-pointer shadow-2xs"
                        >
                          <option value="open">Set: Open</option>
                          <option value="in_progress">Set: In Progress</option>
                          <option value="resolved">Set: Resolved</option>
                        </select>
                      </div>
                    </div>

                    {/* Expanded Conversation Thread */}
                    {isExpanded && (
                      <div className="border-t border-zinc-200/70">
                        {renderConversationThread(ticket, messages)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Desktop Table (فقط در تبلت و دسکتاپ) */}
            <div className="hidden md:block overflow-x-auto flex-1">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200/80 bg-zinc-50/70 text-[10px] font-bold uppercase tracking-wider text-zinc-500 whitespace-nowrap">
                    <th className="py-3 px-5 w-6"></th>
                    <th className="py-3 px-4">Ticket Subject & Ref</th>
                    <th className="py-3 px-4">Store Name</th>
                    <th className="py-3 px-4">Location</th>
                    <th className="py-3 px-5">Date</th>
                    <th className="py-3 px-5">Status</th>
                    <th className="py-3 px-5 text-right">Quick Action</th>
                  </tr>
                </thead>
                <tbody className="text-xs">
                  {currentTickets.map((ticket) => {
                    const messages = ticket.ticket_messages || [];

                    return (
                      <React.Fragment key={ticket.id}>
                        <tr
                          onClick={() => toggleExpand(ticket)}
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

                          <td className="py-4 px-4 min-w-[200px] max-w-[250px]">
                            <div className="font-semibold text-zinc-900 truncate flex items-center gap-2">
                              {!ticket.is_read_by_admin && (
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

                          <td className="py-4 px-4 text-zinc-900 font-medium whitespace-nowrap">
                            {ticket.storeName}
                          </td>

                          <td className="py-4 px-4 text-zinc-600 whitespace-nowrap">
                            {ticket.storeMall} • Fl {ticket.storeFloor} • Unit {ticket.storeUnit}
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

                          <td
                            className="py-4 px-5 text-right"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <select
                              value={ticket.status}
                              onChange={(e) => handleUpdateStatus(ticket.id, e.target.value)}
                              className="bg-white border border-zinc-200 text-zinc-700 text-[11px] font-medium rounded-lg px-2 py-1.5 focus:outline-none focus:border-zinc-400 cursor-pointer shadow-2xs hover:bg-zinc-50 transition-colors"
                            >
                              <option value="open">Set: Open</option>
                              <option value="in_progress">Set: In Progress</option>
                              <option value="resolved">Set: Resolved</option>
                            </select>
                          </td>
                        </tr>

                        {expandedId === ticket.id && (
                          <tr className="border-b border-zinc-200/80 bg-zinc-50/50">
                            <td colSpan={7} className="p-0">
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
    </div>
  );
}