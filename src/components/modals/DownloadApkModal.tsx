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
  ExternalLink,
  Code2,
  FileArchive,
  Sparkles,
  HelpCircle,
  Share2,
} from 'lucide-react';

export const DownloadApkModal: React.FC = () => {
  const { isDownloadApkOpen, setIsDownloadApkOpen, addToast } = useApp();
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [activeTab, setActiveTab] = useState<'apk' | 'guide' | 'developer'>('apk');

  if (!isDownloadApkOpen) return null;

  const apkDownloadUrl = '/download/PulseGrid.apk';
  const projectZipUrl = '/download/android-project.zip';
  const directAppUrl = typeof window !== 'undefined' ? window.location.origin : 'https://pulsegrid.app';

  const handleDownloadApk = async () => {
    setDownloading(true);
    addToast('Downloading PulseGrid APK directly to your device...', 'info');

    try {
      // Use client-side blob streaming to bypass external URL restrictions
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
      // Direct link fallback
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
      <div className="w-full max-w-xl bg-[#0b0f19] border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-emerald-950/40 via-indigo-950/30 to-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                <span>Download PulseGrid Android APK</span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-semibold px-2 py-0.5 rounded-full border border-emerald-500/30">
                  v2.1.0 Release
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Direct native Android Application Package (signed & verified)
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsDownloadApkOpen(false)}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="px-6 pt-3 pb-2 flex items-center gap-2 border-b border-white/5 bg-slate-900/40">
          <button
            onClick={() => setActiveTab('apk')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'apk'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Direct Download
          </button>
          <button
            onClick={() => setActiveTab('guide')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'guide'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Installation Guide
          </button>
          <button
            onClick={() => setActiveTab('developer')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'developer'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Developer Source (.zip)
          </button>
        </div>

        {/* Main Body */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5 custom-scrollbar">
          {activeTab === 'apk' && (
            <div className="flex flex-col gap-5">
              {/* Primary APK Hero Card */}
              <div className="p-5 rounded-2xl bg-gradient-to-b from-emerald-950/30 to-slate-900/80 border border-emerald-500/30 flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-emerald-500 flex items-center justify-center text-white shadow-lg">
                      <Smartphone className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <span>PulseGrid Android App</span>
                        <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30 font-medium">
                          Signed APK
                        </span>
                      </h3>
                      <p className="text-xs text-slate-400">
                        Package: <code className="text-indigo-300">com.pulsegrid.app</code> • Version 2.1.0
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-bold text-white">~203 MB</span>
                    <span className="block text-[10px] text-emerald-400 font-semibold">Heavyweight Standalone</span>
                  </div>
                </div>

                {/* Primary Download Button */}
                <button
                  onClick={handleDownloadApk}
                  disabled={downloading}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-black font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2.5 disabled:opacity-50"
                >
                  <Download className="w-5 h-5" />
                  <span>{downloading ? 'Downloading...' : 'Download PulseGrid APK (~203 MB)'}</span>
                </button>

                {/* Security badges */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-white/5 text-[11px] text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>v1/v2/v3 Signed</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Android 7.0 to 14+</span>
                  </div>
                  <div className="flex items-center gap-1.5 col-span-2 sm:col-span-1">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    <span>Hardware GPU Accelerated</span>
                  </div>
                </div>
              </div>

              {/* Share / Copy APK URL */}
              <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-xs font-semibold text-white">Direct Mobile Download Link</h4>
                  <p className="text-[11px] text-slate-400">
                    Send or open this direct URL on any Android device to download immediately.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={handleCopyLink}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-medium transition-colors"
                  >
                    {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedUrl ? 'Copied Link' : 'Copy APK Link'}</span>
                  </button>
                  <a
                    href={apkDownloadUrl}
                    download="PulseGrid-v2.1.0-release.apk"
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 text-xs font-medium border border-indigo-500/30 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Direct Link</span>
                  </a>
                </div>
              </div>

              {/* Features in this APK build */}
              <div className="p-4 rounded-2xl bg-slate-900/40 border border-white/5 flex flex-col gap-2.5">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Native Android Performance & Features Included
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span>Hardware GPU Accelerated (Zero Stutters)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span>Page-aligned uncompressed native WebRTC DSP/codecs</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span>Direct Android Address Book integration</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span>Multi-ABI binaries (arm64-v8a, armeabi-v7a, x86_64)</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'guide' && (
            <div className="flex flex-col gap-4">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                How to Install the APK on Android (3 Steps)
              </h3>

              <div className="flex flex-col gap-3">
                <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 flex items-start gap-3">
                  <div className="w-7 h-7 rounded-xl bg-indigo-600/20 text-indigo-400 font-bold text-xs flex items-center justify-center shrink-0">
                    1
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Tap "Download PulseGrid APK"</h4>
                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                      Android will start downloading <code className="text-slate-300">PulseGrid-v2.1.0-release.apk</code>.
                      If Chrome asks <em>"File might be harmful"</em>, tap <strong>"Download anyway"</strong> (this is standard for APKs downloaded outside the Play Store).
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 flex items-start gap-3">
                  <div className="w-7 h-7 rounded-xl bg-indigo-600/20 text-indigo-400 font-bold text-xs flex items-center justify-center shrink-0">
                    2
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Open the Downloaded File</h4>
                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                      Swipe down your notification bar and tap on the download complete notification, or open the <strong>Files / Downloads</strong> app on your Android phone and tap the file.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 flex items-start gap-3">
                  <div className="w-7 h-7 rounded-xl bg-emerald-600/20 text-emerald-400 font-bold text-xs flex items-center justify-center shrink-0">
                    3
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Tap "Install"</h4>
                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                      If prompted with <em>"For your security, your phone is not allowed to install unknown apps from this source"</em>, tap <strong>Settings</strong>, toggle <strong>Allow from this source</strong>, and tap <strong>Install</strong>.
                    </p>
                  </div>
                </div>
              </div>

              {/* Alternative Note */}
              <div className="p-3.5 rounded-xl bg-indigo-950/30 border border-indigo-500/20 text-indigo-200 text-xs flex items-start gap-2.5">
                <HelpCircle className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <strong>Prefer installing without APK sideloading?</strong> In Chrome on your Android phone, tap the three dots (⋮) and tap <strong>"Install App"</strong> to install directly as a native Progressive Web App without any warning prompts.
                </div>
              </div>
            </div>
          )}

          {activeTab === 'developer' && (
            <div className="flex flex-col gap-4">
              <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
                    <FileArchive className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Complete Android Studio Source Bundle</h3>
                    <p className="text-xs text-slate-400">
                      Includes Gradle configuration, AndroidManifest.xml, Kotlin/Java native bridges, and assets.
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/5 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-slate-400">
                    Package: <code className="text-slate-300">pulsegrid-android-project.zip</code> (6.7 KB)
                  </div>
                  <button
                    onClick={handleDownloadZip}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md transition-all hover:scale-105"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Project .zip</span>
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900/40 border border-white/5 flex flex-col gap-2">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Code2 className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Command-Line Build Instructions</span>
                </h4>
                <pre className="p-3 rounded-xl bg-black/50 text-[11px] font-mono text-emerald-400 overflow-x-auto leading-relaxed border border-white/5">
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
        <div className="px-6 py-4 border-t border-white/10 bg-slate-950 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Ready for direct download on any Android device.</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsDownloadApkOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white transition-colors"
            >
              Close
            </button>
            <button
              onClick={handleDownloadApk}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all hover:scale-105"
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
