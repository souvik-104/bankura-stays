import React from 'react';
import { QrCode, Smartphone, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { formatINR } from '../lib/api';

export default function PaymentQRCard({
  amount,
  transactionId,
  onTransactionIdChange,
  compact = false,
  showInput = true,
}) {
  return (
    <div className="rounded-2xl border-2 border-[#1E3A2F]/20 bg-gradient-to-b from-[#FAF6F0] to-white p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1E3A2F]">
          <QrCode className="w-4 h-4 text-[#A9472B]" />
          Scan & Pay via UPI
        </div>
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#1E3A2F]/10 text-[#1E3A2F]">
          <ShieldCheck className="w-3 h-3" /> Instant QR
        </span>
      </div>

      <div className={`flex ${compact ? 'flex-col items-center' : 'flex-col items-center'} gap-3`}>
        <div className="bg-white p-2.5 rounded-2xl border border-[#DFD3C3] shadow-sm">
          <img
            src="/images/payment-qr.jpg"
            alt="UPI Payment QR Code for Bankura Stays"
            className={`${compact ? 'w-44 h-44' : 'w-52 h-52'} object-contain rounded-lg`}
          />
        </div>

        <div className="text-center space-y-1">
          {amount !== undefined && (
            <div className="text-sm font-bold text-[#1F1A17]">
              Payable Amount: <span className="text-[#A9472B]">{formatINR(amount)}</span>
            </div>
          )}
          <div className="inline-flex items-center gap-1.5 text-[11px] text-[#6E635B]">
            <Smartphone className="w-3.5 h-3.5 text-[#1E3A2F]" />
            Works with PhonePe • Google Pay • Paytm • BHIM
          </div>
        </div>
      </div>

      {showInput && (
        <div className="pt-2 border-t border-[#EAE0D2]">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E635B] mb-1">
            UTR / UPI Transaction Reference (Optional)
          </label>
          <input
            type="text"
            value={transactionId || ''}
            onChange={(e) => onTransactionIdChange?.(e.target.value)}
            placeholder="e.g. 436128945612 (after payment)"
            className="w-full px-3 py-2 rounded-xl bg-white border border-[#DFD3C3] text-xs font-mono focus:outline-none focus:border-[#A9472B]"
          />
          <p className="mt-1.5 text-[10px] text-[#6E635B] flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-[#1E3A2F] shrink-0" />
            After paying, enter the 12-digit UTR for faster confirmation by the hotel desk.
          </p>
        </div>
      )}
    </div>
  );
}
