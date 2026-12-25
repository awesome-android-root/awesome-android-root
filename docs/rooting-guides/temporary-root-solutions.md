---
title: "Bootloader Mods & Temporary Root"
description: "Compare device-specific MediaTek bootloader modifications and temporary root for Android, with reboot behavior and safety notes."
head:
  - - meta
    - name: author
      content: Awesome Android Root
  - - meta
    - name: robots
      content: index, follow
  - - meta
    - property: og:description
      content: Compare device-specific MediaTek bootloader modifications and temporary root for Android, with reboot behavior and safety notes.
  - - meta
    - name: twitter:description
      content: Compare device-specific MediaTek bootloader modifications and temporary root for Android, with reboot behavior and safety notes.
  - - meta
    - name: article:author
      content: Awesome Android Root
  - - meta
    - name: article:section
      content: Guides
  - - meta
    - name: article:tag
      content: Bootloader
  - - meta
    - name: article:tag
      content: Temporary Root
  - - meta
    - name: article:tag
      content: Play Integrity
---

# Bootloader Mods & Temporary Root {#bootloader-mods-temporary-root}

This is a directory of tools, not an installation guide. For device checks, running a session, modules and recovery, see the [temporary-root usage guide](./root-without-unlocking-bootloader.md). Bootloader research is listed separately because it changes a different layer of the boot chain and is not a session root method.

The [Awesome Temporary Root](https://awesome-temporary-root.pages.dev/) project ([GitHub](https://github.com/fynks/awesome-temporary-root)) is the most complete maintained directory of loaders, devices and module reports. Its tables change often, so check them before you choose a tool.

> [!CAUTION]
> These tools run below the OS. A bad bootloader flash or failed exploit can brick a device. Keep stock firmware and recovery options available.

## DirtyFrag and GhostLock {#ghostlock-temporary-root}

| Exploit | Method | Compatibility |
|---------|--------|---------------|
| [DirtyFrag](https://www.cve.org/CVERecord?id=CVE-2026-43284) | Page-cache write | A vulnerable kernel, plus a loader-specific target. Some tools need a matching KernelSU module |
| [GhostLock](https://www.cve.org/CVERecord?id=CVE-2026-43499) | Race on a kernel structure | An exact device and build, or a documented kernel profile. Updates can remove support |
| [Shark](https://www.cve.org/CVERecord?id=CVE-2026-98260) | POSIX CPU timer use-after-free | Device and kernel chain specific. Uses Shizuku or Stellar |

A matching Android version or a community report is not proof of support. Verify against the loader's own target list.

### Loaders

| Loader | Exploit | Notes |
|--------|---------|-------|
| [DirtyFrag](https://github.com/mitschud/DirtyFrag) | DirtyFrag | Samsung focus. Runs on-device without Shizuku |
| [DFRoot](https://github.com/diabl0w/DFRoot) | DirtyFrag | Broad coverage, manager-agnostic |
| [DFReroot](https://github.com/polygraphene/DFReroot) | DirtyFrag, second stage | Persists a system-UID app after an initial temporary root |
| [DirtyFalg-vr](https://github.com/DONGDERS/DirtyFalg-vr) | DirtyFrag | Fork for vivo and iQOO devices |
| [Root My Galaxy](https://github.com/BuSung-dev/Root-My-Galaxy) | GhostLock | Selected Galaxy builds |
| [Root My Galaxy Next](https://github.com/rushiranpise/Root-My-Galaxy-Next) | GhostLock, DirtyFrag | Fork of Root My Galaxy with several manager payloads |
| [Root My Pixel](https://github.com/alex193a/Root-My-Pixel) | GhostLock | Pixel 6 to 11, Shizuku. Retries are common |
| [UniRoot](https://github.com/kuuky29/UniRoot) | DirtyFrag, GhostLock | Samsung Galaxy. Runs on-device without Shizuku |
| [LSPrivilege](https://github.com/LSPosed/LSPrivilege) | GhostLock, DirtyWrap | Multi-brand profiles matched by `uname -r`. The DirtyWrap backend is experimental |
| [LSPromise](https://github.com/LSPosed/LSPromise) | CVE-2026-49881, DirtyFrag | Newer Android builds. Works without Shizuku. Fails on some kernels |
| [Shark-en](https://github.com/kpgc10kai/Shark-en) | Shark | Multi-device, switches between several managers. Based on the upstream Shark releases |
| [Shark](https://github.com/Yunnijian/Shark-Releases) | Shark | Uses Shizuku or Stellar. Proprietary |

The [Awesome Temporary Root device pages](https://awesome-temporary-root.pages.dev/guide/#supported-devices) list device-specific ports for Samsung, Pixel, OnePlus, OPPO, Realme, vivo, Xiaomi and other brands.

## Other temporary root tools

- **[Root My Galaxy Ultra](https://github.com/xorpix/Root-My-Galaxy-Ultra)** and **[Root My Galaxy Extended](https://github.com/igorcv88/Root-My-Galaxy-Extended)** are Samsung forks for specific Galaxy series.
- **[Time-My-Galaxy](https://github.com/MocLG/Time-My-Galaxy)** and **[SamTimer](https://github.com/yoro1836/SamTimer)** use the timer chain on Samsung devices.
- **[TimerRoot-Next](https://github.com/laobinggunzhao-lab/TimerRoot-Next)** and **[Chillet's Laboratory](https://github.com/MVN123123123123123/chillets-laboratory)** support multiple devices with profile-based offsets.

Check each project's README for supported devices and kernel targets.

## Comparison

| Technique | Compatibility basis | Persistence and main risk |
|-----------|---------------------|---------------------------|
| Temporary-root loaders (DirtyFrag, GhostLock, Shark) | Exploit-specific device, build and manager requirements | Root ends on full reboot. Changes made while rooted and exploit crashes can remain |
| Bootloader and secure-boot modification (Kaeru, Fenrir) | Exact boot-chain image and device | Changes can persist across reboots. A wrong image can brick the device |
| BootROM and preloader tools (mtkclient, amonet) | Exact chipset, device and exploit support | Flash and read-write operations. Not a session root method |
| LK image utilities (lkpatcher, liblk) | Supported image format | Offline parsing and patching. A patched image is not automatically safe to flash |
| Samsung Exynos research | Exact target in the proof of concept | Key fusing is irreversible. Not a session root method |

For standard unlocked-bootloader installations, see the [framework comparison](./root-framework-comparison.md).

## Bootloader unlock and boot-chain tools

These tools change bootloader state, verified-boot metadata or protected partitions. They are not RAM-only temporary root. Some trigger a factory reset or need BROM, EDL or hardware access.

- **[QuestStack](https://github.com/starseed12345/QuestStack)** chains GhostLock with a CVE-2021-1931 ABL downgrade to unlock the bootloader on Meta Quest 1 and Quest 2. It factory-resets the device.
- **[Kaeru](https://github.com/R0rt1z2/kaeru)** runs code inside MediaTek LK bootloaders on supported chips. Lock-state spoofing is opt-in. `FOSS` (AGPL-3.0)
- **[Fenrir](https://github.com/R0rt1z2/fenrir)** is a secure-boot bypass for selected MediaTek devices. It is archived and deprecated. `FOSS` (AGPL-3.0)
- **[mtkclient](https://github.com/bkerler/mtkclient)** reads and writes MediaTek BROM and preloader partitions. `FOSS`
- **[amonet](https://github.com/R0rt1z2/amonet)** is an older BootROM and LK chain, mainly for Amazon-branded MediaTek devices. `FOSS`
- **[lkpatcher](https://github.com/R0rt1z2/lkpatcher)** and **[liblk](https://github.com/R0rt1z2/liblk)** parse and patch MediaTek LK images. They are libraries and offline tools, not loaders.

### Samsung Exynos research

These are boot-chain research references, not temporary-root tools. Samsung publishes its patch information on its [security updates page](https://security.samsungmobile.com/securityUpdate.smsb).

- **[CVE-2026-21155 writeup](https://github.com/UnsignedChad/CVE-2026-21155-SVE-2026-3546)** describes an unsigned partition flash and a boot-logo decoder issue on one Galaxy S25 FE model. The hardware test covers that model only.
- **[SVE-2026-3546 proof of concept](https://github.com/Gabriel2392/SVE-2026-3546)** targets the `s5e8825` platform and fuses Secure Boot KEY2. It is not a general Galaxy root method.

> [!CAUTION]
> Fusing a custom Secure Boot key is [irreversible](https://github.com/henr1kas/Exynos#optional-key-fusing). Rebooting does not undo it, and a lost key or wrong image can prevent recovery. Verify the bootloader version, offsets and a stock restore path before any boot-chain work.

## Related resources

- [Awesome Temporary Root](https://awesome-temporary-root.pages.dev/) ([GitHub](https://github.com/fynks/awesome-temporary-root)): maintained device, loader and module directory
- [Temporary root usage guide](./root-without-unlocking-bootloader.md)
- [Root framework comparison](./root-framework-comparison.md)
- [Bootloader unlocking guide](./how-to-unlock-bootloader.md)
- [Troubleshooting](../troubleshooting.md)
