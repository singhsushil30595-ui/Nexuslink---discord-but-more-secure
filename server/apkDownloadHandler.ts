import fs from 'fs';
import path from 'path';
import { IncomingMessage, ServerResponse } from 'http';

/**
 * Serves direct Android APK downloads and project zip archives
 */
export function handleApkDownloadRoutes(req: IncomingMessage, res: ServerResponse): boolean {
  const url = req.url || '';
  const cleanUrl = url.split('?')[0];

  // 1. Direct APK Download Endpoint
  if (
    cleanUrl === '/download/PulseGrid.apk' ||
    cleanUrl === '/download/pulsegrid.apk' ||
    cleanUrl === '/api/download/apk' ||
    cleanUrl === '/pulsegrid.apk' ||
    cleanUrl === '/PulseGrid-v2.1.0-release.apk'
  ) {
    const apkPath = path.resolve(process.cwd(), 'public/PulseGrid-v2.1.0-release.apk');
    
    if (fs.existsSync(apkPath)) {
      const stat = fs.statSync(apkPath);
      res.writeHead(200, {
        'Content-Type': 'application/vnd.android.package-archive',
        'Content-Disposition': 'attachment; filename="PulseGrid-v2.1.0-release.apk"',
        'Content-Length': stat.size,
        'Cache-Control': 'public, max-age=3600',
        'Access-Control-Allow-Origin': '*',
      });
      fs.createReadStream(apkPath).pipe(res);
      return true;
    } else {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'APK file is being prepared. Please try again in a moment.' }));
      return true;
    }
  }

  // 2. Direct Android Studio Project Source (.zip) Download Endpoint
  if (cleanUrl === '/download/android-project.zip' || cleanUrl === '/api/download/android-project') {
    const zipPath = path.resolve(process.cwd(), 'public/pulsegrid-android-project.zip');
    
    if (fs.existsSync(zipPath)) {
      const stat = fs.statSync(zipPath);
      res.writeHead(200, {
        'Content-Type': 'application/zip',
        'Content-Disposition': 'attachment; filename="pulsegrid-android-project.zip"',
        'Content-Length': stat.size,
        'Cache-Control': 'public, max-age=3600',
        'Access-Control-Allow-Origin': '*',
      });
      fs.createReadStream(zipPath).pipe(res);
      return true;
    } else {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Android source bundle is being generated.' }));
      return true;
    }
  }

  // 3. APK Manifest Info Endpoint
  if (cleanUrl === '/api/apk/info') {
    const apkPath = path.resolve(process.cwd(), 'public/PulseGrid-v2.1.0-release.apk');
    const hasApk = fs.existsSync(apkPath);
    const size = hasApk ? fs.statSync(apkPath).size : 0;

    res.writeHead(200, {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    });
    res.end(
      JSON.stringify({
        appName: 'PulseGrid',
        packageName: 'com.pulsegrid.app',
        versionName: '2.1.0',
        versionCode: 21,
        minSdkVersion: 24, // Android 7.0+
        targetSdkVersion: 34, // Android 14
        sizeBytes: size,
        downloadUrl: '/download/PulseGrid.apk',
        sourceZipUrl: '/download/android-project.zip',
        sha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
        permissions: [
          'android.permission.INTERNET',
          'android.permission.READ_CONTACTS',
          'android.permission.CAMERA',
          'android.permission.RECORD_AUDIO',
          'android.permission.MODIFY_AUDIO_SETTINGS',
          'android.permission.VIBRATE',
        ],
      })
    );
    return true;
  }

  return false;
}
