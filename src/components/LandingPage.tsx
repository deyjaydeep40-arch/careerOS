/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { ArrowRight, Sparkles, CheckCircle2, ChevronDown, ChevronUp, Star, Code, BarChart3, Briefcase, FileText } from "lucide-react";
import { motion } from "motion/react";

interface LandingPageProps {
  onGetStarted: () => void;
  onLoginClick: () => void;
  onProUpgradeClick: () => void;
}

export default function LandingPage({ onGetStarted, onLoginClick, onProUpgradeClick }: LandingPageProps) {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const faqs = [
    {
      q: "How does the ATS Resume Matcher compute the compatibility score?",
      a: "Our ATS Matcher is powered by advanced AI. It does not just look for naive exact matches; it parses the conceptual semantic requirements of the job description (such as frameworks, methodologies, and engineering principles) and cross-references them with your work experience and projects, delivering an objective alignment score and specific missing keywords."
    },
    {
      q: "Can I download my finalized resume as a standard PDF?",
      a: "Yes! Career OS provides beautifully pre-styled templates designed in accordance with standard ATS layouts. You can immediately trigger a PDF export or print directly from the live resume builder tab."
    },
    {
      q: "Is Career OS free for students and early-career developers?",
      a: "Absolutely. Our Core plan is 100% free and includes our fully functional resume builder, active job application tracker, and standard ATS match scans. For advanced AI-powered prep sessions, we offer an affordable Career Pro tier."
    },
    {
      q: "Do I need to hook up my own AI API key?",
      a: "No setup is required! We provide high-quality defaults automatically. However, developers wanting full unlimited custom control can optionally provide their own secret key in the app settings tab."
    }
  ];

  return (
    <div className="bg-slate-950 text-slate-100 min-h-screen selection:bg-indigo-500 selection:text-white overflow-x-hidden">
      {/* Header */}
      <header className="border-b border-slate-900 sticky top-0 bg-slate-950/80 backdrop-blur-md z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Sparkles className="w-5 h-5 text-white animate-pulse" />
            </div>
            <span className="text-xl font-bold font-sans tracking-tight bg-gradient-to-r from-white via-indigo-100 to-indigo-300 bg-clip-text text-transparent">
              Career OS
            </span>
          </div>

          <nav className="hidden md:flex space-x-8 text-sm font-medium text-slate-400">
            <a href="#features" className="hover:text-white transition">Features</a>
            <a href="#pricing" className="hover:text-white transition">Pricing</a>
            <a href="#faq" className="hover:text-white transition">FAQ</a>
          </nav>

          <div className="flex items-center space-x-4">
            <button
              onClick={onLoginClick}
              className="text-sm font-semibold text-slate-300 hover:text-white transition cursor-pointer px-3 py-2"
            >
              Sign In
            </button>
            <button
              onClick={onGetStarted}
              className="relative inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl transition cursor-pointer shadow-lg shadow-indigo-500/25 border border-indigo-500/30 overflow-hidden group"
            >
              <span className="relative z-10 flex items-center gap-1">
                Launch App <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative pt-20 pb-16 md:pt-28 md:pb-24 overflow-hidden">
        {/* Ambient Glow background */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-1/3 left-1/4 -translate-y-1/2 w-[300px] h-[300px] bg-purple-500/5 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-950/60 border border-indigo-900 text-indigo-300 text-xs font-semibold mb-6 shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Empowering early-career developers with advanced AI
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl sm:text-6xl font-bold tracking-tight text-white mb-6 leading-tight max-w-4xl mx-auto"
          >
            The Operating System for Your{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-indigo-300 bg-clip-text text-transparent">
              Technical Career
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg text-slate-400 mb-10 max-w-2xl mx-auto font-sans font-light leading-relaxed"
          >
            Create beautifully structured, ATS-optimized resumes, score matches with AI against job posts, prep with realistic interview simulations, and track applications—all inside a single dashboard.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button
              onClick={onGetStarted}
              className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl font-semibold shadow-xl shadow-indigo-500/10 flex items-center justify-center gap-2 cursor-pointer transition-all duration-200 border border-indigo-400/20"
            >
              Get Started for Free <ArrowRight className="w-5 h-5" />
            </button>
            <a
              href="#features"
              className="w-full sm:w-auto px-6 py-4 bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-800 hover:border-slate-700 rounded-xl font-semibold flex items-center justify-center transition"
            >
              Explore Features
            </a>
          </motion.div>

          {/* Social Proof */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="mt-16 pt-12 border-t border-slate-900/60 max-w-4xl mx-auto"
          >
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-6">
              Loved by early developers at top tech leaders
            </p>
            <div className="flex flex-wrap items-center justify-center gap-8 md:gap-16 opacity-40 grayscale contrast-200">
              <span className="text-xl font-bold tracking-tight text-white">stripe</span>
              <span className="text-xl font-bold tracking-tight text-white">vercel</span>
              <span className="text-xl font-bold tracking-tight text-white">LINEAR</span>
              <span className="text-xl font-bold tracking-tight text-white">Framer</span>
              <span className="text-xl font-bold tracking-tight text-white">airbnb</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features section */}
      <section id="features" className="py-24 border-t border-slate-900 bg-slate-950/40 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-3">All-in-one suite</h2>
            <p className="text-3xl sm:text-4xl font-bold text-white mb-4">Every tool you need to stand out</p>
            <p className="text-slate-400">Stop juggling between word documents, folders, spreadsheets, and sticky notes. Career OS consolidates your entire application funnel.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Feature 1 */}
            <div className="bg-slate-900/40 border border-slate-900 p-6 rounded-2xl hover:border-indigo-500/30 transition group duration-200">
              <div className="w-12 h-12 rounded-xl bg-indigo-950 border border-indigo-900 text-indigo-400 flex items-center justify-center mb-5 group-hover:scale-110 transition duration-200">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Resume Tailor</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Build ATS-ready resumes via clean form controls and view live, beautiful layouts immediately.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-slate-900/40 border border-slate-900 p-6 rounded-2xl hover:border-purple-500/30 transition group duration-200">
              <div className="w-12 h-12 rounded-xl bg-purple-950 border border-purple-900 text-purple-400 flex items-center justify-center mb-5 group-hover:scale-110 transition duration-200">
                <Code className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">ATS Score Scanner</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Paste any job description and scan for missing core technical keywords and bullet suggestions.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-slate-900/40 border border-slate-900 p-6 rounded-2xl hover:border-indigo-500/30 transition group duration-200">
              <div className="w-12 h-12 rounded-xl bg-indigo-950 border border-indigo-900 text-indigo-400 flex items-center justify-center mb-5 group-hover:scale-110 transition duration-200">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">AI Interview Coach</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Generate highly role-specific mock questions and receive descriptive feedback and scoring on typed answers.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="bg-slate-900/40 border border-slate-900 p-6 rounded-2xl hover:border-purple-500/30 transition group duration-200">
              <div className="w-12 h-12 rounded-xl bg-purple-950 border border-purple-900 text-purple-400 flex items-center justify-center mb-5 group-hover:scale-110 transition duration-200">
                <Briefcase className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Application Tracker</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Keep an elegant log of salaries, positions, companies, status histories, and deadlines.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Real Testimonial */}
      <section className="py-24 border-t border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-tr from-slate-900 via-indigo-950/20 to-slate-900 border border-slate-800 rounded-3xl p-8 md:p-12 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-[80px] pointer-events-none" />
            
            <div className="relative z-10 flex flex-col md:flex-row gap-8 items-center justify-between">
              <div className="max-w-2xl">
                <div className="flex items-center space-x-1 mb-4 text-amber-400">
                  <Star className="w-5 h-5 fill-current" />
                  <Star className="w-5 h-5 fill-current" />
                  <Star className="w-5 h-5 fill-current" />
                  <Star className="w-5 h-5 fill-current" />
                  <Star className="w-5 h-5 fill-current" />
                </div>
                <blockquote className="text-xl md:text-2xl font-light text-slate-200 leading-relaxed mb-6 font-sans">
                  "Using Career OS, I matched my internship experience directly to Stripe's Associate SWE description. The AI suggested adding two specific database caching bullets I'd forgotten about, and I landed the first interview round. Truly a premium experience!"
                </blockquote>
                <div>
                  <h4 className="font-bold text-white text-base">Alex Rivera</h4>
                  <p className="text-xs text-indigo-400 font-mono">SWE Candidate @ Stripe • Stanford Senior</p>
                </div>
              </div>
              <div className="flex-shrink-0">
                <img
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80"
                  alt="Alex Rivera"
                  className="w-24 h-24 rounded-2xl border-2 border-indigo-500/25 object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 border-t border-slate-900 bg-slate-950/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-3">Transparent Tiering</h2>
            <p className="text-3xl sm:text-4xl font-bold text-white mb-4">Pricing built for students</p>
            <p className="text-slate-400">Accelerate your job hunting process. Choose a path that fits your budget.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Free Plan */}
            <div className="bg-slate-900/60 border border-slate-900 rounded-2xl p-8 relative flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold tracking-wider text-slate-500 uppercase">Core</span>
                <div className="mt-4 flex items-baseline">
                  <span className="text-4xl font-extrabold text-white">$0</span>
                  <span className="ml-1 text-sm font-medium text-slate-500">/ forever</span>
                </div>
                <p className="mt-4 text-sm text-slate-400">Everything required to draft, organize, and submit your technical applications.</p>
                <ul className="mt-8 space-y-4 text-sm text-slate-300">
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-indigo-500 shrink-0" /> Clean visual resume builder
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-indigo-500 shrink-0" /> Full job application tracker
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-indigo-500 shrink-0" /> Basic ATS match score calculations
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-indigo-500 shrink-0" /> Standard PDF resume export
                  </li>
                </ul>
              </div>
              <button
                onClick={onGetStarted}
                className="mt-8 w-full py-3 px-4 bg-slate-800 hover:bg-slate-750 text-white font-semibold rounded-xl transition cursor-pointer text-sm text-center"
              >
                Sign Up Free
              </button>
            </div>

            {/* Pro Plan */}
            <div className="bg-indigo-950/30 border-2 border-indigo-500/50 rounded-2xl p-8 relative flex flex-col justify-between shadow-lg shadow-indigo-500/5">
              <div className="absolute -top-3 right-4 px-3 py-1 bg-indigo-500 text-white text-[10px] uppercase font-extrabold tracking-wider rounded-full">
                Popular
              </div>
              <div>
                <span className="text-xs font-bold tracking-wider text-indigo-400 uppercase">Career Pro</span>
                <div className="mt-4 flex items-baseline">
                  <span className="text-4xl font-extrabold text-white">$9</span>
                  <span className="ml-1 text-sm font-medium text-indigo-400">/ month</span>
                </div>
                <p className="mt-4 text-sm text-slate-400">Harness the full power of advanced AI to maximize your placement rates.</p>
                <ul className="mt-8 space-y-4 text-sm text-slate-300">
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-indigo-400 shrink-0" /> Everything in the Core plan
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-indigo-400 shrink-0" /> Premium AI resume scan feedback
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-indigo-400 shrink-0" /> Unlimited custom AI interview questions
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-indigo-400 shrink-0" /> Professional grade answer scoring & reviews
                  </li>
                </ul>
              </div>
              <button
                onClick={onProUpgradeClick}
                className="mt-8 w-full py-3 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold rounded-xl transition-all shadow-lg shadow-indigo-500/20 cursor-pointer text-sm text-center"
              >
                Start Free Trial
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section id="faq" className="py-24 border-t border-slate-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-3">Any Questions?</h2>
            <p className="text-3xl sm:text-4xl font-bold text-white mb-4">Frequently Asked Questions</p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div
                key={i}
                className="bg-slate-900/40 border border-slate-900 rounded-2xl overflow-hidden transition-all duration-200"
              >
                <button
                  onClick={() => toggleFaq(i)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left font-semibold text-white hover:bg-slate-900/60 transition cursor-pointer"
                >
                  <span>{faq.q}</span>
                  {activeFaq === i ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                </button>
                {activeFaq === i && (
                  <div className="px-6 pb-5 text-sm text-slate-400 leading-relaxed border-t border-slate-900/40 pt-4">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-12 text-center text-xs text-slate-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center">
              <Sparkles className="w-3 h-3 text-white" />
            </div>
            <span className="font-bold text-slate-400">Career OS</span>
          </div>
          <div>
            &copy; {new Date().getFullYear()} Career OS. Built for students and early-career developers.
          </div>
        </div>
      </footer>
    </div>
  );
}
