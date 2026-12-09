
import React, { useState } from 'react';
import {
  Cpu,
  Layers,
  HardDrive,
  Layers2,
  X,
  Monitor,
} from 'lucide-react';

import { UserSessionDto } from '../../types';
import {
  formatBytes,
  formatPercentage,
  formatSpeed,
  getStatusStyle,
  getUtilizationColor,
} from '../../utils/formatters';

interface UsersViewProps {
  users: UserSessionDto[];
  searchQuery: string;
}

export const UsersView: React.FC<UsersViewProps> = ({
  users,
  searchQuery,
}) => {
  const [selectedSession, setSelectedSession] =
    useState<number | null>(null);

  const query = searchQuery.toLowerCase().trim();

  const filteredUsers = users.filter((user) =>
    user.username.toLowerCase().includes(query) ||
    String(user.sessionId).includes(query)
  );

  const activeSession = users.find(
    (user) => user.sessionId === selectedSession
  );

  const handleSelectUser = (sessionId: number) => {
    setSelectedSession((current) =>
      current === sessionId ? null : sessionId
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between p-4 text-xs font-mono text-slate-300 hud-chamfer">
        <div>
          <div className="font-bold text-white font-hud text-sm uppercase">
            ACTIVE USER ACCOUNTS & SESSION CONTEXTS
          </div>
        </div>

       
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredUsers.map((user) => {
          const isSelected = selectedSession === user.sessionId;
          const statusStyle = getStatusStyle(user.sessionStatus);
          const cpuColor = getUtilizationColor(user.cpu);

          return (
            <div
              key={user.sessionId}
              role="button"
              tabIndex={0}
              onClick={() => handleSelectUser(user.sessionId)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  handleSelectUser(user.sessionId);
                }
              }}
              className={`hud-card group p-5 cursor-pointer flex flex-col justify-between transition-all duration-150 border ${
                isSelected
                  ? 'bg-card border-violet-500 shadow-[0_0_20px_rgba(167,139,250,0.3)] ring-1 ring-violet-500'
                  : 'hover:border-hud-border/80'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <h4 className="text-base font-bold text-white font-hud">
                      {user.username}
                    </h4>
                    <div className="text-xs  font-mono mt-1">
                      Session ID: {user.sessionId}
                    </div>
                  </div>

                 
                </div>

                <div className="grid grid-cols-2 gap-2.5 my-3 text-xs font-mono">
                  <div className="p-2.5 ">
                    <div className="text-[10px]  uppercase flex items-center gap-1">
                      <Cpu size={11} />
                      CPU Load
                    </div>
                    <div className={`text-sm font-bold mt-1 ${cpuColor.text}`}>
                      {formatPercentage(user.cpu)}
                    </div>
                  </div>

                  <div className="p-2.5 ">
                    <div className="text-[10px]  uppercase flex items-center gap-1">
                      <Layers size={11} />
                      Memory
                    </div>
                    <div className="text-sm font-bold text-hud-emerald mt-1">
                      {formatBytes(user.memoryUsageBytes)}
                    </div>
                  </div>

                  <div className="p-2.5 ">
                    <div className="text-[10px]  uppercase flex items-center gap-1">
                      <HardDrive size={11} />
                      Disk Rate
                    </div>
                    <div className="text-xs font-bold text-slate-200 mt-1">
                      {formatSpeed(
                        Math.max(0, user.diskTotalMBps) * 1024 * 1024
                      )}
                    </div>
                  </div>

                  <div className="p-2.5 ">
                    <div className="text-[10px]  uppercase flex items-center gap-1">
                      <Layers2 size={11} />
                      Processes
                    </div>
                    <div className="text-xs font-bold text-sky-400 mt-1">
                      {user.processCount}
                    </div>
                  </div>
                </div>
              </div>

              {/* <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs font-mono">
                <span className={isSelected ? 'text-violet-400 font-bold' : ''}>
                  {isSelected ? 'Showing Processes' : 'Filter Processes'}
                </span>
                <span className="text-hud-cyan">
                  {isSelected ? 'Collapse ▲' : 'Drill Down →'}
                </span>
              </div> */}
            </div>
          );
        })}
      </div>

      {activeSession && (
        <div className="p-5 border border-violet-500/50 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <div className="text-xs font-mono font-bold text-violet-400 uppercase">
                SESSION PROCESSES
              </div>
              <h3 className="text-lg font-bold text-white mt-1">
                {activeSession.username} | Session {activeSession.sessionId}
              </h3>
              <p className="text-xs  mt-1">
                {activeSession.processes?.length ?? 0} processes
              </p>
            </div>

            <button
              onClick={() => setSelectedSession(null)}
              className="text-xs  hover:text-white px-2 py-1 "
            >
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {activeSession.processes?.map((process, index) => (
              <div
                key={`${process}-${index}`}
                className="p-3 bg-[#070B12] border border-slate-800 flex items-center gap-3"
              >
                <Monitor size={17} className="text-hud-cyan shrink-0" />
                <span className="text-xs font-bold text-white break-all">
                  {process}
                </span>
              </div>
            ))}

            {(!activeSession.processes ||
              activeSession.processes.length === 0) && (
              <p className="text-sm  col-span-full">
                No processes found for this session.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
