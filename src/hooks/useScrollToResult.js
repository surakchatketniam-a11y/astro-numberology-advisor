import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * เลื่อนจอไปหาผลลัพธ์หลังผู้ใช้กดคำนวณ
 * ผูก ref กับกล่องผลลัพธ์ แล้วเรียก scrollToResult() ในตัวจัดการ submit
 * การเลื่อนเกิดหลัง render จึงเรียกพร้อมกับ setResult ได้เลย
 */
export function useScrollToResult() {
  const ref = useRef(null);
  const [request, setRequest] = useState(0);

  useEffect(() => {
    if (!request || !ref.current) return;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    ref.current.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth', block: 'start' });
  }, [request]);

  const scrollToResult = useCallback(() => setRequest((n) => n + 1), []);

  return [ref, scrollToResult];
}
