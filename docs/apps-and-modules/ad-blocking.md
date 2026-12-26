---
layout: doc
title: Best Ad Blockers for Rooted Android
description: "Browse ad blocking tools for rooted Android: hosts-based blockers, DNS filtering, Pi-hole and AdAway style modules, trackers and anti-telemetry utilities."
head:
  - - meta
    - name: robots
      content: index, follow
  - - meta
    - name: author
      content: Awesome Android Root
  - - meta
    - name: twitter:description
      content: "Browse ad blocking tools for rooted Android: hosts-based blockers, DNS filtering, Pi-hole and AdAway style modules, trackers and anti-telemetry utilities."
---

# Best Ad Blockers for Rooted Android

Find Android ad blockers, DNS filters and hosts-file tools, including apps and root modules. Check each entry for device and framework requirements.

> [!TIP]
> Use the [complete Android ad-blocking tutorial](/general-guides/android-adblocking.md) for setup and
> troubleshooting. The sections below separate hosts-based blockers from DNS/network filters; see
> [firewall tools](security.md#firewalls-filtering) for per-app filtering.


## Ad & Tracker Blocking

- **[⭐ Bindhosts](https://github.com/bindhosts/bindhosts)** - Provides a self-updating systemless hosts file for ad blocking. `FOSS` `[M]` `[K]` `[A]`
- **[AdAway](https://github.com/AdAway/AdAway)** - Blocks ads using a hosts file with root or a local VPN without root. `FOSS` | [🌱](https://f-droid.org/packages/org.adaway)
- **[AdAway Helper](https://github.com/DEMONNICA/AdAway-Helper)** - Mounts a hosts file so AdAway can work on KernelSU and its variants. `FOSS` `[M]` `[K]` `[A]`
- **[ADBlocker](https://github.com/lihenggui/ADBlocker)** - Blocks ads and trackers in chosen apps using EasyList, uBlock Origin and AdGuard-compatible filter lists. Uses root filtering or a local VPN; an optional LSPosed hook covers certificate-pinned apps. `FOSS` `[M]` `[K]` `[A]` `[LSP]`
- **[AdClose](https://github.com/Xposed-Modules-Repo/com.close.hook.ads/)** - Blocks ads by intercepting ad SDK loading and advertising requests in apps. `Proprietary` `[LSP]`
- **[AdGuard](https://adguard.com/en/adguard-android/overview.html)** - Blocks ads and trackers on Android. `Proprietary`
- **[Ads Kill](https://github.com/Shuoh118/Ads-kill)** - Removes splash screens and in-app ads in scoped Android apps by hooking common ad SDKs and ad views. `FOSS` `[LSP]`
- **[BlockAds](https://github.com/pass-with-high-score/blockads-android)** - System‑wide ad, tracker, & malware filtering, custom blocklists, per‑app controls etc. `FOSS` | [🌱](https://f-droid.org/packages/app.pwhs.blockads)
- **[BlockAds Module](https://github.com/pantsufan/BlockAds)** - Blocks ads in Android apps using hosts files. `FOSS` `[M]`
- **[Blokada](https://blokada.org/)** - Blocks ads using a local VPN. `Proprietary`
- **[Cubic-AdBlock](https://github.com/Vaz15k/Cubic-AdBlock)** - Blocks ads using a hosts file. `FOSS` `[M]`
- **[Discover Ads Filter](https://github.com/hxreborn/discover-ads-filter)** - Hides sponsored cards and ads from the Google Discover feed in the Pixel Launcher -1 screen and inside the Google app itself. `FOSS` `[LSP]`
- **[F*ck AD](https://github.com/hujiayucc/Fuck-AD)** - Blocks ads in supported Android apps. `FOSS` `[LSP]`
- **[IHateAds](https://github.com/ash-iir/ihateads)** - Blocks ads system-wide with DNS and HTTPS filtering, per-app firewall and WireGuard proxy. `FOSS` `[M]` `[K]` `[A]`
- **[Magical Protection](https://github.com/programminghoch10/MagicalProtection)** - Blocks ads using a systemless hosts file. `FOSS` `[M]`
- **[Magisk Ad Blocking Module](https://github.com/pantsufan/Magisk-Ad-Blocking-Module)** - Blocks ads using a systemless hosts file. `FOSS` `[M]`
- **[Marketing Notification Blocker](https://github.com/lm060719/io.mo.mnblocker)** - Blocks marketing and spam push notifications. `FOSS` `[LSP]`
- **[Re-Malwack](https://github.com/ZG089/Re-Malwack)** - Blocks ads, malware and trackers using a configurable hosts file. `FOSS` `[M]` `[A]`
- **[ReMinMinGuard](https://github.com/Pratyush-M/ReMinMinGuard)** - Blocks in-app ads by hooking ad SDK methods, with per-app auto, blacklist and whitelist modes and optional WebView URL filtering. `FOSS` `[M]` `[K]` `[A]` `[LSP]`
- **[StevenBlock](https://github.com/mikropsoft/StevenBlock)** - Blocks ads, trackers and malware using a systemless hosts file and configurable blocklists. `FOSS` `[M]` `[A]`
- **[Systemless Hosts for KernelSU](https://github.com/symbuzzer/systemless-hosts-KernelSU-module)** - Provides the systemless hosts file that AdAway and similar blockers need on KernelSU and APatch. `FOSS` `[K]` `[A]`

## DNS & Network Filtering

- **[AD Killer by NFQUEUE](https://github.com/fengwenhua/AD_Killer_By_NFQUEUE)** - Blocks ads and trackers at the packet level through an NFQUEUE daemon, with per-app scope, custom rules and a WebUI; does not occupy the VPN slot. `FOSS` `[M]` `[K]` `[A]`
- **[AdBlock Pro](https://github.com/Ccmra404/AdBlock-Pro)** - Local DNS ad blocker powered by AdGuard Home with a Material 3 WebUI, per-app exclusion, VPN/TUN automatic bypass, domain observation and optional AI-assisted domain analysis. `FOSS` `[M]` `[K]` `[A]`
- **[AdGuardHome for Root](https://github.com/twoone-3/AdGuardHomeForRoot/blob/main/README_en.md#adguardhome-for-root)** - Runs AdGuard Home as a local DNS server to filter ads, trackers and malware. `FOSS` `[M]` `[A]`
- **[DNS Toggle](https://github.com/ELowry/DNSToggle)** - Toggles Private DNS through the Quick Settings panel. `FOSS`
- **[ForceDNS Cloudflare](https://github.com/LuferOS/forcedns_Magisk-kernelsu)** - Forces all standard DNS traffic (port 53) to use 1.1.1.1 via iptables. Overrides network DNS. `FOSS` `[M]` `[K]`
- **[Hostman](https://github.com/LinZong/Hostman)** - Edits the `/etc/hosts` file through Shizuku in root mode. `FOSS`
- **[Hosts Manager Lite](https://play.google.com/store/apps/details?id=awais.hostsmanager.lite)** - Edits the system hosts file. `Proprietary`
- **[personalDNSfilter](https://github.com/IngoZenz/personaldnsfilter)** - Filters ads, malware and tracking domains with a local DNS proxy supporting DoH and DoT. `FOSS` | [🌱](https://f-droid.org/packages/dnsfilter.android/)
- **[Pi-hole-for-Android](https://github.com/DesktopECHO/Pi-hole-for-Android)** - Pi-hole/Unbound Raspbian APK installer for Android 5.0+ devices. `FOSS`
