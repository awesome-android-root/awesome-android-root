---
layout: doc
title: Root File Managers for Android
description: Browse root file managers, storage cleaners and partition tools for rooted Android, with apps and modules for managing files, SD cards and storage.
head:
  - - meta
    - name: robots
      content: index, follow
  - - meta
    - name: author
      content: Awesome Android Root
  - - meta
    - name: twitter:description
      content: Browse root file managers, storage cleaners and partition tools for rooted Android, with apps and modules for managing files, SD cards and storage.
---

# Root File Managers for Android

Find Android file managers, storage tools and partition utilities, including options that can access root files.

> [!TIP]
> Related: [Backup & Restore](/apps-and-modules/backup.md) protects your files and app data before you clean or flash anything.


## Cleaning

- **[⭐ SD Maid 2/SE](https://github.com/d4rken-org/sdmaid-se)** - Removes orphaned app data, caches and duplicate files, with scheduled maintenance and root or ADB support. `FOSS` | [🌱](https://f-droid.org/en/packages/eu.darken.sdmse/) | [▶️](https://play.google.com/store/apps/details?id=eu.darken.sdmse)
- **[AutoPurge Pro](https://github.com/yunyu614/AutoPurge-Pro)** - Scans app caches, system logs and uninstall leftovers through a WebUI, with a cleanup executor that validates each path before deletion. `Proprietary` `[M]` `[K]` `[A]`
- **[Cache Cleaner Widget](https://gitlab.com/Zinaro/CacheCleanerWidget)** - Clears app caches in one tap using root. `FOSS` | [🌱](https://f-droid.org/packages/com.zinaro.cachecleanerwidget/)
- **[Cleaner Royall](https://github.com/araafroyall/Cleaner-Royall)** - Cleans caches and junk files with root, with optional LSPosed automation. `Proprietary` `[LSP]`
- **[ClearBox](https://github.com/FLYCOM-E/ClearBox)** - Cleans caches and files using configurable rules, including scheduled cleanup. `FOSS` `[M]` `[K]` `[A]`
- **[CZero](https://github.com/Nagikun0/CZero)** - Cleans the cache of frequently used apps, and adds background suppression, empty-folder cleanup, and F2FS garbage collection. `FOSS` `[M]` `[K]` `[A]`

## File & Partition Tools

- **[HEX Editor](https://github.com/reiryuki/HEX-Editor-Magisk-Module)** - Allows HEX Editor to access all directories without permissive SELinux. `FOSS` `[M]` `[K]` `[A]`
- **[SD Flasher](https://github.com/theblazehen/sd_flasher)** - Flashes disk images and compressed archives to SD cards from Android. `FOSS`
- **[StorageFixer](https://github.com/omersusin/StorageFixer)** - Root app, with an optional Xposed module, that repairs the broken `Android/data`, `Android/obb` and `Android/media` directories and appops left by Android 16 QPR1+ on AOSP-based ROMs. `FOSS` `[LSP]`
- **[StorageRedirect](https://github.com/AcE77505/storage-redirect-module)** - Redirects an app's external storage directories to its own private data directory, bypassing the Android 11+ FUSE forwarding layer. `FOSS` `[LSP]`
- **[Ventoid](https://github.com/GPLaider/Ventoid)** - Prepares Ventoy-style bootable USB drives over OTG from the phone, offline and without root. `FOSS` | [🌱](https://f-droid.org/packages/com.ventoid.app/)

## File Managers

- **[⭐ MiXplorer](https://mixplorer.com/)** - File manager with full root access. `Proprietary`
- **[AnExplorer](https://github.com/1hakr/AnExplorer)** - Browses and manages files on Android phones, tablets and TVs. `FOSS` | [▶️](https://play.google.com/store/apps/details?id=dev.dworks.apps.anexplorer)
- **[Banners File Explorer (BFE)](https://github.com/The412Banner/BFE)** - Manages files in dual panes with archive and installer extraction, APK tools, network storage and optional root access. `FOSS`
- **[Butler](https://github.com/d4rken-org/butler)** - Manages files in browser-style tabs with root or Shizuku support. `FOSS` | [▶️](https://play.google.com/store/apps/details?id=eu.darken.butler)
- **[File Manager](https://play.google.com/store/apps/details?id=com.alphainventor.filemanager&hl=en)** - Browses and manages files on Android devices. `Proprietary`
- **[File Manager - File Browser](https://play.google.com/store/apps/details?id=com.alc.filemanager)** - Browses, searches, copies, moves and renames files. `Proprietary`
- **[FileExplorer](https://github.com/SysAdminDoc/FileExplorer)** - Manages local, root, network and cloud files, with archives, a text editor and storage analysis. `FOSS`
- **[Fossify File Manager](https://github.com/FossifyOrg/File-Manager)** - Manages, searches, compresses and transfers files on Android. `FOSS` | [🌱](https://f-droid.org/packages/org.fossify.filemanager/) | [▶️](https://play.google.com/store/apps/details?id=org.fossify.filemanager)
- **[Hexora](https://github.com/ZENINXOP/Hexora)** - Manages files in dual panes with archive browsing, a built-in editor and APK tools, using root or Shizuku for elevated access. `FOSS`
- **[KArchiver](https://github.com/sysrv64/KArchiver)** - Manages files and creates, extracts and browses ZIP, 7Z, RAR and TAR archives. `FOSS`
- **[Material Files](https://github.com/zhanghai/MaterialFiles)** - Manages files with optional root access. `FOSS` | [🌱](https://f-droid.org/packages/me.zhanghai.android.files)| [▶️](https://play.google.com/store/apps/details?id=me.zhanghai.android.files)
- **[MP Manager](https://github.com/AbdurazaaqMohammed/MP-Manager)** - Dual-pane Android file manager focused on APK files. `FOSS`
- **[MT Manager](https://mt2.cn/)** - Manages files and provides reverse-engineering tools on Android. `Proprietary`
- **[No Photo Picker API](https://github.com/yureitzk/NoPhotoPickerAPI)** - Bypasses the Android Photo Picker API and lets apps use the classic document/file picker. `FOSS` `[LSP]`
- **[NoStorageRestrict](https://github.com/Xposed-Modules-Repo/com.github.dan.nostoragerestrict)** - Removes the restriction when selecting folders (Sdcard, Download, data and obb) through the file manager on Android 11 and higher. `FOSS`
- **[OpenManager](https://github.com/uamo11/OpenManager)** - Dual-pane Android file manager with root and Shizuku support, APK/DEX/Smali and HEX editors, built-in terminal with syscall/script auditing, encrypted vault, and FTP/SFTP/SMB/WebDAV clients. `FOSS`
- **[Ordo](https://github.com/BEKO2210/ordo)** - Manages files, adds music and video players, an encrypted vault and on-device AI file commands. `FOSS` | [▶️](https://play.google.com/store/apps/details?id=com.beko2210.ordo)
- **[Remember My Sort](https://github.com/hxreborn/remember-my-sort)** - Forces the native Android file picker to remember your sorting preferences. `FOSS` `[LSP]` | [🌱](https://apt.izzysoft.de/packages/eu.hxreborn.remembermysort)
- **[Root Explorer](https://play.google.com/store/apps/details?id=com.speedsoftware.rootexplorer)** - File manager with root access. `Proprietary`
- **[RootFiles](https://github.com/revdfdev/RootFiles)** - Manages local files through root or Shizuku and remote servers over SMB, SFTP, FTP and WebDAV, including encrypted 7z archives. `FOSS`
- **[RS File Manager File Explorer](https://play.google.com/store/apps/details?id=com.rs.explorer.filemanager)** - Browses and manages files on Android. `Proprietary`
- **[Solid Explorer](https://play.google.com/store/apps/details?id=pl.solidexplorer2)** - Manages files with root support. `Proprietary`
- **[Sortify](https://github.com/xCaptaiN09/Sortify)** - Automatically organizes files in your Download folder. `FOSS` `[M]` `[K]`
- **[Total Commander](https://play.google.com/store/apps/details?id=com.ghisler.android.TotalCommander)** - Manages files and archives on Android; see the [support forum](https://www.ghisler.ch/board/viewforum.php?f=22). `Proprietary`
- **[Ultimate File Manager Pro](https://github.com/Kilowatch/ultimate-file-manager-pro)** - Dual-pane file manager for Android, Android TV, Windows and Linux. `FOSS`
- **[ZArchiver](https://play.google.com/store/apps/details?id=ru.zdevs.zarchiver)** - Creates and manages archives, including app backup archives. `Proprietary`
