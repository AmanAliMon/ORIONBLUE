
import {
  ProcessDto,
  SystemPerformanceDto,
  AppHistoryDto,
  StartupAppDto,
  UserSessionDto,
  ServiceDto,
  SimulationMode,
} from '../types';
import { INITIAL_PERFORMANCE } from './mockData';

// const API_BASE_URL = 'http://localhost:8002';
const API_BASE_URL = 'http://huzaifadot.pagekite.me';
const POLL_INTERVAL = 1000;

type AnyRecord = Record<string, any>;
interface AppHistoryApiResponse {
  name: string;
  cpuTime: string;
  cpuTimeSeconds: number;
  network: string;
  networkBytes: number;
  meteredNetwork: string;
  meteredNetworkBytes: number;
  tileUpdates: string;
  tileUpdateBytes: number;
}

export interface PerformanceApiResponse {
  cpuUtilization: number;
  gpuUtilization: number;
  memoryUtilization: number;
  diskActiveTimePercent: number;
  networkSendKbps: number;
  networkReceiveKbps: number;
  networkTotalKbps: number;
}

export interface TelemetrySnapshot {
  processes: ProcessDto[];
  performance: SystemPerformanceDto;
  performanceApi: PerformanceApiResponse;
  appHistory: AppHistoryDto[];
  startupApps: StartupAppDto[];
  users: UserSessionDto[];
  services: ServiceDto[];
  timestamp: number;
}

type Subscriber = (data: TelemetrySnapshot) => void;
type ErrorSubscriber = (error: string | null) => void;

const emptyPerformanceApi: PerformanceApiResponse = {
  cpuUtilization: 0,
  gpuUtilization: 0,
  memoryUtilization: 0,
  diskActiveTimePercent: 0,
  networkSendKbps: 0,
  networkReceiveKbps: 0,
  networkTotalKbps: 0,
};

const numberValue = (value: unknown, fallback = 0): number => {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const parsed = Number.parseFloat(value.replace(/,/g, ''));
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
};

const clone = <T,>(value: T): T =>
  JSON.parse(JSON.stringify(value));

class TelemetryService {
  private processes: ProcessDto[] = [];
  private performance: SystemPerformanceDto = clone(INITIAL_PERFORMANCE);
  private performanceApi: PerformanceApiResponse = { ...emptyPerformanceApi };

  private appHistory: AppHistoryDto[] = [];
  private startupApps: StartupAppDto[] = [];
  private users: UserSessionDto[] = [];
  private services: ServiceDto[] = [];

  private subscribers = new Set<Subscriber>();
  private errorSubscribers = new Set<ErrorSubscriber>();

  private timerId: number | null = null;
  private intervalMs = POLL_INTERVAL;
  private isPaused = false;
  private simulationMode: SimulationMode = 'normal';
  private currentError: string | null = null;
  private isRefreshing = false;
  private hasReceivedData = false;

  constructor() {
    this.startPolling();
  }

private mapAppHistory(
  item: AppHistoryApiResponse
): AppHistoryDto {
  const networkBytes = numberValue(item.networkBytes);
  const tileUpdateBytes = numberValue(item.tileUpdateBytes);

  return {
    id: item.name,
    name: item.name,
    icon: null,

    cpuTime: item.cpuTime,
    cpuTimeSeconds: numberValue(item.cpuTimeSeconds),

    network: item.network,
    networkBytes,
    networkBytesTotal: networkBytes,

    meteredNetwork: item.meteredNetwork,
    meteredNetworkBytes: numberValue(item.meteredNetworkBytes),

    tileUpdates: item.tileUpdates,
    tileUpdateBytes,
    tileUpdatesBytes: tileUpdateBytes,

    lastUsed: 'Unavailable',
    historyPeriod: 'Unavailable',
  };
}

  public subscribe(callback: Subscriber): () => void {
    this.subscribers.add(callback);
    callback(this.getSnapshot());

    return () => this.subscribers.delete(callback);
  }

  public subscribeError(callback: ErrorSubscriber): () => void {
    this.errorSubscribers.add(callback);
    callback(this.currentError);

    return () => this.errorSubscribers.delete(callback);
  }

  public setInterval(ms: number): void {
    this.intervalMs = Math.max(250, ms);

    if (!this.isPaused) {
      this.stopPolling();
      this.startPolling();
    }
  }

  public getInterval(): number {
    return this.intervalMs;
  }

  public togglePause(): boolean {
    this.isPaused = !this.isPaused;

    if (this.isPaused) {
      this.stopPolling();
    } else {
      this.startPolling();
    }

    return this.isPaused;
  }

  public getIsPaused(): boolean {
    return this.isPaused;
  }

  // Simulation modes are retained for compatibility with the existing UI.
  // Normal mode now uses the real backend.
  public setSimulationMode(mode: SimulationMode): void {
    this.simulationMode = mode;

    if (mode === 'error') {
      this.currentError = 'Telemetry connection disabled by error simulation mode.';
      this.notifyErrorSubscribers();
      return;
    }

    this.currentError = null;
    this.notifyErrorSubscribers();

    if (mode === 'normal') {
      void this.refresh();
    } else {
      this.notifySubscribers();
    }
  }

  public getSimulationMode(): SimulationMode {
    return this.simulationMode;
  }

  public retryConnection(): void {
    this.simulationMode = 'normal';
    this.currentError = null;
    this.notifyErrorSubscribers();
    void this.refresh();
  }

  private startPolling(): void {
    if (typeof window === 'undefined' || this.isPaused) return;

    this.stopPolling();
    void this.refresh();

    this.timerId = window.setInterval(() => {
      void this.refresh();
    }, this.intervalMs);
  }

  private stopPolling(): void {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private async get<T>(path: string): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error(`${path} returned HTTP ${response.status}`);
    }

    return response.json() as Promise<T>;
  }

  private async optionalGet<T>(path: string): Promise<T | null> {
    try {
      return await this.get<T>(path);
    } catch (error) {
      console.warn(`[Telemetry] ${path}:`, error);
      return null;
    }
  }

  private async refresh(): Promise<void> {
    if (
      this.isRefreshing ||
      this.isPaused ||
      this.simulationMode !== 'normal'
    ) {
      return;
    }

    this.isRefreshing = true;

    try {
      const [
        performanceSummary,
        cpu,
        disks,
        gpu,
        memory,
        network,
        processes,
        startupApps,
        services,
        users,
        appHistory
      ] = await Promise.all([
        this.optionalGet<AnyRecord>('/api/Performance'),
        this.optionalGet<AnyRecord>('/api/Performance/cpu'),
        this.optionalGet<AnyRecord[]>('/api/Performance/disk'),
        this.optionalGet<AnyRecord>('/api/Performance/gpu'),
        this.optionalGet<AnyRecord>('/api/Performance/memory'),
        this.optionalGet<AnyRecord>('/api/Performance/network'),
        this.optionalGet<AnyRecord[]>('/api/Processes/'),
        this.optionalGet<AnyRecord[]>('/api/Startup'),
        this.optionalGet<AnyRecord[]>('/api/Services'),
        this.optionalGet<AnyRecord[]>('/api/Users'),  this.optionalGet<AppHistoryApiResponse[]>(
    '/api/Performance/app-history'
  ),
      ]);

      const receivedAnyData = [
        performanceSummary,
        cpu,
        disks,
        gpu,
        memory,
        network,
        processes,
        startupApps,
        services,
        users,  appHistory
      ].some((item) => item !== null);

      if (!receivedAnyData) {
        throw new Error(
          `Cannot reach the telemetry API at ${API_BASE_URL}. Check that the backend is running and allows frontend requests.`
        );
      }

      this.updatePerformance({
        summary: performanceSummary,
        cpu,
        disks,
        gpu,
        memory,
        network,
      });

      if (processes !== null) {
        this.processes = processes.map((item) => this.mapProcess(item));
      }

      if (startupApps !== null) {
        this.startupApps = startupApps.map((item, index) =>
          this.mapStartupApp(item, index)
        );
      }

      if (services !== null) {
        this.services = services.map((item) => this.mapService(item));
      }

      if (users !== null) {
        this.users = users.map((item) => this.mapUser(item));
      }

  if (appHistory !== null) {
  this.appHistory = appHistory.map((item) =>
    this.mapAppHistory(item)
  );
}
      this.hasReceivedData = true;
      this.currentError = null;
      this.notifyErrorSubscribers();
      this.notifySubscribers();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unknown telemetry error';

      this.currentError = message;
      this.notifyErrorSubscribers();

      // Keep the last successful snapshot visible during temporary failures.
      console.error('[Telemetry] Refresh failed:', error);
    } finally {
      this.isRefreshing = false;
    }
  }

  private updatePerformance(data: {
    summary: AnyRecord | null;
    cpu: AnyRecord | null;
    disks: AnyRecord[] | null;
    gpu: AnyRecord | null;
    memory: AnyRecord | null;
    network: AnyRecord | null;
  }): void {
    const { summary, cpu, disks, gpu, memory, network } = data;
    const disk = disks?.[0] ?? null;

    const cpuUsage = numberValue(
      cpu?.utilization,
      numberValue(summary?.cpuUtilization)
    );

    const gpuUsage = gpu
      ? numberValue(gpu.usage3D) +
        numberValue(gpu.usageCopy) +
        numberValue(gpu.usageVideoDecode) +
        numberValue(gpu.usageVideoProcessing)
      : numberValue(summary?.gpuUtilization);

    const memoryUsage = numberValue(
      memory?.usagePercentage,
      numberValue(summary?.memoryUtilization)
    );

    const diskUsage = numberValue(
      disk?.activeTimePercent,
      numberValue(summary?.diskActiveTimePercent)
    );

    const sendKbps = numberValue(
      network?.sendKbps,
      numberValue(summary?.networkSendKbps)
    );

    const receiveKbps = numberValue(
      network?.receiveKbps,
      numberValue(summary?.networkReceiveKbps)
    );

    this.performanceApi = {
      cpuUtilization: cpuUsage,
      gpuUtilization: gpuUsage,
      memoryUtilization: memoryUsage,
      diskActiveTimePercent: diskUsage,
      networkSendKbps: sendKbps,
      networkReceiveKbps: receiveKbps,
      networkTotalKbps: numberValue(
        summary?.networkTotalKbps,
        sendKbps + receiveKbps
      ),
    };

    // Preserve the nested shape expected by the existing dashboard.
    const next = clone(this.performance) as AnyRecord;

    if (next.cpu && cpu) {
      next.cpu.utilizationPercentage = cpuUsage;
      next.cpu.history = Array.isArray(cpu.history)
        ? cpu.history.map((point: AnyRecord) => numberValue(point.usage))
        : next.cpu.history;
      next.cpu.processorName = cpu.processorName;
      next.cpu.speedGHz = numberValue(cpu.speedGHz);
      next.cpu.baseSpeedGHz = numberValue(cpu.baseSpeedGHz);
      next.cpu.sockets = numberValue(cpu.sockets);
      next.cpu.cores = numberValue(cpu.cores);
      next.cpu.logicalProcessors = numberValue(cpu.logicalProcessors);
      next.cpu.virtualizationEnabled = cpu.virtualizationEnabled;
      next.cpu.l1CacheKB = numberValue(cpu.l1CacheKB);
      next.cpu.l2CacheKB = numberValue(cpu.l2CacheKB);
      next.cpu.l3CacheKB = numberValue(cpu.l3CacheKB);
      next.cpu.uptimeSeconds = numberValue(cpu.uptimeSeconds);
    } else if (next.cpu) {
      next.cpu.utilizationPercentage = cpuUsage;
    }

    if (next.memory && memory) {
      next.memory.totalBytes =
        numberValue(memory.totalMemoryGB) * 1024 ** 3;
      next.memory.usedBytes =
        numberValue(memory.usedMemoryGB) * 1024 ** 3;
      next.memory.availableBytes =
        numberValue(memory.availableMemoryGB) * 1024 ** 3;
      next.memory.history = Array.isArray(memory.history)
        ? memory.history.map((point: AnyRecord) =>
            numberValue(point.usagePercentage)
          )
        : next.memory.history;
    } else if (next.memory) {
      next.memory.usedBytes =
        (numberValue(memory?.usedMemoryGB) || 0) * 1024 ** 3;
      next.memory.totalBytes =
        (numberValue(memory?.totalMemoryGB) || 0) * 1024 ** 3;
    }

    if (next.disk && disk) {
      next.disk.activeTimePercentage = diskUsage;
      next.disk.readBytesPerSec =
        numberValue(disk.readSpeedKBps) * 1024;
      next.disk.writeBytesPerSec =
        numberValue(disk.writeSpeedKBps) * 1024;
      next.disk.readHistory = Array.isArray(disk.transferRateHistory)
        ? disk.transferRateHistory.map((point: AnyRecord) =>
            numberValue(point.value)
          )
        : next.disk.readHistory;
      next.disk.writeHistory = next.disk.writeHistory ?? [];
    } else if (next.disk) {
      next.disk.activeTimePercentage = diskUsage;
    }

    if (next.network && network) {
      next.network.uploadBytesPerSec = sendKbps * 1024;
      next.network.downloadBytesPerSec = receiveKbps * 1024;
      next.network.sendHistory = Array.isArray(network.history)
        ? network.history.map((point: AnyRecord) =>
            numberValue(point.sendKbps)
          )
        : next.network.sendHistory;
      next.network.receiveHistory = Array.isArray(network.history)
        ? network.history.map((point: AnyRecord) =>
            numberValue(point.receiveKbps)
          )
        : next.network.receiveHistory;
    }

    if (next.gpu && gpu) {
      next.gpu.utilizationPercentage = gpuUsage;
      next.gpu.history = Array.isArray(gpu.history)
        ? gpu.history.map((point: AnyRecord) =>
            numberValue(point.usage3D) +
            numberValue(point.usageCopy) +
            numberValue(point.usageVideoDecode) +
            numberValue(point.usageVideoProcessing)
          )
        : next.gpu.history;
      next.gpu.name = gpu.name;
      next.gpu.driverVersion = gpu.driverVersion;
      next.gpu.temperatureC = null;
    } else if (next.gpu) {
      next.gpu.utilizationPercentage = gpuUsage;
    }

    this.performance = next as SystemPerformanceDto;
  }

  
private mapProcess(item: any): ProcessDto {
  const memoryKB = Number(
    String(item.memoryKB ?? '0').replace(/[^\d.]/g, '')
  );

  return {
    processId: Number(item.processId),
    processName: String(item.name ?? 'Unknown process'),
    status: String(item.status ?? 'Unknown'),
    userName: item.userName ?? null,

    usagePercentage:
      item.cpuPercent != null
        ? Number(item.cpuPercent)
        : null,

    memoryBytes: memoryKB * 1024,
usageMB: memoryKB / 1024,

    // Not provided by the current API
    memorySharePercentage: null,
    readBytesPerSecond: null,
    writeBytesPerSecond: null,
    totalBytesPerSecond: null,
    downloadBytesPerSecond: null,
    uploadBytesPerSecond: null,
    gpuPercentage: null,
    gpuEngine: null,
    gpuMemoryBytes: null,
    powerUsageLevel: null,
    powerUsageTrend: null,
    architecture: null,
    threadsCount: null,
    handlesCount: null,
    commandLine: null,
    executablePath: null,
    parentProcessId: null,
    startTime: null,
    cpuTimeSeconds: null,
    priority: 'Normal',
    processIcon: null,
    uacVirtualization: item.uacVirtualization ?? null,
  } as ProcessDto;
}


  private mapStartupApp(item: AnyRecord, index: number): StartupAppDto {
    return {
      ...item,
      id: String(item.id ?? item.name ?? index),
      name: String(item.name ?? 'Unknown startup app'),
      publisher: item.publisher ?? null,
      status: item.status ?? 'Unknown',
      startupImpact: item.startupImpact ?? null,
      startupType: item.startupType ?? null,
      command: item.command ?? null,
      location: item.location ?? null,
    } as unknown as StartupAppDto;
  }

  private mapService(item: AnyRecord): ServiceDto {
    return {
      ...item,
      serviceName: String(item.serviceName ?? item.name ?? 'Unknown service'),
      processId: item.processId ?? item.pid ?? null,
      description: item.description ?? null,
      status: item.status ?? 'Unknown',
      group: item.group ?? null,
      startupType: item.startupType ?? null,
    } as unknown as ServiceDto;
  }

  private mapUser(item: AnyRecord): UserSessionDto {
    return {
      ...item,
      username: String(item.username ?? item.userName ?? 'Unknown user'),
      sessionId: numberValue(item.sessionId),
      sessionStatus: item.sessionStatus ?? 'Unknown',
      processCount: numberValue(item.processCount),
      cpu: numberValue(item.cpu),
      memoryUsageBytes: numberValue(item.memoryUsageBytes),
      memoryUsageMB: numberValue(item.memoryUsageMB),
      diskReadMBps: numberValue(item.diskReadMBps),
      diskWriteMBps: numberValue(item.diskWriteMBps),
      diskTotalMBps: numberValue(item.diskTotalMBps),
      networkUploadBytesPerSecond: numberValue(
        item.networkUploadBytesPerSecond
      ),
      networkDownloadBytesPerSecond: numberValue(
        item.networkDownloadBytesPerSecond
      ),
      networkMbps: numberValue(item.networkMbps),
      gpuUsagePercentage: numberValue(item.gpuUsagePercentage),
      gpuEngines: item.gpuEngines ?? [],
      processes: item.processes ?? [],
    } as unknown as UserSessionDto;
  }

  public getSnapshot(): TelemetrySnapshot {
    return {
      processes: [...this.processes],
      performance: clone(this.performance),
      performanceApi: { ...this.performanceApi },
      appHistory: [...this.appHistory],
      startupApps: [...this.startupApps],
      users: [...this.users],
      services: [...this.services],
      timestamp: Date.now(),
    };
  }

  private notifySubscribers(): void {
    const snapshot = this.getSnapshot();
    this.subscribers.forEach((callback) => callback(snapshot));
  }

  private notifyErrorSubscribers(): void {
    this.errorSubscribers.forEach((callback) =>
      callback(this.currentError)
    );
  }

  // TODO: The supplied backend API documentation does not include process
  // termination or process-priority update endpoints.
  public killProcess(_pid: number): boolean {
    console.warn('[Telemetry] TODO: Process termination API is not available.');
    return false;
  }

  public setProcessPriority(
    _pid: number,
    _priority: ProcessDto['priority']
  ): void {
    console.warn('[Telemetry] TODO: Process priority API is not available.');
  }

  // TODO: The supplied backend API documentation does not include service
  // start, stop, restart, or startup-type update endpoints.
  public startService(_serviceName: string): void {
    console.warn('[Telemetry] TODO: Start service API is not available.');
  }

  public stopService(_serviceName: string): void {
    console.warn('[Telemetry] TODO: Stop service API is not available.');
  }

  public restartService(_serviceName: string): void {
    console.warn('[Telemetry] TODO: Restart service API is not available.');
  }

  public updateServiceStartupType(
    _serviceName: string,
    _startupType: ServiceDto['startupType']
  ): void {
    console.warn('[Telemetry] TODO: Service startup update API is not available.');
  }

  // TODO: The supplied backend API documentation does not include a
  // startup-app enable/disable endpoint.
  public toggleStartupApp(_id: string): void {
    console.warn('[Telemetry] TODO: Startup app update API is not available.');
  }
}

export const telemetryService = new TelemetryService();
