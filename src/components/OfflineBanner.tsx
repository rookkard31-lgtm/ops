import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineBanner() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-4 z-50 flex items-center gap-2 rounded-md border border-[#B87A14] bg-[#181B19] px-3.5 py-2 text-xs font-medium text-[#EAEBE6] md:bottom-4"
    >
      <WifiOff className="h-4 w-4 text-[#D99B26]" aria-hidden="true" />
      <span>โหมดออฟไลน์ — ใช้ข้อมูลและคำสั่งที่บันทึกไว้ในเครื่อง</span>
    </div>
  );
}
