import React, { useState, useMemo } from 'react';
import {
  Rocket,
  Shield,
  Activity,
  CheckCircle,
  XCircle,
  ToggleLeft,
  ToggleRight,
  Terminal,
  Building2,
  Filter,
} from 'lucide-react';
import { StartupAppDto, StartupImpact } from '../../types';
import { ProcessIcon } from '../common/ProcessIcon';
import { getStatusStyle } from '../../utils/formatters';
import { telemetryService } from '../../services/telemetryService';
import { jarvisAudio } from '../../utils/audio';

interface StartupAppsViewProps {
  startupApps: StartupAppDto[];
  searchQuery: string;
}

export const StartupAppsView: React.FC<StartupAppsViewProps> = ({ startupApps, searchQuery }) => {
  const [filterImpact, setFilterImpact] = useState<string>('all');

  const filteredApps = useMemo(() => {
    let result = [...startupApps];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          (a.publisher && a.publisher.toLowerCase().includes(q))
      );
    }

    if (filterImpact !== 'all') {
      result = result.filter((a) => a.startupImpact?.toLowerCase() === filterImpact.toLowerCase());
    }

    return result;
  }, [startupApps, searchQuery, filterImpact]);

  const handleToggle = (id: string) => {
    telemetryService.toggleStartupApp(id);
    jarvisAudio.playClick();
  };

  const getImpactBadge = (impact: StartupImpact | null) => {
    if (!impact) {
      return (
        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-slate-400 border border-slate-700">
          Unavailable
        </span>
      );
    }

    switch (impact) {
      case 'High':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-hud-crimson/15 text-hud-crimson border border-hud-crimson/30 font-bold">
            High Impact
          </span>
        );
      case 'Medium':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-hud-amber/15 text-hud-amber border border-hud-amber/30">
            Medium Impact
          </span>
        );
      case 'Low':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-hud-emerald/15 text-hud-emerald border border-hud-emerald/30">
            Low Impact
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-slate-400 border border-slate-700">
            {impact}
          </span>
        );
    }
  };

  const enabledCount = startupApps.filter((a) => a.status === 'Enabled').length;

  return (
    <div className="space-y-5">
      {/* Overview Status Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 rounded-xl bg-card border border-hud-border/70">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-hud-amber/15 text-hud-amber border border-hud-amber/40">
            <Rocket size={20} />
          </div>
          <div>
            <h3 className="text-base font-bold font-hud text-white uppercase">
              BOOT LAUNCH SENTINEL & INITIALIZATION
            </h3>
            <p className="text-xs font-mono text-slate-400">
              <span className="text-hud-emerald font-bold">{enabledCount}</span> apps enabled out of{' '}
              <span className="text-white font-bold">{startupApps.length}</span> total boot items
            </p>
          </div>
        </div>

        {/* Impact filter tabs */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs font-mono text-slate-400 mr-1 flex items-center gap-1">
            <Filter size={12} className="text-hud-cyan" />
            Impact:
          </span>
          {['all', 'high', 'medium', 'low'].map((imp) => (
            <button
              key={imp}
              onClick={() => {
                jarvisAudio.playClick();
                setFilterImpact(imp);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all border ${
                filterImpact === imp
                  ? 'bg-hud-cyan/15 text-hud-cyan border-hud-cyan font-bold shadow-[0_0_8px_rgba(0,229,255,0.2)]'
                  : 'bg-canvas text-slate-400 border-hud-border/40 hover:text-white'
              }`}
            >
              {imp.charAt(0).toUpperCase() + imp.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Card Grid (Strictly Cards!) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4">
        {filteredApps.map((app) => {
          const isEnabled = app.status === 'Enabled';
          const statusStyle = getStatusStyle(app.status);

          return (
            <div
              key={app.id}
              tabIndex={0}
              className="hud-card group p-4 rounded-xl flex flex-col justify-between transition-all duration-150 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-hud-cyan"
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <ProcessIcon name={app.name} iconUrl={app.icon} size="md" />
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-white group-hover:text-hud-cyan transition-colors truncate font-sans">
                        {app.name}
                      </h4>
                      <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono truncate mt-0.5">
                        <Building2 size={11} className="text-slate-500" />
                        <span>
                          {app.publisher || (
                            <span className="italic text-slate-400">Unavailable / Unknown</span>
                          )}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Impact Badge */}
                  <div className="flex-shrink-0">
                    {getImpactBadge(app.startupImpact)}
                  </div>
                </div>

                {/* Details Strip */}
                <div className="space-y-2 my-3 text-xs font-mono">
                  <div className="p-2.5 rounded-lg bg-[#070B12]/70 border border-slate-800">
                    <div className="text-[10px] text-slate-400 uppercase flex items-center gap-1 mb-1">
                      <Terminal size={11} />
                      Launch Command Line
                    </div>
                    <div className="text-slate-300 text-[11px] truncate select-all">
                      {app.commandLine || <span className="italic text-slate-400">Unavailable</span>}
                    </div>
                  </div>

                  {app.registryLocation && (
                    <div className="text-[10px] text-slate-400 font-mono truncate px-1">
                      Target: {app.registryLocation}
                    </div>
                  )}
                </div>
              </div>

              {/* Footer: State Toggle Button */}
              <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-mono">
                  <span className={`w-2 h-2 rounded-full ${statusStyle.dot}`} />
                  <span className={isEnabled ? 'text-hud-emerald font-semibold' : 'text-slate-400'}>
                    {app.status}
                  </span>
                </span>

                <button
                  type="button"
                  onClick={() => handleToggle(app.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-all border ${
                    isEnabled
                      ? 'bg-hud-emerald/15 hover:bg-hud-emerald/25 text-hud-emerald border-hud-emerald/40'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                  }`}
                  aria-label={`Toggle startup status for ${app.name}`}
                >
                  {isEnabled ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                  <span>{isEnabled ? 'Disable' : 'Enable'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
