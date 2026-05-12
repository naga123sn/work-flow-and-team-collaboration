import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import UserLayout from "../../components/user/UserLayout";
import { createTicket, getMyTickets } from "../../services/ticketService";

const CreateTicket = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("low");
  const [error, setError] = useState("");
  const [duplicateTicket, setDuplicateTicket] = useState(null);
  const [titleWarning, setTitleWarning] = useState("");
  const [myTickets, setMyTickets] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  // Fetch user's existing tickets for client-side duplicate check
  useEffect(() => {
    getMyTickets()
      .then((res) => setMyTickets(res.data))
      .catch(() => {});
  }, []);

  // Real-time duplicate check as user types
  useEffect(() => {
    if (!title.trim()) {
      setTitleWarning("");
      setDuplicateTicket(null);
      return;
    }

    const match = myTickets.find(
      (t) => t.title.toLowerCase().trim() === title.toLowerCase().trim()
    );

    if (match) {
      setTitleWarning(`Duplicate detected — you already have Ticket #${match.id} with this title.`);
      setDuplicateTicket(match);
    } else {
      setTitleWarning("");
      setDuplicateTicket(null);
    }
  }, [title, myTickets]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Block submit if duplicate found
    if (duplicateTicket) {
      setError(`Duplicate ticket detected. You already submitted Ticket #${duplicateTicket.id} — "${duplicateTicket.title}". Please view your existing ticket or use a different title.`);
      return;
    }

    setSubmitting(true);
    try {
      await createTicket({ title: title.trim(), description, priority });
      navigate("/user/tickets");
    } catch (err) {
      const detail = err.response?.data?.detail;
      // Handle 409 duplicate from backend
      if (err.response?.status === 409) {
        setError(detail || "Duplicate ticket detected.");
      } else {
        setError("Failed to create ticket. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <UserLayout>
      <div className="max-w-4xl mx-auto py-10 px-6">

        {/* Header & Breadcrumb */}
        <div className="mb-10">
          <nav className="flex items-center gap-2 mb-4 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
            <span>Platform</span>
            <span>/</span>
            <span>Tickets</span>
            <span>/</span>
            <span className="text-red-900 font-black">New Submission</span>
          </nav>
          <h1 className="text-4xl font-bold text-slate-900 tracking-tighter">
            Create Support Ticket
          </h1>
          <p className="text-slate-500 text-sm mt-2 font-medium">
            Please provide detailed information to ensure rapid resolution.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          {/* Top accent bar */}
          <div className="h-1.5 w-full bg-[#450a0a]"></div>

          <div className="p-8 md:p-12">

            {/* Error Alert */}
            {error && (
              <div className="mb-8 p-4 bg-red-50 border-l-2 border-red-900 text-red-900 text-xs font-bold uppercase tracking-widest flex items-start gap-3">
                <svg className="w-4 h-4 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className="flex-1">
                  <p>{error}</p>
                  {duplicateTicket && (
                    <button
                      onClick={() => navigate(`/user/tickets/${duplicateTicket.id}`)}
                      className="mt-2 text-[10px] underline hover:no-underline font-black"
                    >
                      → View Existing Ticket #{duplicateTicket.id}
                    </button>
                  )}
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">

              {/* Row 1: Title & Priority */}
              <div className="grid md:grid-cols-3 gap-8">

                {/* Title */}
                <div className="md:col-span-2 group">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 group-focus-within:text-red-900 transition-colors">
                    Incident Title
                  </label>
                  <input
                    type="text"
                    placeholder="Brief summary of the issue"
                    className={`w-full bg-slate-50 border rounded-md px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-1 focus:bg-white transition-all placeholder:text-slate-300 ${
                      duplicateTicket
                        ? "border-orange-400 focus:ring-orange-400 bg-orange-50"
                        : "border-slate-200 focus:ring-red-900"
                    }`}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />

                  {/* Real-time duplicate warning */}
                  {titleWarning && (
                    <div className="mt-2 flex items-start gap-2 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                      <span className="text-orange-500 text-sm shrink-0">⚠️</span>
                      <div className="flex-1">
                        <p className="text-[10px] font-black text-orange-700 uppercase tracking-wider">
                          Duplicate Ticket Detected
                        </p>
                        <p className="text-[10px] text-orange-600 mt-0.5 font-medium">
                          {titleWarning}
                        </p>
                        <button
                          type="button"
                          onClick={() => navigate(`/user/tickets/${duplicateTicket.id}`)}
                          className="mt-1.5 text-[10px] font-black text-orange-700 underline hover:no-underline uppercase tracking-wider"
                        >
                          → View Existing Ticket #{duplicateTicket.id}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Valid title indicator */}
                  {title.trim() && !duplicateTicket && (
                    <p className="mt-1.5 text-[10px] font-bold text-green-600 flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                      </svg>
                      Title is available
                    </p>
                  )}
                </div>

                {/* Priority */}
                <div className="group">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 group-focus-within:text-red-900 transition-colors">
                    Priority Level
                  </label>
                  <div className="relative">
                    <select
                      className="w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-red-900 focus:bg-white appearance-none transition-all cursor-pointer"
                      value={priority}
                      onChange={(e) => setPriority(e.target.value)}
                    >
                      <option value="low">Low - Routine</option>
                      <option value="medium">Medium - Standard</option>
                      <option value="high">High - Urgent</option>
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>

                  {/* Priority indicator */}
                  <div className={`mt-2 px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                    priority === "high"
                      ? "bg-red-50 text-red-600"
                      : priority === "medium"
                      ? "bg-yellow-50 text-yellow-600"
                      : "bg-green-50 text-green-600"
                  }`}>
                    {priority === "high" ? "🔴 Urgent — Fast response" :
                     priority === "medium" ? "🟡 Standard — Normal queue" :
                     "🟢 Routine — Low urgency"}
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="group">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 group-focus-within:text-red-900 transition-colors">
                  Technical Description
                </label>
                <textarea
                  rows={6}
                  placeholder="Describe the steps to reproduce or the nature of the query..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-4 text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-red-900 focus:bg-white transition-all resize-none placeholder:text-slate-300"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
                {/* Character count */}
                <p className="mt-1 text-[10px] text-slate-400 text-right font-medium">
                  {description.length} characters
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-6 border-t border-slate-100">
                <div className="flex items-center gap-3 text-slate-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-[10px] font-bold uppercase tracking-wider">
                    Estimated response: &lt; 2 Hours
                  </span>
                </div>

                <div className="flex gap-4 w-full md:w-auto">
                  <button
                    type="button"
                    onClick={() => navigate("/user/tickets")}
                    className="flex-1 md:flex-none px-8 py-3 bg-white border border-slate-200 text-slate-600 text-[11px] font-black uppercase tracking-[0.2em] rounded hover:bg-slate-50 transition-all"
                  >
                    Discard
                  </button>
                  <button
                    type="submit"
                    disabled={!!duplicateTicket || submitting}
                    className={`flex-1 md:flex-none px-10 py-3 text-[11px] font-black uppercase tracking-[0.2em] rounded shadow-xl transition-all active:scale-95 flex items-center justify-center gap-2 ${
                      duplicateTicket
                        ? "bg-slate-300 text-slate-500 cursor-not-allowed shadow-none"
                        : "bg-[#450a0a] text-white hover:bg-red-900 shadow-red-900/20"
                    }`}
                  >
                    {submitting ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Submitting...
                      </>
                    ) : duplicateTicket ? (
                      "⚠️ Duplicate Title"
                    ) : (
                      "Submit Entry"
                    )}
                  </button>
                </div>
              </div>

            </form>
          </div>
        </div>

        {/* Footer Note */}
        <p className="mt-8 text-center text-slate-400 text-[9px] font-bold uppercase tracking-[0.3em]">
          Secure Transmission Enabled • End-to-End Encrypted Query
        </p>

      </div>
    </UserLayout>
  );
};

export default CreateTicket;