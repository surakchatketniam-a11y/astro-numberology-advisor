import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Coffee, Copy, Download, Heart, X } from 'lucide-react';
import { formatPromptPayTarget, generatePromptPayPayload } from '../utils/promptpay';
import StarryCatMascot from './StarryCatMascot';

const DEFAULT_PROMPTPAY_ID = import.meta.env.VITE_PROMPTPAY_ID || '0811909554';
const DEFAULT_RECIPIENT_NAME =
  import.meta.env.VITE_DONATE_NAME || 'ผู้พัฒนา Astro & Numerology Advisor';

const BANK_ACCOUNT = {
  bankName: 'ธนาคารออมสิน (GSB)',
  rawNumber: '020436786022',
  displayNumber: '020-4-36786-022',
};

const PRESET_AMOUNTS = [
  { value: 29, label: '29 บาท', desc: 'กาแฟดำ 1 แก้ว' },
  { value: 59, label: '59 บาท', desc: 'ลาเต้เย็น 1 แก้ว' },
  { value: 99, label: '99 บาท', desc: 'กำลังใจชุดใหญ่' },
  { value: 0, label: 'ตามศรัทธา', desc: 'กรอกยอดเองในแอป' },
];

function GsbMiniLogo() {
  return (
    <img
      src="/icons/gsb-logo.png"
      alt="โลโก้ธนาคารออมสิน"
      className="h-10 w-10 shrink-0 rounded-lg object-cover border border-white/20"
    />
  );
}

export default function DonateModal({ isOpen, onClose }) {
  const [selectedPreset, setSelectedPreset] = useState(59);
  const [customAmount, setCustomAmount] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copiedBank, setCopiedBank] = useState(false);

  const target = useMemo(() => formatPromptPayTarget(DEFAULT_PROMPTPAY_ID), []);

  const activeAmount = useMemo(() => {
    if (customAmount.trim() !== '') {
      const n = Number(customAmount);
      return Number.isFinite(n) && n > 0 ? Math.min(n, 100000) : 0;
    }
    return selectedPreset;
  }, [customAmount, selectedPreset]);

  const payload = useMemo(
    () => generatePromptPayPayload(target.raw, activeAmount > 0 ? activeAmount : null),
    [target.raw, activeAmount]
  );

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    QRCode.toDataURL(payload, {
      width: 320,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#0B1030',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [isOpen, payload]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopyBankAccount = async () => {
    try {
      await navigator.clipboard.writeText(BANK_ACCOUNT.rawNumber);
      setCopiedBank(true);
      setTimeout(() => setCopiedBank(false), 2500);
    } catch {
      const el = document.createElement('textarea');
      el.value = BANK_ACCOUNT.rawNumber;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopiedBank(true);
      setTimeout(() => setCopiedBank(false), 2500);
    }
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `promptpay-support${activeAmount > 0 ? `-${activeAmount}thb` : ''}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-[#05081F]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="donate-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="lambo-panel border-t-2 border-t-[#FFC000] w-full sm:max-w-lg max-h-[92dvh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--line)] bg-[var(--sky-1)]">
          <div className="flex items-center gap-3">
            <span className="h-11 w-11 rounded-2xl bg-[var(--spark-soft)] border border-[var(--spark-border)] flex items-center justify-center text-[#FFC000]">
              <Coffee className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-semibold text-[#FFD24D]">
                สนับสนุนค่ากาแฟให้ผู้พัฒนา
              </p>
              <h2 id="donate-modal-title" className="text-lg sm:text-xl font-semibold text-[#F4F6FF]">
                เลี้ยงกาแฟผู้พัฒนา
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="h-10 w-10 rounded-full flex items-center justify-center text-[#D8DEF8] hover:text-white hover:bg-[var(--sky-3)] transition-colors cursor-pointer"
            aria-label="ปิดหน้าต่างสนับสนุน"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 bg-[#0F1642]">
          {/* Mascot Greeting Banner */}
          <div className="rounded-[20px] bg-[var(--sky-2)] border border-[var(--line)] p-4 flex items-center gap-4">
            <div className="shrink-0 anim-bob">
              <StarryCatMascot
                mood="happy"
                className="w-20 h-20"
                title="แมวดาวยิ้มขอบคุณ"
              />
            </div>
            <div className="space-y-1">
              <p className="text-base font-semibold text-[#F4F6FF]">
                ขอบคุณที่แวะมาดูดวงด้วยกันนะครับ!
              </p>
              <p className="text-sm text-[#DCE2FF] leading-[1.65]">
                แอปนี้ตั้งใจทำไว้ให้ใช้งานฟรีและไม่มีโฆษณารบกวน หากชอบและได้ประโยชน์
                สามารถเลี้ยงกาแฟเป็นกำลังใจได้ตามสะดวกเลยครับ
              </p>
            </div>
          </div>

          {/* Section 1: PromptPay QR Code */}
          <div className="rounded-[20px] bg-[var(--sky-2)] border border-[var(--line)] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-base font-semibold text-[#F4F6FF]">
                สแกน QR พร้อมเพย์ (PromptPay)
              </p>
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#113566] text-white">
                THAI QR PAYMENT
              </span>
            </div>

            {/* Amount Presets */}
            <div className="space-y-2.5">
              <p className="text-sm font-medium text-[#FFD24D]">เลือกยอดสนับสนุน (บาท)</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PRESET_AMOUNTS.map((item) => {
                  const isActive = customAmount.trim() === '' && selectedPreset === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => {
                        setSelectedPreset(item.value);
                        setCustomAmount('');
                      }}
                      aria-pressed={isActive}
                      className={`p-2.5 rounded-2xl text-center border transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[var(--spark-soft)] border-[#FFC000] text-[#FFC000]'
                          : 'bg-[#0B1030]/60 border-[var(--line)] text-[#F4F6FF] hover:border-[#FFC000]'
                      }`}
                    >
                      <span className="block text-base font-semibold">{item.label}</span>
                      <span className="block text-xs text-[#D0D7FA] mt-0.5">{item.desc}</span>
                    </button>
                  );
                })}
              </div>

              <input
                type="number"
                min="1"
                max="100000"
                step="1"
                inputMode="decimal"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                placeholder="หรือกรอกจำนวนเงินเอง (บาท)"
                className="lambo-input text-base"
                aria-label="กรอกจำนวนเงินสนับสนุนเอง"
              />
            </div>

            {/* QR Image */}
            <div className="flex flex-col items-center text-center space-y-3 pt-1">
              <div className="bg-white p-3.5 rounded-2xl border-2 border-[#FFC000] shadow-[0_10px_28px_rgba(3,6,30,0.45)]">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt="PromptPay QR Code สำหรับสนับสนุนผู้พัฒนา"
                    className="w-52 h-52 sm:w-56 sm:h-56 block"
                  />
                ) : (
                  <div className="w-52 h-52 sm:w-56 sm:h-56 flex items-center justify-center text-sm text-[#0B1030]">
                    กำลังสร้าง QR Code...
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <p className="text-base font-semibold text-[#F4F6FF]">{DEFAULT_RECIPIENT_NAME}</p>
                <p className="text-sm font-medium text-[#FFD24D]">
                  {activeAmount > 0
                    ? `ยอดที่ระบุใน QR: ${activeAmount.toLocaleString('th-TH', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })} บาท`
                    : 'ไม่ระบุยอดเงิน — สแกนแล้วกรอกจำนวนเงินในแอปธนาคารได้เอง'}
                </p>
              </div>

              <button
                type="button"
                onClick={handleDownloadQr}
                disabled={!qrDataUrl}
                className="lambo-btn-white w-full px-4 py-3 text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>บันทึกภาพ QR เพื่อสแกนในแอปธนาคาร</span>
              </button>
            </div>
          </div>

          {/* Section 2: Compact Bank Account Strip below QR */}
          <div className="rounded-2xl bg-[var(--sky-2)]/90 border border-[var(--line)] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <GsbMiniLogo />
              <div className="min-w-0">
                <p className="text-xs text-[#D0D7FA]">{BANK_ACCOUNT.bankName}</p>
                <p className="text-sm sm:text-base font-semibold tracking-wide text-[#F4F6FF] select-all">
                  {BANK_ACCOUNT.displayNumber}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyBankAccount}
              className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold min-h-[38px] inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer shrink-0 ${
                copiedBank
                  ? 'bg-[var(--mint-soft)] border border-[var(--mint)] text-[var(--mint)]'
                  : 'bg-[var(--sky-3)] hover:bg-[#FFC000] border border-[var(--line)] hover:border-[#FFC000] text-[#F4F6FF] hover:text-[#2B2100]'
              }`}
            >
              {copiedBank ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>คัดลอกแล้ว</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>คัดลอกเลขบัญชี</span>
                </>
              )}
            </button>
          </div>

          <p className="text-sm text-[#DCE2FF] text-center flex items-center justify-center gap-2 pb-1">
            <Heart className="h-4 w-4 text-[#FF8A80] shrink-0" />
            <span>ขอบคุณทุกกำลังใจที่ช่วยให้แอปนี้พัฒนาฟรีต่อไปครับ</span>
          </p>
        </div>
      </div>
    </div>
  );
}
