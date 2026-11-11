#!/usr/bin/env python3
import os
import sys
import zipfile

def package_heavy(apk_path, build_dir):
    print(f"Adding uncompressed native libraries and assets to {apk_path}...")
    with zipfile.ZipFile(apk_path, 'a', compression=zipfile.ZIP_STORED) as zf:
        # 1. Add native libraries (lib/<abi>/*.so)
        lib_dir = os.path.join(build_dir, 'lib')
        if os.path.exists(lib_dir):
            for root, _, files in os.walk(lib_dir):
                for f in sorted(files):
                    file_path = os.path.join(root, f)
                    arcname = os.path.relpath(file_path, build_dir)
                    size_mb = os.path.getsize(file_path) / (1024 * 1024)
                    print(f"  + Native Library: {arcname} ({size_mb:.1f} MB)")
                    zf.write(file_path, arcname=arcname)

        # 2. Add assets (assets/audio, assets/media, assets/www)
        assets_dir = os.path.join(build_dir, 'assets')
        if os.path.exists(assets_dir):
            for root, _, files in os.walk(assets_dir):
                for f in sorted(files):
                    file_path = os.path.join(root, f)
                    arcname = os.path.relpath(file_path, build_dir)
                    if not arcname.startswith('assets/www'):
                        size_mb = os.path.getsize(file_path) / (1024 * 1024)
                        print(f"  + Heavy Media Buffer: {arcname} ({size_mb:.1f} MB)")
                    zf.write(file_path, arcname=arcname)

    total_mb = os.path.getsize(apk_path) / (1024 * 1024)
    print(f"Packaging complete. Unaligned APK size: {total_mb:.2f} MB")

if __name__ == '__main__':
    apk = sys.argv[1] if len(sys.argv) > 1 else 'android-build/bin/app-unaligned.apk'
    bdir = sys.argv[2] if len(sys.argv) > 2 else 'android-build'
    package_heavy(apk, bdir)
