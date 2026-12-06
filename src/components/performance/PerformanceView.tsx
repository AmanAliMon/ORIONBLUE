import React, { useState } from 'react';
import {
  Cpu,
  Layers,
  HardDrive,
  Wifi,
  Activity,
} from 'lucide-react';
import { PerformanceResource, SystemPerformanceDto } from '../../types';
import { LiveLineChart } from '../charts/LiveLineChart';
import {
  formatBytes,
  formatSpeed,
  formatPercentage,
  formatUptime,
} from '../../utils/formatters';
import { jarvisAudio } from '../../utils/audio';

interface PerformanceViewProps {
  performance: SystemPerformanceDto;
}

export const PerformanceView: React.FC<PerformanceViewProps> = ({ performance }) => {
  const [selectedResource, setSelectedResource] = useState<PerformanceResource>('cpu');

  const { cpu, memory, disk, network, gpu } = performance;

  const resourceCards = [
    {
      id: 'cpu' as PerformanceResource,
      label: 'CPU',
      sublabel: `${cpu.cores} Cores / ${cpu.logicalProcessors} Threads`,
      value: formatPercentage(cpu.utilizationPercentage),
      icon: <Cpu size={18} className="text-hud-cyan" />,
      color: '#00E5FF',
      graphData: cpu.history,
    },
    {
      id: 'memory' as PerformanceResource,
      label: 'Memory',
      sublabel: `${formatBytes(memory.usedBytes)} / ${formatBytes(memory.totalBytes)}`,
      value: formatPercentage((memory.usedBytes / memory.totalBytes) * 100),
      icon: <Layers size={18} className="text-hud-emerald" />,
      color: '#10B981',
      graphData: memory.history,
    },
    {
      id: 'disk' as PerformanceResource,
      label: 'Disk (NVMe)',
      sublabel: `Active: ${formatPercentage(disk.activeTimePercentage)}`,
      value: formatSpeed(disk.readBytesPerSec + disk.writeBytesPerSec),
      icon: <HardDrive size={18} className="text-hud-amber" />,
      color: '#F59E0B',
      graphData: disk.readHistory,
    },
    {
      id: 'network' as PerformanceResource,
      label: 'Network',
      sublabel: `↓ ${formatSpeed(network.downloadBytesPerSec)}`,
      value: formatSpeed(network.downloadBytesPerSec + network.uploadBytesPerSec),
      icon: <Wifi size={18} className="text-sky-400" />,
      color: '#38BDF8',
      graphData: network.receiveHistory,
    },
    {
      id: 'gpu' as PerformanceResource,
      label: 'GPU Engine',
      sublabel: `${gpu.temperatureC}°C • VRAM: ${formatBytes(gpu.dedicatedMemoryUsedBytes)}`,
      value: formatPercentage(gpu.utilizationPercentage),
      icon: <Activity size={18} className="text-violet-400" />,
      color: '#A78BFA',
      graphData: gpu.history,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top 5 Resource Selector Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {resourceCards.map((rc) => {
          const isSelected = selectedResource === rc.id;
          return (
            <button
              key={rc.id}
              type="button"
              onClick={() => {
                jarvisAudio.playClick();
                setSelectedResource(rc.id);
              }}
              className={`p-3.5  hud-chamfer-sm text-left transition-all duration-150 flex flex-col justify-between relative overflow-hidden focus:outline-none focus:ring-2 focus:ring-hud-cyan ${
                isSelected
                  ? 'bg-card border-hud-cyan '
                  : 'bg-card/70 border-hud-border/60 hover:border-hud-border hover:bg-card'
              }`}
            >
              {isSelected && (
                <div
                  className="absolute top-0 left-0 right-0 h-1"
                  style={{ backgroundColor: rc.color }}
                />
              )}

              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <div className="p-1 bg-[#070B12] border border-slate-800">
                    {rc.icon}
                  </div>
                  <span className="text-xs font-bold text-white font-hud uppercase">
                    {rc.label}
                  </span>
                </div>
                <span
                  className="text-xs font-bold font-telemetry"
                  style={{ color: rc.color }}
                >
                  {rc.value}
                </span>
              </div>

              {/* Sparkline preview */}
              <div className="my-1.5 opacity-80">
                <LiveLineChart
                  data={rc.graphData}
                  height={32}
                  color={rc.color}
                  showGrid={false}
                />
              </div>

              <div className="text-[10px] font-mono  truncate mt-1">
                {rc.sublabel}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Resource Detailed Telemetry View */}
      <div className="hud-card p-6 border border-hud-border/80 bg-card">
        {selectedResource === 'cpu' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-hud-cyan text-xs font-mono font-bold uppercase tracking-widest">
                  <Cpu size={15} />
                  CENTRAL PROCESSING UNIT TELEMETRY
                </div>
                <h3 className="text-xl md:text-2xl font-bold font-hud text-white mt-1">
                  13th Gen Intel(R) Core(TM) i9-13900K @ {cpu.clockSpeedGHz} GHz
                </h3>
              </div>
              <div className="flex items-center gap-3 font-telemetry p-3 mt-3 ">
                <div className="text-center px-2">
                  <div className="text-[10px] font-mono">UTILIZATION</div>
                  <div className="text-2xl font-bold text-hud-cyan">
                    {formatPercentage(cpu.utilizationPercentage)}
                  </div>
                </div>
                <div className="w-px h-8 bg-white" />
                <div className="text-center px-2">
                  <div className="text-[10px] font-mono">FREQUENCY</div>
                  <div className="text-lg font-bold text-white">
                    {cpu.clockSpeedGHz} GHz
                  </div>
                </div>
              </div>
            </div>

            {/* Live Chart */}
            <LiveLineChart
              data={cpu.history}
              height={180}
              color="#00E5FF"
              label="CPU Utilization History (60 Seconds)"
              currentValue={formatPercentage(cpu.utilizationPercentage)}
              unit="%"
              minVal={0}
              maxVal={100}
            />

            {/* Technical Subsystem Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono pt-4 border-t ">
              <div className="p-3  hud-chamfer-sm">
                <div className="text-[10px]  uppercase">Base Clock Speed</div>
                <div className="text-sm font-bold font-telemetry text-slate-200 mt-0.5">
                  {cpu.baseSpeedGHz} GHz
                </div>
              </div>

              <div className="p-3  hud-chamfer-sm">
                <div className="text-[10px]  uppercase">Sockets / Cores / Threads</div>
                <div className="text-sm font-bold font-telemetry text-slate-200 mt-0.5">
                  {cpu.sockets} / {cpu.cores} / {cpu.logicalProcessors}
                </div>
              </div>

              <div className="p-3  hud-chamfer-sm">
                <div className="text-[10px]  uppercase">Virtualization</div>
                <div className="text-sm font-bold font-telemetry text-hud-emerald mt-0.5">
                  {cpu.virtualization ? 'Enabled (VT-x / AMD-V)' : 'Disabled'}
                </div>
              </div>

              <div className="p-3  hud-chamfer-sm">
                <div className="text-[10px]  uppercase">System Uptime</div>
                <div className="text-sm font-bold font-telemetry text-slate-200 mt-0.5">
                  {formatUptime(cpu.uptimeSeconds)}
                </div>
              </div>

              <div className="p-3  hud-chamfer-sm">
                <div className="text-[10px]  uppercase">L1 / L2 / L3 Caches</div>
                <div className="text-sm font-bold font-telemetry text-slate-200 mt-0.5">
                  {cpu.l1CacheKB} KB / {cpu.l2CacheMB} MB / {cpu.l3CacheMB} MB
                </div>
              </div>

              <div className="p-3  hud-chamfer-sm">
                <div className="text-[10px]  uppercase">Processes</div>
                <div className="text-sm font-bold font-telemetry text-slate-200 mt-0.5">
                  {cpu.processesCount}
                </div>
              </div>

              <div className="p-3  hud-chamfer-sm">
                <div className="text-[10px]  uppercase">Active Threads</div>
                <div className="text-sm font-bold font-telemetry text-slate-200 mt-0.5">
                  {cpu.threadsCount}
                </div>
              </div>

              <div className="p-3  hud-chamfer-sm">
                <div className="text-[10px]  uppercase">Kernel Handles</div>
                <div className="text-sm font-bold font-telemetry text-slate-200 mt-0.5">
                  {cpu.handlesCount.toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        )}

        {selectedResource === 'memory' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-hud-emerald text-xs font-mono font-bold uppercase tracking-widest">
                  <Layers size={15} />
                  RANDOM ACCESS MEMORY SUBSYSTEM
                </div>
                <h3 className="text-xl md:text-2xl font-bold font-hud text-white mt-1">
                  64.0 GB {memory.formFactor} @ {memory.speedMHz} MT/s
                </h3>
              </div>
              <div className="flex items-center gap-3 font-telemetry  p-3 mt-3">
                <div className="text-center px-2">
                  <div className="text-[10px]  font-mono">IN USE</div>
                  <div className="text-2xl font-bold text-hud-emerald">
                    {formatBytes(memory.usedBytes)}
                  </div>
                </div>
                <div className="w-px h-8 bg-slate-800" />
                <div className="text-center px-2">
                  <div className="text-[10px]  font-mono">AVAILABLE</div>
                  <div className="text-lg font-bold text-white">
                    {formatBytes(memory.availableBytes)}
                  </div>
                </div>
              </div>
            </div>

            {/* Live Chart */}
            <LiveLineChart
              data={memory.history}
              height={180}
              color="#10B981"
              label="Memory Usage Percentage (60 Seconds)"
              currentValue={formatPercentage((memory.usedBytes / memory.totalBytes) * 100)}
              unit="%"
              minVal={0}
              maxVal={100}
            />

            {/* Technical Subsystem Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono pt-4 border-t border-slate-800">
              <div className="p-3  hud-chamfer-sm">
                <div className="text-[10px]  uppercase">Total Installed</div>
                <div className="text-sm font-bold font-telemetry text-slate-200 mt-0.5">
                  {formatBytes(memory.totalBytes)}
                </div>
              </div>

              <div className="p-3  hud-chamfer-sm">
                <div className="text-[10px]  uppercase">Standby & Cached</div>
                <div className="text-sm font-bold font-telemetry text-slate-200 mt-0.5">
                  {formatBytes(memory.cachedBytes)}
                </div>
              </div>

              <div className="p-3  hud-chamfer-sm">
                <div className="text-[10px]  uppercase">Committed / Limit</div>
                <div className="text-sm font-bold font-telemetry text-slate-200 mt-0.5">
                  {formatBytes(memory.committedBytes)} / {formatBytes(memory.commitLimitBytes)}
                </div>
              </div>

              <div className="p-3  hud-chamfer-sm">
                <div className="text-[10px]  uppercase">Paged / Non-Paged Pool</div>
                <div className="text-sm font-bold font-telemetry text-slate-200 mt-0.5">
                  {formatBytes(memory.pagedPoolBytes)} / {formatBytes(memory.nonPagedPoolBytes)}
                </div>
              </div>

              <div className="p-3  hud-chamfer-sm">
                <div className="text-[10px]  uppercase">Memory Bus Speed</div>
                <div className="text-sm font-bold font-telemetry text-slate-200 mt-0.5">
                  {memory.speedMHz} MT/s
                </div>
              </div>

              <div className="p-3  hud-chamfer-sm">
                <div className="text-[10px]  uppercase">Slots Used</div>
                <div className="text-sm font-bold font-telemetry text-slate-200 mt-0.5">
                  {memory.slotsUsed}
                </div>
              </div>

              <div className="p-3  hud-chamfer-sm">
                <div className="text-[10px]  uppercase">Hardware Reserved</div>
                <div className="text-sm font-bold font-telemetry text-slate-200 mt-0.5">
                  {formatBytes(memory.hardwareReservedBytes)}
                </div>
              </div>

              <div className="p-3  hud-chamfer-sm">
                <div className="text-[10px]  uppercase">Memory Form Factor</div>
                <div className="text-sm font-bold font-telemetry text-slate-200 mt-0.5">
                  {memory.formFactor}
                </div>
              </div>
            </div>
          </div>
        )}

        {selectedResource === 'disk' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-hud-amber text-xs font-mono font-bold uppercase tracking-widest">
                  <HardDrive size={15} />
                  NVME PCIE 4.0 STORAGE SUBSYSTEM
                </div>
                <h3 className="text-xl md:text-2xl font-bold font-hud text-white mt-1">
                  {disk.modelName}
                </h3>
              </div>
              <div className="flex items-center gap-3 font-telemetry  p-3 mt-3">
                <div className="text-center px-2">
                  <div className="text-[10px]  font-mono">ACTIVE TIME</div>
                  <div className="text-2xl font-bold text-hud-amber">
                    {formatPercentage(disk.activeTimePercentage)}
                  </div>
                </div>
                <div className="w-px h-8 bg-slate-800" />
                <div className="text-center px-2">
                  <div className="text-[10px]  font-mono">RESPONSE TIME</div>
                  <div className="text-lg font-bold text-white">
                    {disk.responseTimeMs} ms
                  </div>
                </div>
              </div>
            </div>

            {/* Dual Read & Write Chart */}
            <LiveLineChart
              data={disk.readHistory}
              secondaryData={disk.writeHistory}
              height={180}
              color="#F59E0B"
              secondaryColor="#38BDF8"
              label="Disk Read Throughput"
              secondaryLabel="Disk Write Throughput"
              currentValue={formatSpeed(disk.readBytesPerSec)}
              secondaryCurrentValue={formatSpeed(disk.writeBytesPerSec)}
              unit="MB/s"
              autoScale={true}
            />

            {/* Technical Subsystem Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono pt-4 border-t border-slate-800">
              <div className="p-3  hud-chamfer-sm">
                <div className="text-[10px]  uppercase">Disk Capacity</div>
                <div className="text-sm font-bold font-telemetry text-slate-200 mt-0.5">
                  {formatBytes(disk.capacityBytes)}
                </div>
              </div>

              <div className="p-3  hud-chamfer-sm">
                <div className="text-[10px]  uppercase">Formatted Capacity</div>
                <div className="text-sm font-bold font-telemetry text-slate-200 mt-0.5">
                  {formatBytes(disk.formattedBytes)}
                </div>
              </div>

              <div className="p-3  hud-chamfer-sm">
                <div className="text-[10px]  uppercase">System Boot Disk</div>
                <div className="text-sm font-bold font-telemetry text-hud-emerald mt-0.5">
                  {disk.systemDisk ? 'Yes (GPT / UEFI Boot)' : 'No'}
                </div>
              </div>

              <div className="p-3  hud-chamfer-sm">
                <div className="text-[10px]  uppercase">Page File Present</div>
                <div className="text-sm font-bold font-telemetry text-hud-cyan mt-0.5">
                  {disk.pageFile ? 'Yes (Managed)' : 'No'}
                </div>
              </div>
            </div>
          </div>
        )}

        {selectedResource === 'network' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-sky-400 text-xs font-mono font-bold uppercase tracking-widest">
                  <Wifi size={15} />
                  NETWORK ADAPTER TELEMETRY
                </div>
                <h3 className="text-xl md:text-2xl font-bold font-hud text-white mt-1">
                  {network.adapterName} ({network.connectionType})
                </h3>
              </div>
              <div className="flex items-center gap-3 font-telemetry  p-3 mt-3">
                <div className="text-center px-2">
                  <div className="text-[10px]  font-mono">RECEIVE (DOWN)</div>
                  <div className="text-xl font-bold text-sky-400">
                    {formatSpeed(network.downloadBytesPerSec)}
                  </div>
                </div>
                <div className="w-px h-8 bg-slate-800" />
                <div className="text-center px-2">
                  <div className="text-[10px]  font-mono">SEND (UP)</div>
                  <div className="text-xl font-bold text-hud-emerald">
                    {formatSpeed(network.uploadBytesPerSec)}
                  </div>
                </div>
              </div>
            </div>

            {/* Dual Download / Upload Line Chart */}
            <LiveLineChart
              data={network.receiveHistory}
              secondaryData={network.sendHistory}
              height={180}
              color="#38BDF8"
              secondaryColor="#10B981"
              label="Download Throughput"
              secondaryLabel="Upload Throughput"
              currentValue={formatSpeed(network.downloadBytesPerSec)}
              secondaryCurrentValue={formatSpeed(network.uploadBytesPerSec)}
              unit="KB/s"
              autoScale={true}
            />

            {/* Technical Subsystem Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono pt-4 border-t border-slate-800">
              <div className="p-3  hud-chamfer-sm">
                <div className="text-[10px]  uppercase">IPv4 Address</div>
                <div className="text-sm font-bold font-telemetry text-slate-200 mt-0.5">
                  {network.ipv4Address}
                </div>
              </div>

              <div className="p-3  hud-chamfer-sm">
                <div className="text-[10px]  uppercase">Link Speed</div>
                <div className="text-sm font-bold font-telemetry text-slate-200 mt-0.5">
                  {network.linkSpeedGbps} Gbps Full-Duplex
                </div>
              </div>

              <div className="p-3  hud-chamfer-sm">
                <div className="text-[10px]  uppercase">Signal Strength</div>
                <div className="text-sm font-bold font-telemetry text-hud-emerald mt-0.5">
                  {network.signalStrengthPercentage}% (Excellent)
                </div>
              </div>

              <div className="p-3  hud-chamfer-sm">
                <div className="text-[10px]  uppercase">DNS Resolver Nodes</div>
                <div className="text-sm font-bold font-telemetry text-slate-200 mt-0.5">
                  {network.dnsServers.join(', ')}
                </div>
              </div>
            </div>
          </div>
        )}

        {selectedResource === 'gpu' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-violet-400 text-xs font-mono font-bold uppercase tracking-widest">
                  <Activity size={15} />
                  GRAPHICS PROCESSING UNIT TELEMETRY
                </div>
                <h3 className="text-xl md:text-2xl font-bold font-hud text-white mt-1">
                  {gpu.engineInfo}
                </h3>
              </div>
              <div className="flex items-center gap-3 font-telemetry  p-3 mt-3">
                <div className="text-center px-2">
                  <div className="text-[10px]  font-mono">GPU LOAD</div>
                  <div className="text-2xl font-bold text-violet-400">
                    {formatPercentage(gpu.utilizationPercentage)}
                  </div>
                </div>
              </div>
            </div>

            {/* Live GPU Chart */}
            <LiveLineChart
              data={gpu.history}
              height={180}
              color="#A78BFA"
              label="GPU 3D Engine Utilization (60 Seconds)"
              currentValue={formatPercentage(gpu.utilizationPercentage)}
              unit="%"
              minVal={0}
              maxVal={100}
            />

            {/* Technical Subsystem Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono pt-4 border-t border-slate-800">
              <div className="p-3  hud-chamfer-sm">
                <div className="text-[10px]  uppercase">Dedicated Video RAM</div>
                <div className="text-sm font-bold font-telemetry text-slate-200 mt-0.5">
                  {formatBytes(gpu.dedicatedMemoryUsedBytes)} / {formatBytes(gpu.dedicatedMemoryTotalBytes)}
                </div>
              </div>

              <div className="p-3  hud-chamfer-sm">
                <div className="text-[10px]  uppercase">Shared System Memory</div>
                <div className="text-sm font-bold font-telemetry text-slate-200 mt-0.5">
                  {formatBytes(gpu.sharedMemoryUsedBytes)} / {formatBytes(gpu.sharedMemoryTotalBytes)}
                </div>
              </div>

              <div className="p-3  hud-chamfer-sm">
                <div className="text-[10px]  uppercase">Driver Version & Date</div>
                <div className="text-sm font-bold font-telemetry text-slate-200 mt-0.5">
                  v{gpu.driverVersion} ({gpu.driverDate})
                </div>
              </div>

              <div className="p-3  hud-chamfer-sm">
                <div className="text-[10px]  uppercase">Graphics API Protocol</div>
                <div className="text-sm font-bold font-telemetry text-hud-cyan mt-0.5">
                  {gpu.directXVersion}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
