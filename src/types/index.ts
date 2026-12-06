/**
 * Core Data Contracts for A.R.C. / JARVIS System Monitor
 * Strictly typed with nullable telemetry metrics to guarantee UI resilience
 */

export type ProcessStatus = 'Running' | 'Suspended' | 'Not Responding' | 'Terminated';
export type ProcessPriority = 'Realtime' | 'High' | 'Above Normal' | 'Normal' | 'Below Normal' | 'Low';
export type ProcessArchitecture = '64-bit' | '32-bit';
export type PowerUsageLevel = 'Very Low' | 'Low' | 'Moderate' | 'High' | 'Very High';
export type PowerUsageTrend = 'Increasing' | 'Decreasing' | 'Stable';

export interface ProcessDto {
  processId: number;
  parentProcessId: number | null;
  processName: string;
  processIcon: string | null;
  executablePath: string | null;
  userName: string | null;
  status: ProcessStatus | null;
  startTime: string | null;
  priority: ProcessPriority | null;
  architecture: ProcessArchitecture | null;
  
  // CPU Telemetry
  usagePercentage: number | null; // Overall CPU % (0 - 100)
  cpuTimeSeconds: number | null;

  // Memory Telemetry
  memoryBytes: number | null;
  usageMB: number | null;
  memorySharePercentage: number | null; // Relative to total system RAM

  // Disk I/O Speeds
  readBytesPerSecond: number | null;
  writeBytesPerSecond: number | null;
  totalBytesPerSecond: number | null;

  // Network Throughput
  downloadBytesPerSecond: number | null;
  uploadBytesPerSecond: number | null;

  // GPU Telemetry
  gpuPercentage: number | null;
  gpuEngine: string | null; // e.g. "3D", "Video Decode", "Copy"
  gpuMemoryBytes: number | null;

  // Power & Resource Impact
  powerUsageLevel: PowerUsageLevel | null;
  powerUsageTrend: PowerUsageTrend | null;

  // Advanced Technical Metrics
  threadsCount: number | null;
  handlesCount: number | null;
  commandLine: string | null;
}

export interface MetricDataPoint {
  timestamp: number;
  value: number;
}

export interface CpuTelemetry {
  utilizationPercentage: number;
  clockSpeedGHz: number;
  baseSpeedGHz: number;
  sockets: number;
  cores: number;
  logicalProcessors: number;
  virtualization: boolean;
  l1CacheKB: number;
  l2CacheMB: number;
  l3CacheMB: number;
  uptimeSeconds: number;
  processesCount: number;
  threadsCount: number;
  handlesCount: number;
  history: number[]; // e.g., 60 data points (1 per second)
}

export interface MemoryTelemetry {
  totalBytes: number;
  usedBytes: number;
  availableBytes: number;
  cachedBytes: number;
  committedBytes: number;
  commitLimitBytes: number;
  pagedPoolBytes: number;
  nonPagedPoolBytes: number;
  speedMHz: number;
  slotsUsed: string;
  formFactor: string;
  hardwareReservedBytes: number;
  history: number[];
}

export interface DiskTelemetry {
  activeTimePercentage: number;
  responseTimeMs: number;
  readBytesPerSec: number;
  writeBytesPerSec: number;
  capacityBytes: number;
  formattedBytes: number;
  systemDisk: boolean;
  pageFile: boolean;
  diskType: 'NVMe SSD' | 'SATA SSD' | 'HDD';
  modelName: string;
  readHistory: number[];
  writeHistory: number[];
}

export interface NetworkTelemetry {
  downloadBytesPerSec: number;
  uploadBytesPerSec: number;
  adapterName: string;
  connectionType: 'Wi-Fi 6E (802.11ax)' | 'Ethernet 2.5 Gbps';
  ipv4Address: string;
  ipv6Address: string;
  linkSpeedGbps: number;
  signalStrengthPercentage?: number;
  dnsServers: string[];
  sendHistory: number[];
  receiveHistory: number[];
}

export interface GpuTelemetry {
  utilizationPercentage: number;
  dedicatedMemoryTotalBytes: number;
  dedicatedMemoryUsedBytes: number;
  sharedMemoryTotalBytes: number;
  sharedMemoryUsedBytes: number;
  temperatureC: number;
  engineInfo: string;
  driverVersion: string;
  driverDate: string;
  directXVersion: string;
  physicalLocation: string;
  history: number[];
}

export interface SystemPerformanceDto {
  cpu: CpuTelemetry;
  memory: MemoryTelemetry;
  disk: DiskTelemetry;
  network: NetworkTelemetry;
  gpu: GpuTelemetry;
}

export interface AppHistoryDto {
  id: string;
  name: string;
  icon: string | null;
  tileUpdatesBytes:number;
networkBytesTotal:number;
  cpuTime: string;
  cpuTimeSeconds: number;

  network: string;
  networkBytes: number;

  meteredNetwork: string;
  meteredNetworkBytes: number;

  tileUpdates: string;
  tileUpdateBytes: number;

  lastUsed: string;
  historyPeriod: string;
}
export type StartupImpact = 'High' | 'Medium' | 'Low' | 'Not measured';

export interface StartupAppDto {
  id: string;
  name: string;
  publisher: string | null;
  status: 'Enabled' | 'Disabled';
  startupImpact: StartupImpact | null;
  commandLine: string | null;
  icon: string | null;
  registryLocation: string | null;
}

export interface UserSessionDto {
  userId: string;
  userName: string;
  avatar: string | null;
  status: 'Active' | 'Disconnected';
  processCount: number;
  cpuPercentage: number;
  memoryBytes: number;
  diskBytesPerSec: number;
  networkBytesPerSec: number;
  sessionId: number;
  clientName: string | null;
}

export type ServiceStatus = 'Running' | 'Stopped' | 'Paused' | 'Starting' | 'Stopping';
export type ServiceStartupType = 'Automatic' | 'Manual' | 'Disabled' | 'Automatic (Delayed)';

export interface ServiceDto {
  serviceName: string;
  displayName: string;
  description: string | null;
  status: ServiceStatus;
  startupType: ServiceStartupType | null;
  logOnAs: string | null;
  processId: number | null;
  dependencies: string[];
  executablePath: string | null;
}

export type SectionType = 
  | 'dashboard'
  | 'processes'
  | 'performance'
  | 'app-history'
  | 'startup-apps'
  | 'users'
  | 'details'
  | 'services';

export type PerformanceResource = 'cpu' | 'memory' | 'disk' | 'network' | 'gpu';

export type SimulationMode = 'normal' | 'loading' | 'empty' | 'unavailable_metrics' | 'error';

export interface GlobalShortcutConfig {
  keyCombo: string;
  enabled: boolean;
  status: 'registered' | 'conflict' | 'permission_required' | 'reserved_warning';
  errorMessage?: string;
  platform: 'windows' | 'linux';
  linuxDisplayServer: 'x11' | 'wayland';
}
