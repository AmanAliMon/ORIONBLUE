import React, { useState } from 'react';
import {
  Users,
  User,
  Cpu,
  Layers,
  HardDrive,
  Wifi,
  Monitor,
  Activity,
  ArrowRight,
  Shield,
  Layers2,
  X,
} from 'lucide-react';
import { UserSessionDto, ProcessDto } from '../../types';
import { ProcessIcon } from '../common/ProcessIcon';
import {
  formatBytes,
  formatPercentage,
  formatSpeed,
  getStatusStyle,
  getUtilizationColor,
} from '../../utils/formatters';
import { jarvisAudio } from '../../utils/audio';

interface UsersViewProps {
  users: UserSessionDto[];
  processes: ProcessDto[];
  searchQuery: string;
  onSelectProcess: (process: ProcessDto) => void;
}

export const UsersView: React.FC<UsersViewProps> = ({
  users,
  processes,
  searchQuery,
  onSelectProcess,
}) => {
  const [selectedUser, setSelectedUser] = useState<string | null>(null);

  // Filter users by search
  const filteredUsers = users.filter((u) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return u.userName.toLowerCase().includes(q) || (u.clientName && u.clientName.toLowerCase().includes(q));
  });

  // Associated processes for selected user
  const userProcesses = selectedUser
    ? processes.filter((p) => p.userName && p.userName.toLowerCase() === selectedUser.toLowerCase())
    : [];

  const handleSelectUser = (userName: string) => {
    jarvisAudio.playClick();
    if (selectedUser === userName) {
      setSelectedUser(null);
    } else {
      setSelectedUser(userName);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Instructions Banner */}
      <div className="flex items-center justify-between p-4 rounded-xl bg-card border border-hud-border/70 text-xs font-mono text-slate-300">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-violet-950/80 text-violet-400 border border-violet-800">
            <Users size={18} />
          </div>
          <div>
            <div className="font-bold text-white font-hud text-sm uppercase">
              ACTIVE USER ACCOUNTS & SESSION CONTEXTS
            </div>
            <div className="text-slate-400 text-[11px]">
              Click any user card below to drill down and inspect that specific account's processes
            </div>
          </div>
        </div>

        {selectedUser && (
          <button
            onClick={() => setSelectedUser(null)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono transition-colors"
          >
            <X size={14} />
            Clear Filter ({selectedUser})
          </button>
        )}
      </div>

      {/* User Session Cards Grid (Strictly Cards!) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredUsers.map((u) => {
          const isSelected = selectedUser === u.userName;
          const statusStyle = getStatusStyle(u.status);
          const cpuColor = getUtilizationColor(u.cpuPercentage);

          return (
            <div
              key={u.userId}
              role="button"
              tabIndex={0}
              onClick={() => handleSelectUser(u.userName)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleSelectUser(u.userName);
                }
              }}
              className={`hud-card group p-5 rounded-2xl cursor-pointer flex flex-col justify-between transition-all duration-150 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-hud-cyan border ${
                isSelected
                  ? 'bg-card border-violet-500 shadow-[0_0_20px_rgba(167,139,250,0.3)] ring-1 ring-violet-500'
                  : 'hover:border-hud-border/80'
              }`}
            >
              <div>
                {/* Header: Avatar, Name, Session */}
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3.5">
                    {u.avatar ? (
                      <img
                        src={u.avatar}
                        alt={u.userName}
                        className="w-11 h-11 rounded-xl object-cover border border-hud-border/70"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-xl bg-[#121C2D] border border-hud-border flex items-center justify-center text-violet-400">
                        <User size={22} />
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-base font-bold text-white group-hover:text-hud-cyan transition-colors font-hud">
                          {u.userName}
                        </h4>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                          ID {u.sessionId}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 font-mono mt-0.5 truncate">
                        {u.clientName || 'Console Session'}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono flex items-center gap-1.5`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
                    <span>{u.status}</span>
                  </span>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-2 gap-2.5 my-3 text-xs font-mono">
                  <div className="p-2.5 rounded-xl bg-[#070B12]/80 border border-slate-800">
                    <div className="text-[10px] text-slate-400 uppercase flex items-center gap-1">
                      <Cpu size={11} className="text-hud-cyan" />
                      CPU Load
                    </div>
                    <div className={`text-sm font-bold font-telemetry mt-0.5 ${cpuColor.text}`}>
                      {formatPercentage(u.cpuPercentage)}
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-[#070B12]/80 border border-slate-800">
                    <div className="text-[10px] text-slate-400 uppercase flex items-center gap-1">
                      <Layers size={11} className="text-hud-emerald" />
                      Memory Footprint
                    </div>
                    <div className="text-sm font-bold font-telemetry text-hud-emerald mt-0.5">
                      {formatBytes(u.memoryBytes)}
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-[#070B12]/80 border border-slate-800">
                    <div className="text-[10px] text-slate-400 uppercase flex items-center gap-1">
                      <HardDrive size={11} className="text-hud-amber" />
                      Disk Rate
                    </div>
                    <div className="text-xs font-bold font-telemetry text-slate-200 mt-0.5">
                      {formatSpeed(u.diskBytesPerSec)}
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-[#070B12]/80 border border-slate-800">
                    <div className="text-[10px] text-slate-400 uppercase flex items-center gap-1">
                      <Layers2 size={11} className="text-sky-400" />
                      Process Count
                    </div>
                    <div className="text-xs font-bold font-telemetry text-sky-400 mt-0.5">
                      {u.processCount} Processes
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Bar */}
              <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs font-mono">
                <span className={isSelected ? 'text-violet-400 font-bold' : 'text-slate-400'}>
                  {isSelected ? '✓ Showing Processes' : 'Filter Processes'}
                </span>
                <span className="text-hud-cyan group-hover:translate-x-1 transition-transform">
                  {isSelected ? 'Collapse ▲' : 'Drill Down →'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Drill-down Process Inspection Section for Selected User */}
      {selectedUser && (
        <div className="p-5 rounded-2xl bg-[#0D1420] border border-violet-500/50 space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <div className="text-xs font-mono font-bold text-violet-400 uppercase tracking-wider">
                SESSION DRILL-DOWN TELEMETRY
              </div>
              <h3 className="text-lg font-bold font-hud text-white mt-0.5">
                Processes Owned By User "{selectedUser}" ({userProcesses.length} Items)
              </h3>
            </div>
            <button
              onClick={() => setSelectedUser(null)}
              className="text-xs font-mono text-slate-400 hover:text-white px-2 py-1 rounded bg-slate-800"
            >
              Close Drilldown
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {userProcesses.map((proc) => (
              <div
                key={proc.processId}
                role="button"
                tabIndex={0}
                onClick={() => {
                  jarvisAudio.playNavigate();
                  onSelectProcess(proc);
                }}
                className="p-3 rounded-xl bg-[#070B12] border border-slate-800 hover:border-hud-cyan cursor-pointer transition-all flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <ProcessIcon name={proc.processName} iconUrl={proc.processIcon} size="sm" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">{proc.processName}</div>
                    <div className="text-[10px] font-mono text-slate-400">PID {proc.processId}</div>
                  </div>
                </div>

                <div className="text-right flex-shrink-0 font-telemetry text-xs">
                  <div className="text-hud-cyan font-bold">
                    {formatPercentage(proc.usagePercentage)}
                  </div>
                  <div className="text-[10px] text-hud-emerald">
                    {formatBytes(proc.memoryBytes)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
