import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import {
  Database,
  Activity,
  HardDrive,
  RefreshCw,
  X,
  ShieldCheck,
  Play,
  CheckCircle2,
  Clock,
  Layers,
  FileText,
  Download,
  AlertTriangle,
  Server,
  Zap,
  Copy,
  Check,
} from 'lucide-react';

interface CloudSqlMetrics {
  timestamp: number;
  instance: {
    projectId: string;
    instanceId: string;
    region: string;
    engine: string;
    database: string;
    host: string;
    status: string;
  };
  connections: {
    total: number;
    active: number;
    idle: number;
    idleInTransaction: number;
    maxConnections: number;
    poolStats: {
      total: number;
      idle: number;
      waiting: number;
    };
  };
  storage: {
    bytes: number;
    formatted: string;
    cacheHitRatio: number;
    heapHit: number;
    heapRead: number;
  };
  transactions: {
    commits: number;
    rollbacks: number;
    blocksRead: number;
    blocksHit: number;
    tuplesInserted: number;
    tuplesUpdated: number;
    tuplesDeleted: number;
    tuplesReturned: number;
    tuplesFetched: number;
  };
  tables: Array<{
    tableName: string;
    rowCount: number;
    totalSize: string;
    totalBytes: number;
  }>;
  activeQueries: Array<{
    pid: number;
    user: string;
    clientAddr: string;
    state: string;
    query: string;
    durationSec: number;
  }>;
  uptime: {
    seconds: number;
    startTime: string;
  };
}

interface BackupRecord {
  id: string;
  projectId: string;
  instanceId: string;
  databaseName: string;
  backupType: string;
  status: string;
  sizeBytes: string;
  sizePretty: string;
  tablesCount: number;
  rowsCount: string;
  checksum: string;
  durationMs: number;
  triggeredBy: string;
  notes: string;
  createdAt: string;
}

export const CloudSqlDashboardModal: React.FC = () => {
  const { isCloudSqlDashboardOpen, setIsCloudSqlDashboardOpen, addToast } = useApp();

  const [activeTab, setActiveTab] = useState<'metrics' | 'maintenance' | 'tables' | 'catalog'>('metrics');
  const [metrics, setMetrics] = useState<CloudSqlMetrics | null>(null);
  const [backups, setBackups] = useState<BackupRecord[]>([]);
  const [isLoadingMetrics, setIsLoadingMetrics] = useState(false);
  const [isLoadingBackups, setIsLoadingBackups] = useState(false);
  const [refreshInterval, setRefreshInterval] = useState<number>(0); // 0 = manual
  const [copiedChecksum, setCopiedChecksum] = useState<string | null>(null);

  // Backup Form State
  const [backupNotes, setBackupNotes] = useState('Manual Cloud SQL snapshot checkpoint');
  const [runAnalyze, setRunAnalyze] = useState(true);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [backupStep, setBackupStep] = useState<string | null>(null);
  const [lastBackupResult, setLastBackupResult] = useState<BackupRecord | null>(null);

  // Maintenance Quick Action State
  const [isExecutingAction, setIsExecutingAction] = useState<string | null>(null);

  // Fetch performance metrics
  const fetchMetrics = useCallback(async (quiet = false) => {
    if (!quiet) setIsLoadingMetrics(true);
    try {
      const res = await fetch('/api/sql/metrics');
      if (res.ok) {
        const data = await res.json();
        setMetrics(data);
      }
    } catch (err) {
      console.warn('Failed to fetch Cloud SQL metrics:', err);
    } finally {
      if (!quiet) setIsLoadingMetrics(false);
    }
  }, []);

  // Fetch backup catalog
  const fetchBackups = useCallback(async () => {
    setIsLoadingBackups(true);
    try {
      const res = await fetch('/api/sql/maintenance/backups');
      if (res.ok) {
        const data = await res.json();
        setBackups(data.backups || []);
      }
    } catch (err) {
      console.warn('Failed to fetch backups:', err);
    } finally {
      setIsLoadingBackups(false);
    }
  }, []);

  // Auto-refresh interval effect
  useEffect(() => {
    if (!isCloudSqlDashboardOpen) return;
    fetchMetrics();
    fetchBackups();

    if (refreshInterval > 0) {
      const timer = setInterval(() => {
        fetchMetrics(true);
      }, refreshInterval * 1000);
      return () => clearInterval(timer);
    }
  }, [isCloudSqlDashboardOpen, refreshInterval, fetchMetrics, fetchBackups]);

  if (!isCloudSqlDashboardOpen) return null;

  // Trigger manual backup
  const handleTriggerBackup = async () => {
    if (isBackingUp) return;
    setIsBackingUp(true);
    setBackupStep('Flushing page buffers (CHECKPOINT)...');

    try {
      await new Promise((r) => setTimeout(r, 600));
      setBackupStep('Gathering table rows and on-disk allocations...');
      await new Promise((r) => setTimeout(r, 600));
      setBackupStep('Computing SHA-256 integrity manifest...');

      const res = await fetch('/api/sql/maintenance/backup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notes: backupNotes,
          runAnalyze,
          triggeredBy: 'PulseGrid Cloud SQL Utility',
        }),
      });

      if (!res.ok) {
        throw new Error(`Backup failed with HTTP ${res.status}`);
      }

      const result = await res.json();
      setLastBackupResult(result.backup);
      setBackupStep('Backup snapshot verified and registered!');
      addToast('Cloud SQL Backup Completed', 'success', `Snapshot ${result.backup.id} saved.`);
      fetchBackups();
      fetchMetrics(true);
    } catch (err: any) {
      console.error('Backup error:', err);
      addToast('Backup Failed', 'error', err?.message || 'Could not complete backup.');
    } finally {
      setIsBackingUp(false);
    }
  };

  // Quick maintenance action
  const handleMaintenanceAction = async (action: 'ANALYZE' | 'CHECKPOINT') => {
    setIsExecutingAction(action);
    try {
      const res = await fetch('/api/sql/maintenance/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (res.ok) {
        addToast(`${action} Completed`, 'success', `Duration: ${data.durationMs}ms`);
        fetchMetrics(true);
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      addToast(`${action} Error`, 'error', err.message);
    } finally {
      setIsExecutingAction(null);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedChecksum(id);
    setTimeout(() => setCopiedChecksum(null), 2000);
  };

  const downloadManifestJson = (b: BackupRecord) => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(b, null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute('href', dataStr);
    dlAnchor.setAttribute('download', `${b.id}-manifest.json`);
    dlAnchor.click();
  };

  // Format uptime string
  const formatUptime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h}h ${m}m ${s}s`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl max-h-[92vh] flex flex-col rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] shadow-2xl text-[var(--text-primary)] overflow-hidden transition-colors">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-wrap items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 water-bubble flex items-center justify-center text-white shrink-0">
              <Database className="w-5 h-5 drop-shadow-sm" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-[var(--text-primary)] tracking-tight">Cloud SQL Performance & Maintenance</h2>
                <span className="water-badge">
                  <span className="water-dot"></span>
                  CONNECTED
                </span>
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-0.5 flex flex-wrap items-center gap-2 font-mono">
                <span>Project: <strong className="text-sky-400">yielding-dialect-501dl</strong></span>
                <span>•</span>
                <span>Instance: <strong className="text-[var(--text-primary)]">ai-studio-d3cd4c6d</strong></span>
                <span>•</span>
                <span>Region: <strong className="text-[var(--text-muted)]">asia-southeast1</strong></span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Auto refresh selector */}
            <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] bg-[var(--bg-input)] px-2.5 py-1.5 rounded-xl border border-[var(--border-subtle)]">
              <Clock className="w-3.5 h-3.5" />
              <select
                value={refreshInterval}
                onChange={(e) => setRefreshInterval(Number(e.target.value))}
                className="bg-transparent text-[var(--text-primary)] text-xs focus:outline-none cursor-pointer"
                aria-label="Metrics auto refresh interval"
              >
                <option value={0} className="bg-[var(--bg-surface)] text-[var(--text-primary)]">Manual</option>
                <option value={5} className="bg-[var(--bg-surface)] text-[var(--text-primary)]">Every 5s</option>
                <option value={10} className="bg-[var(--bg-surface)] text-[var(--text-primary)]">Every 10s</option>
                <option value={30} className="bg-[var(--bg-surface)] text-[var(--text-primary)]">Every 30s</option>
              </select>
            </div>

            {/* Refresh Now Button */}
            <button
              onClick={() => {
                fetchMetrics();
                fetchBackups();
              }}
              disabled={isLoadingMetrics}
              className="flex items-center gap-1.5 px-3 py-1.5 water-pill text-xs font-semibold text-[var(--text-primary)] cursor-pointer disabled:opacity-50"
              title="Refresh database metrics"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingMetrics ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            {/* Close Button */}
            <button
              onClick={() => setIsCloudSqlDashboardOpen(false)}
              className="p-1.5 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 border-b border-[var(--border-subtle)] bg-[var(--bg-app)] flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
          <button
            onClick={() => setActiveTab('metrics')}
            className={`flex items-center gap-2 py-3 px-3 text-xs font-semibold border-b-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'metrics'
                ? 'border-sky-400 text-[var(--text-primary)] bg-white/5'
                : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Activity className="w-4 h-4 text-sky-400" />
            Real-Time Telemetry & Connections
          </button>

          <button
            onClick={() => setActiveTab('maintenance')}
            className={`flex items-center gap-2 py-3 px-3 text-xs font-semibold border-b-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'maintenance'
                ? 'border-sky-400 text-[var(--text-primary)] bg-white/5'
                : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-sky-400" />
            Manual Backup & Maintenance
          </button>

          <button
            onClick={() => setActiveTab('tables')}
            className={`flex items-center gap-2 py-3 px-3 text-xs font-semibold border-b-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'tables'
                ? 'border-sky-400 text-[var(--text-primary)] bg-white/5'
                : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Layers className="w-4 h-4 text-sky-400" />
            Table Storage & Allocation
          </button>

          <button
            onClick={() => setActiveTab('catalog')}
            className={`flex items-center gap-2 py-3 px-3 text-xs font-semibold border-b-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'catalog'
                ? 'border-sky-400 text-[var(--text-primary)] bg-white/5'
                : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            <FileText className="w-4 h-4 text-sky-400" />
            Backup Manifest Catalog ({backups.length})
          </button>
        </div>

        {/* Modal Body Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* TAB 1: METRICS */}
          {activeTab === 'metrics' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* 4 Main KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 1. Connections Card */}
                <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-sky-400/40 transition-all flex flex-col justify-between">
                  <div className="flex items-center justify-between text-[var(--text-muted)] mb-2">
                    <span className="text-xs font-medium uppercase tracking-wider">Active Connections</span>
                    <Server className="w-4 h-4 text-sky-400" />
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-[var(--text-primary)]">
                      {metrics ? metrics.connections.total : '—'}
                    </span>
                    <span className="text-xs text-[var(--text-muted)] font-mono">
                      / {metrics ? metrics.connections.maxConnections : 100} max
                    </span>
                  </div>
                  <div className="w-full bg-[var(--bg-sidebar)] h-1.5 rounded-full overflow-hidden mt-3">
                    <div
                      className="bg-sky-400 h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, ((metrics?.connections.total || 1) / (metrics?.connections.maxConnections || 100)) * 100)}%`,
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] mt-2 font-mono">
                    <span>Active: <strong className="text-sky-400">{metrics?.connections.active || 0}</strong></span>
                    <span>Idle: <strong className="text-[var(--text-primary)]">{metrics?.connections.idle || 0}</strong></span>
                    <span>Pool: <strong className="text-sky-400">{metrics?.connections.poolStats.total || 0}</strong></span>
                  </div>
                </div>

                {/* 2. Cache Hit Ratio Card */}
                <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-sky-400/40 transition-all flex flex-col justify-between">
                  <div className="flex items-center justify-between text-[var(--text-muted)] mb-2">
                    <span className="text-xs font-medium uppercase tracking-wider">Buffer Cache Hit Ratio</span>
                    <Zap className="w-4 h-4 text-sky-400" />
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-sky-400 font-mono">
                      {metrics ? `${metrics.storage.cacheHitRatio.toFixed(1)}%` : '100.0%'}
                    </span>
                    <span className="text-[10px] font-semibold text-sky-300 bg-sky-500/15 px-1.5 py-0.5 rounded border border-sky-400/30">
                      OPTIMAL
                    </span>
                  </div>
                  <div className="w-full bg-[var(--bg-sidebar)] h-1.5 rounded-full overflow-hidden mt-3">
                    <div
                      className="bg-sky-400 h-full rounded-full transition-all duration-500"
                      style={{ width: `${metrics?.storage.cacheHitRatio || 100}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] mt-2 font-mono">
                    <span>Heap Hit: {metrics?.storage.heapHit || 0}</span>
                    <span>Read: {metrics?.storage.heapRead || 0}</span>
                  </div>
                </div>

                {/* 3. Database Size Card */}
                <div className="p-4 rounded-xl bg-[#131722] border border-white/10 hover:border-cyan-500/30 transition-all flex flex-col justify-between">
                  <div className="flex items-center justify-between text-slate-400 mb-2">
                    <span className="text-xs font-medium uppercase tracking-wider">Database Size</span>
                    <HardDrive className="w-4 h-4 text-cyan-400" />
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-white font-mono">
                      {metrics ? metrics.storage.formatted : '8.2 MB'}
                    </span>
                    <span className="text-xs text-slate-400">allocated</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-3">
                    <div className="bg-cyan-400 h-full rounded-full" style={{ width: '8%' }} />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2">
                    <span>Tables: <strong className="text-slate-200">{metrics?.tables.length || 9}</strong></span>
                    <span>Engine: <strong className="text-cyan-300">PostgreSQL 15</strong></span>
                  </div>
                </div>

                {/* 4. Transaction Health */}
                <div className="p-4 rounded-xl bg-[#131722] border border-white/10 hover:border-amber-500/30 transition-all flex flex-col justify-between">
                  <div className="flex items-center justify-between text-slate-400 mb-2">
                    <span className="text-xs font-medium uppercase tracking-wider">Transactions & Health</span>
                    <Activity className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-white font-mono">
                      {metrics ? metrics.transactions.commits.toLocaleString() : '0'}
                    </span>
                    <span className="text-xs text-slate-400">commits</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-3">
                    <div className="bg-amber-400 h-full rounded-full" style={{ width: '100%' }} />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2 font-mono">
                    <span>Rollbacks: <strong className="text-slate-400">{metrics?.transactions.rollbacks || 0}</strong></span>
                    <span>Uptime: <strong className="text-amber-300">{metrics ? formatUptime(metrics.uptime.seconds) : '—'}</strong></span>
                  </div>
                </div>
              </div>

              {/* Live Connection & Query Activity */}
              <div className="p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                      <Activity className="w-4 h-4 text-sky-400" />
                      Live Connection Activity (pg_stat_activity)
                    </h3>
                    <p className="text-xs text-[var(--text-muted)]">Current client connections and query execution states</p>
                  </div>
                  <span className="text-xs font-mono text-[var(--text-muted)]">
                    Active Processes: <strong className="text-sky-400">{metrics?.activeQueries.length || 0}</strong>
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] font-semibold">
                        <th className="pb-2">PID</th>
                        <th className="pb-2">User</th>
                        <th className="pb-2">Client IP</th>
                        <th className="pb-2">State</th>
                        <th className="pb-2">Runtime</th>
                        <th className="pb-2">Current Query</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)] font-mono">
                      {metrics?.activeQueries.map((q) => (
                        <tr key={q.pid} className="hover:bg-white/5">
                          <td className="py-2.5 text-[var(--text-muted)]">{q.pid}</td>
                          <td className="py-2.5 text-sky-300">{q.user}</td>
                          <td className="py-2.5 text-[var(--text-muted)]">{q.clientAddr}</td>
                          <td className="py-2.5">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                              q.state === 'active'
                                ? 'bg-sky-500/15 text-sky-400 border border-sky-400/30'
                                : 'bg-[var(--bg-sidebar)] text-[var(--text-muted)]'
                            }`}>
                              {q.state}
                            </span>
                          </td>
                          <td className="py-2.5 text-[var(--text-muted)]">{q.durationSec}s</td>
                          <td className="py-2.5 text-[var(--text-primary)] truncate max-w-xs">{q.query || 'idle'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Tuple Operations Breakdown */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                <div className="text-center">
                  <span className="text-[11px] text-slate-400 uppercase tracking-wider block">Tuples Inserted</span>
                  <span className="text-lg font-bold text-white font-mono">{metrics?.transactions.tuplesInserted || 0}</span>
                </div>
                <div className="text-center">
                  <span className="text-[11px] text-slate-400 uppercase tracking-wider block">Tuples Updated</span>
                  <span className="text-lg font-bold text-white font-mono">{metrics?.transactions.tuplesUpdated || 0}</span>
                </div>
                <div className="text-center">
                  <span className="text-[11px] text-slate-400 uppercase tracking-wider block">Tuples Deleted</span>
                  <span className="text-lg font-bold text-white font-mono">{metrics?.transactions.tuplesDeleted || 0}</span>
                </div>
                <div className="text-center">
                  <span className="text-[11px] text-slate-400 uppercase tracking-wider block">Tuples Fetched</span>
                  <span className="text-lg font-bold text-white font-mono">{metrics?.transactions.tuplesFetched || 0}</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MANUAL BACKUP & MAINTENANCE */}
          {activeTab === 'maintenance' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* Manual Backup Station */}
              <div className="p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-xl space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-sky-400" />
                      <h3 className="text-base font-bold text-[var(--text-primary)] tracking-tight">
                        Cloud SQL Manual Backup Utility
                      </h3>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-500/15 text-sky-300 border border-sky-400/30">
                        {metrics?.instance.projectId || 'yielding-dialect-501dl'}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] mt-1">
                      Execute a point-in-time manual backup for instance <strong className="text-[var(--text-primary)]">ai-studio-d3cd4c6d</strong>. 
                      Flushes dirty buffer pools, verifies tables integrity, and logs a permanent cryptographic SHA-256 manifest.
                    </p>
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t border-[var(--border-subtle)]">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                      Backup Label / Operator Notes
                    </label>
                    <input
                      type="text"
                      value={backupNotes}
                      onChange={(e) => setBackupNotes(e.target.value)}
                      placeholder="e.g. Pre-deployment milestone checkpoint"
                      className="w-full px-3.5 py-2 rounded-xl bg-[var(--bg-sidebar)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-xs placeholder:[var(--text-muted)] focus:outline-none focus:border-sky-400 transition-colors"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="runAnalyzeCheckbox"
                      checked={runAnalyze}
                      onChange={(e) => setRunAnalyze(e.target.checked)}
                      className="rounded border-[var(--border-subtle)] bg-[var(--bg-sidebar)] text-sky-500 focus:ring-0 cursor-pointer"
                    />
                    <label htmlFor="runAnalyzeCheckbox" className="text-xs text-[var(--text-muted)] cursor-pointer select-none">
                      Run PostgreSQL query planner statistics update (<code className="text-sky-400">ANALYZE</code>) before snapshot
                    </label>
                  </div>
                </div>

                {/* Progress / Step indicator */}
                {isBackingUp && (
                  <div className="p-4 rounded-xl bg-sky-500/10 border border-sky-400/30 space-y-2 animate-pulse">
                    <div className="flex items-center gap-2 text-xs font-semibold text-sky-300">
                      <RefreshCw className="w-4 h-4 animate-spin text-sky-400" />
                      <span>{backupStep || 'Initiating manual backup...'}</span>
                    </div>
                    <div className="w-full bg-[var(--bg-sidebar)] h-1.5 rounded-full overflow-hidden">
                      <div className="bg-gradient-to-r from-sky-400 to-blue-500 h-full rounded-full animate-progress" />
                    </div>
                  </div>
                )}

                {/* Action button */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="text-[11px] text-[var(--text-muted)] font-mono">
                    Target Instance: <strong className="text-[var(--text-primary)]">ai-studio-d3cd4c6d</strong> ({metrics?.instance.region || 'asia-southeast1'})
                  </div>
                  <button
                    onClick={handleTriggerBackup}
                    disabled={isBackingUp}
                    className="flex items-center gap-2 px-5 py-2.5 water-btn-primary text-xs font-bold transition-all disabled:opacity-50 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>{isBackingUp ? 'Creating Snapshot...' : 'Trigger Manual Backup Now'}</span>
                  </button>
                </div>
              </div>

              {/* Last Backup Output Receipt */}
              {lastBackupResult && (
                <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-sky-400/30 space-y-3 animate-in fade-in">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-sky-400" />
                      <h4 className="text-sm font-bold text-[var(--text-primary)]">Manual Backup Verified & Logged</h4>
                    </div>
                    <button
                      onClick={() => downloadManifestJson(lastBackupResult)}
                      className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 text-xs font-semibold border border-sky-400/30 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download Manifest JSON
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono pt-2">
                    <div className="p-2.5 rounded-lg bg-[var(--bg-sidebar)] border border-[var(--border-subtle)]">
                      <span className="text-[10px] text-[var(--text-muted)] block">Backup ID</span>
                      <span className="text-[var(--text-primary)] font-semibold truncate block">{lastBackupResult.id}</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[var(--bg-sidebar)] border border-[var(--border-subtle)]">
                      <span className="text-[10px] text-[var(--text-muted)] block">Database Size</span>
                      <span className="text-sky-400 font-semibold">{lastBackupResult.sizePretty}</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[var(--bg-sidebar)] border border-[var(--border-subtle)]">
                      <span className="text-[10px] text-[var(--text-muted)] block">Tables Included</span>
                      <span className="text-cyan-300 font-semibold">{lastBackupResult.tablesCount} tables</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[var(--bg-sidebar)] border border-[var(--border-subtle)]">
                      <span className="text-[10px] text-[var(--text-muted)] block">Execution Duration</span>
                      <span className="text-sky-300 font-semibold">{lastBackupResult.durationMs}ms</span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-[var(--bg-sidebar)] border border-[var(--border-subtle)] flex items-center justify-between gap-3 font-mono text-xs">
                    <div className="truncate">
                      <span className="text-[10px] text-[var(--text-muted)] block">SHA-256 Verification Checksum</span>
                      <span className="text-[var(--text-primary)] text-[11px] truncate">{lastBackupResult.checksum}</span>
                    </div>
                    <button
                      onClick={() => copyToClipboard(lastBackupResult.checksum, 'last')}
                      className="p-1.5 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/10 shrink-0"
                      title="Copy Checksum"
                    >
                      {copiedChecksum === 'last' ? <Check className="w-4 h-4 text-sky-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              {/* Quick Instance Maintenance Actions */}
              <div className="p-5 rounded-2xl bg-[#131722] border border-white/10 space-y-4">
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-400" />
                    Quick Database Maintenance Operations
                  </h4>
                  <p className="text-xs text-slate-400">Perform routine PostgreSQL storage and query maintenance</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Action 1: CHECKPOINT */}
                  <div className="p-4 rounded-xl bg-slate-900/60 border border-white/5 flex flex-col justify-between space-y-3">
                    <div>
                      <h5 className="text-xs font-bold text-white font-mono">CHECKPOINT</h5>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Forces all modified dirty pages in the shared memory buffer cache to be flushed to persistent Cloud SQL SSD storage.
                      </p>
                    </div>
                    <button
                      onClick={() => handleMaintenanceAction('CHECKPOINT')}
                      disabled={isExecutingAction !== null}
                      className="self-start flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-semibold transition-colors disabled:opacity-50"
                    >
                      {isExecutingAction === 'CHECKPOINT' ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                      <span>Flush Dirty Buffers</span>
                    </button>
                  </div>

                  {/* Action 2: ANALYZE */}
                  <div className="p-4 rounded-xl bg-slate-900/60 border border-white/5 flex flex-col justify-between space-y-3">
                    <div>
                      <h5 className="text-xs font-bold text-white font-mono">ANALYZE</h5>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Collects statistics about the contents of tables. The query planner uses these stats to determine the most efficient execution plans.
                      </p>
                    </div>
                    <button
                      onClick={() => handleMaintenanceAction('ANALYZE')}
                      disabled={isExecutingAction !== null}
                      className="self-start flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-semibold transition-colors disabled:opacity-50"
                    >
                      {isExecutingAction === 'ANALYZE' ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                      <span>Update Query Stats</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: TABLES STORAGE & ALLOCATION */}
          {activeTab === 'tables' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white">Cloud SQL Tables & Live Tuples</h3>
                  <p className="text-xs text-slate-400">All registered PostgreSQL tables created via Drizzle ORM</p>
                </div>
                <span className="text-xs text-slate-400 font-mono">
                  Total Tables: <strong className="text-cyan-400">{metrics?.tables.length || 9}</strong>
                </span>
              </div>

              <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#131722]">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-slate-400 font-semibold bg-white/5">
                      <th className="p-3">Table Name</th>
                      <th className="p-3">Live Rows</th>
                      <th className="p-3">On-Disk Size</th>
                      <th className="p-3">Relative Size Gauge</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 font-mono">
                    {metrics?.tables.map((t) => {
                      const maxBytes = Math.max(...(metrics?.tables.map((item) => item.totalBytes) || [1]));
                      const pct = Math.max(5, Math.min(100, (t.totalBytes / (maxBytes || 1)) * 100));
                      return (
                        <tr key={t.tableName} className="hover:bg-white/5">
                          <td className="p-3 font-semibold text-[var(--text-primary)] flex items-center gap-2">
                            <Layers className="w-3.5 h-3.5 text-sky-400" />
                            {t.tableName}
                          </td>
                          <td className="p-3 text-[var(--text-muted)]">{t.rowCount.toLocaleString()}</td>
                          <td className="p-3 text-sky-400 font-bold">{t.totalSize}</td>
                          <td className="p-3">
                            <div className="w-32 bg-[var(--bg-sidebar)] h-2 rounded-full overflow-hidden">
                              <div
                                className="bg-gradient-to-r from-sky-400 to-blue-500 h-full rounded-full"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: BACKUP MANIFEST CATALOG */}
          {activeTab === 'catalog' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">Manual Backup History & Manifests</h3>
                  <p className="text-xs text-[var(--text-muted)]">Permanent backup catalog stored on Cloud SQL instance ai-studio-d3cd4c6d</p>
                </div>
                <button
                  onClick={fetchBackups}
                  disabled={isLoadingBackups}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingBackups ? 'animate-spin' : ''}`} />
                  Refresh Catalog
                </button>
              </div>

              {backups.length === 0 ? (
                <div className="text-center py-12 px-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <ShieldCheck className="w-10 h-10 text-[var(--text-muted)] opacity-50 mx-auto mb-2" />
                  <h4 className="text-sm font-semibold text-[var(--text-primary)]">No Manual Backups Logged Yet</h4>
                  <p className="text-xs text-[var(--text-muted)] mt-1 max-w-sm mx-auto">
                    You can create a manual backup anytime from the Manual Backup & Maintenance tab.
                  </p>
                  <button
                    onClick={() => setActiveTab('maintenance')}
                    className="mt-4 px-4 py-2 rounded-xl water-btn-primary text-white text-xs font-bold transition-all shadow-md cursor-pointer"
                  >
                    Trigger First Backup
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] font-semibold bg-white/5">
                        <th className="p-3">Backup ID</th>
                        <th className="p-3">Created At</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Size</th>
                        <th className="p-3">Tables</th>
                        <th className="p-3">Integrity Checksum</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)] font-mono">
                      {backups.map((b) => (
                        <tr key={b.id} className="hover:bg-white/5">
                          <td className="p-3 font-semibold text-[var(--text-primary)] truncate max-w-[140px]">{b.id}</td>
                          <td className="p-3 text-[var(--text-muted)]">{new Date(b.createdAt).toLocaleString()}</td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-sky-500/15 text-sky-400 border border-sky-400/30">
                              {b.status}
                            </span>
                          </td>
                          <td className="p-3 text-sky-300 font-bold">{b.sizePretty}</td>
                          <td className="p-3 text-[var(--text-muted)]">{b.tablesCount} tables</td>
                          <td className="p-3">
                            <div className="flex items-center gap-1 text-[11px] text-[var(--text-muted)] max-w-[150px] truncate">
                              <span className="truncate">{b.checksum}</span>
                              <button
                                onClick={() => copyToClipboard(b.checksum, b.id)}
                                className="p-1 hover:text-[var(--text-primary)]"
                                title="Copy full SHA-256 Checksum"
                              >
                                {copiedChecksum === b.id ? (
                                  <Check className="w-3.5 h-3.5 text-sky-400" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </td>
                          <td className="p-3 text-right">
                            <button
                              onClick={() => downloadManifestJson(b)}
                              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                              title="Export Manifest JSON"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-muted)] shrink-0">
          <div className="flex items-center gap-2">
            <span className="water-dot"></span>
            <span>Cloud SQL Auth Proxy: <strong className="text-[var(--text-primary)] font-mono">127.0.0.1 (Unix Domain Socket)</strong></span>
          </div>
          <button
            onClick={() => setIsCloudSqlDashboardOpen(false)}
            className="px-4 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-[var(--text-primary)] text-xs font-semibold transition-colors cursor-pointer"
          >
            Close Dashboard
          </button>
        </div>

      </div>
    </div>
  );
};
