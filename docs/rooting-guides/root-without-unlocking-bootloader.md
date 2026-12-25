---
layout: doc
title: "Temporary Root: DirtyFrag & GhostLock"
description: Use DirtyFrag or GhostLock for temporary Android root on supported builds without unlocking the bootloader. Check setup, risks and limits.
head:
  - - meta
    - name: author
      content: Awesome Android Root
  - - meta
    - name: robots
      content: index, follow
  - - meta
    - property: og:description
      content: Use DirtyFrag or GhostLock for temporary Android root on supported builds without unlocking the bootloader. Check setup, risks and limits.
  - - meta
    - name: twitter:description
      content: Use DirtyFrag or GhostLock for temporary Android root on supported builds without unlocking the bootloader. Check setup, risks and limits.
  - - meta
    - name: article:author
      content: Awesome Android Root
  - - meta
    - name: article:section
      content: Guides
  - - meta
    - name: article:tag
      content: Temporary Root
  - - meta
    - name: article:tag
      content: GhostLock
  - - meta
    - name: article:tag
      content: DirtyFrag
  - - meta
    - name: article:tag
      content: Bootloader
  - - meta
    - name: article:tag
      content: KernelSU
---

# Temporary Root Without Unlocking the Bootloader

Temporary root tools use a kernel exploit to grant root for the current boot on specific vulnerable builds. The bootloader stays locked, and a full reboot ends the session. This page covers device checks, running a session, modules and failures.


For the tool and device directory, see [Temporary Root Solutions](./temporary-root-solutions.md). 

> [!TIP]
> The [Awesome Temporary Root](https://awesome-temporary-root.pages.dev/) project ([GitHub](https://github.com/fynks/awesome-temporary-root)) maintains per-device support tables and loader instructions. Use it alongside the loader's own documentation.

> [!CAUTION]
> Back up your data and confirm how to reach recovery or download mode before you start. A failed exploit, an incompatible module or a failed recovery can cause crashes, bootloops or data loss. Do not downgrade or skip security updates to keep root. Root exploits such as Dirty Frag and GhostLock have been observed in the wild in the GhostBroker malware family ([ESET Research](https://www.eset.com/blog/en/research/trading-trouble-ghostbroker-roots-android-devices-darkswordbroker-targets-ios/)); never install untrusted APKs and patch to the latest security update when done.

---

## What temporary root is

- **Permanent root** (Magisk, KernelSU or APatch installed to a boot image) requires an unlocked bootloader and survives reboots.
- **Temporary root** lives in RAM for the current boot. The stock kernel is left untouched.
- **A root shell is not a manager.** Some loaders stop at UID 0. Others also late-load KernelSU so apps can use `su` and modules work.
- **Shizuku and ADB** are transports. Shizuku runs as the shell user (UID 2000), not root. `adb root` works only on builds that allow it.
- **Virtual-root apps** sandbox apps and do not grant UID 0.

### What it can and cannot do

Can:

- Grant root to apps when the loader provides a compatible manager.
- Run modules that mount files or hook apps after Android starts.

Cannot:

- Unlock the bootloader or allow unsigned images to be flashed.
- Guarantee that banking apps, Play Integrity or Knox services work.
- Undo files, apps or settings changed during the session. Those changes can persist after a reboot.

---

## Reboots

- **Full reboot** clears temporary root. Files in `/data/adb` may remain, but they do not load automatically. Disable the loader's start-on-boot option first if you do not want it to run again.
- **Soft reboot** restarts Android services, not the kernel. Temporary root and module mounts remain. Some loaders fall back to a full reboot. Use the manager's soft-reboot action rather than `adb reboot`.

---

## Check your device

Record these values before you start. Some loaders match an exact build; others use a documented kernel profile. Check again after any OTA update.

```bash
adb shell getprop ro.product.model
adb shell getprop ro.product.device
adb shell getprop ro.build.display.id
adb shell getprop ro.build.version.release
adb shell getprop ro.build.version.security_patch
adb shell getprop ro.vendor.build.version.release
adb shell uname -r
adb shell getconf PAGE_SIZE
```

Without a computer, Settings > About phone shows the model and build, and `uname -r` in Termux shows the kernel.

The same Android release does not mean the same kernel. Two phones can differ in kernel build, page size and vendor hardening. If a value is missing, treat it as unknown. Do not share serial numbers or IMEIs when reporting results.

---

## Run a session safely

1. **Back up and plan recovery.** Know how to reach safe mode, download mode or a service center for your model.
2. **Install the loader from its upstream release page.** Install the manager the loader names. On Samsung devices using DirtyFrag, use diabl0w's KernelSU build. Do not use a manager's install, flash or patch-boot-image actions on a locked device.
3. **Run the loader on the exact target.** Confirm it detects the expected model and kernel. Do not force an unsupported profile, and do not start a second run while the first is still working.
4. **Verify root.** Run `adb shell su -c id`. A successful result starts with `uid=0(root)`. Shell-only loaders use different checks; follow their documentation.
5. **Test modules one at a time.** Install one module, soft reboot, and check it. Leave autorun off until the modules work.

---

## Modules

Temporary root usually cannot run modules that depend on early boot, replace boot scripts, load kernel drivers or write partitions. Module compatibility is device-specific. See the [module list](https://awesome-temporary-root.pages.dev/guide/#modules) and the [root management list](../apps-and-modules/root-management.md#temporary-root-locked-bootloader) for context.

---

## If a run fails

- **Unsupported or not vulnerable.** Stop and recheck the exact build. Do not downgrade firmware to force support.
- **Panic or reboot.** A GhostLock attempt is a race, and a failed race can panic the device. Let the phone boot, then retry only if the build is supported. Stop if it panics at the same stage every time, bootloops with modules disabled or runs unusually hot.
- **Success reported, no root.** Confirm the named manager is installed and open it once. Then follow the loader's troubleshooting section.
- **Bootloop after a module.** Do a full reboot, disable loader autorun, and use the loader's module-disable option if it has one. Try safe mode. If the device still will not start, follow the recovery instructions or contact service. Do not delete `/data/adb`: it holds ADB keys and other data, and deleting it does not stop active root.

---

## Safety

- Use these tools only on devices you own or are authorized to modify.
- Check the project's release notes and recovery instructions. Verify published hashes or signatures when they are available.
- Do not run a loader you cannot identify, and do not grant root to one.
- A locked bootloader does not protect you from a bad module or a bad loader.

---

## FAQ

**Can I keep temporary root after an update?**
Maybe. An OTA can patch the vulnerability or change the kernel. Check the loader's support list before and after updating.

**How do I stop temporary root?**
Disable any automatic re-run in the loader, then do a full reboot. Undo any files or settings changed during the session separately.

**Do I need a computer?**
It depends on the loader. Some run on the device. Others need ADB, Shizuku or a one-time computer setup.

**Will banking apps or Knox work?**
There is no guarantee. Results depend on the device, your modifications and each app's checks.

---

## Related pages

- [Temporary Root Solutions](./temporary-root-solutions.md): tool and device directory, and bootloader research
- [Awesome Temporary Root](https://awesome-temporary-root.pages.dev/) ([GitHub](https://github.com/fynks/awesome-temporary-root)): maintained device support and module reports
- [Root Framework Comparison](./root-framework-comparison.md): standard root installations
- [Legal & Safety](../legal-disclaimer.md) · [Troubleshooting](../troubleshooting.md)
