
import React, { useState } from 'react';
import {  Cpu,  Layers,  HardDrive,  Wifi,} from 'lucide-react';

import {
  PerformanceResource,
  SystemPerformanceDto,
} from '../../types';

import { LiveLineChart } from '../charts/LiveLineChart';

import {
  formatBytes,
  formatSpeed,
  formatPercentage,
  formatUptime,
} from '../../utils/formatters';


interface PerformanceViewProps {
  performance: SystemPerformanceDto;
}

type CpuHardwareInfo = {
  processorName?: string;
  modelName?: string;
  l2CacheKB?: number;
  l3CacheKB?: number;
};

type DiskHardwareInfo = {
  model?: string;
  type?: string;
  name?: string;
};

type NetworkHardwareInfo = {
  adapterModel?: string;
  iPv4?: string;
  iPv6?: string;
  ssid?: string;
};

const Metric: React.FC<{ label: string; value: React.ReactNode }> = ({
  label,
  value,
}) => (
  <div className="p-3 hud-chamfer-sm">
    <div className="text-[10px] uppercase text-slate-400">{label}</div>
    <div className="text-sm font-bold font-telemetry text-slate-200 mt-1 break-words">
      {value}
    </div>
  </div>
);

export const PerformanceView: React.FC<PerformanceViewProps> = ({
  performance,
}) => {
  const [selectedResource, setSelectedResource] =
    useState<PerformanceResource>('cpu');

  const { cpu, memory, disk, network } = performance;

  const cpuInfo = cpu as typeof cpu & CpuHardwareInfo;
  const diskInfo = disk as typeof disk & DiskHardwareInfo;
  const networkInfo = network as typeof network & NetworkHardwareInfo;

  const cpuName =
    cpuInfo.processorName ||
    cpuInfo.modelName ||
    'CPU model unavailable';

  const diskName =
    diskInfo.model ||
    disk.modelName ||
    diskInfo.name ||
    'Disk model unavailable';

  const diskType = diskInfo.type || 'Type not reported';

  const networkName =
    networkInfo.adapterModel ||
    network.adapterName ||
    'Adapter model unavailable';

  const memoryPercentage =
    memory.totalBytes > 0
      ? (memory.usedBytes / memory.totalBytes) * 100
      : 0;

  const cacheL2 =
    cpuInfo.l2CacheKB !== undefined
      ? `${cpuInfo.l2CacheKB} KB`
      : `${cpu.l2CacheMB} MB`;

  const cacheL3 =
    cpuInfo.l3CacheKB !== undefined
      ? `${cpuInfo.l3CacheKB} KB`
      : `${cpu.l3CacheMB} MB`;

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
      value: formatPercentage(memoryPercentage),
      icon: <Layers size={18} className="text-hud-emerald" />,
      color: '#10B981',
      graphData: memory.history,
    },
    {
      id: 'disk' as PerformanceResource,
      label: 'Disk',
      sublabel: `${diskType} / Active: ${formatPercentage(disk.activeTimePercentage)}`,
      value: formatSpeed(
        disk.readBytesPerSec + disk.writeBytesPerSec
      ),
      icon: <HardDrive size={18} className="text-hud-amber" />,
      color: '#F59E0B',
      graphData: disk.readHistory,
    },
    {
      id: 'network' as PerformanceResource,
      label: 'Network',
      sublabel: network.adapterName,
      value: formatSpeed(
        network.downloadBytesPerSec + network.uploadBytesPerSec
      ),
      icon: <Wifi size={18} className="text-sky-400" />,
      color: '#38BDF8',
      graphData: network.receiveHistory,
    },
  ];

  return (
    <div className="space-y-6">

      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {resourceCards.map((rc) => {
          const isSelected = selectedResource === rc.id;

          return (
            <button
              key={rc.id}
              type="button"
              onClick={() => {
                setSelectedResource(rc.id);
              }}
              className={`p-3.5 hud-chamfer-sm text-left transition-all duration-150 flex flex-col justify-between relative overflow-hidden focus:outline-none focus:ring-2 focus:ring-hud-cyan ${
                isSelected
                  ? 'bg-card border-hud-cyan'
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

              <div className="my-1.5 opacity-80">
                <LiveLineChart
                  data={rc.graphData}
                  height={32}
                  color={rc.color}
                  showGrid={false}
                />
              </div>

              <div className="text-[10px] font-mono truncate mt-1 text-slate-400">
                {rc.sublabel}
              </div>
            </button>
          );
        })}
      </div>

      {selectedResource === 'cpu' && (
        <div className="hud-card p-6 border border-hud-border/80 bg-card space-y-6">

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-hud-cyan text-xs font-mono font-bold uppercase tracking-widest">
                <Cpu size={15} />
                Central Processing Unit
              </div>

              <h3 className="text-xl md:text-2xl font-bold font-hud text-white mt-2">
                {cpuName}
              </h3>
            </div>

            <div className="flex items-center gap-3 font-telemetry p-3">
              <div className="text-center px-2">
                <div className="text-[10px] font-mono">UTILIZATION</div>
                <div className="text-2xl font-bold text-hud-cyan">
                  {formatPercentage(cpu.utilizationPercentage)}
                </div>
              </div>

              <div className="w-px h-8 bg-white/20" />

              <div className="text-center px-2">
                <div className="text-[10px] font-mono">FREQUENCY</div>
                <div className="text-lg font-bold text-white">
                  {cpu.clockSpeedGHz} GHz
                </div>
              </div>
            </div>
          </div>

          <LiveLineChart
            data={cpu.history}
            height={180}
            color="#00E5FF"
            label="CPU Utilization History"
            currentValue={formatPercentage(cpu.utilizationPercentage)}
            unit="%"
            minVal={0}
            maxVal={100}
          />

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono pt-4 border-t border-slate-800">
            <Metric label="Base Clock Speed" value={`${cpu.baseSpeedGHz} GHz`} />

            <Metric
              label="Sockets / Cores / Threads"
              value={`${cpu.sockets} / ${cpu.cores} / ${cpu.logicalProcessors}`}
            />

            <Metric
              label="Virtualization"
              value={cpu.virtualization ? 'Enabled' : 'Disabled'}
            />

            <Metric
              label="System Uptime"
              value={formatUptime(cpu.uptimeSeconds)}
            />

            <Metric
              label="L1 / L2 / L3 Cache"
              value={`${cpu.l1CacheKB} KB / ${cacheL2} / ${cacheL3}`}
            />

            <Metric label="Processes" value={cpu.processesCount} />

            <Metric label="Active Threads" value={cpu.threadsCount} />

            <Metric
              label="Kernel Handles"
              value={cpu.handlesCount.toLocaleString()}
            />
          </div>
        </div>
      )}

      {/* MEMORY */}
      {selectedResource === 'memory' && (
        <div className="hud-card p-6 border border-hud-border/80 bg-card space-y-6">

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-hud-emerald text-xs font-mono font-bold uppercase tracking-widest">
                <Layers size={15} />
                Random Access Memory
              </div>

              <h3 className="text-xl md:text-2xl font-bold font-hud text-white mt-2">
                {formatBytes(memory.totalBytes)} Installed Memory
              </h3>
            </div>

            <div className="flex items-center gap-3 font-telemetry p-3">
              <div className="text-center px-2">
                <div className="text-[10px] font-mono">IN USE</div>
                <div className="text-2xl font-bold text-hud-emerald">
                  {formatBytes(memory.usedBytes)}
                </div>
              </div>

              <div className="w-px h-8 bg-slate-800" />

              <div className="text-center px-2">
                <div className="text-[10px] font-mono">AVAILABLE</div>
                <div className="text-lg font-bold text-white">
                  {formatBytes(memory.availableBytes)}
                </div>
              </div>
            </div>
          </div>

          <LiveLineChart
            data={memory.history}
            height={180}
            color="#10B981"
            label="Memory Usage"
            currentValue={formatPercentage(memoryPercentage)}
            unit="%"
            minVal={0}
            maxVal={100}
          />

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono pt-4 border-t border-slate-800">
            <Metric
              label="Total Installed"
              value={formatBytes(memory.totalBytes)}
            />

            <Metric
              label="Standby & Cached"
              value={formatBytes(memory.cachedBytes)}
            />

            <Metric
              label="Committed / Limit"
              value={`${formatBytes(memory.committedBytes)} / ${formatBytes(memory.commitLimitBytes)}`}
            />

            <Metric
              label="Paged / Non-Paged Pool"
              value={`${formatBytes(memory.pagedPoolBytes)} / ${formatBytes(memory.nonPagedPoolBytes)}`}
            />

            <Metric
              label="Memory Speed"
              value={memory.speedMHz > 0 ? `${memory.speedMHz} MHz` : 'Not reported'}
            />

            <Metric
              label="Memory Slots Used"
              value={memory.slotsUsed}
            />

            <Metric
              label="Hardware Reserved"
              value={formatBytes(memory.hardwareReservedBytes)}
            />

            <Metric
              label="Memory Form Factor"
              value={
                memory.formFactor && memory.formFactor !== 'Unknown'
                  ? memory.formFactor
                  : 'Not reported'
              }
            />

          </div>

          {/*
            API enhancement required:
            Return memory manufacturer, part number, module capacity,
            configured speed and physical slot information.
          */}
        </div>
      )}

      {selectedResource === 'disk' && (
        <div className="hud-card p-6 border border-hud-border/80 bg-card space-y-6">

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-hud-amber text-xs font-mono font-bold uppercase tracking-widest">
                <HardDrive size={15} />
                Storage Subsystem
              </div>

              <h3 className="text-xl md:text-2xl font-bold font-hud text-white mt-2">
                {diskName}
              </h3>

            </div>

            <div className="flex items-center gap-3 font-telemetry p-3">
              <div className="text-center px-2">
                <div className="text-[10px] font-mono">ACTIVE TIME</div>
                <div className="text-2xl font-bold text-hud-amber">
                  {formatPercentage(disk.activeTimePercentage)}
                </div>
              </div>

              <div className="w-px h-8 bg-slate-800" />

              <div className="text-center px-2">
                <div className="text-[10px] font-mono">RESPONSE TIME</div>
                <div className="text-lg font-bold text-white">
                  {disk.responseTimeMs} ms
                </div>
              </div>
            </div>
          </div>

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
            autoScale
          />

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono pt-4 border-t border-slate-800">
            <Metric
              label="Disk Capacity"
              value={formatBytes(disk.capacityBytes)}
            />

            <Metric
              label="Formatted Capacity"
              value={formatBytes(disk.formattedBytes)}
            />

            <Metric
              label="System Boot Disk"
              value={disk.systemDisk ? 'Yes' : 'No'}
            />

            <Metric
              label="Page File Present"
              value={disk.pageFile ? 'Yes' : 'No'}
            />
          </div>

          {/*
            API enhancement required:
            For multiple disks, return a disk collection with model,
            type, capacity, drive letters, interface and health status.
          */}
        </div>
      )}

      {/* NETWORK */}
      {selectedResource === 'network' && (
        <div className="hud-card p-6 border border-hud-border/80 bg-card space-y-6">

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-sky-400 text-xs font-mono font-bold uppercase tracking-widest">
                <Wifi size={15} />
                Network Adapter
              </div>

              <h3 className="text-xl md:text-2xl font-bold font-hud text-white mt-2">
                {networkName}
              </h3>

              <p className="text-xs text-slate-400 mt-1">
                {network.adapterName} / {network.connectionType}
              </p>
            </div>

            <div className="flex items-center gap-3 font-telemetry p-3">
              <div className="text-center px-2">
                <div className="text-[10px] font-mono">RECEIVE</div>
                <div className="text-xl font-bold text-sky-400">
                  {formatSpeed(network.downloadBytesPerSec)}
                </div>
              </div>

              <div className="w-px h-8 bg-slate-800" />

              <div className="text-center px-2">
                <div className="text-[10px] font-mono">SEND</div>
                <div className="text-xl font-bold text-hud-emerald">
                  {formatSpeed(network.uploadBytesPerSec)}
                </div>
              </div>
            </div>
          </div>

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
            autoScale
          />

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono pt-4 border-t border-slate-800">
            <Metric
              label="IPv4 Address"
              value={
                networkInfo.iPv4 ||
                network.ipv4Address ||
                'Not reported'
              }
            />

            <Metric
              label="IPv6 Address"
              value={networkInfo.iPv6 || 'Not reported'}
            />

            <Metric
              label="Wi-Fi SSID"
              value={networkInfo.ssid || 'Not reported'}
            />

            <Metric
              label="Signal Strength"
              value={
                network.signalStrengthPercentage !== undefined
                  ? `${network.signalStrengthPercentage}%`
                  : 'Not reported'
              }
            />

            <Metric
              label="Link Speed"
              value={
                network.linkSpeedGbps > 0
                  ? `${network.linkSpeedGbps} Gbps`
                  : 'Not reported'
              }
            />

            <Metric
              label="Connection Type"
              value={network.connectionType || 'Not reported'}
            />

            <Metric
              label="Adapter Name"
              value={network.adapterName || 'Not reported'}
            />

            <Metric
              label="DNS Servers"
              value={
                network.dnsServers?.length
                  ? network.dnsServers.join(', ')
                  : 'Not reported'
              }
            />
          </div>

          {/*
            API enhancement required:
            Return adapter MAC address, manufacturer, link speed,
            gateway, DNS servers and connection state if available.
          */}
        </div>
      )}
    </div>
  );
};
