---
layout: doc
title: "LSPosed & Vector Framework Guide"
description: "Install and configure LSPosed (lsposed.zip) or open-source Vector on rooted Android devices with Zygisk, libxposed APIs, module scopes, and recovery."
head:
  - - meta
    - property: og:title
      content: "LSPosed & Vector Framework Guide - Xposed on Modern Android"
  - - meta
    - property: og:description
      content: Install and configure closed-source LSPosed (lsposed.zip) or open-source Vector on rooted Android devices with Zygisk, module scopes, and recovery.
  - - meta
    - property: og:image
      content: https://awesome-android-root.xyz/images/og/lsposed-guide.png
  - - meta
    - name: twitter:creator
      content: "@awsm_and_root"
  - - meta
    - name: twitter:title
      content: "LSPosed & Vector Framework Guide"
  - - meta
    - name: twitter:description
      content: Install and configure LSPosed (lsposed.zip) or open-source Vector with Zygisk, per-app module scopes, and bootloop recovery.
  - - meta
    - name: twitter:image
      content: https://awesome-android-root.xyz/images/og/lsposed-guide.png
  - - meta
    - name: twitter:image:alt
      content: LSPosed Framework Installation Guide
  - - meta
    - name: author
      content: Awesome Android Root Project
  - - meta
    - property: article:author
      content: https://github.com/awesome-android-root/awesome-android-root
  - - meta
    - property: article:section
      content: Android Customization
  - - meta
    - property: article:tag
      content: LSPosed
  - - meta
    - property: article:tag
      content: Xposed Framework
  - - meta
    - property: article:tag
      content: Android Customization
  - - meta
    - property: article:tag
      content: Zygisk
  - - meta
    - name: robots
      content: index, follow
---

# Complete LSPosed / Vector Framework Guide

LSPosed and Vector are Zygisk-based ART hooking frameworks that let Xposed and `libxposed` modules modify app and system behavior in memory without altering system partitions. Both are actively maintained with different licensing models: **LSPosed 2.x** is distributed by the original LSPosed team as closed-source releases via **[lsposed.zip](https://lsposed.zip/)**, while **Vector** is an open-source (GPL-3.0) continuation on GitHub. Installing either framework does not guarantee that a given module, vendor ROM, or banking app will work.

## Essential Resources

- **Official LSPosed (Closed-Source 2.x):** [Official website (`lsposed.org`)](https://lsposed.org/), [latest release download (`lsposed.zip`)](https://lsposed.zip/), [changelog](https://lsposed.zip/changelog.md), and [official Telegram channel](https://t.me/LSPosed)
- **Vector (Open-Source Fork):** [Vector README](https://github.com/JingMatrix/Vector#readme), [stable releases](https://github.com/JingMatrix/Vector/releases), and [master CI builds](https://github.com/JingMatrix/Vector/actions/workflows/core.yml?query=branch%3Amaster)
- **Module Directories:** [Official Xposed Module Repository](https://modules.lsposed.org/) and our [curated Xposed/LSPosed modules](../apps-and-modules/)
- **Root Prerequisites:** [Root preparation](./index.md#prerequisites-and-safety), [Magisk](./magisk-guide.md), [KernelSU](./kernelsu-guide.md), and [APatch](./apatch-guide.md)
- **Historical Archive:** [Legacy open-source LSPosed (`v1.9.2`, Oct 2023)](https://github.com/LSPosed/LSPosed/releases) for Android 8.1 through 14

<span id="background-the-lsposed-ecosystem"></span>
<span id="what-is-lsposed"></span>
<span id="what-is-vector"></span>
<span id="key-features"></span>

## Choosing Your Version

After public source releases in `LSPosed/LSPosed` stopped at `v1.9.2` in October 2023, the original LSPosed team resumed active development in the **2.x** series as closed-source builds published at [lsposed.zip](https://lsposed.zip/) (linked from [lsposed.org](https://lsposed.org/)). Separately, JingMatrix and community contributors maintain **Vector** as an open-source GPL-3.0 fork.

| Aspect | Official LSPosed 2.x (`lsposed.zip`) | Vector (`JingMatrix/Vector`) | Legacy LSPosed (`v1.9.2`) |
|--------|--------------------------------------|------------------------------|---------------------------|
| **Maintainer** | Original LSPosed team | JingMatrix & open-source contributors | Original LSPosed team (inactive public tree) |
| **Source & License** | Closed-source (`Proprietary`) | Open-source (`GPL-3.0`) | Open-source (`GPL-3.0`) |
| **Distribution** | [lsposed.zip](https://lsposed.zip/) & [@LSPosed](https://t.me/LSPosed) | [GitHub Releases](https://github.com/JingMatrix/Vector/releases) | [GitHub Releases](https://github.com/LSPosed/LSPosed/releases) |
| **Maintenance Status** | Actively maintained (`v2.2.2`, Nov 2026) | Actively maintained (`v2.2` stable + canary CI) | Unmaintained since October 2023 |
| **Android Versions** | Android 8.1 through Android 17 QPR3 | Android 8.1 through Android 17 Beta | Android 8.1 through Android 14 |
| **Supported APIs** | Classic Xposed (`82`) + `libxposed` API 101 & 102 | Classic Xposed (`82`) + `libxposed` API 101 & 102 | Classic Xposed (`82`) + experimental API 100 |
| **Notable Extras** | `lspctl` CLI, `dex2oat` wrapper injection, `action.sh` launcher, XZ-compressed ZIP | Hot reload for API 102 modules, public issue tracker & auditable code | Riru and early Zygisk builds |

### Which one should I use?

- **Choose Official LSPosed (`lsposed.zip`)** if you want the original team's actively maintained 2.x builds, Android 17 QPR3 fixes, and built-in `lspctl` CLI tooling, and you accept running closed-source binaries whose source code cannot be audited independently.
- **Choose Vector** if you require publicly auditable open-source (`GPL-3.0`) code, transparent GitHub issue tracking, and API 102 hot-reload support.
- **Avoid Legacy LSPosed `v1.9.2`** on Android 15 and newer; keep it only when an older Android 8.1-14 setup specifically requires an unmigrated API 100 module (or use Vector `v2.0` for API 100).

Download Official LSPosed only from [lsposed.zip](https://lsposed.zip/) (as listed on [lsposed.org](https://lsposed.org/)) or the official [@LSPosed](https://t.me/LSPosed) channel, and Vector only from [JingMatrix/Vector](https://github.com/JingMatrix/Vector/releases). Never install both frameworks at the same time or mix managers across projects.

## Prerequisites

### Mandatory Requirements

1. Complete the [universal preparation checklist](./index.md#pre-rooting-checklist) and keep a module-disable/recovery plan ready.
2. Use a current root manager with **one active Zygisk implementation**:
   - **Magisk:** Built-in Zygisk, or a standalone provider ([ZygiskNext, ReZygisk, or NeoZygisk](../resources.md#zygisk-implementations)) with built-in Zygisk disabled.
   - **KernelSU / APatch:** Install one compatible standalone Zygisk provider. Note that LSPosed `v2.2.1+` requires **KernelSU Manager `1.0.1+`**, and its XZ-compressed installer requires a root manager released after August 2024.
3. Verify Android version support in the release changelog ([lsposed.zip/changelog.md](https://lsposed.zip/changelog.md) or [Vector releases](https://github.com/JingMatrix/Vector/releases)). Both LSPosed `v2.2.2` and Vector `v2.2` target **Android 8.1 through Android 17**, though individual vendor ROMs (such as One UI, HyperOS, or OriginOS/FuntouchOS) can still exhibit build-specific quirks.
4. Check the target module's required API generation against the table below before flashing.

## Device Compatibility

<span id="rom-compatibility"></span>

Use upstream changelogs and issue reports for your exact ROM and Android build. Test the framework and Zygisk provider cleanly before enabling modules.

<span id="api-102-the-current-standard"></span>
<span id="api-101-the-previous-standard"></span>
<span id="api-100-legacy"></span>

### Module API Compatibility {#api-compatibility-check}

| Module API | Official LSPosed 2.x (`lsposed.zip`) | Vector (`JingMatrix/Vector`) | Compatibility Notes |
|------------|--------------------------------------|------------------------------|---------------------|
| **Classic Xposed API (`82`)** | Supported (`v2.x`) | Supported (`v2.x`) | Legacy modules cannot call modern `libxposed` APIs in LSPosed `v2.0.3+` |
| **libxposed API 100** | Not supported in `2.x` (dropped) | Supported in `v2.0` only; dropped in [v2.1+](https://github.com/JingMatrix/Vector/releases/tag/v2.1) | Experimental pre-release API; modules built only for API 100 will not load on LSPosed `2.x` or Vector `2.1+` |
| **libxposed API 101** | Supported since `v2.0.1` | Supported since [v2.1](https://github.com/JingMatrix/Vector/releases/tag/v2.1) | Breaking interface update over API 100; supported in current stable releases of both frameworks |
| **libxposed API 102** | Supported since `v2.1.0` (current `v2.2.2`) | Supported since [v2.2](https://github.com/JingMatrix/Vector/releases/tag/v2.2) | Adds hot-reload lifecycle callbacks; modules targeting API 102+ cannot call legacy Xposed APIs |

API status verified on **2026-11-30** against [lsposed.zip/changelog.md](https://lsposed.zip/changelog.md), [@LSPosed release notes](https://t.me/s/lsposed), and [Vector releases](https://github.com/JingMatrix/Vector/releases).

## Installation Guide

<span id="step-1-enable-zygisk"></span>
<span id="step-2-download-the-framework"></span>
<span id="step-3-install-the-module"></span>
<span id="step-4-open-the-manager"></span>

### Method 1: Magisk Installation {#method-1-magisk-manager-installation-recommended}

1. Enable a single Zygisk provider (either **Magisk > Settings > Zygisk**, or one standalone Zygisk module with built-in Zygisk turned off), reboot, and confirm Zygisk reports active.
2. Download **one** framework ZIP:
   - **Official LSPosed (Closed-Source):** Download the latest release ZIP from [lsposed.zip](https://lsposed.zip/).
   - **Vector (Open-Source):** Download the system-module ZIP from [Vector stable releases](https://github.com/JingMatrix/Vector/releases) (remove any standalone v2.1 manager APK first if upgrading to parasitic v2.2+).
3. In Magisk, open **Modules > Install from storage** and select the downloaded ZIP. Do **not** flash LSPosed 2.x from custom recovery (TWRP/OrangeFox); the 2.x installer explicitly rejects recovery installation.
4. Reboot, then open the parasitic manager from its status-bar notification (or via the module's **Action** button in your root manager) and confirm the framework shows active before enabling modules.

### Method 2: KernelSU or APatch Installation {#method-2-kernelsu-installation}

1. Confirm a working KernelSU (`v1.0.1+` manager for LSPosed `v2.2.1+`, plus a [metamodule](./kernelsu-guide.md#metamodules-and-modules) if required by your modules) or APatch setup.
2. Install **one** compatible Zygisk module ([ZygiskNext, ReZygisk, or NeoZygisk](../resources.md#zygisk-implementations)), reboot, and verify Zygisk is active.
3. Download either the **Official LSPosed** ZIP from [lsposed.zip](https://lsposed.zip/) or the **Vector** ZIP from [GitHub Releases](https://github.com/JingMatrix/Vector/releases).
4. Install the ZIP via **Modules > Install from storage** in KernelSU Manager or APatch, reboot, and launch the manager from its system notification or module **Action** button.

### Method 3: Legacy Open-Source LSPosed (`v1.9.2`, Android 8.1-14 Only)

Use [LSPosed v1.9.2 on GitHub](https://github.com/LSPosed/LSPosed/releases) (`LSPosed-v1.9.2-7024-zygisk-release.zip`) only on Android 8.1 through 14 when an older setup specifically requires it. Uninstall any existing LSPosed 2.x or Vector module and reboot before switching.

## Module Management

### How to Enable a Module

1. Check [API compatibility](#api-compatibility-check) and the [module safety checklist](./index.md#module-safety).
2. Install the module APK from [modules.lsposed.org](https://modules.lsposed.org/) or the module developer's upstream repository.
3. Open the LSPosed or Vector manager, select the module, and toggle it on.
4. Select only the recommended target apps in **Scope** (on Official LSPosed `v2.2.1+`, advanced users with developer mode enabled can also inspect or manage modules and scopes via the `lspctl` CLI). Include **System Framework** (`android`) only when the module explicitly requires it.
5. Force-stop the target app (or reboot if System Framework was selected; API 102 modules on supported builds can hot-reload) and test one module at a time.

## Troubleshooting

### "API Version Too New/Old"

Compare the module's declared requirements with the [single API table](#api-compatibility-check) and the release notes. Do not assume that upgrading or downgrading fixes an incompatible API. Ask the module author which maintained framework build is supported.

### Detection Issues (Banking Apps)

Neither framework guarantees invisibility or app compatibility. Remove the sensitive app from module scopes and test without the framework before adding more modifications. Use [Play Integrity troubleshooting](../troubleshooting.md#play-integrity-and-banking-apps) for the shared overview; no detection-hiding ranking is implied here.

<span id="manager-not-appearing-after-install"></span>
<span id="manager-won-t-open"></span>

### Installation Issues

If activation or the manager is missing, verify the exact framework ZIP, matching manager and active Zygisk provider. Collect logs using the upstream debugging instructions; Vector requests the latest debug build for bug reports. Avoid clearing app data or deleting framework directories as a generic first step.

<span id="bootloop-after-enabling-module"></span>

### System Stability & Bootloops

Disable the last module using the root manager's documented rescue method: [Magisk module recovery](./magisk-guide.md#managing-installed-modules) or [KernelSU recovery](./kernelsu-guide.md#recovery). Recovery access, decryption and safe-mode behavior differ by device. Do not wipe user data or delete all of `/data/adb` to troubleshoot a module.

<span id="hyperos-xiaomi-specific-issues"></span>
<span id="framework-shows-as-activated-but-modules-don-t-work"></span>

### HyperOS / Xiaomi-Specific Issues

Check issues for the exact framework, Zygisk provider, firmware and module. Activation alone does not establish that a hook supports the target app or ROM. Do not change the root framework or flash a different kernel based only on the manufacturer name.

<span id="complete-removal"></span>
<span id="method-1-magisk-manager-recommended"></span>
<span id="method-2-adb"></span>

## Uninstallation

Disable hooked modules first. Remove the framework through the same root manager that installed it, reboot and verify removal. If a separate manager app was installed, remove that app too. For a device that cannot boot, use the documented root-manager rescue procedure above rather than guessing module directory names.

<span id="expand-your-setup"></span>
<span id="stay-updated"></span>

## Next Steps

- [Module catalog](../apps-and-modules/) and [modules.lsposed.org](https://modules.lsposed.org/) - browse modules compatible with your installed framework and Android build.
- [Official LSPosed (`lsposed.org`)](https://lsposed.org/) and [changelog (`lsposed.zip/changelog.md`)](https://lsposed.zip/changelog.md) - official closed-source release downloads, release notes, and bug-report address.
- [Vector upstream support](https://github.com/JingMatrix/Vector#support-and-contribution) - open-source debugging and issue-report requirements.
- [Troubleshooting](../troubleshooting.md) - shared app compatibility and recovery guidance.
