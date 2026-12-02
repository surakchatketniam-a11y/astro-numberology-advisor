import React, { useEffect, useRef, useState } from 'react';
import {
  CalendarDays,
  CalendarRange,
  Clock,
  ChevronDown,
  ChevronUp,
  Download,
  Upload,
  Hash,
  Heart,
  Image as ImageIcon,
  Layers,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import LineShareBox from './LineShareBox';
import { buildBackup } from '../utils/storage';

const CATEGORY_META = {
  zodiac: { label: 'เช็กราศี & ดวงชะตา', icon: Sparkles },
  daily: { label: 'ดวงรายวัน', icon: CalendarDays },
  monthly: { label: 'ดวงรายเดือน', icon: CalendarRange },
  tarot: { label: 'ดูดวงไพ่ทาโรต์', icon: Layers },
  compat: { label: 'ดูคู่ความเข้ากัน', icon: Heart },
  numerology: { label: 'วิเคราะห์เลขศาสตร์', icon: Hash },
  image: { label: 'วิเคราะห์ภาพคำทำนาย', icon: ImageIcon },
};

function formatThaiDateTime(isoString) {
  try {
    const d = new Date(isoString);
    return d.toLocaleString('th-TH', {
      day: 'numeric',
      month: 'short',
      year: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function backupFileName(now = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `astro-advisor-history-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}.json`;
}

export default function HistoryModal({ isOpen, onClose, history, onDelete, onClearAll, onImport }) {
  const [expandedId, setExpandedId] = useState(null);
  const [notice, setNotice] = useState(null); // { kind: 'ok' | 'error', text }
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) setNotice(null);
  }, [isOpen]);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(buildBackup(history), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = backupFileName();
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setNotice({ kind: 'ok', text: `สำรองประวัติ ${history.length} รายการแล้ว (ไฟล์ไม่รวม API Key)` });
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const r = onImport(text);
      const parts = [`นำเข้าใหม่ ${r.added} รายการ`];
      if (r.duplicates) parts.push(`ข้ามที่ซ้ำ ${r.duplicates}`);
      if (r.skipped) parts.push(`ข้ามที่ไม่ถูกต้อง ${r.skipped}`);
      setNotice({ kind: 'ok', text: parts.join(' • ') });
    } catch (err) {
      setNotice({ kind: 'error', text: err.message || 'นำเข้าไม่สำเร็จ' });
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-[#05081F]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-modal-title"
    >
      <div className="lambo-panel border-t-2 border-t-[#FFC000] w-full sm:max-w-2xl max-h-[88dvh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--line)] bg-[var(--sky-1)]">
          <div className="flex items-center gap-3">
            <span className="h-10 w-10 bg-[var(--sky-2)] border border-[var(--line)] flex items-center justify-center text-[#FFC000]">
              <Clock className="h-4 w-4" />
            </span>
            <div>
              <p className="font-display-latin text-[11px] text-[var(--muted)] tracking-[0.2px]">
                ARCHIVE LOG
              </p>
              <h2 id="history-modal-title" className="text-base sm:text-lg font-medium text-white">
                ประวัติการดูดวงล่าสุด ({history.length} รายการ)
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              disabled={history.length === 0}
              className="h-9 px-3 inline-flex items-center gap-1.5 text-xs sm:text-sm text-[var(--muted)] hover:text-white hover:bg-[var(--sky-2)] border border-[var(--line)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              aria-label="สำรองประวัติเป็นไฟล์"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">สำรอง</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="h-9 px-3 inline-flex items-center gap-1.5 text-xs sm:text-sm text-[var(--muted)] hover:text-white hover:bg-[var(--sky-2)] border border-[var(--line)] transition-colors cursor-pointer"
              aria-label="นำเข้าประวัติจากไฟล์"
            >
              <Upload className="h-4 w-4" />
              <span className="hidden sm:inline">นำเข้า</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
            {history.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="text-xs sm:text-sm text-[var(--coral)] hover:bg-[#FF8A80]/15 border border-transparent hover:border-[var(--coral)]/45 px-3 py-1.5 transition-colors cursor-pointer"
              >
                ล้างทั้งหมด
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="h-10 w-10 flex items-center justify-center text-[var(--muted)] hover:text-white hover:bg-[var(--sky-2)] transition-colors cursor-pointer"
              aria-label="ปิดหน้าต่างประวัติ"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {notice && (
          <div
            role="status"
            className={`px-5 py-2.5 text-sm border-b ${
              notice.kind === 'ok'
                ? 'bg-[var(--mint-soft)] border-[var(--mint)]/45 text-[var(--mint)]'
                : 'bg-[#FF8A80]/15 border-[var(--coral)]/45 text-[var(--coral)]'
            }`}
          >
            {notice.text}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 bg-[var(--sky-0)]/75">
          {history.length === 0 ? (
            <div className="lambo-panel p-12 text-center text-[var(--muted)]">
              <Clock className="h-10 w-10 mx-auto mb-3 text-[#494949]" />
              <p className="text-base font-medium text-white">ยังไม่มีประวัติการวิเคราะห์</p>
              <p className="text-sm text-[var(--muted)] mt-1">
                เมื่อคุณคำนวณราศี เลขศาสตร์ หรือวิเคราะห์ด้วย AI ระบบจะบันทึกไว้ที่นี่โดยอัตโนมัติ
              </p>
            </div>
          ) : (
            history.map((item) => {
              const meta = CATEGORY_META[item.category] || CATEGORY_META.zodiac;
              const Icon = meta.icon;
              const isExpanded = expandedId === item.id;

              return (
                <div
                  key={item.id}
                  className="bg-[var(--sky-1)] border border-[var(--line)] hover:border-[var(--line)] transition-colors"
                >
                  <div className="p-4 flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : item.id)}
                      className="flex-1 text-left flex items-start gap-3 cursor-pointer min-w-0"
                    >
                      <span className="mt-0.5 h-9 w-9 bg-[var(--sky-2)] border border-[var(--line)] flex items-center justify-center shrink-0 text-[#FFC000]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-medium text-[#FFD24D]">
                            {meta.label}
                          </span>
                          {item.isAI && (
                            <span className="lambo-badge bg-[var(--spark-soft)] text-[#FFC000] border border-[var(--spark-border)]">
                              Gemini AI
                            </span>
                          )}
                          <span className="text-xs text-[var(--muted)]">
                            {formatThaiDateTime(item.createdAt)}
                          </span>
                        </div>
                        <p className="text-base font-medium text-white mt-1 break-words">
                          {item.title}
                        </p>
                        {item.subtitle && (
                          <p className="text-sm text-[var(--muted)] mt-0.5 break-words">
                            {item.subtitle}
                          </p>
                        )}
                      </div>
                      <span className="text-[var(--muted)] mt-1 shrink-0">
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      className="h-9 w-9 flex items-center justify-center text-[var(--muted)] hover:text-[var(--coral)] hover:bg-[#FF8A80]/15 transition-colors cursor-pointer shrink-0"
                      aria-label="ลบรายการนี้"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="px-4 pb-4 pt-3 border-t border-[var(--line-soft)] space-y-4">
                      {item.analysis && (
                        <div className="bg-[var(--sky-0)]/75 border border-[var(--line)] p-4 text-sm sm:text-base text-[var(--ink)] whitespace-pre-wrap leading-[1.7] max-h-64 overflow-y-auto">
                          {item.analysis}
                        </div>
                      )}
                      {item.lineSummary && (
                        <LineShareBox
                          text={item.lineSummary}
                          title="ข้อความสรุปที่บันทึกไว้ (พร้อมส่งต่อ LINE)"
                        />
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
