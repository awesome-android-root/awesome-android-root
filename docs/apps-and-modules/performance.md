---
layout: doc
title: "Performance & Battery Mods for Root"
description: Browse performance modules, kernel managers, memory and RAM tuning, battery optimization, charging controls and task killers for rooted Android devices.
head:
  - - meta
    - name: robots
      content: index, follow
  - - meta
    - name: author
      content: Awesome Android Root
  - - meta
    - name: twitter:description
      content: Browse performance modules, kernel managers, memory and RAM tuning, battery optimization, charging controls and task killers for rooted Android devices.
---

# Performance & Battery Mods for Root

Browse tools for CPU and GPU tuning, kernels, memory, battery, charging and process management. Results depend on the device and workload; check each project's requirements.


> [!TIP]
> For gaming-specific tweaks, see [Gaming](gaming.md). For CPU/GPU management, see [Kernel Management](performance.md#kernel-management). For memory optimization, check [Memory Management](performance.md#memory-ram).

## Battery Optimization

- **[⭐ FROSTY](https://github.com/Drsexo/Frosty)** - Freezes selected Google Mobile Services components and adjusts Doze settings to reduce battery use. `FOSS` `[M]` `[K]` `[A]`
- **[Always Battery Saver](https://github.com/icepony/AlwaysBatterySaver)** - Prevents Android from disabling Battery Saver while charging. `FOSS` `[LSP]`
- **[AntiWakeLock](https://github.com/binarynoise/XposedModulets/releases?q=AntiWakeLock)** - Disables selected wake locks and screen-on flags to reduce battery use. `FOSS` `[LSP]`
- **[Auto Sleep](https://github.com/The-First-King/Auto-Sleep)** - Scheduled sleep mode that enables airplane mode, turns off Wi-Fi/Bluetooth and forces Doze using root, then restores the previous states. `FOSS`
- **[BatStats](https://github.com/mlm-games/BatStats)** - Shows battery statistics using Shizuku or root. `FOSS`
- **[Battery Guru](https://play.google.com/store/apps/details?id=com.paget96.batteryguru)** - Battery optimization and monitoring. `Proprietary`
- **[Battery Info Enabler](https://github.com/klab7/BatteryInfoEnabler)** - Unlocks native battery information on Pixel 6 and newer devices. `FOSS` `[LSP]`
- **[Battery Monitor](https://github.com/tswistak/Battery-Monitor)** - Shows battery status, notifications and usage history. `FOSS` | [🌱](https://f-droid.org/packages/codes.swistak.batterymonitor/)
- **[ChargingRecord Evolution](https://github.com/f1owkang/CRecordEvolution)** - Writes battery health, capacity, cycle count and live charging data into the root manager's module description, with a WebUI for history and trends. `FOSS` `[M]` `[K]` `[A]`
- **[Doze Disabler](https://github.com/draumaz/dozedisabler)** - Disables Doze battery optimizations at boot. `FOSS` `[M]`
- **[Drowser](https://gitlab.com/juanitobananas/drowser)** - Stops selected apps when the screen turns off. `FOSS` | [🌱](https://f-droid.org/app/com.jarsilio.android.drowser)
- **[EnforceDoze](https://github.com/farfromrefug/EnforceDoze)** - Enables Doze mode immediately after screen-off and disables motion sensing. `FOSS` | [🌱](https://f-droid.org/packages/com.akylas.enforcedoze/)
- **[GhostGMS](https://github.com/kaushikieeee/GhostGMS)** - Restricts selected Google Play Services tracking, reporting and background activity. `FOSS` `[M]`
- **[Hyper Optimize](https://github.com/TatshSiow/HyperOptimize)** - Adjusts HyperOS system and kernel parameters to reduce power consumption. `FOSS` `[M]`
- **[HyperCool](https://github.com/yudharn/HyperCool)** - Tunes thermal and kernel parameters on Qualcomm and MediaTek phones to lower heat and battery drain, configured through a WebUI and applied on the next boot. Android 11+. `FOSS` `[M]` `[K]`
- **[LSPDoze](https://github.com/Xposed-Modules-Repo/com.op.lspdoze)** - Enables deep Doze after screen-off and supports OPPO, OnePlus and Realme deep sleep. `Proprietary` `[LSP]`
- **[NoWakeLock](https://github.com/NoWakeLock/NoWakeLock)** - Controls Android wakelocks on Android N and later. `FOSS` `[LSP]`
- **[Plus Plus Battery](https://github.com/dijia1124/plusplusbattery)** - Real-time battery stats & health estimator for OnePlus/Oppo/Realme phones. `FOSS` | [🌱](https://f-droid.org/en/packages/com.dijia1124.plusplusbattery/)
- **[SaverTuner](https://codeberg.org/s1m/savertuner)** - Configures Android Battery Saver profiles; it [does not work on Xiaomi](https://codeberg.org/s1m/savertuner/issues/98#issuecomment-5777054). `FOSS` | [🌱](https://f-droid.org/packages/s1m.savertuner/)
- **[TSBattery](https://github.com/fankes/TSBattery)** - Lowers the battery use of QQ, TIM and WeChat. `FOSS` `[LSP]`
- **[Universal GMS Doze Fork](https://github.com/MarsPatrick/universal-gms-doze)** - Enables battery optimization for Google Play services. **Warning:** its installer and the [Plus fork](https://github.com/LeanxModulostk/universal-gms-doze) delete files with gms in their names across /data/data, including other apps; Plus also disables Find My Device's admin receiver at boot. See [issue #167](https://github.com/awesome-android-root/awesome-android-root/issues/167). `FOSS` `[M]` `[K]` `[A]`
- **[WattWatch](https://github.com/fluxism/wattwatch)** - Shows live battery draw, wakelocks and per-process CPU and RAM use, and can quarantine battery-draining apps. Requires Shizuku. `FOSS`

> [!TIP]
> For privacy benefits of reducing Google Services activity, also see [privacy tools](privacy.md#privacy-tools).

## Charging & Power

- **[ACC with WebUI](https://github.com/Infiniti151/acc-with-webui)** - Adds a WebUI to Advanced Charging Controller for limiting charging current, voltage, temperature and capacity to extend battery service life. `FOSS` `[M]` `[K]` `[A]`
- **[Amply](https://github.com/d4rken-org/amply)** - Controls OEM battery charge-protection limits via Shizuku, Porter or secure settings, restoring the limit after one full charge. Pre-launch; direct control verified on limited devices. `FOSS`
- **[FastCharge Next](https://github.com/Dev97633/Fastcharge-next)** - Adjusts kernel and system charging-current settings on supported devices. `FOSS` `[M]` `[A]`

## Kernel Management

- **[EX Kernel Manager](https://play.google.com/store/apps/details?id=flar2.exkernelmanager)** - Root tool for backup and flashing kernels, tweaking color, sound, gestures and other kernel settings. `Proprietary`
- **[Franco Kernel Manager](https://play.google.com/store/apps/details?id=com.franco.kernel)** - Manages supported kernel settings and device performance. `Proprietary`
- **[GKI KernelSU SUSFS (Bernstein94)](https://github.com/Bernstein94/AnyKernel3_FinaSu_SUSFS)** - Builds Android GKI kernels with selectable KernelSU variants and SUSFS. `FOSS`
- **[Kernel Enhancer](https://github.com/RAAJK20Pro/KernelEnhancer)** - Adjusts kernel parameters for performance and memory management. `Proprietary` `[M]`
- **[Kernel Flasher](https://github.com/fatalcoder524/KernelFlasher)** - Flashes AK3 files and backs up and restores kernels. `FOSS`
- **[KernelSU Tuner](https://github.com/ylh440104/KernelSU-Tuner/blob/main/README.en.md)** - Tunes kernel parameters on rooted Android and keeps track of what it changed. `FOSS` `[M]` `[K]`
- **[KonaBess Next](https://github.com/KonaBess-Next/KonaBess-Next)** - Overclocks or undervolts GPUs on rooted Snapdragon devices with configurable voltage steps. `FOSS`
- **[Minimal Kernel Manager](https://github.com/zenithblue-oss/mkm)** - Kernel management and monitoring app with a real-time performance overlay. `FOSS` | [🌱](https://f-droid.org/packages/com.ivarna.mkm/)
- **[PerfMTK](https://github.com/JUANIMAN/PerfMTK)** - Applies performance and power-efficiency optimizations on MediaTek devices with Mali GPUs. `FOSS` `[M]` `[A]`
- **[Rv Kernel Manager](https://github.com/Rve27/RvKernel-Manager)** - Monitors device status and adjusts supported CPU, GPU and kernel settings. `FOSS` | [🌱](https://apt.izzysoft.de/fdroid/index/apk/com.rve.rvkernelmanager)
- **[Zuan Kernel Manager](https://github.com/ZUANVFX01/ZKM/)** - Monitors and tunes kernel and system settings on rooted Android devices. `FOSS`
- **[Zuan Kernel Manager Next](https://github.com/zuanvfx02/zuan-kernel-manager-next)** - Monitors and tunes CPU, GPU, memory and kernel settings on rooted Android devices. `FOSS`

## Memory & RAM

- **[Magisk Swapspace](https://github.com/chkndrp/magisk-swapspace)** - Creates persistent swap space on Android. `FOSS` `[M]`
- **[SkyScene Add-on](https://github.com/WeirdMidas/SkySceneAddon)** - Applies memory-management tweaks and adds virtual-memory expansion similar to OEM features such as RAM Plus. `FOSS` `[M]` `[K]`
- **[Swap Disabler](https://github.com/rompelhd/Swap-Disabler)** - Disables swap at system startup. `FOSS` `[M]`
- **[SwapBoost Pro](https://github.com/yadavnikhil03/SwapBoost-Pro)** - Configures zRAM, swap files and virtual-memory settings. `FOSS` `[M]`
- **[ZRAM Module](https://github.com/FurLC/ZRAM-Module)** - Provides ZRAM compression algorithm support for Android devices. `FOSS` `[M]` `[K]`

## Performance Optimization

- **[⭐ 3C All-in-One Toolbox](https://play.google.com/store/apps/details?id=ccc71.at.free)** - Monitors and controls Android device settings and performance. `Proprietary`
- **[Aether OptExt](https://github.com/NetizenNemo/Aether_OptExt)** - Pins app and game threads to chosen CPU cores through per-package and per-thread-name rules, with eBPF-accelerated process tracking and automatic allocation for apps without a rule. Built for the Aether scheduler. `FOSS` `[M]` `[K]`
- **[AZenith](https://github.com/Liliya2727/AZenith)** - Applies selectable performance profiles and tracks game frame times with an in-game overlay. `FOSS` `[M]` `[K]`
- **[Bye Blur](https://github.com/LeanxModulostk/Bye-Blur)** - Disables the system blur effect to reduce rendering overhead on supported ROMs. `FOSS` `[M]` `[K]` `[A]`
- **[COPG](https://github.com/AlirezaParsi/COPG)** - Spoofs device properties for selected apps and games, with performance controls and a WebUI. `FOSS` `[M]` `[A]`
- **[Dynamic System Tweaks Magisk Module](https://github.com/PS2ClassicsVault/Dynamic-System-Tweaks-Magisk-Module)** - Applies system performance tweaks on supported ARM devices running Android 10+. `FOSS` `[M]`
- **[FDE.AI](https://github.com/feravolt/FDE.AI-docs)** - Systemless optimizer that tunes OS and kernel parameters, with root and Shizuku modes. `Proprietary`
- **[Hydrostellaire](https://github.com/AestasBritannia/Hydro-Br-leur)** - Magisk module with performance, renderer, speaker and game optimizations for OnePlus, Realme and Oppo devices. `FOSS` `[M]`
- **[IA Optimizer](https://github.com/TeyZen18/IA_Optimizer)** - Adaptive performance and battery optimizer with a std-only Rust daemon and a Kotlin companion app. Eco/Balanced/Performance profiles, live telemetry, an in-game panel and charging controls; kernel writes are verified by read-back with automatic rollback. `FOSS` `[M]` `[K]` `[A]`
- **[MaxManager](https://github.com/nader295/MaxManager)** - Monitors and adjusts CPU, GPU, RAM, zRAM and thermal settings. `Proprietary` `[M]` `[K]`
- **[PerfCat](https://github.com/system32crowdstrikewin11/PerfCat-OSS)** - Monitors FPS and hardware stats and tunes CPU, GPU, memory and charging via ADB, Shizuku or root. `FOSS`
- **[Ruby Ultra Tune](https://github.com/official-Arvind/ruby-ultra-tune)** - Zero-daemon 120Hz scheduler, PowerHAL, VM/F2FS, and thermal tuning module with a WebUI for Xiaomi Redmi Note 12 Pro 5G (MT6877). `FOSS` `[M]` `[K]` `[A]`
- **[Scene](https://omarea.com/#/)** - Tunes CPU and GPU behavior and monitors performance, battery and apps from a root system toolkit. ROOT mode needs a paid license after a 15-day trial. `Proprietary`
- **[SpeedCool](https://github.com/Llucs/SpeedCool-Magisk-Module)** - Adjusts performance and thermal settings. `Proprietary` `[M]`
- **[Stellar Tweaks](https://github.com/kanaodnd/Stellar-Tweaks)** - Adjusts scheduling to balance device performance and efficiency. `FOSS` `[M]` `[K]` `[A]`
- **[TNF Tweaker](https://github.com/topnotchfreaks/tnf_tweaker)** - Tweaks devices running the TopNotchFreaks and Zephyr kernels. `FOSS` `[K]`

## Task & Process Management

- **[Android htop](https://github.com/AndrewChqng/android-htop-gui)** - Runs htop or top in a terminal view through root, Shizuku or an unprivileged shell. `FOSS`
- **[Appzuku](https://github.com/northmendo/Appzuku)** - Stops background apps using root or Shizuku permissions. `FOSS`
- **[ColorOSBgManager](https://github.com/Xposed-Modules-Repo/io.github.yukino1111.colorosbgmanager)** - Controls per-app background freezing, autostart and power policies on ColorOS 16. `Proprietary` `[LSP]`
- **[Greenify4Magisk/KSU Reborn](https://github.com/Drsexo/Greenify4Magisk-KSU-Reborn)** - Installs Greenify as a privileged system app to enable Boost Mode. `FOSS` `[M]` `[K]` `[A]`
- **[KillMyApps](https://github.com/dedeadend/KillMyApps)** - Terminates background processes through root or Shizuku to free RAM and save battery, with scheduled auto-kill and a Quick Settings tile. `FOSS`
- **[LightFreeze](https://github.com/yudigaga/LightFreeze)** - Freezes and unfreezes apps on demand with root or Shizuku, using tag-based rules, batch actions and optional event-driven refreezing through the libxposed system scope. Android 13+. `Proprietary` `[LSP]`
- **[No More Background](https://github.com/adil192/no_more_background)** - Stops selected Android apps from running in the background. `FOSS` | [🌱](https://f-droid.org/en/packages/com.adilhanney.no_more_background/)
- **[Operator](https://github.com/by-architect/Operator)** - Monitors and terminates Android processes. `FOSS` | [🌱](https://apt.izzysoft.de/fdroid/index/apk/com.byarchitect.operator)
- **[ProcessKeepAlive](https://github.com/Xposed-Modules-Repo/io.github.guys222.processkeepalive)** - Prevents selected apps from being killed in the background by hooking the system framework on AOSP and LineageOS. `Proprietary` `[LSP]`
- **[Service Keeper](https://github.com/sklndev/Service-Keeper)** - Monitors background services, accessibility services and notification listeners, restarting or re-enabling them when the system kills them, with per-service intervals, boot persistence and an audit log. Uses Shizuku for privileged access. `FOSS`
- **[Shappky](https://github.com/YasserNull/shappky)** - Stops background apps using root or Shizuku permissions. `FOSS`
- **[TaskManager](https://github.com/RohitKushvaha01/TaskManager)** - Monitors CPU, RAM and processes and kills apps or Linux processes with Shizuku or root. Must read [F-Droid inclusion](https://github.com/RohitKushvaha01/TaskManager/issues/24) `FOSS` | [▶️](https://play.google.com/store/apps/details?id=com.rk.taskmanager)
- **[Time Stop](https://github.com/TACPR/com.liuml.apptimelimiter)** - Per-app usage limits finer than system screen time: daily and group quotas, session plans, schedules, PIN protection, cooldowns and in-window blocking panels. Uses LSPosed when a hook is active, otherwise accessibility plus usage access, with optional root or Shizuku force-stop. Android 8.1+. `FOSS` `[LSP]`
- **[XMillet](https://github.com/univers629/XMillet)** - Controls and monitors per-app freezing and power policies on Xiaomi HyperOS. `FOSS` `[LSP]`
