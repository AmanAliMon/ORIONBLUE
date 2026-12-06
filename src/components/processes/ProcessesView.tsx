import React, { useState, useMemo } from 'react';
import {
  ArrowUpDown,
  Cpu,
  Layers,
  HardDrive,
  Wifi,
  Activity,
  Zap,
  Clock,
  User,
  Filter,
} from 'lucide-react';
import { ProcessDto } from '../../types';
import { ProcessIcon } from '../common/ProcessIcon';
import {
  formatBytes,
  formatSpeed,
  formatPercentage,
  getStatusStyle,
  getPowerLevelStyle,
  getUtilizationColor,
} from '../../utils/formatters';
import { jarvisAudio } from '../../utils/audio';

interface ProcessesViewProps {
  processes: ProcessDto[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectProcess: (process: ProcessDto) => void;
}

type SortField = 'cpu' | 'memory' | 'name' | 'pid' | 'disk' | 'network' | 'gpu';
type FilterStatus = 'all' | 'running' | 'suspended' | 'high_cpu' | 'high_memory';

export const ProcessesView: React.FC<ProcessesViewProps> = ({
  processes,
  searchQuery,
  onSearchChange,
  onSelectProcess,
}) => {
  const [sortField, setSortField] = useState<SortField>('cpu');
  const [sortAsc, setSortAsc] = useState<boolean>(false);
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');

  // Filter and sort processes efficiently
  const filteredProcesses = useMemo(() => {
    let result = [...processes];

    // Search query filter (matches process name or PID)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.processName.toLowerCase().includes(q) ||
          p.processId.toString().includes(q) ||
          (p.userName && p.userName.toLowerCase().includes(q))
      );
    }

    // Status / resource usage filter
    if (statusFilter === 'running') {
      result = result.filter((p) => p.status === 'Running');
    } else if (statusFilter === 'suspended') {
      result = result.filter((p) => p.status === 'Suspended');
    } else if (statusFilter === 'high_cpu') {
      result = result.filter((p) => (p.usagePercentage ?? 0) >= 10);
    } else if (statusFilter === 'high_memory') {
      result = result.filter((p) => (p.memoryBytes ?? 0) >= 1000000000); // >= 1GB
    }

    // Sorting
    result.sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case 'cpu':
          comparison = (b.usagePercentage ?? -1) - (a.usagePercentage ?? -1);
          break;
        case 'memory':
          comparison = (b.memoryBytes ?? -1) - (a.memoryBytes ?? -1);
          break;
        case 'disk':
          comparison = (b.totalBytesPerSecond ?? -1) - (a.totalBytesPerSecond ?? -1);
          break;
        case 'network': {
          const netA = (a.downloadBytesPerSecond ?? 0) + (a.uploadBytesPerSecond ?? 0);
          const netB = (b.downloadBytesPerSecond ?? 0) + (b.uploadBytesPerSecond ?? 0);
          comparison = netB - netA;
          break;
        }
        case 'gpu':
          comparison = (b.gpuPercentage ?? -1) - (a.gpuPercentage ?? -1);
          break;
        case 'name':
          comparison = a.processName.localeCompare(b.processName);
          break;
        case 'pid':
          comparison = a.processId - b.processId;
          break;
      }
      return sortAsc ? -comparison : comparison;
    });

    return result;
  }, [processes, searchQuery, sortField, sortAsc, statusFilter]);

  const handleSortChange = (field: SortField) => {
    jarvisAudio.playClick();
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Tactical Toolbar: Controls & Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-card p-3.5 hud-chamfer border border-hud-border/70">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-mono text-slate-400 flex items-center gap-1.5 uppercase mr-1">
            <Filter size={13} className="text-hud-cyan" />
            Filter:
          </span>
          {(['all', 'running', 'suspended', 'high_cpu', 'high_memory'] as FilterStatus[]).map((st) => (
            <button
              key={st}
              onClick={() => {
                jarvisAudio.playClick();
                setStatusFilter(st);
              }}
              className={`px-2.5 py-1 text-xs font-mono transition-all border ${
                statusFilter === st
                  ? 'bg-hud-cyan/15 text-hud-cyan border-hud-cyan/50 font-bold shadow-[0_0_8px_rgba(0,229,255,0.2)]'
                  : 'bg-canvas text-slate-400 border-hud-border/40 hover:text-white hover:bg-elevated'
              }`}
            >
              {st === 'all'
                ? 'All Statuses'
                : st === 'high_cpu'
                ? 'High CPU (≥10%)'
                : st === 'high_memory'
                ? 'High RAM (≥1 GB)'
                : st.charAt(0).toUpperCase() + st.slice(1)}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <span className="text-xs font-mono text-slate-400 flex items-center gap-1.5 uppercase mr-1">
            <ArrowUpDown size={13} className="text-hud-cyan" />
            Sort:
          </span>
          {(
            [
              { id: 'cpu', label: 'CPU' },
              { id: 'memory', label: 'RAM' },
              { id: 'disk', label: 'Disk' },
              { id: 'network', label: 'Net' },
              { id: 'gpu', label: 'GPU' },
              { id: 'name', label: 'Name' },
              { id: 'pid', label: 'PID' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              onClick={() => handleSortChange(item.id)}
              className={`px-2 py-1  text-xs font-mono transition-all border flex items-center gap-1 ${
                sortField === item.id
                  ? 'bg-hud-cyan/20 text-white border-hud-cyan font-bold shadow-[0_0_8px_rgba(0,229,255,0.25)]'
                  : 'bg-canvas text-slate-400 border-hud-border/40 hover:text-white hover:bg-elevated'
              }`}
            >
              <span>{item.label}</span>
              {sortField === item.id && (
                <span className="text-[10px] text-hud-cyan">{sortAsc ? '▲' : '▼'}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Process Count Readout */}
      <div className="flex items-center justify-between text-xs font-mono text-slate-400 px-1">
        <span>
          Showing <span className="text-hud-cyan font-bold font-telemetry">{filteredProcesses.length}</span> of{' '}
          <span className="text-white font-telemetry">{processes.length}</span> process telemetry cards
        </span>
        <span className="text-[11px] text-slate-400 hidden sm:inline">
          Tip: Click card or press [Enter] to inspect deep metrics & terminate PID
        </span>
      </div>

      {/* Responsive Process Card Grid (Strictly Cards, No Data Tables!) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4">
        {filteredProcesses.map((proc) => {
          const statusStyle = getStatusStyle(proc.status);
          const powerStyle = getPowerLevelStyle(proc.powerUsageLevel);
          const cpuColor = getUtilizationColor(proc.usagePercentage);

          return (
            <div
              key={proc.processId}
              role="button"
              tabIndex={0}
              onClick={() => {
                jarvisAudio.playNavigate();
                onSelectProcess(proc);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  jarvisAudio.playNavigate();
                  onSelectProcess(proc);
                }
              }}
              className="hud-card group p-4  cursor-pointer flex flex-col justify-between transition-all duration-150 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-hud-cyan relative"
            >
              <div>
                {/* Header: Icon, Name, PID, Status */}
                <div className="p-3 flex items-start justify-between gap-2.5 mb-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <ProcessIcon
                      name={proc.processName}
                      iconUrl={proc.processIcon}
                      size="md"
                      className="group-hover:border-hud-cyan transition-colors"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h4 className="text-sm font-bold text-white group-hover:text-hud-cyan transition-colors truncate font-sans">
                          {proc.processName}
                        </h4>
                        <span className="text-[10px] font-mono px-1.5 py-0.2  bg-slate-800 text-slate-300 border border-slate-700">
                          {proc.processId}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono truncate mt-0.5 flex items-center gap-1.5">
                        <User size={10} className="text-slate-500" />
                        <span>{proc.userName || <span className="italic text-slate-600">N/A</span>}</span>
                      </div>
                    </div>
                  </div>

<span
                    className={`px-2 mt-4 py-0.5 text-[10px] font-mono flex items-center gap-1.5 flex-shrink-0 `}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
                    <span>{proc.status || 'N/A'}</span>
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 my-2.5 text-xs font-mono">
                  <div className="bg-[#070B12]/70 p-2 ">
                    <div className="text-[10px] text-slate-400 uppercase flex items-center gap-1">
                      <Cpu size={11} className="text-hud-cyan" />
                      CPU
                    </div>
                    <div className={`text-sm font-bold font-telemetry mt-0.5 ${cpuColor.text}`}>
                      {proc.usagePercentage !== null ? (
                        formatPercentage(proc.usagePercentage)
                      ) : (
                        <span className="text-[11px] text-slate-400 font-normal italic">Unavailable</span>
                      )}
                    </div>
                  </div>

                  <div className="bg-[#070B12]/70 p-2 ">
                    <div className="text-[10px] text-slate-400 uppercase flex items-center gap-1">
                      <Layers size={11} className="text-hud-emerald" />
                      Memory
                    </div>
                    <div className="text-sm font-bold font-telemetry text-hud-emerald mt-0.5">
                      {proc.memoryBytes !== null ? (
                        formatBytes(proc.memoryBytes)
                      ) : (
                        <span className="text-[11px] text-slate-400 font-normal italic">Unavailable</span>
                      )}
                    </div>
                  </div>

                  <div className="bg-[#070B12]/70 p-2 ">
                    <div className="text-[10px] text-slate-400 uppercase flex items-center gap-1">
                      <HardDrive size={11} className="text-hud-amber" />
                      Disk
                    </div>
                    <div className="text-xs font-bold font-telemetry text-slate-200 mt-0.5 truncate">
                      {proc.totalBytesPerSecond !== null ? (
                        formatSpeed(proc.totalBytesPerSecond)
                      ) : (
                        <span className="text-[11px] text-slate-400 font-normal italic">Unavailable</span>
                      )}
                    </div>
                  </div>

                  <div className="bg-[#070B12]/70 p-2 ">
                    <div className="text-[10px] text-slate-400 uppercase flex items-center gap-1">
                      <Wifi size={11} className="text-sky-400" />
                      Network
                    </div>
                    <div className="text-xs font-bold font-telemetry text-sky-400 mt-0.5 truncate">
                      {proc.downloadBytesPerSecond !== null || proc.uploadBytesPerSecond !== null ? (
                        formatSpeed((proc.downloadBytesPerSecond ?? 0) + (proc.uploadBytesPerSecond ?? 0))
                      ) : (
                        <span className="text-[11px] text-slate-400 font-normal italic">Unavailable</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between text-[10px] font-mono text-slate-400 t">
                <div className="flex items-center gap-1">
                  <span></span>
                </div>
                <span className="text-hud-cyan group-hover:underline">Inspect Process →</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
