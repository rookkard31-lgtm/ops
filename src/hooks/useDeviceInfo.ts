import { useEffect, useState } from 'react';

interface BatteryManagerLike {
  level: number;
  charging: boolean;
  addEventListener: (type: string, listener: () => void) => void;
  removeEventListener: (type: string, listener: () => void) => void;
}

export interface RealDeviceInfo {
  batteryPercent: number | null;
  charging: boolean | null;
  deviceMemoryGb: number | null;
  isFullscreen: boolean;
  toggleFullscreen: () => void;
}

export function useDeviceInfo(): RealDeviceInfo {
  const [batteryPercent, setBatteryPercent] = useState<number | null>(null);
  const [charging, setCharging] = useState<boolean | null>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const deviceMemoryGb =
    typeof navigator !== 'undefined' &&
    'deviceMemory' in navigator &&
    typeof (navigator as Navigator & { deviceMemory?: number }).deviceMemory === 'number'
      ? (navigator as Navigator & { deviceMemory: number }).deviceMemory
      : null;

  useEffect(() => {
    let batteryRef: BatteryManagerLike | null = null;
    const updateBattery = () => {
      if (!batteryRef) return;
      setBatteryPercent(Math.round(batteryRef.level * 100));
      setCharging(batteryRef.charging);
    };

    const nav = navigator as Navigator & {
      getBattery?: () => Promise<BatteryManagerLike>;
    };

    if (typeof nav.getBattery === 'function') {
      nav
        .getBattery()
        .then((battery) => {
          batteryRef = battery;
          updateBattery();
          battery.addEventListener('levelchange', updateBattery);
          battery.addEventListener('chargingchange', updateBattery);
        })
        .catch(() => {
          // Battery API unavailable or blocked
        });
    }

    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);

    return () => {
      if (batteryRef) {
        batteryRef.removeEventListener('levelchange', updateBattery);
        batteryRef.removeEventListener('chargingchange', updateBattery);
      }
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      document.documentElement.requestFullscreen?.().catch(() => {});
    }
  };

  return {
    batteryPercent,
    charging,
    deviceMemoryGb,
    isFullscreen,
    toggleFullscreen,
  };
}
