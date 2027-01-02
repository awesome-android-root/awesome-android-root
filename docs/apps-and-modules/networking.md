---
layout: doc
title: "VPN, Proxy & Network Mods for Root"
description: Browse VPN, proxy and DNS modules, network tools, Wi-Fi and Bluetooth utilities, NFC and mobile data tweaks for rooted Android network control.
head:
  - - meta
    - name: robots
      content: index, follow
  - - meta
    - name: author
      content: Awesome Android Root
  - - meta
    - name: twitter:description
      content: Browse VPN, proxy and DNS modules, network tools, Wi-Fi and Bluetooth utilities, NFC and mobile data tweaks for rooted Android network control.
---

# VPN, Proxy & Network Mods for Root

Find Android VPN and proxy modules, network diagnostics, Wi-Fi and mobile-data tools, and Bluetooth and NFC utilities.

> [!TIP]
> Related: [Ad Blocking](/apps-and-modules/ad-blocking.md) covers DNS-level filtering;
> [Security](/apps-and-modules/security.md) covers per-app firewalls.


## Bluetooth & NFC

- **[KonamikU](https://github.com/Ra1nify/KonamikU)** - Reads, saves and emulates FeliCa cards on devices with NFC-F and HCE-F support. `FOSS` `[LSP]`
- **[MiConnectFilter](https://github.com/Wang2035/MiConnectFilter)** - Filters Xiaomi earbuds fast-pair popups using an allowlist on HyperOS. `Proprietary` `[LSP]`
- **[NFC Card Emulator Pro (Root)](https://play.google.com/store/apps/details?id=com.yuanwofei.cardemulator.pro)** - NFC card emulator for access cards, elevator cards, meal cards, school cards, library cards, and other IC cards. `Proprietary`
- **[NFCGate](https://github.com/nfcgate/nfcgate)** - Captures, analyzes and modifies NFC traffic. `FOSS` `[LSP]` | [🌱](https://f-droid.org/packages/de.tu_darmstadt.seemoo.nfcgate/)
- **[onHit](https://github.com/0penPublic/onHit)** - Triggers NFC events without a physical tag. `FOSS` `[LSP]`

## Network Tools

- **[HttpSapsan](https://github.com/flesh91/httpsapsan)** - Captures, decrypts, edits and mocks the HTTP(S) requests of selected apps on the device. Works without root; root adds its certificate to the system store so more apps can be decrypted. `FOSS`
- **[MagicNet](https://github.com/LIghtJUNction/MagicNet#english-summary)** - Enforces device-side network rules below the app layer rather than relying on apps to respect proxy settings. `FOSS` `[M]` `[K]` `[A]`
- **[MultiRoute](https://github.com/Linoleic/MultiRoute)** - Routes selected apps through individual Wi-Fi, cellular or Ethernet connections using root. `FOSS` `[LSP]`
- **[Netcut](https://github.com/rajnishsubedi0/Netcut)** - Cuts internet access for other devices on the local network through ARP spoofing, with ban, unban, protect and save lists. Requires root; use only on networks you own or are authorized to test. `FOSS`
- **[NetManager](https://github.com/DottoXD/NetManager)** - Displays cellular and cell-tower data and logs drive tests for export, with Shizuku for some network details. `FOSS` | [🌱](https://f-droid.org/packages/pw.dotto.netmanager.foss/)
- **[Network Scanner](https://github.com/usamaiqb/network-scanner)** - Discovers local-network devices, open ports and device types; Shizuku or root optionally adds MAC addresses. `FOSS` | [🌱](https://f-droid.org/packages/com.networkscanner.app/) | [▶️](https://play.google.com/store/apps/details?id=com.networkscanner.app)
- **[Network Utilities](https://play.google.com/store/apps/details?id=com.myprog.netutils)** - Provides network diagnostic tools. `Proprietary`
- **[TCP Optimiser Module](https://github.com/fatalcoder524/TCP_Optimiser_Module)** - Changes TCP congestion algorithms based on the active connection. `FOSS` `[M]` `[K]` `[A]`
- **[VD-dropbear](https://github.com/VD171/VD-dropbear)** - Runs a configurable Dropbear SSH server on the phone from a WebUI, with sftp-server, scp and rsync bundled. `FOSS` `[M]` `[K]` `[A]`

## VPN & Proxy

- **[Android USB Gateway](https://github.com/shao-ye/android-usb-gateway)** - Turns a spare rooted Android 9 to 15 phone into a transparent proxy and anti-DNS-pollution gateway over USB, hotspot or mobile data using sing-box and Xray, without occupying Android's VPN slot. Source-available under the non-commercial MITNC-1.0 license. `Proprietary` `[M]` `[K]` `[A]`
- **[android-ai-gateway](https://github.com/dev-nagisa/android-ai-gateway)** - Runs Tailscale and the New API gateway on a rooted arm64 phone so other tailnet devices can access intranet AI models through one OpenAI-compatible address. Requires Magisk. Source-available under a non-commercial license. `Proprietary` `[M]`
- **[AsteriskBOX](https://github.com/Asterisk4Magisk/AsteriskBOX)** - Runs sing-box with VPN and root-based traffic-routing options. `FOSS`
- **[AsteriskMETA](https://github.com/Asterisk4Magisk/AsteriskMETA)** - Runs Mihomo with VPN and root-based traffic-routing options. `FOSS`
- **[AsteriskNG](https://github.com/Asterisk4Magisk/AsteriskNG)** - Runs Xray with VPN and root-based traffic-routing options. `FOSS`
- **[Aurora](https://github.com/Tkocean/Aurora)** - Deploys sing-box and Mihomo proxy services on rooted Android. `FOSS` `[M]` `[K]` `[A]`
- **[Box for Root](https://github.com/taamarin/box_for_magisk)** - Configures a transparent proxy on rooted Android devices using tools including Clash, sing-box, V2Ray, Hysteria and Xray. `FOSS` `[M]` `[K]` `[A]`
- **[Box4Magisk / KernelSU / APatch](https://github.com/CHIZI-0618/box4magisk)** - Deploys proxy cores including Clash, Mihomo, sing-box, V2Ray, Xray and Hysteria. `FOSS` `[M]` `[K]` `[A]`
- **[FlClash](https://github.com/concord-net/FlClash)** - Provides a multi-platform proxy client based on Clash Meta. `FOSS`
- **[Github-direct](https://github.com/FxxkLocation/Github-direct)** - Per-app connectivity module combining pollution-resistant DNS, verified endpoint candidates and transparent TCP/TLS relaying over IPv4 and IPv6, with fail-open rollback and a VPN backend for devices without root. GitHub is the validated profile; Google, YouTube, Discord and OpenAI routing stays experimental and off by default. `FOSS` `[M]` `[K]` `[LSP]`
- **[Happwner](https://github.com/Omegaplexx/Happwner)** - Decrypts and exports Happ proxy subscriptions for use in other VPN clients. `FOSS` `[LSP]`
- **[KernelSU-Tailscaled](https://github.com/WayneShao/KernelSU-Tailscaled)** - Runs the official Tailscale daemon as a KernelSU module with a local WebUI and lifecycle controls, without occupying Android's VPN slot. `FOSS` `[K]`
- **[Magic V2Ray](https://github.com/vincentng295/Magic_V2Ray)** - Proxy client and root module that routes traffic through Xray-core, with a Web UI for subscriptions and hotspot sharing. `FOSS` `[M]` `[K]` `[A]`
- **[Magisk NetBird](https://github.com/ahsaboy/magisk-netbird)** - Runs the official NetBird mesh-VPN daemon as a root module, with optional DNS interception and a WebUI for status and peers. `Proprietary` `[M]` `[K]`
- **[Magisk Tailscaled](https://github.com/anasfanani/magisk-tailscaled)** - Runs Tailscale's daemon in userspace on rooted Android so it coexists with another active VPN. arm and arm64 only; MagicDNS does not work. `FOSS` `[M]` `[K]`
- **[Mihomet](https://github.com/mihomet/mihomet)** - Runs Mihomo with non-root VPN and optional root TProxy, and converts supported Xray/Happ subscriptions with loss reports. `FOSS`
- **[NetProxy-Magisk](https://github.com/NetProxy-Project/NetProxy)** - Starts and stops a transparent proxy based on Xray. `FOSS` `[M]` `[A]`
- **[NoVPNDetect](https://github.com/RuslanUC/NoVPNDetect)** - Prevents some apps from detecting your phone is connected to a VPN. `FOSS` `[LSP]`
- **[NoVPNDetect Enhanced](https://github.com/BlueCat300/NoVPNDetectEnhanced/)** - Hides VPN status from selected apps by intercepting system APIs; some low-level detection methods are not covered. `FOSS` `[LSP]`
- **[SAM](https://github.com/5MayRain/SAM)** - Magisk module combining SmartDNS, AdGuardHome and mihomo. `FOSS` `[M]` `[K]`
- **[Shellscaled](https://github.com/KyuubiRan/Shellscaled)** - Runs Tailscale's tailscaled daemon natively on rooted Android. `FOSS` `[M]` `[K]`
- **[Surfing](https://github.com/GitMetaio/Surfing)** - Runs Clash/Mihomo, sing-box, V2Ray, Xray or Hysteria proxy services. `FOSS` `[M]` `[K]` `[A]`
- **[Tailscale-android-cli](https://github.com/anasfanani/tailscale-android-cli)** - Provides a Tailscale command-line interface for Android. `FOSS`
- **[tailscale-bindhosts](https://github.com/PEMessage/tailscale-bindhosts)** - Writes Tailscale MagicDNS names into the system hosts file through bindhosts so peer names resolve for Magisk, KernelSU and APatch Tailscale modules. `FOSS` `[M]` `[K]` `[A]`
- **[VPN Hide](https://github.com/okhsunrog/vpnhide)** - Hides VPN connections from selected apps using LSPosed and a compatible kernel or Zygisk backend. `FOSS` `[M]` `[K]` `[A]` `[LSP]`
- **[VPN Hotspot](https://github.com/Mygod/VPNHotspot)** - Shares a VPN connection over a hotspot or repeater. `FOSS`
- **[VPNHide Next](https://github.com/soranerai/vpnhide_next)** - Hides VPN connections from selected apps using LSPosed and a kernel backend installed as a root module. `FOSS` `[LSP]`
- **[WireGuard Plus](https://github.com/AliHaider704/wgplus)** - Runs a userspace WireGuard and AmneziaWG tunnel for Telegram only, keeping Android's single VPN slot free for other apps. Rootless through LSPatch or rooted through LSPosed; a Windows build is included upstream. `FOSS` `[LSP]`
- **[zapret for Magisk](https://github.com/sevcator/zapret-pocket)** - Magisk module that applies zapret DPI bypass. `FOSS` `[M]`
- **[ZDT-D Root Module](https://github.com/GAME-OVER-op/ZDT-D)** - Provides traffic routing, DPI bypass, proxy chaining, DNS control and per-app network management. `FOSS` `[M]` `[K]` `[A]` `[LSP]`
- **[ZeroTier for KernelSU](https://github.com/powerAn2020/ZeroTierForKSU)** - Runs a ZeroTier client from a module WebUI, with network and peer management through the legacy Central API. Magisk needs a standalone WebUI host. `FOSS` `[K]` `[A]`

## Wi-Fi & Mobile Data

- **[Airplane Scheduler](https://github.com/probecat/airplane-scheduler-app)** - Schedules airplane mode and optional Wi-Fi changes using root or Shizuku. `FOSS` | [🌱](https://f-droid.org/packages/io.github.probecat.airplanescheduler/)
- **[bunnylock](https://github.com/btsearch/bunnylock)** - Locks bands, RATs and cells through root or Shizuku; incorrect modem settings can block service. `FOSS`
- **[Captive Hotspot](https://github.com/Onlineraider/Captivehotspot)** - Adds a captive portal login to the system hotspot with per-device data limits, blacklists and optional VPN tethering. `FOSS`
- **[ColorOS Wi-Fi Sense](https://github.com/mazemingw/coloros-wifi-sense)** - Disconnects from Wi-Fi after a configurable countdown when the signal stays below a set threshold, with optional Fluid Cloud alerts. `FOSS` `[M]` `[K]`
- **[Data SIM Switcher](https://github.com/jksalcedo/data-sim-switcher)** - Quick Settings tile that switches the default mobile data SIM on dual-SIM devices through a root service started only for the tap, with no daemon or phone-state permissions. Android 7+. `FOSS`
- **[Hotspot Channel Setter](https://github.com/Lorax121/hotspot_channel_setter)** - Sets the Wi-Fi hotspot channel through root or Shizuku. `Proprietary`
- **[Hotspot Monitor](https://github.com/justakhi/hotspot-monitor)** - Monitors hotspot clients with per-device speeds, app and domain usage and history reports, and adds per-device telemetry when root is granted. Read-only and offline; the source is under the PolyForm Noncommercial license, which restricts commercial use. `Proprietary`
- **[Hyper 5G Switch](https://github.com/buffcow/Hyper5GSwitch)** - Adds a 5G switch to the mobile network panel on supported HyperOS devices. `FOSS` `[LSP]`
- **[KernelWifi](https://github.com/N3kkoD4rk/KernelWifi)** - Adds USB Wi-Fi monitor mode with packet capture and injection on the stock kernel via a KernelSU module. Only specific devices and adapters are supported. `FOSS` `[K]`
- **[NetToggle](https://github.com/Dhangofa/NetToggle)** - Quick Settings tile that switches cellular network modes (5G Only, 4G/LTE Only, Preferred 5G/4G/3G, 2G Only) through root or Shizuku, with dual-SIM targeting. `FOSS` | [🌱](https://f-droid.org/packages/com.dhangofa.networktoggle)
- **[Network Switch](https://github.com/aunchagaonkar/NetworkSwitch#installation)** - Changes 4G and 5G network modes. `FOSS` | [🌱](https://apt.izzysoft.de/packages/com.supernova.networkswitch)
- **[Nothing EUICC Force Enabler](https://github.com/reindex-ot/nothing-euicc#note-english)** - Forcibly enables eSIM on Nothing devices that do not officially support it. `FOSS` `[M]`
- **[QCOM Band Menu](https://github.com/Fronsipswu/qcom-band-menu)** - Locks a Qualcomm phone to chosen network types and 4G/5G bands, and shows the serving cell, carrier aggregation and neighbour cells the modem reports. Root required. `FOSS`
- **[VirtualAP](https://github.com/ravindu644/VirtualAP)** - Creates a Wi-Fi access point with a static gateway and selectable upstream on rooted Android. `FOSS`
- **[WiFi Config Tuner](https://github.com/sms1sis/WiFi-Config-Tuner)** - Tunes Qualcomm Wi-Fi driver configurations through performance, balanced, custom and stock profiles, with snapshot rollback through a root-manager WebUI. Requires Qualcomm hardware and a compatible root manager. `FOSS` `[M]` `[K]` `[A]`.
- **[WiFi Password Manager](https://github.com/Khh-vu/wifi-password-manager)** - Manages saved Wi-Fi networks and passwords using root or Shizuku. `FOSS` | [🌱](https://apt.izzysoft.de/packages/io.github.wifi_password_manager)
- **[WiFi Password Viewer for MMRL](https://github.com/Googlers-Repo/wpd)** - Displays saved Wi-Fi passwords in MMRL using WebUI X. `FOSS`
- **[WifiCountryCode](https://github.com/mirukurusan/WifiCountryCode)** - Overrides the system Wi-Fi country code so channels blocked in the current region can be used. Android 10+ with the System Framework in scope. `FOSS` `[LSP]`
- **[Wi‑Fi Passwords Exporter](https://github.com/mlm-games/wifi-exporter)** - Exports saved Wi-Fi credentials as JSON using root. `FOSS`
