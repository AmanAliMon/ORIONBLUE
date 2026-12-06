import React, { useState, useMemo } from 'react';
import {
  Server,
  Play,
  Square,
  RotateCw,
  Sliders,
  CheckCircle,
  XCircle,
  Clock,
  Shield,
  FileText,
  Workflow,
  ArrowRight,
  X,
  Filter,
} from 'lucide-react';
import { ServiceDto, ServiceStatus, ServiceStartupType } from '../../types';
import { ContextMenu, MenuItem } from '../common/ContextMenu';
import { getStatusStyle } from '../../utils/formatters';
import { telemetryService } from '../../services/telemetryService';
import { jarvisAudio } from '../../utils/audio';

interface ServicesViewProps {
  services: ServiceDto[];
  searchQuery: string;
}

export const ServicesView: React.FC<ServicesViewProps> = ({ services, searchQuery }) => {
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [activePropertiesService, setActivePropertiesService] = useState<ServiceDto | null>(null);

  const filteredServices = useMemo(() => {
    let result = [...services];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (s) =>
          s.serviceName.toLowerCase().includes(q) ||
          s.displayName.toLowerCase().includes(q) ||
          (s.description && s.description.toLowerCase().includes(q))
      );
    }

    if (filterStatus !== 'all') {
      result = result.filter((s) => s.status.toLowerCase() === filterStatus.toLowerCase());
    }

    return result;
  }, [services, searchQuery, filterStatus]);

  // Keep active properties synchronized with live telemetry updates
  const currentPropertiesService = useMemo(() => {
    if (!activePropertiesService) return null;
    return (
      services.find((s) => s.serviceName === activePropertiesService.serviceName) ||
      activePropertiesService
    );
  }, [services, activePropertiesService]);

  const handleStart = (serviceName: string) => {
    jarvisAudio.playSuccess();
    telemetryService.startService(serviceName);
  };

  const handleStop = (serviceName: string) => {
    jarvisAudio.playWarning();
    telemetryService.stopService(serviceName);
  };

  const handleRestart = (serviceName: string) => {
    jarvisAudio.playClick();
    telemetryService.restartService(serviceName);
  };

  const handleStartupTypeChange = (serviceName: string, type: ServiceStartupType) => {
    jarvisAudio.playClick();
    telemetryService.updateServiceStartupType(serviceName, type);
  };

  const runningCount = services.filter((s) => s.status === 'Running').length;
  const stoppedCount = services.filter((s) => s.status === 'Stopped').length;

  return (
    <div className="space-y-5">
      {/* Services Subsystem Overview */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 rounded-xl bg-card border border-hud-border/70">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-emerald-950/80 text-emerald-400 border border-emerald-800">
            <Server size={20} />
          </div>
          <div>
            <h3 className="text-base font-bold font-hud text-white uppercase">
              BACKGROUND SERVICES & SYSTEM DAEMONS
            </h3>
            <p className="text-xs font-mono text-slate-400">
              <span className="text-hud-emerald font-bold">{runningCount}</span> running,{' '}
              <span className="text-slate-400">{stoppedCount}</span> stopped • Total{' '}
              <span className="text-white font-bold">{services.length}</span> services
            </p>
          </div>
        </div>

        {/* Status filter buttons */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs font-mono text-slate-400 mr-1 flex items-center gap-1">
            <Filter size={12} className="text-hud-cyan" />
            Status:
          </span>
          {['all', 'running', 'stopped'].map((st) => (
            <button
              key={st}
              onClick={() => {
                jarvisAudio.playClick();
                setFilterStatus(st);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all border ${
                filterStatus === st
                  ? 'bg-hud-cyan/15 text-hud-cyan border-hud-cyan font-bold shadow-[0_0_8px_rgba(0,229,255,0.2)]'
                  : 'bg-canvas text-slate-400 border-hud-border/40 hover:text-white'
              }`}
            >
              {st.charAt(0).toUpperCase() + st.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* DEDICATED INLINE PROPERTIES EXPANDABLE PANEL (No Modal Dialog!) */}
      {currentPropertiesService && (
        <div className="p-6 rounded-2xl bg-[#0D1420] border border-hud-cyan/70 shadow-[0_0_30px_rgba(0,229,255,0.15)] space-y-5 animate-in slide-in-from-top-3 duration-200">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-hud-border/60">
            <div className="flex items-center gap-3">
             
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-bold font-hud text-white">
                    {currentPropertiesService.displayName}
                  </h3>
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                    {currentPropertiesService.serviceName}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-1 text-xs font-mono text-slate-400">
                  <span>Log On: {currentPropertiesService.logOnAs || 'LocalSystem'}</span>
                  {currentPropertiesService.processId && (
                    <>
                      <span>•</span>
                      <span className="text-hud-cyan">PID {currentPropertiesService.processId}</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                jarvisAudio.playClick();
                setActivePropertiesService(null);
              }}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-hud-cyan"
              aria-label="Close service properties"
            >
              <X size={20} />
            </button>
          </div>

          {/* Description */}
          <div className="text-xs text-slate-300 leading-relaxed font-sans bg-canvas p-3 rounded-xl border border-slate-800">
            {currentPropertiesService.description || (
              <span className="italic text-slate-400">No extended description provided by service publisher.</span>
            )}
          </div>

          {/* Controls & Configuration in Dedicated Layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            {/* Service Lifecycle Actions */}
            <div className="p-4 rounded-xl bg-canvas border border-slate-800 space-y-3">
              <div className="text-[10px] uppercase text-slate-400 flex items-center gap-1.5 font-bold">
                <Workflow size={13} className="text-hud-cyan" />
                Service Execution Control
              </div>

              <div className="flex items-center gap-2">
                <span className="text-slate-400">Current Status:</span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    getStatusStyle(currentPropertiesService.status).badge
                  }`}
                >
                  {currentPropertiesService.status}
                </span>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  disabled={
                    currentPropertiesService.status === 'Running' ||
                    currentPropertiesService.status === 'Starting'
                  }
                  onClick={() => handleStart(currentPropertiesService.serviceName)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-hud-emerald/15 hover:bg-hud-emerald text-hud-emerald hover:text-white border border-hud-emerald/40 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <Play size={13} />
                  Start
                </button>

                <button
                  type="button"
                  disabled={
                    currentPropertiesService.status === 'Stopped' ||
                    currentPropertiesService.status === 'Stopping'
                  }
                  onClick={() => handleStop(currentPropertiesService.serviceName)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-hud-crimson/15 hover:bg-hud-crimson text-hud-crimson hover:text-white border border-hud-crimson/40 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <Square size={13} />
                  Stop
                </button>

                <button
                  type="button"
                  disabled={currentPropertiesService.status !== 'Running'}
                  onClick={() => handleRestart(currentPropertiesService.serviceName)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500 text-sky-400 hover:text-white border border-sky-500/40 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <RotateCw size={13} />
                  Restart
                </button>
              </div>
            </div>

            {/* Startup Configuration */}
            <div className="p-4 rounded-xl bg-canvas border border-slate-800 space-y-3">
              <div className="text-[10px] uppercase text-slate-400 flex items-center gap-1.5 font-bold">
                <Sliders size={13} className="text-hud-cyan" />
                Startup Type Configuration
              </div>

              <div className="grid grid-cols-2 gap-2">
                {(['Automatic', 'Manual', 'Disabled', 'Automatic (Delayed)'] as ServiceStartupType[]).map(
                  (type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => handleStartupTypeChange(currentPropertiesService.serviceName, type)}
                      className={`p-2 rounded-lg text-xs font-mono transition-all border ${
                        currentPropertiesService.startupType === type
                          ? 'bg-hud-cyan/20 border-hud-cyan text-hud-cyan font-bold shadow-[0_0_8px_rgba(0,229,255,0.2)]'
                          : 'bg-card border-hud-border/40 text-slate-400 hover:text-white'
                      }`}
                    >
                      {type}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>

          {/* Executable Path and Dependencies Strip */}
          <div className="space-y-2 text-xs font-mono">
            <div className="p-3 rounded-xl bg-canvas border border-slate-800 text-slate-300 truncate select-all">
              <span className="text-[10px] text-slate-400 uppercase block mb-0.5">
                Path To Executable:
              </span>
              {currentPropertiesService.executablePath || (
                <span className="italic text-slate-400">Unavailable</span>
              )}
            </div>

            <div className="p-3 rounded-xl bg-canvas border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase block mb-1">
                Service Dependencies:
              </span>
              <div className="flex gap-2 flex-wrap">
                {currentPropertiesService.dependencies.length > 0 ? (
                  currentPropertiesService.dependencies.map((dep) => (
                    <span
                      key={dep}
                      className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 text-[11px]"
                    >
                      {dep}
                    </span>
                  ))
                ) : (
                  <span className="text-slate-400 italic text-[11px]">
                    No explicit dependencies registered
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Service Cards Grid (Strictly Cards!) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4">
        {filteredServices.map((srv) => {
          const statusStyle = getStatusStyle(srv.status);
          const isRunning = srv.status === 'Running';
          const isStopped = srv.status === 'Stopped';

          // Context menu items with state-based enablement
          const menuItems: MenuItem[] = [
            {
              id: 'start',
              label: 'Start Service',
              icon: <Play size={14} />,
              disabled: isRunning || srv.status === 'Starting',
              onClick: () => handleStart(srv.serviceName),
            },
            {
              id: 'stop',
              label: 'Stop Service',
              icon: <Square size={14} />,
              disabled: isStopped || srv.status === 'Stopping',
              danger: true,
              onClick: () => handleStop(srv.serviceName),
            },
            {
              id: 'restart',
              label: 'Restart Service',
              icon: <RotateCw size={14} />,
              disabled: !isRunning,
              onClick: () => handleRestart(srv.serviceName),
            },
            {
              id: 'properties',
              label: 'Properties & Config',
              icon: <Sliders size={14} />,
              onClick: () => {
                jarvisAudio.playClick();
                setActivePropertiesService(srv);
              },
            },
          ];

          return (
            <div
              key={srv.serviceName}
              tabIndex={0}
              className={`hud-card group p-4 rounded-xl flex flex-col justify-between transition-all duration-150 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-hud-cyan border ${
                activePropertiesService?.serviceName === srv.serviceName
                  ? 'border-hud-cyan ring-1 ring-hud-cyan bg-card'
                  : ''
              }`}
            >
              <div>
                {/* Header: Icon, Name, 3-Dot Contextual Menu */}
                <div className="flex items-start justify-between gap-3 mb-2.5">
                  <div className="flex items-center gap-3 min-w-0">
                  
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-white group-hover:text-hud-cyan transition-colors truncate font-sans">
                        {srv.displayName}
                      </h4>
                      <div className="text-[11px] font-mono text-slate-400 truncate mt-0.5">
                        {srv.serviceName}
                      </div>
                    </div>
                  </div>

                  {/* 3-Dot Contextual Menu (mouse & keyboard accessible) */}
                  <ContextMenu items={menuItems} triggerAriaLabel={`Actions for ${srv.displayName}`} />
                </div>

                {/* Description snippet */}
                <p className="text-xs text-slate-400 line-clamp-2 my-2 leading-relaxed font-sans min-h-[2.5rem]">
                  {srv.description || (
                    <span className="italic text-slate-400">Unavailable / No description</span>
                  )}
                </p>

                {/* Status & Startup Type Grid */}
                <div className="grid grid-cols-2 gap-2 my-2.5 text-xs font-mono">
                  <div className="bg-[#070B12]/70 p-2 rounded-lg border border-slate-800">
                    <div className="text-[10px] text-slate-400 uppercase">State</div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
                      <span className={`font-bold`}>
                        {srv.status}
                      </span>
                    </div>
                  </div>

                  <div className="bg-[#070B12]/70 p-2 rounded-lg border border-slate-800">
                    <div className="text-[10px] text-slate-400 uppercase">Startup</div>
                    <div className="text-slate-200 truncate mt-0.5">
                      {srv.startupType || <span className="italic text-slate-400">Unavailable</span>}
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer: Quick Properties trigger */}
              <div className="pt-2.5 border-t border-slate-800/60 flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>
                  {srv.processId ? `PID ${srv.processId}` : 'No active PID'}
                </span>

              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
