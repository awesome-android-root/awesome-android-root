---
layout: doc
title: "Terminal & ADB Tools for Root"
description: Browse terminals, ADB and debugging tools, developer utilities, Linux environments, automation apps, scripting modules and hardware sensor tools for root.
head:
  - - meta
    - name: robots
      content: index, follow
  - - meta
    - name: author
      content: Awesome Android Root
  - - meta
    - name: twitter:description
      content: Browse terminals, ADB and debugging tools, developer utilities, Linux environments, automation apps, scripting modules and hardware sensor tools for root.
---

# Terminal & ADB Tools for Root

Browse Android terminals, ADB and debugging tools, developer utilities, Linux environments, automation apps and hardware tools. Some entries use root, Shizuku or other elevated access.


## ADB & Debugging

- **[ADB Root](https://github.com/evdenis/adb_root)** - Runs the adbd daemon as root and skips USB authentication. `FOSS` `[M]`
- **[ADBLive](https://github.com/pangziqiang/adblive)** - Keeps wireless ADB alive on port 5555 with an LSPosed hook that blocks the system from disabling it or killing adbd, plus an optional KernelSU or Magisk watchdog that restores it every 10 seconds. `FOSS` `[LSP]`
- **[altdb](https://github.com/Dr-TSNG/altdb)** - Runs a separate wireless ADB server over the local network with six-digit TLS pairing and a WebUI, leaving the system adbd and its authorizations untouched. Android 11+ arm64. `FOSS` `[K]`
- **[Android-ADB-over-WiFi](https://github.com/warren-bank/Android-ADB-over-WiFi)** - Toggles a rooted device's Android Debug Bridge daemon (adbd) between USB and WiFi mode. `FOSS`
- **[Auto USB](https://github.com/Shuos118/Auto-USB)** - Turns USB debugging on when a data cable is connected and off when it is unplugged, with selectable USB modes in a WebUI. `FOSS` `[M]` `[K]` `[A]`
- **[Auto USB MTP](https://github.com/Shuos118/Auto-USB-MTP)** - Hooks UsbDeviceManager and AdbService in the system framework on Android 12+ to automatically switch USB connections to MTP mode when a cable is plugged in. `Proprietary` `[LSP]`
- **[Debug Assistant](https://github.com/ThePedroo/DebugAssistant)** - Captures logcat logs across three boots. `FOSS` `[M]` `[K]` `[A]`
- **[Enable MIUI ADB](https://github.com/Ylarod/enable-miui-adb)** - Enables adb install on MIUI/HyperOS without Xiaomi account login or SIM verification via a one-shot KernelSU/Magisk script. `FOSS` `[M]` `[K]` `[A]`
- **[Hotspot Wireless Debugging](https://github.com/droserasprout/io.drsr.hotspotadb)** - Enables wireless debugging over a Wi-Fi hotspot. `FOSS` `[LSP]`
- **[ira](https://github.com/KodateMitsuru/ira)** - Serves ADB over USB through a private FunctionFS daemon on KernelSU with ZygiskNext. `FOSS` `[K]`
- **[LADB](https://github.com/tytydraco/LADB)** - Local ADB shell with a built-in terminal interface. `FOSS`
- **[Log Catcher](https://github.com/hxreborn/Log-Catcher)** - Captures logcat and kernel messages during startup and archives them as timestamped tarballs after unlock. `FOSS` `[M]` `[K]` `[A]`
- **[Logcat Extreme](https://play.google.com/store/apps/details?id=scd.lcex)** - Logcat reader and capture tool for rooted Android devices. `Proprietary`
- **[SideWire](https://github.com/mzggr0914/sidewire)** - Native bridge for controlling rooted devices from Windows, macOS or Linux through a KernelSU module and host CLI, without using ADB. `FOSS` `[K]`
- **[USBManager](https://github.com/TigerSpirit217/USBManager/blob/master/README_ENG.md)** - Shows a USB mode picker when the phone is connected to a computer, with one-tap ADB toggles and optional auto-disable of USB debugging on unplug. `FOSS` `[LSP]`
- **[Wireless ADB Controller](https://github.com/Magisk-Modules-Alt-Repo/wadbd)** - Enables, disables and manages the wireless ADB daemon per session or at boot, with custom port and key support. `FOSS` `[M]` `[K]` `[A]`
- **[Wireless ADB Switch](https://github.com/Smooth-E/wireless-adb-switch)** - Toggles wireless debugging using a widget or Quick Settings tile. `FOSS` | [🌱](https://f-droid.org/ru/packages/com.smoothie.wirelessDebuggingSwitch)
- **[Xiaomi USB Security Bypass](https://github.com/CHERWING/xiaomi_usb_security_bypass)** - Enables MIUI USB debugging and fastboot without Mi account or SIM. `FOSS` `[M]` `[K]`

## Automation

- **[⭐ MacroDroid](https://play.google.com/store/search?q=macrodroid&c=apps)** - Automates tasks on Android. `Proprietary`
- **[⭐ Tasker](https://play.google.com/store/apps/details?id=net.dinglisch.android.taskerm)** - Automates tasks on Android. `Proprietary`
- **[Automate](https://play.google.com/store/apps/details?id=com.llamalab.automate)** - Creates flowchart-based workflows to automate tasks, files and device settings. `Proprietary`
- **[codex go](https://github.com/chongyangzhang92-hub/codex-go)** - On-device Android app running native ARM64 Codex CLI alongside a background VirtualDisplay GUI automation engine with Set-of-Mark visual grounding, 1-tap Shizuku or Wireless ADB bootstrap, and live BYOK multi-model switching. Android 10+ arm64, runs without root. `FOSS`
- **[crond4Android](https://github.com/powerAn2020/crond4android)** - Cron daemon for scheduled jobs on KernelSU, APatch, and Magisk. `FOSS` `[M]` `[K]` `[A]`
- **[Eta](https://github.com/Mangi-11/Eta/blob/main/README_EN.md)** - System-level BYOK AI agent with direct Android API calls, a GUI agent, terminal and Alpine/Debian environments, Skills and MCP. Core features run without root; root and LSPosed add system access and assistant entry points. Android 14+. `FOSS` `[LSP]`
- **[FIRERPA (lamda)](https://github.com/firerpa/lamda)** - On-device control platform driven by a Python client: remote desktop streaming, UI/OCR automation, traffic capture, built-in Frida and proxy/VPN networking. Runs with or without root. `FOSS`
- **[Geto](https://github.com/T31n/Geto)** - Applies device settings automatically when selected apps are launched, using `WRITE_SECURE_SETTINGS` granted through Shizuku or root. `FOSS` | [🌱](https://f-droid.org/en/packages/com.android.geto/)
- **[Rootless Store](https://github.com/Resilien-Mobile/RootlessStore)** - Manages and runs plugins and automations through the app shell, Shizuku/ADB or optional root. Inspect plugins before granting elevated access. `FOSS`
- **[ssmcp](https://github.com/LIghtJUNction/ssmcp)** - Self-hosted MCP gateway and CLI that exposes selected files and folders to AI clients, with an Android app for file sharing. `FOSS`
- **[Zafiro](https://github.com/niki914/zafiro)** - BYOK AI agent with phone control, native Shell and Python 3, and Skills and MCP support. Runs via Shizuku with root optional. `FOSS` `[LSP]`

## Developer Tools

- **[AA Experiments](https://github.com/HighwindBR/AA-Experiments)** - Lists the hidden experiment flags inside the installed Android Auto app and lets you change their values, without patching or reinstalling it. `FOSS` `[LSP]`
- **[AndroidSpect](https://github.com/thecybersandeep/androidspect)** - Live runtime audit for installed Android apps, serves a browser dashboard. `FOSS` `[LSP]`
- **[AppErrorTracker](https://github.com/KitsunePie/AppErrorTracker)** - Captures app crashes into an on-device error history with configurable alerts, replacing the system crash dialog. Android 7+. `FOSS` `[LSP]`
- **[Bluetooth Hook](https://github.com/jingyu233/bluetoothhook#english)** - Injects virtual BLE devices into Bluetooth scan results for app debugging. `FOSS` `[LSP]`
- **[Covalent](https://github.com/PalmDevs/covalent)** - Modification framework for React Native apps that runs custom Hermes bytecode before the app's own, forces DevSupport on and exposes React Native DevTools for live inspection and editing. Targets React Native 0.86.3 with Hermes V1. `FOSS` `[LSP]`
- **[Dhizuku API for Xposed](https://github.com/iamr0s/Dhizuku-API-Xposed)** - Adds Dhizuku support to apps. `FOSS` `[LSP]`
- **[DuckPolicy](https://github.com/Xposed-Modules-Repo/com.strawing.duckdevicepolicy)** - Makes apps see no device-policy restrictions on your own device. `Proprietary` `[LSP]`
- **[FoldDevtools](https://github.com/achyuki/FoldDevtools)** - Enables Chrome DevTools debugging for Android WebViews. `FOSS` `[LSP]`
- **[KSUPatcher](https://github.com/AkuaTech/ksupatcher)** - Patches boot images for KernelSU or KernelSU-Next on device, including flashing to the inactive slot to survive OTA updates. `FOSS`
- **[Nano for Android NDK](https://github.com/Magisk-Modules-Repo/nano-ndk)** - Installs the nano text editor for Android, with temporary use from custom recovery. `FOSS` `[M]`
- **[ProjectDozG Tools](https://github.com/Dai-doz/ProjectDozG-Tools)** - Builds the ProjectDozG One UI custom ROM from stock Samsung firmware through a GitHub Actions workflow or a local script. `FOSS`
- **[Py2Droid](https://github.com/Mrakorez/py2droid)** - Installs Python 3 and its standard library on Android. `FOSS` `[M]` `[A]`
- **[SELinux Permissive](https://github.com/evdenis/selinux_permissive)** - Switches SELinux to permissive mode. `FOSS` `[M]`
- **[SQLite3 for Android](https://github.com/rojenzaman/sqlite3-magisk-module)** - Provides a statically linked `sqlite3` binary for arm64-v8a, armeabi-v7a, x86 and x86_64. `Proprietary` `[M]`
- **[StethoX](https://github.com/5ec1cff/StethoX)** - Inspects any app from Chrome DevTools over ADB: view hierarchy, screen mirroring, JavaScript that reaches the app's Java objects, and an option to hold an app at startup until you attach. `FOSS` `[LSP]`

### Shizuku Forks

<details><summary>What is Shizuku?</summary>

Starts a background service with ADB-level permissions, then lets other apps call system APIs through it via binder IPC.

</details><br>

Official Shizuku updates are infrequent and often break on new Android releases. Forks keep the same API and (mostly) package name, so compatible apps work unchanged and add more features too.

- **[⭐ Shizuku Next](https://github.com/rushiranpise/Shizuku-Next)** - Shizuku fork with improved setup, reliability, UI and additional start methods. `FOSS`
- **[Fork Shizuku](https://github.com/symbuzzer/fork-Shizuku)** - Fork of thedjchi's Shizuku with watchdog auto-restart, TCP mode and stealth mode. `FOSS`
- **[Nightzuku](https://github.com/kerneldroid/Nightzuku)** - Fork with a Material 3 Expressive UI and current Android SDK updates. `FOSS`
- **[Porter](https://github.com/d4rken-org/porter)** - Minimal maintained fork by the SD Maid developer that gives apps ADB access through the Shizuku APIs, with optional root and a compatibility companion for Shizuku-only apps. `FOSS`
- **[shevery](https://github.com/HmnDev-Tech/shevery)** - Material 3 fork with autostart, TCP mode, Dhizuku, module support and a built-in terminal. `FOSS`
- **[Shizako](https://github.com/cr1437/Shizako)** - Drop-in replacement that ships a distinct package name, since upstream's license forbids forks from using the stock application ID. `FOSS`
- **[Shizuku Fork](https://github.com/thedjchi/Shizuku)** - Fork with automatic startup, TCP mode, watchdog and stealth mode. Maintenance is currently paused, and many other forks build on it. `FOSS`
- **[ShizukuPlus](https://github.com/thejaustin/ShizukuPlus)** - Enhanced fork unifying root, ADB and Dhizuku privileges with an extended API suite and Android 16/17 compatibility fixes. `FOSS`
- **[Zygisk Sui](https://github.com/XiaoTong6666/Sui)** - Provides Shizuku-compatible privileged Android APIs and services through Zygisk; requires root. `FOSS` `[M]` `[K]` `[A]`

> [!TIP]
> See the [awesome-shizuku catalog](https://github.com/timschneeb/awesome-shizuku) for the full ecosystem.

### Frida & Reverse Engineering

<details><summary>What is Frida?</summary>

Frida allows you to inject your own scripts into black box processes, enabling you to hook function calls, modify arguments and return values, and perform other runtime manipulations on applications.

</details><br>

- **[Android Injector](https://github.com/reveny/Android-Injector)** - Injects shared libraries and dex files into running apps from a GUI. Requires root; Android 7 to 17 on ARM and x86. `FOSS`
- **[Florida](https://github.com/Ylarod/Florida)** - Anti-detection build of frida-server for Android, patched and built automatically from Frida upstream. `FOSS`
- **[Jezail](https://github.com/zahidaz/jezail)** - On-device pentesting toolkit that exposes a REST API and web interface for device control, app management, Frida, ADB and logcat on a rooted phone. `FOSS`
- **[MagiskFrida](https://github.com/ViRb3/magisk-frida)** - Lets you run frida-server on boot with multiple root solutions. `FOSS` `[M]` `[K]` `[A]`
- **[MagiskHluda](https://github.com/youssefnoser/MagiskHluda)** - Starts a Florida-based, less detectable frida-server on boot, with a web UI to start, stop and configure it. `Proprietary` `[M]` `[K]` `[A]`
- **[ReShift](https://github.com/fzer0x/ReShift)** - On-device Frida and Zygisk dynamic analysis suite with script repository management, memory inspection, an IL2CPP Unity dumper, local or cloud LLM script assistance and anti-detection stealth controls. `FOSS` `[M]` `[K]` `[A]` `[LSP]`
- **[Undetected Frida](https://github.com/zer0def/undetected-frida)** - Frida builds with community anti-detection patches applied, also shipped as Magisk/KernelSU modules. `FOSS` `[M]` `[K]`
- **[XHermes](https://github.com/GokturkA1/XHermes)** - Injects JavaScript, native libraries and Frida Gadget into React Native bundles, with Web Studio, VS Code and MCP control. `FOSS` `[LSP]`


## Hardware & Sensors

- **[BootStick](https://github.com/muhammadaasim/bootstick)** - Boots a PC from ISO images stored on the phone by presenting it as a USB drive or CD-ROM; needs root for mounting. `FOSS`
- **[GyroHook Project](https://github.com/AFan4724/GyroHook)** - Modifies Android gyroscope sensor data. `FOSS` `[LSP]`
- **[HID Gadget Module](https://github.com/kelexine/hid-gadget-module)** - Enables USB Human Interface Device emulation. `FOSS` `[M]`
- **[Input Leaf](https://github.com/anasvhora284/input-leaf)** - Android client for Input Leap and compatible Deskflow setups that shares a PC's keyboard and mouse with a phone or tablet over Wi-Fi/LAN. Android 8.0+, no root required. `FOSS`
- **[Lifeline](https://github.com/techbysakh963/Lifeline)** - Repairs a broken PC over a USB cable with your own AI (Claude, ChatGPT, Gemini or an API key): SSH through USB tethering, the phone as a USB keyboard that sees the screen through its camera (BIOS, GRUB), or booting the PC from ISOs stored on the phone. Every change on the PC needs your approval; keyboard and boot modes need USB HID / mass-storage gadget support in the kernel. `FOSS`
- **[MSD](https://github.com/chenxiaolong/MSD)** - Emulates mass storage devices over USB so computers can mount CD-ROM and disk images from the phone. `FOSS` `[M]` `[K]`
- **[OnePlus Flash Control](https://github.com/Bartixxx32/Opflashcontrol-app)** - Controls the brightness of dual-tone and quad-tone OnePlus LED flashes. `FOSS`
- **[Open Headunit](https://github.com/andreknieriem/open-headunit)** - Turns an Android phone or tablet into an Android Auto receiver over a USB wireless dongle, Wi-Fi Direct or a headunit hotspot. Root is optional and only needed to re-enable Android Auto's wireless startup receiver on 17.4 and newer. `FOSS` | [▶️](https://play.google.com/store/apps/details?id=com.andrerinas.headunitrevived)
- **[SimpleBoot](https://github.com/skidworks-openengineering/SimpleBoot)** - Mounts ISO/IMG files as a bootable USB drive using root. `FOSS`
- **[USB HID Client](https://github.com/Arian04/android-hid-client)** - Uses an Android device as a USB keyboard and mouse. `FOSS` | [🌱](https://apt.izzysoft.de/packages/me.arianb.usb_hid_client)
- **[USB Mass Storage](https://github.com/Enginex0/UsbMassStorage)** - Presents an Android device as a USB mass-storage drive. `FOSS` `[M]` `[K]` `[A]`
- **[USB-Arsenal](https://github.com/ravindu644/USB-Arsenal)** - Shows a rooted phone to a computer as a USB drive, CD-ROM, network adapter, keyboard or mouse over one cable, and gives the port back to Android when stopped. Needs a kernel with USB configfs. `FOSS`

## Linux Environments

- **[⭐ Droidspaces](https://github.com/ravindu644/Droidspaces-OSS)** - Runs Linux environments on Android with init system support. `FOSS`
- **[_patchHarmony](https://github.com/Dere3046/_patchHarmony)** - Provides out-of-tree kernel modules that add the namespace and IPC features stock GKI kernels lack, so container runtimes like DroidSpaces run without rebuilding the kernel. `FOSS` `[M]`
- **[AnCLI](https://github.com/AHLLX/AnCLI)** - Manages a systemless Ubuntu PRoot container and installs or wraps CLI tools such as Claude Code and OpenCode. `FOSS` `[M]` `[K]` `[A]`
- **[Boot Nethunter](https://github.com/cipherswami/boot-nethunter)** - Starts an existing Kali NetHunter chroot from Termux. `FOSS`
- **[ChLinux](https://github.com/DX4GREY/chlinux)** - Manages Linux chroot installs with a multi-tab terminal and a built-in VNC desktop viewer. Root, arm64. `FOSS`
- **[Chroot Distro](https://github.com/Magisk-Modules-Alt-Repo/chroot-distro)** - Installs GNU/Linux distributions in a chroot on Android. `FOSS` `[M]` `[A]`
- **[DebDroid](https://github.com/NICUP14/DebDroid)** - Debian Container Runtime for Android. `FOSS` 
- **[Droidspaces WebUI](https://github.com/latifangren/droidspaces-webui)** - Container dashboard and management daemon for Droidspaces, with a rootfs store, boot priority order and a terminal that enters containers. `FOSS` `[M]` `[K]` `[A]`
- **[LinuxOnAndroid](https://github.com/HsOjo/LinuxOnAndroid)** - Runs a Linux rootfs on the host kernel in a private mount namespace with `pivot_root`, fresh `/proc` `/sys` `/dev` and a loop-mounted ext4 image, so mount-aware tools and services such as SSH, Tailscale, Samba and Podman behave correctly. `FOSS` `[M]`
- **[NetHunter for KernelSU](https://github.com/SherlockChiang/Nethunter_for_KernelSU)** - Packages the Kali NetHunter apps, an arm64 Kali rootfs and helper binaries as a KernelSU module. Xiaomi 15 is the maintained target; other arm64 devices are experimental and need a metamodule for the `system/` files. `FOSS` `[K]`
- **[Trixie.apk](https://github.com/DesktopECHO/trixie.apk)** - Runs a Debian 13 server or desktop container on rooted Android 5.0+ devices. `FOSS`
- **[Ubuntu Chroot](https://github.com/ravindu644/Ubuntu-Chroot)** - Runs Ubuntu 24.04 in a chroot on Android. `FOSS` `[M]` `[K]` `[A]`

## Terminal & Shell

- **[⭐ Termux](https://github.com/termux/termux-app)** - Provides a terminal emulator and installable command-line packages for Android. `FOSS` | [🌱](https://f-droid.org/en/packages/com.termux)
- **[Android 16 Linux Terminal VM Persistence](https://github.com/DigijEth/VM_Magisk_Module)** - Keeps the Android Linux terminal running in the background. `FOSS` `[M]`
- **[aShell You](https://github.com/DP-Hridayan/aShellYou)** - Android shell utility app with Material Design 3 UI, letting you run ADB, root and shell commands. `FOSS` | [🌱](https://apt.izzysoft.de/fdroid/index/apk/in.hridayan.ashell)
- **[Brutal Busybox](https://github.com/feravolt/Busybox-brutal)** - Ships a BusyBox 1.39 build with 469 applets optimized for Android as one multiarch module for Magisk or KernelSU Next. `FOSS` `[M]` `[K]`
- **[Haven](https://github.com/GlassHaven/Haven)** - Provides SSH, VNC, RDP and SFTP clients with a local Linux shell. `FOSS` | [🌱](https://f-droid.org/packages/sh.haven.app/)
- **[ReTerminal](https://github.com/RohitKushvaha01/ReTerminal)** - Material 3 terminal emulator built on Termux's TerminalView, with multiple sessions, virtual keys and Alpine Linux support. `FOSS`
- **[ssh-ksu](https://github.com/jtnqr/ssh-ksu)** - Statically compiled musl builds of OpenSSH, Bash, rsync, tmux, htop and nano for KernelSU and Magisk, running the SSH daemon in an isolated mount namespace with a WebUI for logs, config and host keys. `FOSS` `[M]` `[K]`
- **[TermRover CF Access](https://github.com/xboto/termrover-cfaccess)** - Adds Cloudflare Access hosts, RSA SHA-2 user keys, custom terminal themes and analytics blocking to the TermRover SSH client. Scoped to TermRover. `FOSS` `[LSP]`
- **[Termux-Root-Recovery-Tool](https://github.com/Ishu43642/Termux-Root-Recovery-Tool)** - Flashes GSIs, fastboot ROMs, TWRP, boot images and vbmeta images from Termux. `FOSS`
- **[TermuxRootMods](https://github.com/rompelhd/TermuxRootMods)** - Integrates root access and custom shell startup into Termux. `FOSS` `[M]`
