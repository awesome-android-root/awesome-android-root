---
layout: doc
title: Privacy Apps for Rooted Android
description: Browse privacy tools for rooted Android, including app isolation, device ID and GPS location spoofing, trackers and permissions that restrict app data access.
head:
  - - meta
    - name: robots
      content: index, follow
  - - meta
    - name: author
      content: Awesome Android Root
  - - meta
    - name: twitter:description
      content: Browse privacy tools for rooted Android, including app isolation, device ID and GPS location spoofing, trackers and permissions that restrict app data access.
---

# Privacy Apps for Rooted Android

Find Android privacy tools for access control, tracking protection, app isolation, and device or location spoofing. Some require root or a specific framework.

> [!TIP]
> Related: [Security](/apps-and-modules/security.md) tools and [Ad Blocking](/apps-and-modules/ad-blocking.md)
> stop trackers at the network level. See the [Glossary](/apps-and-modules/#glossary) for badge meanings.


## App Isolation

- **[App Clone](https://github.com/doccstat/appclone)** - Runs more copies of an app than Android's built-in app cloning allows, and lists, opens, freezes or removes each copy. Android 13+. `FOSS` `[LSP]`
- **[Insular](https://gitlab.com/secure-system/Insular)** - Isolates apps in a work profile using an Island fork. `FOSS` | [🌱](https://f-droid.org/packages/com.oasisfeng.island.fdroid)
- **[Shelter](https://gitea.angry.im/PeterCxy/Shelter)** - Isolate and clone apps in a work profile. `FOSS` | [🌱](https://f-droid.org/app/net.typeblog.shelter)
- **[TargetedHide](https://github.com/VisionR1/TargetedHide)** - Hides selected files, folders and packages from specific apps. `FOSS` `[LSP]`

## Device ID & Spoofing

- **[Device Changer](https://deviceschanger.org)** - Configures device identifiers, build fingerprint, and OS properties per app via Zygisk for QA and compatibility testing. `Proprietary` `[M]`
- **[Device Faker](https://github.com/Seyud/device_faker/)** - Spoofs device models separately for different apps using Zygisk. `FOSS` `[M]` `[K]`
- **[DeviceID/SSAID Changer](https://github.com/sidex15/deviceidchanger)** - Changes SSAID and device ID through a WebUI. `FOSS` `[M]` `[K]`
- **[DeviceSpoofLab](https://github.com/yubunus/DeviceSpoofLab-Magisk)** - Spoofs device identifiers and per-app Android ID through a configurable persona with a WebUI. Disable before updates; soft reboots may retain spoofed values. `FOSS` `[M]` `[K]` `[A]`
- **[DeviceSpoofLab-Hooks](https://github.com/yubunus/DeviceSpoofLab-Hooks)** - Spoofs device identifiers, build properties, telephony, network, locale and WebView surfaces inside scoped app processes. `FOSS` `[LSP]`
- **[DoppId](https://github.com/andrielc/doppid)** - Gives selected apps their own `android_id`, advertising ID, app set ID and Widevine device ID, at the settings file and Binder level, while every other app keeps the real values. `FOSS` `[M]` `[K]`
- **[Geergit](https://github.com/pyshivam/geergit-discussion)** - Changes device identifiers visible to apps. `Proprietary` `[LSP]`
- **[Hide My Device](https://github.com/Xposed-Modules-Repo/io.github.imkamaran.hidemydevice)** - Spoofs device, Wi-Fi, SIM and advertising identifiers for selected apps on Android 8.1+. `FOSS` `[LSP]`
- **[HideMyAndroid](https://github.com/Xposed-Modules-Repo/com.wowsoftware.hidemyandroid/)** - Provides profile isolation and device spoofing. `Proprietary` `[LSP]`
- **[MAC Editor for Android](https://github.com/jqssun/android-mac-editor)** - Changes the Wi-Fi MAC address on Android. `FOSS` `[LSP]`
- **[MACsposed](https://github.com/DavidBerdik/MACsposed)** - Adds support for MAC Address spoofing to Android 12 through 15. `Proprietary` `[LSP]`
- **[Mantle](https://github.com/get-mantle/Mantle)** - Masks hardware IDs, advertising IDs, build properties, carrier and SIM data, Wi-Fi and Bluetooth MAC addresses, and location per app. `Proprietary` `[LSP]`
- **[Mantle Verify](https://github.com/get-mantle/Mantle-Verify)** - Companion diagnostics app that shows the device, network and account identifiers regular apps can read, and confirms which spoofed values are active. `Proprietary`
- **[Opusetta](https://github.com/ShintoKosei/Opusetta)** - Spoofs region and environment signals per app, including SIM, timezone, language, location, device model, Android ID and Wi-Fi data. `FOSS` `[LSP]`
- **[Privacy Kit](https://github.com/Xposed-Modules-Repo/com.sal.privacykit)** - Per-app Android identifier spoofing for LSPosed. `Proprietary` `[LSP]`
- **[Privacy Kit Lite](https://github.com/Mohithash/privacy-kit-lite)** - Local-only per-app Android identifier spoofing with configurable LSPosed runtime hooks. `FOSS` `[LSP]` | [🌱](https://f-droid.org/en/packages/com.sal.privacykit.lite/)
- **[SpoofMyDevice](https://github.com/BuSung-dev/SpoofMyDevice)** - Builds, saves and applies spoofed Android device profiles to selected apps. `FOSS` `[LSP]`
- **[SSAID (Android ID Modifier)](https://github.com/HSSkyBoy/AndroidIDChange)** - Views, changes and backs up Android SSAIDs. `FOSS`
- **[Telephony Spoofer](https://github.com/BrianWalczak/TelephonySpoofer)** - Spoofs cellular information, including eSIM compatibility. `FOSS` `[LSP]`
- **[VirtualRegion](https://github.com/Xposed-Modules-Repo/io.github.zhou6514ctrl.virtualregion)** - Feeds apps a fake location, Wi-Fi, cell tower, Bluetooth, SIM, language and timezone setup, per app or system-wide, with saved setups and recorded routes. Not permitted for use in China. `Proprietary` `[LSP]`
- **[YumyHook](https://github.com/Xposed-Modules-Repo/com.yumito.yumyhook)** - System-level device spoofing with anti-detection: fake build properties, SIM data, identifiers and location per app. `Proprietary` `[LSP]`

## Location & GPS

- **[AnyDoor](https://github.com/zhaoyuxiangyyds-lab/AnyDoor)** - GPS spoofing by hooking the system location service, hides Wi-Fi, cell and GNSS leaks, with map picker. `FOSS` `[LSP]`
- **[AnyWhere](https://github.com/cxOrz/AnyWhere)** - Simulates location for testing location-based apps. `FOSS` `[LSP]`
- **[Fake GPS](https://github.com/Xposed-Modules-Repo/io.github.mwarevn.fakegps)** - Spoofs GPS system-wide or per app, with route simulation, a joystick, track recording and replay, scheduled actions and sensor and network side-channel hiding. `Proprietary` `[LSP]`
- **[Hide Mock Location](https://github.com/auag0/HideMockLocation)** - Hides mock-location settings from apps. `FOSS` `[LSP]`
- **[HLocation](https://github.com/sparr-sherrya/hlocation-release)** - Location spoofing framework that synchronizes fake GPS and related environment signals across system and app processes for more consistent location virtualization. `FOSS` `[LSP]`
- **[Latebris](https://github.com/ianlyoo/latebris)** - Plays back a saved GPS position, Wi-Fi scan and LTE cell list together for testing location-dependent apps, scoped to chosen apps through LSPosed with the mock flag cleared. Android 12+. `FOSS` `[LSP]`
- **[Location Indicator Whitelist](https://github.com/gilbsgilbs/IndicatorsWhitelist)** - Hides the location indicator for selected apps on Android 12+. `FOSS` `[LSP]`
- **[Location Joystick](https://github.com/fzer0x/LocationJoystick)** - Spoofs location in real time using an on-screen joystick. `Proprietary` `[LSP]`
- **[LocationMax](https://github.com/Xposed-Modules-Repo/com.huaMax)** - Simulates location on rooted Android devices. `Proprietary` `[LSP]`
- **[xPoint](https://github.com/hazbu/xPoint)** - Hooks `android.location.Location` and the Geocoder API to feed spoofed coordinates to scoped apps, persisting them across reboots through a content provider. Android 8.0+. `FOSS` `[LSP]`
- **[XposedFakeLocation](https://github.com/noobexon1/XposedFakeLocation)** - Allows you to spoof your device's location globally or for specific apps without using "mock location" from the developer options. `FOSS` `[LSP]`

## Privacy Tools

- **[⭐ Amarok](https://github.com/deltazefiro/Amarok-Hider)** - Hides selected files and apps. `FOSS` | [🌱](https://f-droid.org/zh_Hans/packages/deltazero.amarok.foss/)
- **[Big Brother](https://github.com/lihenggui/bigbrother)** - Records which apps read shared files, query device identifiers or use sensitive permissions, and can isolate selected apps with separate storage and network controls. `FOSS` `[M]` `[K]` `[A]` `[LSP]`
- **[ClipBait](https://github.com/pgntgz/ClipBait)** - Intercepts clipboard reads in `system_server` and answers them with decoy text or blocks them, while the active input method's own paste still works. Android 10 to 17. `FOSS` `[LSP]`
- **[Do Not Try Accessibility Reborn](https://github.com/zjz-Beiming/DoNotTryAccessibility-Reborn)** - Prevents blacklisted apps from seeing enabled accessibility services, with optional hiding of the installed service list and hot-reloading config. `FOSS` `[LSP]`
- **[Doppel](https://github.com/akano12/Doppel)** - Hands apps fake device IDs, location, contacts and other data instead of blocking the request, so they keep working, and lists each call with the real and fake value. Continues XPrivacyLua. Android 8.1+. `FOSS` `[LSP]`
- **[DotFilter](https://github.com/hddq/dotfilter)** - Allows you to selectively hide status-bar location, camera and microphone privacy indicators per app. `FOSS` `[LSP]`
- **[DuckUSB](https://github.com/Bouteillepleine/DuckUSB)** - Makes apps read USB debugging, wireless debugging and Developer Options as OFF while they stay enabled. `FOSS` `[M]` `[K]` `[LSP]`
- **[FuseFixer](https://github.com/5ec1cff/FuseFixer)** - Hooks the MediaProvider Fuse Daemon to stop apps probing package existence through `Android/data` directory quirks (Unicode casefold tricks). `FOSS` `[LSP]`
- **[FuseHide](https://github.com/XiaoTong6666/FuseHide)** - Hides chosen storage paths from MediaProvider on Android 12+ at runtime, and debugs/fixes `Android/data` Unicode casefold scenarios; also available as a standalone Zygisk module. `FOSS` `[M]` `[K]` `[LSP]`
- **[Ghost Mode](https://github.com/Foxlape/GhostMode)** - Makes incoming calls unavailable while keeping mobile data active. `FOSS`
- **[GreenDotHide](https://github.com/Dorian399/GreenDotHide)** - Hides the green dot indicating sensitive permission use. Works only on MIUI/HyperOS. `FOSS` `[LSP]`
- **[HFW](https://github.com/evyrx/HFW)** - Renames apps, changes their icons and hides them from the launcher, share sheet and notifications per profile. Does not hide apps from other apps. `FOSS` `[LSP]`
- **[Hide App from Recent](https://github.com/Young-Lord/hideRecent)** - Hides selected apps from the recent tasks list. `FOSS` `[LSP]`
- **[HyperOS Privacy Wizard](https://github.com/Unlimitedcuriousity/HyperOS-Privacy-Wizard)** - Guides rooted Xiaomi, Redmi and POCO devices offline through disabling Xiaomi telemetry across user 0 and dual-app profiles, configuring AFWall+ and in-memory bind-mounted hosts, and applying privacy settings with snapshot-based rollback. `FOSS`
- **[IAmNotADeveloper](https://github.com/xfqwdsj/IAmNotADeveloper)** - Hides the status of Android developer settings from apps. `FOSS` `[LSP]`
- **[microG Installer Revived Again](https://github.com/spacealtctrl/microg_installer_revived_again)** - Installs microG components and MapsV1 as privileged system apps. `FOSS` `[M]` `[K]`
- **[MicroGPlus](https://bitgapps.io/extra)** - Installs microG services and related apps. `Proprietary` `[M]` `[K]`
- **[MIUI Blank Pass Ultra](https://github.com/digua-sweetpotato-527921/miui-blank-pass-ultra)** - Returns empty data for selected app permissions while reporting them as granted; some access paths remain unblocked. `Proprietary` `[LSP]`
- **[Oplus16 Hide Zoom Window](https://github.com/jhl337/Oplus16_HideZoomWindow)** - Hides small windows from screenshots and screen recordings (designed for ColorOS 16). `FOSS` `[LSP]`
- **[PrivacyFlip](https://github.com/dorumrr/privacyflip)** - Automatically disables/enables Wi-Fi, Bluetooth, mobile data, location services, NFC, and even camera/microphone sensors based on lock/unlock state. `FOSS` | [🌱](https://f-droid.org/packages/io.github.dorumrr.privacyflip/)
- **[ScreenshotFaker](https://github.com/Huai-Tian/ScreenshotFaker)** - Protects on-screen content from being captured in screenshots, recordings and screen sharing, with anti-detection features. `FOSS` `[LSP]`
- **[Stop Services](https://github.com/LeanxModulostk/Stop_Service)** - Stops a configurable list of logging and telemetry services at boot; its default list also includes thermal services. `Proprietary` `[M]` `[K]`
- **[Tarnhelm](https://github.com/lz233/Tarnhelm)** - Cleans tracking parameters from shared links. `FOSS` `[LSP]`
- **[Transparent Screenshot](https://github.com/Dszsu/Transparent_screenshot)** - Hides app windows from screenshots, recordings and screen casting. `FOSS` `[LSP]`
- **[Turn Off Sensors](https://github.com/AdalynAstatine/TurnOffSensors-Magisk)** - Disables device sensors on startup via the sensor_privacy service on Android. `FOSS` `[M]`
- **[VirtualNet](https://github.com/saadnahid7/VirtualNet)** - Controls whether each app sees Wi-Fi, mobile data or both. `FOSS` `[LSP]`

> [!WARNING]
> Do not install **Fake Location** (`com.lerist.fakelocation` / `dev.lerist.fakelocation`) versions 1.3.1.6 to 1.5.2 with root access. A [public security disclosure](https://github.com/tyldx/fakelocation-rce-disclosure) documents undocumented server-controlled command execution (CWE-912) that can invoke `su` as root, including at startup. Prefer open-source alternatives listed above.
