/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { CheckCircle2, AlertCircle, RefreshCw, Sparkles, CreditCard, Wallet, ShieldCheck, Heart, QrCode, Smartphone, Camera } from "lucide-react";

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CheckoutModal({ isOpen, onClose, onSuccess }: CheckoutModalProps) {
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card'>('upi');
  const [isVerifying, setIsVerifying] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success'>('idle');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const fakeUpiId = "meowcoins@paycat";
  const catMemeUrl = "https://images.unsplash.com/photo-1533738363-b7f9aef128ce?auto=format&fit=crop&q=80&w=600";

  const handleCopyUpi = () => {
    navigator.clipboard.writeText(fakeUpiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSimulatePayment = () => {
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      setStatus('success');
      onSuccess();
    }, 2500);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-[100] flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-500 hover:text-white font-mono text-sm cursor-pointer w-8 h-8 rounded-full bg-slate-950/50 flex items-center justify-center border border-slate-850"
        >
          ✕
        </button>

        {status === 'idle' ? (
          <>
            {/* Header */}
            <div className="text-center space-y-2">
              <div className="inline-flex px-3 py-1 bg-indigo-950 border border-indigo-900 text-indigo-400 rounded-full text-[10px] uppercase font-bold tracking-widest gap-1 items-center animate-pulse">
                <Sparkles className="w-3 h-3 text-pink-400" /> Premium Workspace
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                Upgrade to Career Pro
              </h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                Gain instant, unlimited access to professional-grade AI coaching, premium resume optimizations, and full placement metrics.
              </p>
            </div>

            {/* Price Banner */}
            <div className="bg-indigo-950/20 border border-indigo-500/25 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">Unlimited Plan</p>
                <p className="text-xs text-slate-400 mt-0.5">Lifetime pro-level features</p>
              </div>
              <div className="text-right">
                <span className="text-2xl sm:text-3xl font-black text-white">$9</span>
                <span className="text-xs text-slate-500"> / month</span>
              </div>
            </div>

            {/* Payment tab selection */}
            <div className="grid grid-cols-2 gap-2 bg-slate-950/50 p-1.5 rounded-xl border border-slate-850/60">
              <button
                onClick={() => setPaymentMethod('upi')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer ${
                  paymentMethod === 'upi' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Wallet className="w-3.5 h-3.5" /> UPI Scanner
              </button>
              <button
                onClick={() => setPaymentMethod('card')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer ${
                  paymentMethod === 'card' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" /> Credit/Debit Card
              </button>
            </div>

            {paymentMethod === 'upi' ? (
              // UPI Payment View
              <div className="space-y-4 animate-fade-in">
                <div className="flex flex-col items-center justify-center p-6 bg-slate-950 rounded-2xl border border-slate-850 relative">
                  
                  {/* Status indicator badge */}
                  <div className="mb-4">
                    <span className="inline-flex px-2.5 py-1 bg-indigo-950/40 border border-indigo-900/30 text-indigo-400 rounded-full text-[10px] uppercase font-bold tracking-wider items-center gap-1.5 animate-pulse">
                      <Smartphone className="w-3 h-3 text-indigo-400" /> Real Phone Scan Available
                    </span>
                  </div>

                  {/* QR Container Frame */}
                  <div className="w-48 h-48 bg-white p-3 rounded-xl relative flex items-center justify-center shadow-lg overflow-hidden border-2 border-slate-800">
                    {/* Fake QR outer corner elements (standard QR markers) */}
                    <div className="absolute top-2 left-2 w-9 h-9 border-4 border-slate-900" />
                    <div className="absolute top-2 right-2 w-9 h-9 border-4 border-slate-900" />
                    <div className="absolute bottom-2 left-2 w-9 h-9 border-4 border-slate-900" />
                    
                    <div className="w-36 h-36 flex flex-col items-center justify-center bg-white rounded-lg relative">
                      {/* Real dynamic scannable QR Code */}
                      <img 
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(catMemeUrl)}`}
                        alt="Scannable QR Code"
                        referrerPolicy="no-referrer"
                        className="w-32 h-32 object-contain"
                      />
                      
                      {/* Center logo overlay */}
                      <div className="absolute inset-0 flex items-center justify-center opacity-90 pointer-events-none">
                        <div className="bg-white/95 p-1.5 rounded-full border border-indigo-200 shadow-md">
                          <Smartphone className="w-5 h-5 text-indigo-600 animate-pulse" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 text-center space-y-1">
                    <p className="text-xs font-bold text-indigo-300">
                      Scan QR directly with your phone 📱
                    </p>
                    <p className="text-[10px] text-slate-500 max-w-xs mx-auto leading-normal">
                      Scan the QR code directly with your mobile camera to view our certified sandbox payment gateway.
                    </p>
                  </div>
                </div>

                {/* UPI Details */}
                <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-xl flex items-center justify-between text-xs font-mono text-slate-300">
                  <div className="space-y-1">
                    <span className="text-[9px] uppercase font-bold text-slate-500">PAYEE VPA</span>
                    <p className="font-semibold text-white">{fakeUpiId}</p>
                  </div>
                  <button
                    onClick={handleCopyUpi}
                    className="px-3 py-1.5 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white rounded-lg transition text-[11px] cursor-pointer"
                  >
                    {copied ? "Copied!" : "Copy VPA"}
                  </button>
                </div>

                {/* Warning note */}
                <div className="p-3 bg-amber-950/20 border border-amber-900/30 rounded-xl flex items-start gap-2 text-[10px] text-amber-300">
                  <AlertCircle className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
                  <p className="leading-normal">
                    This is a fully simulated developer environment sandbox payment. No real money is transferred. Click below to instantly unlock Career Pro.
                  </p>
                </div>

                {/* Payment button */}
                <button
                  onClick={handleSimulatePayment}
                  disabled={isVerifying}
                  className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs sm:text-sm transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-500/20"
                >
                  {isVerifying ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" /> Fetching payment confirmation...
                    </>
                  ) : (
                    <>
                      Confirm Payment & Unlock ($9) &rarr;
                    </>
                  )}
                </button>
              </div>
            ) : (
              // Card Payment View
              <div className="space-y-4 animate-fade-in">
                <div className="p-6 bg-slate-950 rounded-2xl border border-slate-850 space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-slate-400">Card Number</label>
                    <input
                      type="text"
                      disabled
                      value="••••  ••••  ••••  1337"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-semibold text-slate-400">Expiry Date</label>
                      <input
                        type="text"
                        disabled
                        value="12/30"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-semibold text-slate-400">CVC</label>
                      <input
                        type="text"
                        disabled
                        value="***"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-indigo-950/20 border border-indigo-900/30 rounded-xl flex items-start gap-2 text-[10px] text-indigo-300">
                  <AlertCircle className="w-4 h-4 shrink-0 text-indigo-400 mt-0.5" />
                  <p className="leading-normal">
                    This modal is pre-configured with a sandbox developer credential. UPI checkout is recommended for cat meme verification!
                  </p>
                </div>

                <button
                  onClick={handleSimulatePayment}
                  disabled={isVerifying}
                  className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs sm:text-sm transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-500/20"
                >
                  {isVerifying ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" /> Securing banking validation...
                    </>
                  ) : (
                    <>
                      Unlock instantly with Card &larr;
                    </>
                  )}
                </button>
              </div>
            )}
          </>
        ) : (
          // Success State View
          <div className="text-center space-y-6 py-6 animate-fade-in flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-emerald-950 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/10">
              <ShieldCheck className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                Premium Unlocked!
              </h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                Congratulations! The Cat Overlord has accepted your UPI payment of <strong>$9</strong>. Your account has been upgraded to <strong>Career Pro</strong>.
              </p>
            </div>

            {/* Celebratory Cat Meme with sunglasses */}
            <div className="w-56 h-56 rounded-2xl overflow-hidden border border-emerald-500/20 shadow-xl relative group">
              <img
                src="https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=600"
                alt="Happy cat"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover scale-105 group-hover:scale-100 transition-transform duration-500"
              />
              <div className="absolute top-2 right-2 bg-emerald-500 text-slate-950 font-bold px-2 py-0.5 rounded text-[9px] uppercase tracking-wider shadow-md">
                Meow-velous! 🐾
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs sm:text-sm transition cursor-pointer shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-1"
            >
              Back to Career OS Workspace <CheckCircle2 className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Footer info line */}
        <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-500 font-mono">
          <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" />
          <span>SSL Secured 256-Bit sandbox verification</span>
          <Heart className="w-3 h-3 text-pink-500 fill-pink-500" />
        </div>
      </div>
    </div>
  );
}
