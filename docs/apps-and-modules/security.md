---
layout: doc
title: "Security Apps & Firewalls for Root"
description: "Browse security tools for rooted Android: root firewalls, network and DNS filtering, permission auditors and modules that control app network access."
head:
  - - meta
    - name: robots
      content: index, follow
  - - meta
    - name: author
      content: Awesome Android Root
  - - meta
    - name: twitter:description
      content: "Browse security tools for rooted Android: root firewalls, network and DNS filtering, permission auditors and modules that control app network access."
---

# Security Apps & Firewalls for Root

Find Android security tools, including firewalls, access controls and system monitors. Root can also weaken security; review each tool's permissions and requirements.

> [!TIP]
> Related: [Privacy](/apps-and-modules/privacy.md) covers data-access control and spoofing;
> [Networking](/apps-and-modules/networking.md) covers VPNs, proxies and connection tools.


## Firewalls & Filtering

- **[⭐ AFWall+](https://github.com/ukanth/afwall)** - Iptables-based firewall with per-app network control. `FOSS` | [🌱](https://f-droid.org/packages/dev.ukanth.ufirewall/) | [▶️](https://play.google.com/store/apps/details?id=dev.ukanth.ufirewall)
- **[⭐ ShizuWall](https://github.com/AhmetCanArslan/ShizuWall)** - Android firewall without VPN powered by Shizuku / local ADB daemon / Root. `FOSS` | [🌱](https://f-droid.org/packages/com.arslan.shizuwall/) | [▶️](https://play.google.com/store/apps/details?id=com.arslan.shizuwall)
- **[Athena](https://github.com/Kin69/Athena)** - Material 3 firewall and ad blocker for rooted and non-rooted devices. `FOSS` | [▶️](https://play.google.com/store/apps/details?id=com.kin.athena)
- **[De1984 Firewall](https://github.com/dorumrr/de1984)** - A privacy-focused Firewall and Package Manager for Android devices. `FOSS` | [🌱](https://apt.izzysoft.de/fdroid/index/apk/io.github.dorumrr.de1984)
- **[Fyrypt](https://github.com/mirfatif/Fyrypt)** - Android firewall with UID + PID rules, dnscrypt-proxy management, and per-app live network monitoring. `Proprietary`
- **[Net Switch](https://github.com/Rem01Gaming/net-switch)** - Blocks selected apps from accessing the internet. `FOSS` `[M]` `[A]`
- **[NetGuard](https://github.com/M66B/NetGuard)** - Controls internet access per app and address over Wi-Fi and mobile data without root. `FOSS`
- **[PCAPdroid](https://github.com/emanuele-f/PCAPdroid#pcapdroid)** - Lets you track, analyze and block the connections made by the other apps in your device. `FOSS` | [🌱](https://f-droid.org/packages/com.emanuelef.remote_capture) | [▶️](https://play.google.com/store/apps/details?id=com.emanuelef.remote_capture)

## Security Tools

> [!NOTE]
> **FLAG_SECURE** is a window-level security flag in Android that **prevents the window's content from appearing in screenshots** or being captured during screen recordings.

- **[⭐ Enable Screenshot](https://github.com/LSPosed/DisableFlagSecure)** - Enables screenshots in restricted apps and disables screenshot detection on Android 14+ and screen-recording detection on Android 15+. `FOSS` `[LSP]`
- **[⭐ Move Certificate](https://github.com/ys1231/MoveCertificate)** - Moves user certificates into the system trust store on Android 7 to 16. `FOSS` `[M]` `[K]` `[A]`
- **[ADB-Disabler](https://github.com/Shuos118/ADB-Disabler)** - Disables Developer options, USB debugging and OEM unlocking at boot, with a WebUI and an action button to reapply the protections. `FOSS` `[M]` `[K]` `[A]`
- **[AlternativeUnlockXposed](https://github.com/leohearts/AlternativeUnlockXposed)** - Unlocks your Android phone with an alternative PIN. `FOSS` `[LSP]`
- **[Always Trust User Certificates](https://github.com/NVISOsecurity/AlwaysTrustUserCerts)** - Copies installed user CA certificates into the system trust store so all apps trust them. Changes device-wide trust; Android 7 to 16. `Proprietary` `[M]` `[K]`
- **[Android-FlagSecure-Disabler](https://github.com/BlassGO/Android-FlagSecure-Disabler)** - Disables secure-window and screenshot-observer restrictions, with a DRM compatibility workaround. `FOSS` `[M]` `[K]`
- **[Anti SafetyCore](https://github.com/Astoritin/AntiSafetyCore)** - Blocks Google from quietly installing Android System SafetyCore and Android System Key Verifier by holding the package names with differently signed placeholder apps. `FOSS` `[M]` `[K]` `[A]`
- **[Biometric App Lock](https://github.com/hxreborn/biometric-app-lock)** - Locks apps you choose behind fingerprint or face unlock. `FOSS` `[LSP]`
- **[Biometric Bypass Module](https://github.com/hxreborn/biometric-bypass)** - Fast-forwards face unlock by skipping the biometric confirmation step in System UI on Android 10+. `FOSS` `[LSP]` | [🌱](https://f-droid.org/packages/eu.rafareborn.biometricbypass)
- **[CaptureSposed](https://github.com/99keshav99/CaptureSposed)** - Disables the screenshot detection API on Android 14. `FOSS` `[LSP]`
- **[Cert-Fixer](https://github.com/pwnlogs/cert-fixer)** - Installs custom CA certificates to Android's system certificate store. `FOSS` `[M]`
- **[CertBridge](https://github.com/Eikeitsu/CertBridge)** - Merges Reqable, ProxyPin and custom PEM certificates into the Android system trust store without rewriting the system partition, with a WebUI, hot mount and automatic APEX Conscrypt injection on Android 14+. Android 7-16. `FOSS` `[M]` `[K]` `[A]`
- **[Custom Certificate Authorities](https://github.com/Magisk-Modules-Alt-Repo/custom-certificate-authorities)** - Moves user-installed certificate authorities into the system trust store, making them trusted by all apps. `FOSS` `[M]`
- **[Custom Certificates](https://github.com/YujiaCheng1996/custom-certificates)** - Adds custom certificates to the system trust store. `FOSS` `[M]` `[K]`
- **[Custos](https://github.com/E1DIGITALPF/Custos)** - Keeps USB on charging only and shuts ADB down on rooted phones, and adds a panic mode started by pressing volume down 5 times. Requires root with Magisk; prototype tested on Android 13. `FOSS`
- **[deadhand](https://github.com/VD171/deadhand)** - Wipes the device with a crypto-shred and factory reset when Volume Down and Volume Up are held together; ships disarmed and in dry-run mode. `FOSS` `[M]` `[K]` `[A]`
- **[FacePass](https://github.com/axiom-fn/FacePass)** - Lets selected apps authenticate with ColorOS 17 face unlock. `Proprietary` `[LSP]`
- **[Flag Secure Patcher](https://github.com/j-hc/FlagSecurePatcher)** - Patches services jars on-device to disable screenshot restrictions and listeners. `FOSS` `[M]`
- **[FLAG_SECURE-next](https://github.com/Dev97633/FLAG_SECURE-next)** - Disables FLAG_SECURE globally, allowing secure windows to be screenshotted and recorded. `FOSS` `[LSP]`
- **[FreeUnlock](https://github.com/TheWhiteDog9487/FreeUnlock)** - Disables Android's 72-hour requirement to unlock with a password. Weakens screen-lock security; state resets on reboot. `FOSS` `[LSP]`
- **[Honeypot Detector](https://github.com/mingzun09/Honeypot-Detector)** - Detects sandboxed or emulated environments with 52 offline honeypot probes and hardware attestation checks. `FOSS`
- **[ih8SecureLock](https://github.com/j-hc/ih8SecureLock)** - Prevents apps from blocking or detecting screenshots using Zygisk. `FOSS` `[M]` `[K]`
- **[Just Trust Me Pro](https://github.com/hang666/JustTrustMePro)** - Disables SSL certificate checking for the purposes of auditing an app with cert pinning. `FOSS` `[LSP]`
- **[MTK Keybox Extractor](https://github.com/faisal313/keybox-extractor-mtk)** - Dumps MediaTek partitions over ADB and extracts the Android attestation keybox from them; needs an unlocked bootloader and root. `Proprietary`
- **[NoShot Zygisk](https://github.com/LyraVoid/NoShot)** - Removes FLAG_SECURE capture restrictions for selected apps using Zygisk. `FOSS` `[M]` `[K]` `[A]`
- **[OneShot Extended](https://github.com/chkndrp/OneShot-Extended)** - Performs various WPS attacks without the requirement of monitor mode. `FOSS`
- **[PinGuard](https://github.com/khiqwq/PinGuard/blob/main/README_EN.md)** - Requires a fingerprint or password to unpin screen-pinned apps. `FOSS` `[LSP]`
- **[RKNHardering](https://github.com/xtclovver/RKNHardering)** - Detects VPN and proxy use on the device. `FOSS` | [🌱](https://f-droid.org/packages/com.notcvnt.rknhardering/)
- **[SafetyCore Placeholder](https://github.com/daboynb/Safetycore-placeholder)** - Placeholder APK that keeps Google SafetyCore from being installed or updated again, thanks to a signature mismatch. `FOSS`
- **[Simple Flag Secure](https://github.com/ShivamXD6/Simple-Flag-Secure)** - Disables FLAG_SECURE to allow screenshots and screen recordings in restricted apps, and can block screenshots system-wide with a toggleable privacy mode. `Proprietary` `[M]` `[K]` `[A]` `[LSP]`
- **[Smali Patcher Reborn](https://github.com/saadnahid7/SmaliPatcherReborn)** - Patches services.jar on the device to hide the mock-location flag, allow screenshots in secure windows and more on Android 10-17. `FOSS` `[M]` `[K]` `[A]`
- **[SSL Killer](https://github.com/Xposed-Modules-Repo/com.simo.ssl.killer)** - Bypasses SSL certificate pinning in supported apps. `Proprietary` `[LSP]`
- **[StrykerOSS](https://github.com/zalexdev/strykerapp)** - Bundles a curated set of network, wireless and web security tools into a single rooted-Android application for penetration testing. `FOSS`
- **[TapDucky](https://github.com/iodn/tap-ducky)** - Runs DuckyScript on rooted Android devices with USB gadget support. `FOSS`  | [🌱](https://f-droid.org/en/packages/org.kaijinlab.tap_ducky/)
- **[TrustAnyCert](https://github.com/gorkemgun/TrustAnyCert)** - Installs CA certificates into the system trust store from a WebUI, including an APEX bypass on Android 14 and newer. Changes trust for all apps. `FOSS` `[M]` `[K]` `[A]`
- **[VD-Infos](https://github.com/VD171/VD-Infos)** - Shows the device fingerprint, attestation, and root, tamper and hook detection signals that apps can read. `FOSS` `[M]` `[K]` `[A]`
- **[Void](https://github.com/void-eth/void)** - Bypasses Flutter TLS, SSL pinning and PairIP checks and hides VPN and developer mode for selected apps. Android 8+ with LSPosed or Vector. Repository has no license file. `Proprietary` `[LSP]`
- **[WPAForge](https://github.com/wlmosv-png/wpaforge)** - Wi-Fi audit tool for rooted Android that builds candidates from the target SSID and hints and verifies each one with a real association, plus WPS PIN and split-halving attacks, LAN recon and offline `.cap`/`.hc22000` checks. `FOSS`
- **[Zygisk Cacerts](https://github.com/vvb2060/zygisk_cacerts)** - Replaces the local root certificate store with the AOSP CA certificate list. `Proprietary` `[M]` `[K]`
