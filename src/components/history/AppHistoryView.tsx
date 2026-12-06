
import React, { useState, useMemo } from 'react';
import {
  History,
  Cpu,
  Wifi,
  Clock,
  ArrowUpDown,
  Calendar,
  Layers,
} from 'lucide-react';
import { AppHistoryDto } from '../../types';
import { ProcessIcon } from '../common/ProcessIcon';
import { formatBytes, formatDurationHHMMSS } from '../../utils/formatters';
import { jarvisAudio } from '../../utils/audio';

interface AppHistoryViewProps {
  appHistory: AppHistoryDto[];
  searchQuery: string;
}

type SortField = 'cpu' | 'network' | 'name';

export const AppHistoryView: React.FC<AppHistoryViewProps> = ({
  appHistory,
  searchQuery,
}) => {
  const [sortField, setSortField] = useState<SortField>('cpu');
  const [sortAsc, setSortAsc] = useState(false);

  const filteredHistory = useMemo(() => {
    let result = [...appHistory];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((app) =>
        app.name.toLowerCase().includes(q)
      );
    }

    result.sort((a, b) => {
      let comparison = 0;

      switch (sortField) {
        case 'cpu':
          comparison = (b.cpuTimeSeconds ?? -1) - (a.cpuTimeSeconds ?? -1);
          break;

        case 'network':
          comparison = (b.networkBytes ?? -1) - (a.networkBytes ?? -1);
          break;

        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
      }

      return sortAsc ? -comparison : comparison;
    });

    return result;
  }, [appHistory, searchQuery, sortField, sortAsc]);

  const handleSortChange = (field: SortField) => {
    jarvisAudio.playClick();

    if (sortField === field) {
      setSortAsc((previous) => !previous);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  const totalTrackedCpu = appHistory.reduce(
    (acc, app) => acc + (app.cpuTimeSeconds ?? 0),
    0
  );

  const totalTrackedNet = appHistory.reduce(
    (acc, app) => acc + (app.networkBytes ?? 0),
    0
  );

  return (
    <div className="space-y-5">

      {/* Summary HUD strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

        <div className="p-4 rounded-xl bg-card border border-hud-border/70 flex items-center gap-3.5">
          <div className="p-2.5 rounded-lg bg-sky-950/80 text-sky-400 border border-sky-800">
            <History size={18} />
          </div>
          <div>
            <div className="text-[10px] font-mono text-slate-400 uppercase">
              Applications Tracked
            </div>
            <div className="text-sm font-bold text-white font-hud">
              {appHistory.length} Applications
            </div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-card border border-hud-border/70 flex items-center gap-3.5">
          <div className="p-2.5 rounded-lg bg-hud-cyan/15 text-hud-cyan border border-hud-cyan/40">
            <Cpu size={18} />
          </div>
          <div>
            <div className="text-[10px] font-mono text-slate-400 uppercase">
              Cumulative CPU Execution
            </div>
            <div className="text-sm font-bold font-telemetry text-hud-cyan">
              {formatDurationHHMMSS(totalTrackedCpu)}
            </div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-card border border-hud-border/70 flex items-center gap-3.5">
          <div className="p-2.5 rounded-lg bg-hud-emerald/15 text-hud-emerald border border-hud-emerald/40">
            <Wifi size={18} />
          </div>
          <div>
            <div className="text-[10px] font-mono text-slate-400 uppercase">
              Cumulative Network Usage
            </div>
            <div className="text-sm font-bold font-telemetry text-hud-emerald">
              {formatBytes(totalTrackedNet)}
            </div>
          </div>
        </div>

      </div>

      {/* Sorting toolbar */}
      <div className="flex items-center justify-between gap-3 bg-card p-3.5 rounded-2xl border border-hud-border/70">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-slate-400 flex items-center gap-1.5 uppercase mr-1">
            <ArrowUpDown size={13} className="text-hud-cyan" />
            Sort By:
          </span>

          {(
            [
              { id: 'cpu', label: 'CPU Time' },
              { id: 'network', label: 'Network Usage' },
              { id: 'name', label: 'App Name' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              onClick={() => handleSortChange(item.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all border flex items-center gap-1 ${
                sortField === item.id
                  ? 'bg-hud-cyan/20 text-white border-hud-cyan font-bold shadow-[0_0_8px_rgba(0,229,255,0.25)]'
                  : 'bg-canvas text-slate-400 border-hud-border/40 hover:text-white hover:bg-elevated'
              }`}
            >
              <span>{item.label}</span>
              {sortField === item.id && (
                <span className="text-[10px] text-hud-cyan">
                  {sortAsc ? '▲' : '▼'}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="text-xs font-mono text-slate-400">
          Tracking{' '}
          <span className="text-white font-bold">
            {filteredHistory.length}
          </span>{' '}
          apps
        </div>
      </div>

      {/* Application cards */}
      {filteredHistory.length === 0 ? (
        <div className="p-10 rounded-xl bg-card border border-hud-border/70 text-center">
          <History size={30} className="mx-auto mb-3 text-slate-500" />
          <p className="text-sm font-bold text-white">
            No Application History Available
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Application history data will appear when the API returns records.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredHistory.map((app) => (
            <div
              key={app.id || app.name}
              tabIndex={0}
              className="hud-card group p-4 rounded-xl flex flex-col justify-between transition-all duration-150 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-hud-cyan"
            >
              <div>

                {/* Header */}
                <div className="flex items-center gap-3 mb-3">
                  <ProcessIcon
                    name={app.name}
                    iconUrl={app.icon}
                    size="md"
                  />

                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-white group-hover:text-hud-cyan transition-colors truncate font-sans">
                      {app.name}
                    </h4>

                    <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400 mt-0.5">
                      <Calendar size={10} />
                      <span>Application Usage History</span>
                    </div>
                  </div>
                </div>

                {/* Metrics */}
                <div className="space-y-2 my-3 text-xs font-mono">

                  <div className="p-2 rounded-lg bg-[#070B12]/70 border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-400 text-[10px] uppercase flex items-center gap-1">
                      <Cpu size={11} className="text-hud-cyan" />
                      Accumulated CPU
                    </span>

                    <span className="font-telemetry font-bold text-hud-cyan">
                      {app.cpuTimeSeconds != null
                        ? formatDurationHHMMSS(app.cpuTimeSeconds)
                        : 'Unavailable'}
                    </span>
                  </div>

                  <div className="p-2 rounded-lg bg-[#070B12]/70 border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-400 text-[10px] uppercase flex items-center gap-1">
                      <Wifi size={11} className="text-hud-emerald" />
                      Total Network
                    </span>

                    <span className="font-telemetry font-bold text-hud-emerald">
                      {app.networkBytes != null
                        ? formatBytes(app.networkBytes)
                        : 'Unavailable'}
                    </span>
                  </div>

                  {app.meteredNetworkBytes != null && (
                    <div className="p-2 rounded-lg bg-[#070B12]/70 border border-slate-800 flex items-center justify-between">
                      <span className="text-slate-400 text-[10px] uppercase">
                        Metered Data
                      </span>

                      <span className="font-telemetry text-slate-300">
                        {formatBytes(app.meteredNetworkBytes)}
                      </span>
                    </div>
                  )}

                  {app.tileUpdateBytes != null && (
                    <div className="p-2 rounded-lg bg-[#070B12]/70 border border-slate-800 flex items-center justify-between">
                      <span className="text-slate-400 text-[10px] uppercase flex items-center gap-1">
                        <Layers size={11} />
                        Tile Updates
                      </span>

                      <span className="font-telemetry text-slate-300">
                        {formatBytes(app.tileUpdateBytes)}
                      </span>
                    </div>
                  )}

                </div>
              </div>

              {/* Footer */}
              <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-[10px] font-mono text-slate-400">
                <span className="flex items-center gap-1">
                  <Clock size={10} />
                  Backend Application History
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
