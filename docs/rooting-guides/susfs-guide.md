---
layout: doc
title: "SUSFS Root Hiding: Setup & Verification"
description: "What SUSFS does, how its kernel patches and userspace tool work, how to install it via a patched kernel or loadable module, and how to verify root hiding."
head:
  - - meta
    - property: og:title
      content: "SUSFS Root Hiding: Setup & Verification"
  - - meta
    - property: og:description
      content: "SUSFS kernel-level root hiding for KernelSU: requirements, patched kernels, SUSFS as a loadable kernel module, configuration and verification."
  - - meta
    - property: og:image
      content: https://awesome-android-root.xyz/images/og/susfs.png
  - - meta
    - property: og:image:secure_url
      content: https://awesome-android-root.xyz/images/og/susfs.png
  - - meta
    - property: og:image:alt
      content: SUSFS Root Hiding Setup and Verification for KernelSU
  - - meta
    - property: og:image:width
      content: '1200'
  - - meta
    - property: og:image:height
      content: '630'
  - - meta
    - property: og:image:type
      content: image/png
  - - meta
    - name: twitter:creator
      content: "@awsm_and_root"
  - - meta
    - name: twitter:title
      content: "SUSFS Root Hiding: Setup & Verification"
  - - meta
    - name: twitter:description
      content: How SUSFS hides root at the kernel level, how to install it with KernelSU or KernelSU-Next, and how to check what is actually enabled.
  - - meta
    - name: author
      content: Awesome Android Root Project
  - - meta
    - property: article:author
      content: https://github.com/awesome-android-root/awesome-android-root
  - - meta
    - property: article:section
      content: Android Rooting
  - - meta
    - property: article:tag
      content: SUSFS
  - - meta
    - property: article:tag
      content: KernelSU
  - - meta
    - property: article:tag
      content: Root Hiding
  - - meta
    - property: article:tag
      content: Kernel Root
  - - meta
    - name: robots
      content: index, follow
---

# SUSFS Root Hiding Guide

SUSFS is a kernel-level root hiding extension for KernelSU and its forks. A userspace module can only hide root from apps it hooks. SUSFS changes what the kernel reports: hidden paths and mounts, spoofed `stat` results, spoofed kernel strings and filtered AVC log entries.

Requires an unlocked bootloader and KernelSU-based root. Read the [KernelSU Guide](./kernelsu-guide.md) first. The upstream project describes SUSFS as experimental.

**Related:** [Root Hiding & Play Integrity](../apps-and-modules/root-management.md#root-hiding-play-integrity) · [Play Integrity and Banking Apps](../troubleshooting.md#play-integrity-and-banking-apps) · [Root Framework Comparison](./root-framework-comparison.md)

---

## What SUSFS does

| Behaviour | Effect |
|-----------|--------|
| Path hiding | Hides files and directories from listings and lookups |
| Mount hiding | Hides module mounts from non-root processes |
| kstat spoofing | `stat`, `statx` and `statfs` report the timestamps, inode and size of a chosen original file |
| Map hiding | Removes injected libraries from `maps` views |
| Kernel identity spoofing | Spoofs the `uname` release and build strings |
| Open redirection | Opening one path returns the contents of another |
| AVC log spoofing | Rewrites KernelSU-related SELinux contexts in the audit log |
| Symbol and module hiding | Hides KernelSU and SUSFS symbols and can hide named kernel modules from `/proc/modules` |

SUSFS does not fix Play Integrity, hide your app list, or make the device look stock. App profiles, a Zygisk implementation and attestation handling still matter. See [KernelSU Guide: root hiding](./kernelsu-guide.md#root-hiding-and-play-integrity).

---

## How it works

SUSFS has two parts, and both are required.

**Kernel side.** Patches add hooks to filesystem and process paths in the kernel and in KernelSU. Compile-time `CONFIG_KSU_SUSFS_*` options select the features. A kernel with only some options compiled in ignores commands for the rest.

**Userspace side.** The `ksu_susfs` tool, normally installed in `/data/adb/ksu/bin/`, sends commands to the kernel. Modules call it from boot scripts. Most modules also ship a WebUI, so you rarely run it by hand.

```bash
su -c 'ksu_susfs'   # prints available subcommands
```

### Userspace modules

Two community modules package `ksu_susfs` with rule sets:

- **[SUSFS for KernelSU](https://github.com/sidex15/susfs4ksu-module)** installs `ksu_susfs` and `sus_su` into `/data/adb/ksu`. It needs a kernel with a recent SUSFS release for effective hiding. The project recommends [bindhosts](https://github.com/bindhosts/bindhosts) for systemless hosts and documents its settings in the project wiki.
- **[BRENE](https://github.com/rrr333nnn333/BRENE)** hides `/data/local/tmp`, the `Android/data`, `media` and `obb` folders on shared storage, rooted-app and custom-recovery folders, and suspicious mounts for non-su processes. It also spoofs selected system properties and the `su` tcontext in AVC logs. Check its README for supported SUSFS releases. Licensed AGPL-3.0.

> [!WARNING]
> Hiding a path also hides it from file managers and backup apps. "Storage looks empty" is the most common report. Start with the defaults and add rules one at a time.

---

## Requirements

| Requirement | Detail |
|-------------|--------|
| Root | KernelSU, KernelSU-Next, or a fork that ships SUSFS support |
| Kernel | SUSFS compiled in, or loaded as a kernel module (see below) |
| Kernel match | Prebuilt kernels and modules must match your device's KMI |
| Userspace module | Provides `ksu_susfs` and the rules. The kernel side alone changes nothing visible |
| Metamodule | Needed if you use mounted modules. See the [KernelSU Guide](./kernelsu-guide.md) |
| Recovery plan | Kernel changes can cause a bootloop. Keep a stock image available |

---

## Getting SUSFS

You need a kernel that carries the patches. There are three routes.

### Option 1: Prebuilt kernel

Flash a kernel that already includes SUSFS for your KMI and security patch level, then install a userspace module. Check the kernel's release notes for its SUSFS version. Kernel projects are listed in [Resources](../resources.md) and [Root Hiding & Play Integrity](../apps-and-modules/root-management.md#root-hiding-play-integrity).

### Option 2: Build your own kernel

Upstream keeps a branch per kernel version. Use the branch that matches your kernel. The `master` branch is frozen at an older release.

1. Clone the upstream repository at a release tag, then check out the SUSFS branch for your kernel version.
2. Copy `10_enable_susfs_for_ksu.patch` into `KernelSU/` and apply it with `patch -p1` from that directory.
3. Copy `50_add_susfs_in_kernel-<version>.patch`, `fs/susfs.c` and `include/linux/susfs.h` into the kernel tree. Apply the patch with `patch -p1` from the kernel root. Fix any failed hunks by hand.
4. Enable `CONFIG_KSU` and `CONFIG_KSU_SUSFS`. Some SUSFS features are off by default. Enable the ones you need.
5. Build with your kernel's documented workflow. Check the boot image's security patch level and anti-rollback requirements before flashing.
6. Flash, boot, then install the userspace module.

The upstream README covers the exact copy commands and the `ksu_susfs` build script.

> [!CAUTION]
> Upstream lists `mnt_id_reorder` as a bootloop risk on non-GKI devices. Leave it disabled unless you have tested it on your device.

### Option 3: SUSFS as a loadable kernel module

A loadable module lets you add SUSFS to a GKI kernel without rebuilding it. [susfs4ksu-for-lkm](https://github.com/inforcqb/susfs4ksu-for-lkm) targets GKI 5.10 through 6.18 on arm64.

- On KernelSU devices: `ksud insmod /data/adb/loader/susfs_guard_lkm.ko`
- On other devices: `susfs_insmod /data/adb/loader/susfs_guard_lkm.ko`
- The release also ships a KernelSU module zip that selects the `.ko` matching the running kernel.
- Rules are written to `/proc/susfs_*` control nodes. The interface is documented in [PROC_INTERFACES.md](https://github.com/inforcqb/susfs4ksu-for-lkm/blob/main/PROC_INTERFACES.md).

KernelSU-Next includes built-in SUSFS LKM loading for GKI 2.0 devices. See its documentation for the commands.

> [!CAUTION]
> Use the `.ko` built for your exact KMI. A mismatched module can panic the kernel. Do not delete ABI or export-protection files to make a module load; they protect kernel and vendor module compatibility. Ask the kernel maintainer if a vendor module fails.

---

## Configuring

1. Install the userspace module from your manager, then reboot.
2. Open the module's WebUI or settings and enable the hiding groups you need. Keep logging on while you tune.
3. Put persistent rules in the module's config files under `/data/adb`. Rules sent by hand with `ksu_susfs` are lost on reboot.
4. Add rules one at a time. A hidden path disappears for every non-root process, including your own tools.

---

## Verifying

Run these in order. If step 1 fails, the later steps will not tell you anything.

1. **Userspace and kernel respond.** `su -c 'ksu_susfs'` prints usage. A missing binary means the userspace module is not installed. An error from a command means the kernel side is not patched or not loaded. Check kernel messages with `su -c 'dmesg | grep -i susfs | tail -20'`.
2. **Features compiled in.** Use the feature or version subcommand shown in `ksu_susfs` usage. A missing `CONFIG_KSU_SUSFS_*` option is a kernel build issue, not a configuration issue.
3. **Rules take effect.** List a hidden directory from a root shell and from a non-root context. The two outputs should differ.
4. **Test the apps you use.** Run a detector before and after changes, then test the app you actually care about. A bank may check more than paths and mounts. Detector results are a snapshot, not a verdict. See [Root Detection & Testing](../apps-and-modules/root-management.md#root-detection-testing).

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---------|--------------|-----|
| `ksu_susfs: not found` | Userspace module missing | Install the module and reboot |
| Commands fail, no version output | Kernel not SUSFS-patched, or LKM not loaded | Use a patched kernel, or load the matching `.ko` |
| Feature accepted, nothing changes | Feature not compiled into the kernel | Rebuild with the `CONFIG_KSU_SUSFS_*` option, or use a kernel that has it |
| LKM fails to load | KMI or build mismatch | Use the `.ko` built for your exact KMI |
| Bootloop after install | Kernel or rule mismatch | Boot to safe mode, disable modules, flash the stock or previous kernel |
| Storage looks empty | Path hiding covers shared storage | Allow root for the file manager, or remove the path rule |
| A module stopped mounting | Metamodule removed | Reinstall the metamodule, then the module |
| App still detects root | Detection goes beyond kernel signals | Add app profiles and a hiding module, and handle attestation separately |

Recovery steps are in the [KernelSU Guide: troubleshooting](./kernelsu-guide.md#troubleshooting).

---

## Links

| Resource | Link |
|----------|------|
| SUSFS upstream (kernel patches and tool) | [gitlab.com/simonpunk/susfs4ksu](https://gitlab.com/simonpunk/susfs4ksu) |
| SUSFS for KernelSU (module) | [github.com/sidex15/susfs4ksu-module](https://github.com/sidex15/susfs4ksu-module) |
| BRENE | [github.com/rrr333nnn333/BRENE](https://github.com/rrr333nnn333/BRENE) |
| SUSFS as a loadable module | [github.com/inforcqb/susfs4ksu-for-lkm](https://github.com/inforcqb/susfs4ksu-for-lkm) |
| KernelSU-Next | [github.com/KernelSU-Next/KernelSU-Next](https://github.com/KernelSU-Next/KernelSU-Next) |

**When asking for help,** include your device model, kernel release (`adb shell uname -r`), root variant, the output of `ksu_susfs` usage and feature listing, the userspace module name, and whether SUSFS came from the kernel or a loadable module.
