import { useNavigate } from 'react-router-dom';
import { useMemo } from 'react';
import NeonPanel from '../components/NeonPanel';
import KpiBar from '../components/KpiBar';
import FloorPlanView from '../components/FloorPlan';
import AlertFeed from '../components/AlertFeed';
import AlertToast from '../components/AlertToast';
import TrendSpark from '../components/TrendSpark';
import ZoneStats from '../components/ZoneStats';
import { useLiveStore } from '../store/live';

export default function Dashboard() {
  const navigate = useNavigate();
  const activeAlerts = useLiveStore((s) => s.activeAlerts);

  // 把进行中徘徊告警的 trail 拼成 highlight map，传给 FloorPlan
  const highlightTrails = useMemo(() => {
    const map = new Map<string, Array<{ x: number; y: number }>>();
    for (const a of activeAlerts.values()) {
      if (a.kind === 'wander' && a.trail && a.trail.length > 1) {
        map.set(a.residentId, a.trail);
      }
    }
    return map;
  }, [activeAlerts]);

  return (
    <div className="h-full flex flex-col gap-3 p-4 overflow-hidden">
      <KpiBar />

      <div className="flex-1 min-h-0 grid gap-3 grid-cols-[minmax(0,1fr)_360px]">
        <NeonPanel
          title="一楼平面 · 实时定位"
          right={
            <span className="text-[10px] text-[var(--color-text-soft)] tracking-wider">
              点击告警可跳转回放
            </span>
          }
          className="min-h-0 flex flex-col"
          bodyClassName="flex-1 min-h-0"
        >
          <div className="absolute inset-0 p-2">
            <FloorPlanView highlightTrails={highlightTrails} />
          </div>
        </NeonPanel>

        <div className="flex flex-col gap-3 min-h-0">
          <NeonPanel title="实时告警" className="flex-1 min-h-0 flex flex-col" bodyClassName="flex-1 min-h-0 overflow-hidden">
            <AlertFeed onSelect={(rid) => navigate(`/playback?resident=${rid}`)} />
          </NeonPanel>
          <NeonPanel title="趋势" className="flex-none">
            <TrendSpark />
          </NeonPanel>
          <NeonPanel title="区域分布" className="flex-none">
            <ZoneStats />
          </NeonPanel>
        </div>
      </div>

      <AlertToast />
    </div>
  );
}
