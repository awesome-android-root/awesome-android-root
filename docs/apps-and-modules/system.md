---
layout: doc
title: System Tweaks for Rooted Android
description: Browse system tweak and WebView modules, OEM System UI frameworks, boot and startup, package management, permissions, AppOps and diagnostics for root.
head:
  - - meta
    - name: robots
      content: index, follow
  - - meta
    - name: author
      content: Awesome Android Root
  - - meta
    - name: twitter:description
      content: Browse system tweak and WebView modules, OEM System UI frameworks, boot and startup, package management, permissions, AppOps and diagnostics for root.
---

# System Tweaks for Rooted Android

Browse Android system tools for System UI and OEM software, boot and startup, package management, permissions, diagnostics and system tweaks. Apps and modules are grouped by task; check device and framework requirements.


## App & Package Management

- **[⭐ App Manager](https://github.com/MuntashirAkon/AppManager)** - A full-featured package manager and viewer for Android. `FOSS` | [🌱](https://f-droid.org/packages/io.github.muntashirakon.AppManager/)
- **[⭐ Droid-ify](https://github.com/Droid-ify/client)** - F-Droid client with Material UI and auto updating apps using root. `FOSS` | [🌱](https://f-droid.org/packages/com.looker.droidify)
- **[⭐ Hail](https://github.com/aistra0528/Hail)** - Disables, hides, suspends or uninstalls apps. `FOSS` | [🌱](https://f-droid.org/packages/com.aistra.hail/)
- **[⭐ InstallerX-Revived](https://github.com/wxxsfxyzm/InstallerX-Revived)** - Installs APKs and split packages using Shizuku, root, Dhizuku or the system installer. `FOSS` `[LSP]`
- **[⭐ Zygisk Detach](https://github.com/j-hc/zygisk-detach)** - Detaches installed apps from the Play Store by hooking Binder. `FOSS` `[M]` `[K]`
- **[Activity Manager](https://github.com/sdex/ActivityManager)** - Lists installed app activities and creates shortcuts to launch them. `FOSS` | [🌱](https://f-droid.org/packages/com.activitymanager/)
- **[AlterInstaller](https://github.com/chenxiaolong/AlterInstaller)** - Spoof Android package manager installer fields to bypass installation restrictions. `FOSS` `[M]` `[K]`
- **[App Manager](https://play.google.com/store/apps/details?id=com.lb.app_manager)** - App manager with batch operations. `Proprietary`
- **[AppDash: App Manager & Backup](https://play.google.com/store/apps/details?id=flar2.appdashboard&hl=en)** - Manages APKs and installed apps. `Proprietary`
- **[AppManagerNG](https://github.com/SysAdminDoc/AppManagerNG)** - Inspects, debloats, backs up, freezes and manages apps, using root, Shizuku or ADB for privileged actions. `FOSS`
- **[AppSlim Analyzer](https://github.com/Horizen5/Appslim)** - Analyzes app runtime behavior, then freezes or blocks low-value components through UsageStats, Shizuku, root or its LSPosed module. `Proprietary` `[LSP]`
- **[Aurora Store](https://github.com/whyorean/AuroraStore)** - A Google Play Store client to search, view app details, and download APKs directly to your device. `FOSS` | [🌱](https://f-droid.org/packages/com.aurora.store/)
- **[Auto Uninstaller](https://github.com/meerazi/auto-uninstaller)** - Automatically uninstall blacklisted apps. `FOSS` `[K]` `[A]`
- **[BanUninstall](https://github.com/TinyHai/BanUninstall/)** - Prevents apps from being uninstalled or apps' data from being cleared. `FOSS` `[LSP]`
- **[BetterKnownInstalled](https://github.com/Pixel-Props/BetterKnownInstalled)** - Patches packages to fix DroidGuard UNKNOWN_INSTALLED issues. `FOSS` `[M]` `[K]` `[A]`
- **[Buge App Manager](https://github.com/BugeStudioTeam/Buge-App-Manager)** - Manages apps and permissions using Shizuku, Dhizuku, root or ADB. `FOSS`
- **[Disable Target API Block](https://github.com/buttercookie42/DisableTargetAPIBlock)** - Allows installing apps that target old API levels on Android 14 and later. `FOSS` `[LSP]`
- **[F-Droid Privileged Extension](https://gitlab.com/fdroid/privileged-extension)** - Enables F-Droid to install and delete apps without needing "Unknown Sources" & install updates in the background. `FOSS` | [🌱](https://f-droid.org/en/packages/org.fdroid.fdroid.privileged/)
- **[FreezeYou](https://github.com/FreezeYou/FreezeYou)** - Freezes selected user and system apps manually or on a schedule in root, no-root or system-app mode. `FOSS` | [🌱](https://f-droid.org/packages/cf.playhi.freezeyou)
- **[Ice Box](https://play.google.com/store/apps/details?id=com.catchingnow.icebox)** - Freeze and hide apps rarely used. `Proprietary`
- **[Inure](https://github.com/Hamza417/Inure)** - Manages apps, APKs and app components with root or Shizuku; some features require a paid license. `FOSS` | [🌱](https://f-droid.org/en/packages/app.simple.inure/) | [▶️](https://play.google.com/store/apps/details?id=app.simple.inure.play)
- **[InxLocker](https://github.com/Chimioo/InxLocker)** - Intercepts/forwards Android system application installation and uninstallation requests, redirecting them to your specified installer app. `FOSS` `[LSP]`
- **[Let Me Downgrade](https://github.com/DavidBerdik/Let-Me-Downgrade)** - Adds support for downgrading apps on Android 12 through 15 QPR1. `FOSS` `[LSP]` | [🌱](https://f-droid.org/packages/com.berdik.letmedowngrade/) | [▶️](https://play.google.com/store/apps/details?id=com.berdik.letmedowngrade)
- **[Neo Store](https://github.com/NeoApplications/Neo-Store)** - Browses and installs apps from F-Droid repositories. `FOSS` | [🌱](https://f-droid.org/packages/com.machiav3lli.fdroid)
- **[Package Manager](https://github.com/SmartPack/PackageManager)** - Manages system and user apps installed on an Android device. `FOSS` | [🌱](https://f-droid.org/packages/com.smartpack.packagemanager) | [▶️](https://play.google.com/store/apps/details?id=com.smartpack.packagemanager)
- **[PI (PackageInstaller)](https://github.com/SanmerApps/PI)** - Package installer that installs and updates APKs through a root or Shizuku installation service. `FOSS`
- **[Play Version Spoofer](https://github.com/byemaxx/PlayVersionSpoofer)** - Prevents the Google Play Store from automatically updating itself. `FOSS` `[LSP]`
- **[pm-install-from-anywhere](https://github.com/1ndevelopment/pm-install-from-anywhere)** - Lets the pm CLI install APKs from any filesystem path by relaxing SELinux rules. Tested on Android 14. `FOSS` `[M]` `[K]`
- **[Tern](https://gitlab.com/Munzzyy/tern)** - Installs app updates from developer release pages after signature and checksum verification, optionally through Shizuku or root. `FOSS` | [🌱](https://f-droid.org/packages/io.github.munzzyy.tern/)
- **[Thor](https://apt.izzysoft.de/fdroid/index/apk/com.valhalla.thor)** - Android App Manager and App Installer utility. `FOSS` | [▶️](https://play.google.com/store/apps/details?id=com.valhalla.thor)
- **[Universal Installer](https://github.com/pass-with-high-score/universal-installer)** - Installs and manages APK packages, including split APKs. `FOSS`
- **[Update Locker](https://github.com/Xposed-Modules-Repo/ru.mike.updatelocker/)** - Block updates (and auto-updates) selected apps via popular markets including Google Play Market, Huawei AppGallery and Samsung Galaxy Store. `Proprietary`
- **[Updates Manager Extended](https://github.com/Senliast/xposed-modules/tree/main/Updates_Manager_Extended)** - Allows to block app updates (including automatic updates) for specific apps, no matter from which app store they were installed. `FOSS` `[LSP]`
- **[VD-Installer](https://github.com/VD171/VD-Installer)** - Installs single, batch and split APKs from a root-manager WebUI, with a Play Protect verifier toggle and install-source spoofing. `FOSS` `[M]` `[K]` `[A]`

> [!TIP]
>
> Check out our **[Zygisk Detach Guide ↗](../general-guides/stop-android-app-auto-updates-play-store.md)**

## Boot & Startup

- **[Bootanimation Module](https://github.com/readonlynux/bootanimation-module)** - A systemless boot animation replacer using early-boot (post-fs-data) bind-mounts, without requiring OverlayFS. OneUI (Samsung) ROMS are not supported. `FOSS` `[M]` `[K]` `[A]`
- **[BootStudio](https://github.com/gauthier1024/BootStudio)** - Boot animation manager and creator that bind-mounts custom animations systemlessly through a module, with import/export, in-app live preview and a community store. Magisk, KernelSU and APatch; Samsung devices are not supported. `FOSS` `[M]` `[K]` `[A]`
- **[fancyboot](https://github.com/Dr-TSNG/fancyboot)** - Takes over the boot animation through Zygisk Next to show live kernel and logcat output or play your own bootanimation.zip, with a WebUI for fonts, margins and log levels and on-device preview. Android 17 arm64, Zygisk Next 1.5.0+. `Proprietary` `[M]` `[K]` `[A]`
- **[Live Boot](https://play.google.com/store/apps/details?id=eu.chainfire.liveboot)** - Shows a Linux-style live boot screen. `Proprietary`
- **[Live Boot Module](https://github.com/symbuzzer/livebootmodule)** - Enables unix-style (verbose) boot animation for Android devices. `FOSS` `[M]` `[K]` `[A]`
- **[Samsung Boot Animation Module](https://github.com/John0n1/SMbootFX)** - Custom boot animations for Samsung devices via Magisk. `FOSS` `[M]`
- **[video-to-bootanimation](https://github.com/Magisk-Modules-Alt-Repo/video-to-bootanimation)** - Sets videos as Android boot animations. `FOSS` `[M]` `[K]`
- **[Yuki Boot Animation](https://github.com/OhMyDitzzy/Yuki-Bootanim)** - Installs custom boot animations from its WebUI, supporting standard bootanimation.zip and Samsung .qmg files. `FOSS` `[M]` `[K]` `[A]`

## Permissions & AppOps

- **[Permission Ruler](https://play.google.com/store/apps/details?id=com.stefanosiano.permissionruler&hl=en)** - Automatically manages app permissions when the screen is off for enhanced privacy. `Proprietary`
- **[PermissionManagerX](https://github.com/mirfatif/PermissionManagerX)** - eXtended Permission Manager for Android to view and set Manifest Permissions and AppOps. `FOSS` | [🌱](https://f-droid.org/packages/com.mirfatif.permissionmanagerx) | [▶️](https://play.google.com/store/apps/details?id=com.mirfatif.permissionmanagerx)
- **[Thanox](https://github.com/Tornaco/Thanox)** - System management tool for app startup, background and permission control. `FOSS` `[LSP]` | [▶️](https://play.google.com/store/apps/details?id=github.tornaco.android.thanos.pro&hl=en&gl=US)

> [!TIP]
> Check out [Firewall Tools](security.md#firewalls-filtering) for network control of apps

## System Information & Diagnostics

- **[Castro - system info](https://play.google.com/store/apps/details?id=com.itemstudio.castro)** - Shows detailed device information and monitoring tools. `Proprietary`
- **[Device Info HW](https://play.google.com/store/apps/details?id=ru.andr7e.deviceinfohw)** - A hardware and software information app for Android devices. `Proprietary`
- **[Infamick Script](https://github.com/Infamousmick/Infamick-script/)** - Provides access to system information and settings. `FOSS` `[M]` `[A]`
- **[VD-Google](https://github.com/VD171/VD-Google)** - Reads the Google RCS, Wallet, DroidGuard and Play Integrity state stored on the device; requires root. `FOSS` `[M]` `[K]` `[A]`


## System Tweaks

- **[Asrish](https://github.com/otouotouotou/Asrish)** - Adjusts per-app orientation, fullscreen, DPI and screenshot settings on Android 11+. `FOSS` `[LSP]`
- **[Block OTA Update](https://github.com/manhgdev/Block-OTA-Update)** - Blocks Pixel system-update prompts and background OTA flows with intent firewall rules. Other vendors need the manual block command; reboot required. `FOSS` `[M]` `[K]` `[A]`
- **[CarOS Profile Switcher](https://github.com/Doezer/CarOS-Profile-Switcher)** - Switches Wi-Fi, Bluetooth, mobile data, CPU limit and battery saver between wired/wireless Android Auto and idle profiles, with a parking mode for a phone left plugged into a car. `FOSS` `[M]`
- **[Disable Low Ram Flag](https://github.com/Magisk-Modules-Alt-Repo/disable-low-ram)** - Disables the low-RAM flag on Android Go devices. `FOSS` `[M]`
- **[Dsu Extended](https://github.com/kerneldroid/Dsu-Extended)** - Installs GSIs over DSU with a pre-install compatibility check that reads the image and verifies Treble, ABI, SDK and storage before writing anything. Runs with root, Shizuku or Dhizuku. `FOSS`
- **[HyperOS Accessibility Fix](https://github.com/chkndrp/hyperos-accessibility-fix)** - Stops HyperOS from randomly disabling accessibility services. `FOSS` `[M]` `[K]`
- **[MiPushFramework](https://github.com/magisk317/MiPushFramework)** - Provides Xiaomi system-level push service as com.xiaomi.xmsf on non-MIUI devices with notification rewriting and HyperIsland support. `FOSS` `[LSP]`
- **[Multi Userui Enabler](https://github.com/InsertX2k/multiuseruienabler)** - Attempts to enable the multi-user interface. `FOSS` `[M]`
- **[Secure Element Access](https://github.com/jqssun/android-se-access)** - Enables access to the secure element for trusted apps. `FOSS`
- **[SetEditPlus](https://github.com/kerneldroid/SetEditPlus)** - Views and edits System, Secure and Global settings tables using Shizuku or root. `FOSS`
- **[Steps](https://github.com/xiaoji0308/Steps)** - Simulates additional steps in the HyperOS step counter on Xiaomi, Redmi and POCO devices, with a WebUI and an adjustment log. `Proprietary` `[M]` `[K]`
- **[TWRP A/B Retention Script](https://github.com/Magisk-Modules-Repo/twrp-keep)** - Keeps TWRP installed after an A/B OTA. `FOSS` `[M]`

### WebView

<details><summary>What is WebView?</summary>

A built-in Android component that lets apps display web pages or web-based content inside the app, instead of opening a separate browser.

</details>

- **[AnyWebView](https://github.com/neoblackxt/AnyWebView)** - Detects every installed WebView and adds it to the Developer options WebView implementation list. `FOSS` `[LSP]` | [🌱](https://apt.izzysoft.de/packages/com.thinkdifferent.anywebview)
- **[Legacy WebView Magisk](https://github.com/tangshui9527/legacy-webview-magisk)** - Replace the system WebView on legacy Android (5.1 – 7.1) devices with a modern AOSP Chromium build. `FOSS` `[M]`
- **[Vanadium SystemWebView](https://github.com/hddq/magisk-vanadium-webview)** - Adds GrapheneOS Vanadium WebView and Vanadium Config as a selectable WebView provider alongside the existing system WebView. `FOSS` `[M]` `[K]`
- **[Vanadium WebView & Browser](https://github.com/NoneBaiano/Vanadium-WebViewBrowser)** - Replaces the system WebView with Vanadium WebView and installs the Vanadium browser. `FOSS` `[M]` `[K]`
- **[Vanadium WebView Manager](https://github.com/LeanxModulostk/VanadiumWebviewManager)** - Installs and updates GrapheneOS Vanadium WebView, Browser and Config through a root-manager WebUI. `Proprietary` `[M]` `[K]` `[A]`

## System UI & Framework

|  | | | | | | | | | | |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| [AOSP (Android Open Source Project)](#aosp-android-open-source-project) | [ColorOS (Oppo)](#coloros-oppo) | [Flyme (Meizu)](#flyme-meizu) | [HyperOS (Xiaomi)](#hyperos-xiaomi) | [NothingOS](#nothingos) | [One UI (Samsung)](#one-ui-samsung) | [Onyx](#onyx) | [OriginOS (vivo)](#originos-vivo) | [Oxygen OS (OnePlus)](#oxygen-os-oneplus) | [Pixel](#pixel) | [ZUI](#zui) |

### AOSP (Android Open Source Project)

- **[PIXELIFY NEXT](https://github.com/BasGame1/Pixelify-Next)** - Enables the Pixel UI and some Pixel-exclusive features. `FOSS` `[M]`
- **[PixelUpdater](https://github.com/PixelUpdater/PixelUpdater)** - Installs Google Pixel A/B OTA updates and patches Magisk afterward; incremental updates are not supported. `FOSS` `[M]`
- **[PixelXpert](https://github.com/siavash79/PixelXpert)** - Customizes system UI and framework settings on stock Google Pixel firmware; the project is archived. `FOSS` `[M]` `[LSP]`
- **[PixelXpert-Next](https://github.com/anirudhgupta109/PixelXpert-Next)** - Continues PixelXpert customizations for Google Pixel stock firmware on Android 17+; uses both Xposed and Magisk. `FOSS` `[M]` `[LSP]`
- **[SystemUI Tuner](https://github.com/zacharee/Tweaker?tab=readme-ov-file)** - Views and modifies hidden Android settings. `FOSS`

### ColorOS (Oppo)

- **[AstraFlow](https://github.com/Xposed-Modules-Repo/com.astraflow.tool)** - Enhances Fluid Cloud with live lyrics, resident capsules and status bar tweaks on ColorOS 16 and realme UI 7. `Proprietary` `[LSP]`
- **[ColorOS 17 Home Toolkit](https://github.com/brokenstring777/ColorOS17HomeToolkit)** - Fixes third-party launcher swipe gestures on ColorOS 17. `FOSS` `[LSP]`
- **[ColorOS 5.2 Root Banner Disabler](https://github.com/Naitik4516/coloros-5.2-root-warning-fix)** - Removes the ColorOS 5.2 root-detected status-bar banner and OTA warning by setting `persist.sys.ce.version` at boot; tested on the Oppo A5s. Repository has no license file. `Proprietary` `[M]`
- **[ColorOS Mod](https://github.com/Xposed-Modules-Repo/com.rikumi.colorosmod)** - Customizes the desktop, Control Center and system interface on ColorOS. `FOSS` `[LSP]`
- **[ColorOSNotifyIcon](https://github.com/fankes/ColorOSNotifyIcon)** - Normalizes ColorOS notification icons to the stock monochrome specification, including colorful third-party icons that ColorOS 15 and newer force to the app icon. `FOSS` `[LSP]`
- **[FCMFix ColorOS](https://github.com/ByteJuno/fcmfix-coloros)** - Restores Google FCM push delivery on Chinese ColorOS 16/17 by lifting the background restrictions that block Google services. `FOSS` `[LSP]`
- **[LuckyTool](https://github.com/Xposed-Modules-Repo/com.luckyzyx.luckytool/blob/main/README_EN.md)** - Extends ColorOS with additional customization and optimization tweaks. `Proprietary` `[LSP]`
- **[Miband-OPlusBridge](https://github.com/Xposed-Modules-Repo/io.github.miam1ku.mibandoplusbridge)** - Bridges Xiaomi bands paired over SPP into the ColorOS device space and OPPO Health, writing steps, heart rate and sleep there and forwarding notifications, calls and playback to the band. Requires LSPosed and root; Mi Band 11 verified. `FOSS` `[LSP]`
- **[NeXtep](https://github.com/lujinxin/NeXtep)** - Adds a Smartisan OneStep-style side workspace to ColorOS 16/17 with a main window and three live task slots. `FOSS` `[LSP]`
- **[OneShade](https://github.com/FFDVDGD/OneShade)** - Shows notifications and Control Center side by side in landscape on ColorOS 15+. `FOSS` `[LSP]`
- **[OPCameraPro](https://github.com/Xposed-Modules-Repo/com.tlsu.opluscamerapro)** - Adds AI functions and camera and photo tweaks to ColorOS and realme UI. `Proprietary` `[LSP]`
- **[Oplus Launcher Radius Optimization](https://github.com/Qjj7679/ColorOS_Recent_Task_View_Radius)** - Adjusts the corner radius of recent-task cards in the ColorOS launcher. `FOSS` `[LSP]`
- **[OShin](https://github.com/suqi8/OShin/blob/master/README_EN.md)** - Customizes the status bar, Control Center, launcher and lock screen on ColorOS 16. `FOSS` `[LSP]`
- **[Play Keep](https://github.com/yuppiesnotzhuhao/play_keep)** - Stops ColorOS 17 rolling back Play Store and OPPO apps. `FOSS` `[M]` `[K]` `[A]`

### Flyme (Meizu)

- **[Flyme Mod](https://github.com/Xposed-Modules-Repo/dev.rikumi.flymemod)** - Customizes the Flyme home screen, control center, notifications, status bar and lock screen. Sister project of ColorOS Mod, tested on Meizu 21 Pro and Meizu 22 with Flyme 12.6 on Android 16. `FOSS` `[LSP]`

### Hisense (E-ink)

- **[Hisense Mod](https://github.com/Xposed-Modules-Repo/io.github.asimon655.hisensemod)** - Fixes Hisense A5 Pro CC firmware annoyances and adds e-ink lock screen icons with unread, missed call and SMS counts, now playing, monochrome status bar icons and system-wide e-ink notification styling. Needs root and Vector. Source has no project-wide license. `Proprietary` `[LSP]`

### HyperOS (Xiaomi)

- **[⭐ HyperCeiler](https://github.com/ReChronoRain/HyperCeiler/blob/main/README_en-US.md)** - Customizes HyperOS system UI, launcher and other system apps. `FOSS` `[LSP]`
- **[Better Miui Express](https://github.com/Robotxm/BetterMiuiExpress)** - Prevents MIUI/HyperOS's express widget from jumping to third-party applications such as Taobao and Cainiao, and uses a customized interface to display express details. `FOSS` `[LSP]`
- **[CustoMIUIzer A14](https://github.com/thetvplus/customiuizer-a14)** - Customizes the system UI, launcher and gestures on HyperOS 1 with Android 14. `FOSS` `[LSP]`
- **[Fingerprint Catalog](https://github.com/custombeta/fingerprint-cataloge)** - Allows you to create, upload, import, and apply your own fingerprint icons and animations on HyperOS. `Proprietary` `[LSP]`
- **[FusionStatusBar](https://github.com/yudigaga/FusionStatusBar)** - Customizes status bar icons, layout, clock, weather and device telemetry, Control Center layout and materials, and launcher gestures on MIUI and HyperOS. Android 13+. `Proprietary` `[LSP]`
- **[Hyper Helper](https://github.com/HowieHChen/XiaomiHelper/blob/master/README_EN-US.md)** - Customizes HyperOS; developed on the China ROM for Xiaomi 15 Pro. `FOSS` `[LSP]`
- **[Hyper Unlocked](https://github.com/ukriu/HyperUnlocked)** - Enables selected camera, display and interface features on MIUI and HyperOS devices. `FOSS` `[M]` `[A]`
- **[HyperChanger](https://github.com/ColdP/HyperChanger)** - Customizes the Control Center, system UI, lock screen and camera on HyperOS 4. `FOSS` `[LSP]`
- **[HyperClipFix](https://github.com/Xposed-Modules-Repo/com.clipboardfix)** - Fixes HyperOS 3.0+ clipboard history access for third-party input methods and unlocks fullscreen optimizations. `Proprietary` `[LSP]`
- **[HyperControl (CineXaft)](https://github.com/CineXaft/HyperControl)** - Adds status bar, Security Center and framework switches for HyperOS 2, including an AnyKernel kernel flasher and WeChat tweaks. `FOSS` `[LSP]`
- **[HyperControl (Orynnx)](https://github.com/Orynnx/HyperControl)** - Rearranges Control Center media, brightness and volume controls on HyperOS with horizontal slider options. Verified only on Nubia NX667J with Android 14. `FOSS` `[LSP]`
- **[HyperDesktop Unlock](https://github.com/the-marox/HyperDesktopUnlock)** - Unlocks Android 17's native external-display desktop mode on Xiaomi HyperOS 4 devices with DisplayPort Alt Mode, adding Quick Settings tiles, desktop keyboard shortcuts and an optional phone touchpad. `FOSS` `[LSP]`
- **[HyperOpen](https://github.com/qmryqmm/HyperOpen)** - Rebuilds the HyperOS fingerprint-press quick-open panel with circular, ring and arc-fan layouts, draggable and custom icons, blur materials and shortcut actions for app launch, WeChat and Alipay scan and shell commands. Needs an under-display fingerprint and LSPosed. `Proprietary` `[LSP]`
- **[HyperOS 4 SmallWindow Input Filter](https://github.com/zilewang7/HyperOS4SmallWindowInputFilter)** - Restores the two-finger recents-drag small-window gesture on HyperOS 4 by loading an arm64 payload into the native HYOS `com.miui.home` process. Needs Zygisk Next 1.5.0+ and LSPosed 2.1.1+. `FOSS` `[LSP]`
- **[HyperOS Lab](https://github.com/mchipta/HyperOS-Lab-Android)** - LSPosed module that adds an App Library, dock, Settings layout, Memories widget and charging animation to HyperOS. Android 14+. `Proprietary` `[LSP]`
- **[HyperOSUnf*cker](https://github.com/Enki013/hyperosunfcker)** - Unlocks hidden system performance, display, memory, battery, and visual settings on Xiaomi/POCO/Redmi devices. `FOSS`
- **[HyperSelect](https://github.com/Yilink/HyperSelect)** - Cleans up the HyperOS text selection menu, system share sheet and open-with list by hiding AI entries and reordering or hiding items, with changes applied without a reboot. `FOSS` `[LSP]`
- **[HyperSliderGuard](https://github.com/lmk26/HyperSliderGuard)** - Disables or adjusts long-press expansion of the brightness and volume sliders in HyperOS Control Center. `Proprietary` `[LSP]`
- **[HyperStar](https://github.com/YunZiA/HyperStar/blob/master/README_EN-US.md)** - Customizes the Xiaomi HyperOS Control Center. `FOSS` `[LSP]`
- **[HyperTorch](https://github.com/AetherPX/HyperTorch)** - Enables flashlight brightness control in the HyperOS Control Center on older devices. `FOSS` `[LSP]`
- **[Janus](https://modules.lsposed.org/module/org.pysh.janus/)** - Enhances Xiaomi rear screens with multitasking, app shortcuts, gestures, notification mirroring, and power-saving features. `Proprietary` `[LSP]`
- **[Madrid2flip](https://github.com/Aragamiz/Madrid2flip)** - Ports Xiaomi 18 rear-screen features to the MIX Flip 2 on HyperOS 4; requires the accompanying system-resource module. `FOSS` `[LSP]`
- **[MeowPower](https://github.com/Xposed-Modules-Repo/io.github.yuhj319.meowpower)** - Unlocks HyperOS Security Center controls for charging protection, power saving, background cleanup and network limits. `Proprietary` `[LSP]`
- **[MI Screen HDR Enhanced](https://github.com/TIMENEXSakura/MI-Capture-Plus)** - Keeps the HDR brightness data in Xiaomi screenshots after preview, cropping and framed exports, and flashes the root module its native patch needs. Android 14+ on ARM64. `FOSS` `[M]` `[K]` `[A]` `[LSP]`
- **[Pengeek](https://github.com/monwf/customiuizer)** - Customizes the status bar, notifications, launcher and gestures on HyperOS 4 and Android 17+. `FOSS` `[LSP]`
- **[XApps](https://github.com/Leekin2/XApps)** - Combines Google, Security and notification tweaks for HyperOS China ROMs in one module and LSPosed app. Android 15 and newer; supersedes XGoogle. `FOSS` `[M]` `[K]` `[A]` `[LSP]`
- **[XGoogle](https://github.com/Leekin2/XGoogle)** - Brings Google Assistant/Gemini power-button trigger, Circle to Search, Hey Google voice activation, Google Lens, Android Auto and GMS restriction removal to Xiaomi HyperOS 4 China ROMs via LSPosed and an optional companion root module. `FOSS` `[K]` `[LSP]`
- **[XiaoAi Plug](https://github.com/lm060719/XiaoAi-plug)** - Hooks `com.miui.voiceassist` to allow changing the AI model. `FOSS` `[LSP]`
- **[ZHITool](https://github.com/XZOWO/ZHITool)** - Back screen toolkit for the Xiaomi 17 series: cast apps to the rear display, capture it, and show notifications or real-time lyrics. `FOSS` `[LSP]`

> [!TIP]
> Check this resource for more [HyperOS Mods ↗](https://github.com/ImKKingshuk/Awesome-HyperOS)

### NothingOS

- **[NothingLayer](https://github.com/Ak1o-T/NothingLayer)** - Applies frosted glass blur across SystemUI and the launcher, with an icon generator and toggleable tweaks on Nothing OS 5. `FOSS` `[LSP]`
- **[NothingTweaks](https://github.com/RevealedSoulEven/NothingTweaks)** - Customizes the Nothing OS status bar and adds gestures such as double-tap to sleep. `FOSS` `[LSP]`

### One UI (Samsung)

- **[⭐ KnoxPatch](https://github.com/salvogiangri/KnoxPatch)** - Get Samsung apps/features working again in your rooted Galaxy device. For better experience, please also [read this ↗](https://github.com/salvogiangri/KnoxPatch?tab=readme-ov-file#knoxpatch-enhancer) . `FOSS` `[LSP]`
- **[Galaxy Settings Tools](https://github.com/OneUI-Mods/GalaxySettingsTools)** - Adds per-app audio control, battery health details and animation scale tuning to Samsung Settings and speeds up its app list and startup. Android 15+ with Vector. `FOSS` `[LSP]`
- **[One Design](https://github.com/Xposed-Modules-Repo/qyz.onedesign)** - Customizes Samsung One UI themes, system apps and regional settings on Android 16+. `Proprietary` `[LSP]`
- **[One UI X](https://github.com/SoClear/OneUIX)** - Removes restrictions and customizes the status bar, Quick Settings and native apps on Samsung's One UI. `FOSS` `[LSP]`
- **[OneLab](https://github.com/pigerzhu/OneLab)** - One UI feature extensions and foldable app adaptations for Samsung devices. `FOSS` `[LSP]`
- **[OneUI Settings Hook](https://github.com/HeheJuice/OneUI-Settings-Hook)** - Customizes One UI Settings with a redesigned software-info page, privacy masking and app clone options. Closed source, APK only; One UI 7 to 9. `Proprietary` `[LSP]`
- **[S23 Enhancer](https://github.com/FoxxoOwO/s23-ultimate)** - Unlocks gated camera, display and call-recording features and adds System UI tweaks on the Galaxy S23 Ultra (One UI 9). `FOSS` `[LSP]`
- **[S23 Ultra Tweaks](https://github.com/dtechterminal/s23-ultra-tweaks)** - Enables newer Galaxy features on the S23 Ultra (One UI 9), including AirDrop, Wi-Fi 7, a 6 GHz hotspot, battery health and call recording; runtime-only and reverted on reboot. `FOSS` `[K]`
- **[Samsung Dex Standalone Mode](https://github.com/supermarsx/magisk-samsung-dex-standalone-mode)** - Enables Samsung DeX standalone mode systemlessly. `FOSS` `[M]`
- **[Veilo](https://github.com/AurelioMo/veilo)** - Applies glass-style surfaces to the One UI 9 control centre, notifications, volume panel and Dynamic Island. `Proprietary` `[LSP]`

### Onyx

- **[OnyxTweaks](https://github.com/timschneeb/OnyxTweaks)** - Adds system UI, Android framework and Onyx Launcher tweaks on Onyx Boox e-ink devices running Android 12. `FOSS` `[LSP]`

### OriginOS (vivo)

- **[OriginHooks](https://github.com/Doctor1911/OriginHooks)** - Customizes Atomic Island, status bar, launcher, Game Cube and Chinese ROM behavior on vivo and iQOO OriginOS 5 and 6 (Android 15 and 16). `FOSS` `[LSP]`

### Oxygen OS (OnePlus)

- **[Oxygen-Customizer](https://github.com/DHD2280/Oxygen-Customizer/)** - Customizes the OxygenOS, ColorOS and realme UI interface on supported versions 13 to 16; requires root. `FOSS` `[LSP]`

### Pixel
- **[PixelInjector](https://github.com/hxreborn/pixelinjector)** - Adds configurable Pixel system UI tweaks, including notification and Quick Settings controls. `FOSS` `[LSP]`
- **[PixelSuite](https://github.com/RovianDev/PixelSuite)** - Adds app-drawer folders and grids, app renaming and icon replacement, power and volume gesture shortcuts, Pixel Studio screenshot tools and Files sorting on Pixel devices. Tested on Pixel 11 Pro with Android 17. `FOSS` `[LSP]`
- **[Public Compute Services](https://github.com/KieronQuinn/PublicComputeServices)** - Configures alternative model repositories for Google AICore downloads so local AI features work, with device-configuration selection and Now Playing features. `FOSS` `[LSP]`

### ZUI

- **[BetterZUIKey](https://github.com/CommandPrompt-Wang/BetterZUIKey)** - Overrides keyboard shortcuts on Lenovo ZUXOS devices. `FOSS` `[LSP]`
- **[Unf**k ZUI Tablet](https://github.com/Xposed-Modules-Repo/xyz.cirno.unfuckzui/)** - Adjust notification icon size, restore AOSP-style installers/permissions, enforce screen rotation persistence, and allow package querying etc. `Proprietary` `[LSP]`
- **[ZTool](https://github.com/qwqawa64/ZUX-ZTool)** - Customizes ZUXOS status bar, lock screen and Control Center, with game-mode tweaks. `FOSS` `[LSP]`
