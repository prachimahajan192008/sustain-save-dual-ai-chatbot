import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ExternalLink,
  FileText,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { SupportConfig } from '../types/platform';

interface PublicWebsiteViewProps {
  support: SupportConfig;
  onOpenWebsiteChat: () => void;
  onNavigateWorkspace: (tab: 'crm' | 'admin') => void;
}

export function PublicWebsiteView({
  support,
  onOpenWebsiteChat,
  onNavigateWorkspace,
}: PublicWebsiteViewProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [footerLogoFailed, setFooterLogoFailed] = useState(false);

  // Consultation form state
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadCompany, setLeadCompany] = useState('');
  const [leadTopic, setLeadTopic] = useState('Full Dual AI Platform Deployment');
  const [leadMessage, setLeadMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const telHref = `tel:${support.supportPhone.replace(/\s+/g, '')}`;
  const waHref = `https://wa.me/${support.whatsappNumber.replace(/[^0-9]/g, '')}`;
  const mailHref = `mailto:${support.supportEmail}`;

  const handleInquirySubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!leadName.trim() || !leadEmail.includes('@') || leadPhone.trim().length < 7) {
      setFormError('Please enter your full name, a valid email address, and a phone number.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/public/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: leadName,
          email: leadEmail,
          phone: leadPhone,
          company: leadCompany,
          plan: leadTopic,
          message: leadMessage,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        referenceId?: string;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || 'Could not submit inquiry. Please try again.');
      }
      setSubmittedRef(data.referenceId || 'INQ-CONFIRMED');
      setLeadName('');
      setLeadEmail('');
      setLeadPhone('');
      setLeadCompany('');
      setLeadMessage('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white text-[#0F172A]">
      {/* Hero Split */}
      <section className="max-w-7xl mx-auto px-6 pt-12 pb-16 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <p className="text-xs font-medium text-[#3C9A35] tracking-wide">
                Sustain &amp; Save · Dual AI Chatbot Platform
              </p>
              <h1 className="text-4xl lg:text-5xl font-bold tracking-tight text-[#0F172A] leading-[1.12] [text-wrap:balance]">
                24/7 customer support and read-only CRM intelligence in one platform.
              </h1>
              <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                Built for Sustain &amp; Save and supported by NMD Pvt Ltd. Answer
                website visitors around the clock from your own uploaded company
                documents, while giving internal teams a role-protected CRM Copilot
                with live visual reports.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onOpenWebsiteChat}
                className="px-5 py-2.5 bg-[#1557B0] hover:bg-[#114690] text-white text-sm font-semibold rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                Chat with Website AI
              </button>
              <button
                type="button"
                onClick={() => onNavigateWorkspace('crm')}
                className="px-5 py-2.5 bg-white border border-slate-200 hover:border-slate-300 text-[#0F172A] text-sm font-medium rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open CRM Copilot
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-slate-200">
              <div>
                <p className="text-2xl font-bold font-mono tabular-nums text-[#0F172A]">
                  2 Bots
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Isolated public &amp; CRM
                </p>
              </div>
              <div>
                <p className="text-2xl font-bold font-mono tabular-nums text-[#0F172A]">
                  PDF / DOCX
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Live document training
                </p>
              </div>
              <div>
                <p className="text-2xl font-bold font-mono tabular-nums text-[#3C9A35]">
                  Read-Only
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Role-protected CRM data
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[340px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              {!heroImgFailed ? (
                <img
                  src="/src/assets/images/hero_sustain_save_1795546568125.jpg"
                  alt="Sustain & Save corporate workspace"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-100 to-slate-200">
                  <Building2 className="w-10 h-10 text-[#1557B0] mb-3" />
                  <p className="text-sm font-semibold text-[#0F172A]">
                    Sustain &amp; Save Dual AI Platform
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 01. Dual Chatbot Architecture */}
      <section className="bg-slate-50 border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl lg:text-3xl font-bold text-[#0F172A]">
              01. Dual Chatbot Architecture
            </h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Separate public customer assistance from internal staff analytics.
              Website visitors get immediate answers and human support routing, while
              authenticated employees query CRM metrics safely in read-only mode.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium text-[#1557B0]">
                  Bot 1 · Public Website Assistant
                </p>
                <h3 className="text-lg font-semibold text-[#0F172A] mt-1">
                  Website AI Customer Assistant
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                  <li>· Answers visitor questions 24/7 using your uploaded company docs</li>
                  <li>· Responds naturally to open-ended inquiries powered by Google Gemini</li>
                  <li>· Routes custom quotes or complex requests to Call, WhatsApp &amp; Email</li>
                  <li>· Logs conversations and feedback in the Admin Dashboard</li>
                </ul>
              </div>
              <button
                type="button"
                onClick={onOpenWebsiteChat}
                className="mt-6 w-full py-2.5 px-4 bg-[#1557B0] hover:bg-[#114690] text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
              >
                Launch Website Assistant
              </button>
            </div>

            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium text-[#3C9A35]">
                  Bot 2 · Internal Operations Copilot
                </p>
                <h3 className="text-lg font-semibold text-[#0F172A] mt-1">
                  CRM Read-Only Copilot
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                  <li>· Protected by Firebase Authentication &amp; Role-Based Access Control</li>
                  <li>· Plain-language queries over leads, customers, follow-ups &amp; tickets</li>
                  <li>· Real-time Recharts Pie, Bar &amp; Line operational visualizations</li>
                  <li>· Strict read-only guard prevents accidental edits or deletions</li>
                </ul>
              </div>
              <button
                type="button"
                onClick={() => onNavigateWorkspace('crm')}
                className="mt-6 w-full py-2.5 px-4 bg-[#3C9A35] hover:bg-[#32822c] text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
              >
                Open CRM Copilot
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 02. Core Platform Capabilities */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="max-w-2xl mb-10">
          <h2 className="text-2xl lg:text-3xl font-bold text-[#0F172A]">
            02. Built for Control, Security &amp; Easy Updates
          </h2>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            Your team manages all content, training Q&amp;As, user permissions, and
            escalation queues directly from the Admin Console—without touching code.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <div className="w-10 h-10 rounded-lg bg-slate-100 text-[#1557B0] flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-[#0F172A]">
              Live Document Knowledge Base
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Upload your real brochures, product sheets, PDFs, DOCX files, or FAQ text
              anytime. Content is automatically chunked and indexed so the assistant
              reflects your exact business information.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <div className="w-10 h-10 rounded-lg bg-slate-100 text-[#3C9A35] flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-[#0F172A]">
              Strict Data Isolation &amp; RBAC
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Website Knowledge Base documents and public visitor chats stay completely
              separate from internal CRM data. Staff sign in with Username &amp; Password
              or Google with server-enforced roles.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <div className="w-10 h-10 rounded-lg bg-slate-100 text-[#1557B0] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-[#0F172A]">
              Direct Human Handoff &amp; Audit Logs
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Visitors needing custom pricing or human support can connect immediately
              via Phone, WhatsApp, Email, or the inquiry form below, while every action
              is logged for admin review.
            </p>
          </div>
        </div>
      </section>

      {/* 03. Consultation Form & NMD Pvt Ltd Direct Support */}
      <section
        id="consultation"
        className="bg-slate-50 border-t border-slate-200 py-16"
      >
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Consultation Form */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            <p className="text-xs font-medium text-[#1557B0]">
              03. Get in Touch
            </p>
            <h2 className="text-2xl font-bold text-[#0F172A] mt-1">
              Request a Consultation
            </h2>
            <p className="text-sm text-slate-600 mt-1.5">
              Send your inquiry directly to the Sustain &amp; Save and NMD Pvt Ltd team
              for onboarding, customization, or support.
            </p>

            {submittedRef ? (
              <div className="mt-6 p-5 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                  <CheckCircle2 className="w-5 h-5 text-[#3C9A35]" />
                  Inquiry Submitted Successfully
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  Thank you for reaching out. Your request has been recorded (Reference:{' '}
                  <span className="font-mono font-semibold">{submittedRef}</span>) and our
                  team will respond shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedRef(null)}
                  className="mt-2 text-xs font-semibold text-[#1557B0] hover:underline cursor-pointer"
                >
                  Send another inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="mt-5 space-y-3.5">
                {formError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
                    {formError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={leadName}
                      onChange={(e) => setLeadName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#1557B0]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Company / Organization
                    </label>
                    <input
                      type="text"
                      value={leadCompany}
                      onChange={(e) => setLeadCompany(e.target.value)}
                      placeholder="Your company name"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#1557B0]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Work Email
                    </label>
                    <input
                      type="email"
                      required
                      value={leadEmail}
                      onChange={(e) => setLeadEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#1557B0]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Phone / WhatsApp
                    </label>
                    <input
                      type="tel"
                      required
                      value={leadPhone}
                      onChange={(e) => setLeadPhone(e.target.value)}
                      placeholder="+91 00000 00000"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#1557B0]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Inquiry Topic
                  </label>
                  <select
                    value={leadTopic}
                    onChange={(e) => setLeadTopic(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-hidden focus:border-[#1557B0]"
                  >
                    <option value="Full Dual AI Platform Deployment">
                      Full Dual AI Platform Deployment
                    </option>
                    <option value="Website AI Chatbot Setup">
                      Website AI Chatbot Setup
                    </option>
                    <option value="CRM Copilot & Analytics">
                      CRM Copilot &amp; Analytics
                    </option>
                    <option value="Knowledge Base & Custom Training">
                      Knowledge Base &amp; Custom Training
                    </option>
                    <option value="General Support">General Support</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Message (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={leadMessage}
                    onChange={(e) => setLeadMessage(e.target.value)}
                    placeholder="Share your goals, questions, or preferred callback time..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#1557B0]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 bg-[#1557B0] hover:bg-[#114690] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? 'Submitting Request...' : 'Submit Inquiry'}
                </button>
              </form>
            )}
          </div>

          {/* Direct Support & Office Directory */}
          <div className="lg:col-span-6 space-y-5">
            <div className="space-y-3">
              <p className="text-xs font-medium text-[#3C9A35]">
                Official Implementation &amp; Support Partner
              </p>
              <h3 className="text-2xl font-bold text-[#0F172A]">
                NMD Pvt Ltd — Direct Support &amp; Sales Desk
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                For live platform walkthroughs, custom document training, or technical
                support, connect directly with our Pune team.
              </p>

              <div className="pt-1 flex flex-wrap gap-3">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#3C9A35] hover:bg-[#32822c] text-white text-sm font-medium rounded-lg transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Chat on WhatsApp
                </a>
                <a
                  href={telHref}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1557B0] hover:bg-[#114690] text-white text-sm font-medium rounded-lg transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  Call {support.supportPhone}
                </a>
                <a
                  href={support.contactUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 hover:border-slate-300 text-slate-800 text-sm font-medium rounded-lg transition-colors"
                >
                  Contact Portal
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                  <MapPin className="w-4 h-4 text-[#3C9A35] shrink-0" />
                  Head Office (Pune)
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {support.headOffice}
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                  <MapPin className="w-4 h-4 text-[#1557B0] shrink-0" />
                  Branch Office (Pune)
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {support.branchOffice}
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                  <Phone className="w-4 h-4 text-[#3C9A35] shrink-0" />
                  Phone Support
                </div>
                <a
                  href={telHref}
                  className="block text-sm font-mono tabular-nums font-semibold text-[#1557B0] hover:underline"
                >
                  {support.supportPhone}
                </a>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                  <Mail className="w-4 h-4 text-[#1557B0] shrink-0" />
                  Email Support
                </div>
                <a
                  href={mailHref}
                  className="block text-sm font-medium text-[#1557B0] hover:underline break-all"
                >
                  {support.supportEmail}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2.5">
            {!footerLogoFailed ? (
              <img
                src="/src/assets/images/sustain_save_logo_1795548412643.jpg"
                alt="Sustain & Save logo"
                referrerPolicy="no-referrer"
                onError={() => setFooterLogoFailed(true)}
                className="w-6 h-6 rounded object-contain shrink-0"
              />
            ) : (
              <span className="w-6 h-6 rounded bg-[#1557B0] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                S&amp;S
              </span>
            )}
            <span>
              &copy; {new Date().getFullYear()} Sustain &amp; Save · Delivered by NMD Pvt Ltd
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigateWorkspace('crm')}
              className="hover:text-[#0F172A] transition-colors cursor-pointer"
            >
              CRM Copilot
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onNavigateWorkspace('admin')}
              className="hover:text-[#0F172A] transition-colors cursor-pointer"
            >
              Admin Console
            </button>
            <span aria-hidden="true">·</span>
            <a
              href={support.contactUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#0F172A] transition-colors"
            >
              thedigitalnmd.com/contact
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
