import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import {
  X,
  Download,
  Smartphone,
  ShieldCheck,
  CheckCircle2,
  Copy,
  Check,
  Code2,
  FileArchive,
  Sparkles,
  HelpCircle,
} from 'lucide-react';

export const DownloadApkModal: React.FC = () => {
  const { isDownloadApkOpen, setIsDownloadApkOpen, addToast } = useApp();
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [activeTab, setActiveTab] = useState<'apk' | 'guide' | 'developer'>('apk');

  if (!isDownloadApkOpen) return null;

  const apkDownloadUrl = '/download/PulseGrid.apk';
  const projectZipUrl = '/download/android-project.zip';

  const handleDownloadApk = async () => {
    setDownloading(true);
    addToast('Downloading PulseGrid APK directly to your device...', 'info');

    try {
      const response = await fetch(apkDownloadUrl);
      if (!response.ok) throw new Error('Download failed');
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = 'PulseGrid-v2.1.0-release.apk';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimeout(() => {
        window.URL.revokeObjectURL(blobUrl);
      }, 5000);

      setDownloading(false);
      addToast('PulseGrid APK saved! Check your Downloads folder or notification to install.', 'success');
    } catch {
      const link = document.createElement('a');
      link.href = apkDownloadUrl;
      link.download = 'PulseGrid-v2.1.0-release.apk';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setDownloading(false);
      addToast('Download started! Check your notification bar or Downloads.', 'info');
    }
  };

  const handleDownloadZip = () => {
    addToast('Downloading Android Studio project source (.zip)...', 'info');
    const link = document.createElement('a');
    link.href = projectZipUrl;
    link.setAttribute('download', 'pulsegrid-android-project.zip');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyLink = async () => {
    try {
      const fullApkUrl = `${window.location.origin}${apkDownloadUrl}`;
      await navigator.clipboard.writeText(fullApkUrl);
      setCopiedUrl(true);
      addToast('APK download link copied to clipboard!', 'success');
      setTimeout(() => setCopiedUrl(false), 2500);
    } catch {
      addToast('Could not copy link', 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[var(--border-subtle)] flex items-center justify-between bg-[var(--bg-surface)]">
          <div className="flex items-center gap-3">
            <div className="water-bubble w-11 h-11 rounded-full flex items-center justify-center text-white shrink-0">
              <Smartphone className="w-5 h-5 text-sky-200" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)] tracking-tight flex items-center gap-2">
                <span>Download PulseGrid Android APK</span>
                <span className="water-badge">
                  v2.1.0 Release
                </span>
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Direct native Android Application Package (signed & verified)
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsDownloadApkOpen(false)}
            className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="px-6 pt-3 pb-2 flex items-center gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
          <button
            onClick={() => setActiveTab('apk')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'apk'
                ? 'water-pill'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            Direct Download
          </button>
          <button
            onClick={() => setActiveTab('guide')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'guide'
                ? 'water-pill'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            Installation Guide
          </button>
          <button
            onClick={() => setActiveTab('developer')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'developer'
                ? 'water-pill'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            Developer Source (.zip)
          </button>
        </div>

        {/* Main Body */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5 custom-scrollbar bg-[var(--bg-canvas)]">
          {activeTab === 'apk' && (
            <div className="flex flex-col gap-5">
              {/* Primary APK Hero Card */}
              <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col gap-4 shadow-lg">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="water-bubble w-12 h-12 rounded-full flex items-center justify-center text-white shadow-lg">
                      <Smartphone className="w-6 h-6 text-sky-200" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                        <span>PulseGrid Android App</span>
                        <span className="water-badge">
                          Signed APK
                        </span>
                      </h3>
                      <p className="text-xs text-[var(--text-muted)]">
                        Package: <code className="text-sky-300">com.pulsegrid.app</code> • Version 2.1.0
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-bold text-[var(--text-primary)]">~203 MB</span>
                    <span className="block text-[10px] text-sky-400 font-semibold">Heavyweight Standalone</span>
                  </div>
                </div>

                {/* Primary Download Button */}
                <button
                  onClick={handleDownloadApk}
                  disabled={downloading}
                  className="w-full py-3.5 px-4 rounded-2xl water-btn-primary text-white font-bold text-sm shadow-lg flex items-center justify-center gap-2.5 disabled:opacity-50 cursor-pointer"
                >
                  <Download className="w-5 h-5" />
                  <span>{downloading ? 'Downloading...' : 'Download PulseGrid APK (~203 MB)'}</span>
                </button>

                {/* Security badges */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)]">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    <span>v1/v2/v3 Signed</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    <span>Android 7.0 to 14+</span>
                  </div>
                  <div className="flex items-center gap-1.5 col-span-2 sm:col-span-1">
                    <Sparkles className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    <span>Hardware GPU Accelerated</span>
                  </div>
                </div>
              </div>

              {/* Share / Copy APK URL */}
              <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-xs font-semibold text-[var(--text-primary)]">Direct Mobile Download Link</h4>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Send or open this direct URL on any Android device to download immediately.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={handleCopyLink}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-[var(--text-primary)] text-xs font-medium transition-colors cursor-pointer"
                  >
                    {copiedUrl ? <Check className="w-3.5 h-3.5 text-sky-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedUrl ? 'Copied Link' : 'Copy APK Link'}</span>
                  </button>
                  <a
                    href={apkDownloadUrl}
                    download="PulseGrid-v2.1.0-release.apk"
                    className="water-pill flex items-center gap-1 px-3 py-1.5 text-xs font-medium"
                  >
                    <Download className="w-3.5 h-3.5 text-sky-400" />
                    <span>Direct Link</span>
                  </a>
                </div>
              </div>

              {/* Features in this APK build */}
              <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col gap-2.5">
                <h4 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
                  Native Android Performance & Features Included
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[var(--text-secondary)]">
                  <div className="flex items-center gap-2">
                    <span className="water-dot w-2 h-2" />
                    <span>Hardware GPU Accelerated (Zero Stutters)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="water-dot w-2 h-2" />
                    <span>Page-aligned uncompressed native WebRTC DSP/codecs</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="water-dot w-2 h-2" />
                    <span>Direct Android Address Book integration</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="water-dot w-2 h-2" />
                    <span>Multi-ABI binaries (arm64-v8a, armeabi-v7a, x86_64)</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'guide' && (
            <div className="flex flex-col gap-4">
              <h3 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
                How to Install the APK on Android (3 Steps)
              </h3>

              <div className="flex flex-col gap-3">
                <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-start gap-3">
                  <div className="water-bubble w-8 h-8 rounded-full text-white font-bold text-xs flex items-center justify-center shrink-0">
                    1
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[var(--text-primary)]">Tap "Download PulseGrid APK"</h4>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5 leading-relaxed">
                      Android will start downloading <code className="text-sky-300">PulseGrid-v2.1.0-release.apk</code>.
                      If Chrome asks <em>"File might be harmful"</em>, tap <strong>"Download anyway"</strong> (standard for APKs outside the Play Store).
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-start gap-3">
                  <div className="water-bubble w-8 h-8 rounded-full text-white font-bold text-xs flex items-center justify-center shrink-0">
                    2
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[var(--text-primary)]">Open the Downloaded File</h4>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5 leading-relaxed">
                      Swipe down your notification bar and tap on the download complete notification, or open the <strong>Files / Downloads</strong> app on your Android phone and tap the file.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-start gap-3">
                  <div className="water-bubble w-8 h-8 rounded-full text-white font-bold text-xs flex items-center justify-center shrink-0">
                    3
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[var(--text-primary)]">Tap "Install"</h4>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5 leading-relaxed">
                      If prompted with <em>"For your security, your phone is not allowed to install unknown apps from this source"</em>, tap <strong>Settings</strong>, toggle <strong>Allow from this source</strong>, and tap <strong>Install</strong>.
                    </p>
                  </div>
                </div>
              </div>

              {/* Alternative Note */}
              <div className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] text-xs flex items-start gap-2.5">
                <HelpCircle className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <div>
                  <strong>Prefer installing without APK sideloading?</strong> In Chrome on your Android phone, tap the three dots (⋮) and tap <strong>"Install App"</strong> to install directly as a native Progressive Web App without any warning prompts.
                </div>
              </div>
            </div>
          )}

          {activeTab === 'developer' && (
            <div className="flex flex-col gap-4">
              <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <div className="water-bubble w-11 h-11 rounded-full flex items-center justify-center text-white">
                    <FileArchive className="w-5 h-5 text-sky-200" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">Complete Android Studio Source Bundle</h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      Includes Gradle configuration, AndroidManifest.xml, Kotlin/Java native bridges, and assets.
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-[var(--text-muted)]">
                    Package: <code className="text-sky-300">pulsegrid-android-project.zip</code> (6.7 KB)
                  </div>
                  <button
                    onClick={handleDownloadZip}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl water-btn-primary text-white font-semibold text-xs cursor-pointer shadow-md"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Project .zip</span>
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col gap-2">
                <h4 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider flex items-center gap-1.5">
                  <Code2 className="w-3.5 h-3.5 text-sky-400" />
                  <span>Command-Line Build Instructions</span>
                </h4>
                <pre className="p-3 rounded-xl bg-black/60 text-[11px] font-mono text-sky-300 overflow-x-auto leading-relaxed border border-white/5">
{`# 1. Unzip the project
unzip pulsegrid-android-project.zip -d pulsegrid-android

# 2. Build debug APK using Gradle
cd pulsegrid-android/android
./gradlew assembleDebug

# Output APK location:
# app/build/outputs/apk/debug/app-debug.apk`}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-[11px] text-[var(--text-muted)] flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-sky-400" />
            <span>Ready for direct download on any Android device.</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsDownloadApkOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              Close
            </button>
            <button
              onClick={handleDownloadApk}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl water-btn-primary text-white font-bold text-xs cursor-pointer shadow-md"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download APK</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
