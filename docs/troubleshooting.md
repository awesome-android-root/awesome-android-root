---
layout: doc
title: Android Root Troubleshooting Guide
description: "Diagnose Android root bootloops, missing root, module failures, OTA errors, app compatibility and stock firmware recovery safely."
head:
  - - meta
    - property: og:title
      content: Android Root Troubleshooting Guide
  - - meta
    - property: og:description
      content: Diagnose Android root bootloops, missing root, module failures, OTA errors, app compatibility and stock firmware recovery safely.
  - - meta
    - property: og:image
      content: https://awesome-android-root.xyz/images/og/troubleshooting.png
  - - meta
    - property: og:image:secure_url
      content: https://awesome-android-root.xyz/images/og/troubleshooting.png
  - - meta
    - property: og:image:alt
      content: Android Root Troubleshooting Guide - Fix Common Rooting Issues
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
      content: Android Root Troubleshooting Guide
  - - meta
    - name: twitter:description
      content: Diagnose Android root bootloops, missing root, module failures, OTA errors, app compatibility and stock firmware recovery safely.
  - - meta
    - name: twitter:image:alt
      content: Root Troubleshooting Guide - Fix Bootloops and Installation Errors
  - - meta
    - name: robots
      content: index, follow
---


# Android Root Troubleshooting

Use this guide to diagnose a rooted Android device by symptom first: bootloop, missing root, module failure, integrity or detection problem, or a recovery/flash issue. Start with the least destructive check and keep the exact device model, build number and root framework in mind before restoring images or wiping data.

:::danger Emergency First
If your device won't boot, jump to [Emergency Recovery](#emergency-recovery) immediately.
:::

## Quick Navigation

### Emergency Issues
- [Device Won't Boot (Bootloop)](#device-won-t-boot-bootloop)
- [Root Not Working](#root-not-working)
- [Bricked Device Recovery](#bricked-device-recovery)

### Root Method Issues
- [Magisk Troubleshooting](#magisk-troubleshooting)
- [KernelSU Troubleshooting](#kernelsu-troubleshooting)
- [APatch Troubleshooting](#apatch-troubleshooting)

### Specific Problems
- [Bootloader and Fastboot Issues](#bootloader-and-fastboot-issues)
- [OTA Update Problems](#ota-update-problems)
- [Play Integrity and Banking Apps](#play-integrity-and-banking-apps)
- [App Detection and Compatibility](#app-detection-and-compatibility)
- [Device-Specific Issues](#device-specific-issues)
- [Performance and Optimization](#performance-and-optimization)
- [Logs and Diagnostics](#logs-and-diagnostics)
- [When to Give Up and Restore](#when-to-give-up-and-restore)
- [Getting Help](#getting-help) · [Additional Resources](#additional-resources)

### Problem directory

| Problem | Start here |
| :--- | :--- |
| Bootloop | [Emergency recovery](#emergency-recovery), then [Magisk bootloop recovery](#device-won-t-boot-bootloop). |
| Root disappeared or is not detected | [Root not working](#root-not-working), then the guide for [Magisk](./rooting-guides/magisk-guide.md) or [KernelSU](./rooting-guides/kernelsu-guide.md). |
| LSPosed/Vector inactive, API mismatch or hooks not applying | [Activation troubleshooting](./rooting-guides/lsposed-guide.md#installation-issues), [API compatibility](./rooting-guides/lsposed-guide.md#api-compatibility-check) and [module scopes](./rooting-guides/lsposed-guide.md#how-to-enable-a-module). |
| A module will not install or causes a bootloop | [Magisk](#magisk-modules-not-working), [KernelSU](#modules-don-t-install-don-t-work) or [APatch modules](#apatch-module-system); use [emergency recovery](#device-won-t-boot-bootloop) if Android cannot start. |
| Play Integrity, banking apps or root detection | [Integrity verdicts](#understanding-play-integrity), [configuration limits](#current-module-stack) and [banking checks](#banking-apps-detecting-root). |
| KernelSU Next manager/kernel mismatch | [Fork-specific requirements](#kernelsu-next-fork). |
| APatch upgrade loses root | [Authentication migration and persistence](#apatch-not-persistent). |
| OTA rejected or root lost after update | [Magisk A/B](#ota-survival-with-magisk-a-b-devices), [non-A/B](#non-a-b-devices), [KernelSU LKM](#kernelsu-not-surviving-reboots) or [APatch](#ota-survival-with-apatch). |
| Device-specific flash/recovery problem | [Pixel](#google-pixel-6-7-8-9-10-series), [Samsung](#samsung-galaxy-s21-s25-fold-flip), [Xiaomi](#xiaomi-redmi-poco), [OnePlus](#oneplus), [Nothing/CMF](#nothing-phone-1-2-2a) or [Motorola](#motorola). |
| Drain, heat or slowdowns | [Battery diagnosis](#battery-drain-after-rooting) and [performance baseline](#performance-tuning). |
| Need evidence or stock restoration | [Log collection](#collecting-logs-for-help), [restore criteria](#when-to-give-up-and-restore) and [support checklist](#how-to-ask-for-help). |
| Cannot boot recovery or flash an image | [Bootloader and Fastboot Issues](#bootloader-and-fastboot-issues), [bricked-device recovery](#bricked-device-recovery) and the [custom recovery guide](./rooting-guides/how-to-install-custom-recovery.md). |

---

## Emergency Recovery

### Device Won't Boot (Bootloop)

**Stop flashing and record the last change.** Do not factory-reset, change slots, disable verification or relock the bootloader as a first response. Those actions can destroy data or make recovery harder.

1. **If the bootloop followed a module install:** follow the installed framework's rescue procedure: [Magisk](./rooting-guides/magisk-guide.md#managing-installed-modules), [KernelSU](https://kernelsu.org/guide/rescue-from-bootloop.html) or [APatch](https://apatch.dev/rescue-bootloop.html). Do not assume identical key combinations or that framework rescue is the same as Android safe mode.
2. **State-changing rescue, only if ADB is authorized and Magisk permits the shell command:** remove Magisk modules with the following command. This removes **all** modules, not just the suspect module, and automatically reboots:
   ```bash
   adb shell magisk --remove-modules
   ```
   ADB is normally unavailable during early boot. An `unauthorized`, sideload-only or offline connection cannot run this command. If permission is denied, do not assume an unprivileged shell can modify module files; use the framework's documented rescue path.
3. **If a compatible custom recovery can decrypt `/data`:** disable only the suspect module. In the recovery's privileged terminal, replace `MODULE_ID` with its actual directory name:
   ```sh
   ls /data/adb/modules                        # Read-only directory check
   touch /data/adb/modules/MODULE_ID/disable    # Changes module state
   ```
   The `disable` marker belongs **inside each module directory**, not in `/data/adb/modules/disable`. Confirm the module directory actually exists first. If `/data` is encrypted or empty, stop rather than formatting it to access modules. KernelSU module `initrc` injections may still run; see its [rescue guide](https://kernelsu.org/guide/rescue-from-bootloop.html).
4. **If the bootloop followed image/kernel flashing:** restore the exact-build original for every partition and slot actually changed. Magisk can target `boot`, `init_boot`, `vendor_boot` or recovery; APatch patches the kernel in `boot`. If Magisk was installed on Samsung, upstream warns against restoring individual stock partitions; follow its full-firmware recovery procedure.
5. **If needed, restore matching stock firmware** using the exact model/region guide. Check anti-rollback restrictions and whether the procedure wipes data. HOME_CSC is not a backup or a guarantee of data preservation. Low-level rescue may require authorized service access; do not assume a downloadable tool can recover this model.

**Read-only checks in bootloader fastboot:**
```bash
fastboot devices
fastboot getvar product
fastboot getvar current-slot
```

Do not flash both A/B slots with one image: the inactive slot may contain a different build or a working fallback. Restore only the documented target slot/partition. `fastboot boot recovery.img` is supported only on some devices and needs an exactly compatible image.

A factory reset erases data but does not restore a damaged kernel or remove every root modification. Use it only when the device-specific recovery instructions require it and you accept the loss.

**Upstream references:** [Magisk installation](https://github.com/topjohnwu/Magisk/blob/master/docs/install.md), [Magisk module markers](https://github.com/topjohnwu/Magisk/blob/master/docs/guides.md), [KernelSU rescue](https://kernelsu.org/guide/rescue-from-bootloop.html).

---

### Root Not Working

**Symptoms:** Apps report "no root," access is denied, or the manager shows N/A.

**Basic Verification:**

1. **Check Root Manager Status**
   - **Magisk:** Check whether the app shows "Installed". If it shows N/A, verify the image and slot; a recovery-based installation also needs its special boot sequence
   - **KernelSU:** Check supported/enabled status and matching manager/kernel integration before changing any image
   - **APatch:** Check KernelPatch and AndroidPatch status separately, plus release-specific manager authentication; newer versions use manager-signature verification
   - Check the installed Magisk release's [authorization instructions](https://github.com/topjohnwu/Magisk/releases/latest). If it has no interactive root prompts, grant a trusted client access in the Superuser tab before testing with `su`

2. **Verify shell access**
   Grant the ADB shell root access first if the manager requires it, then test:
   ```bash
   adb shell su -c id
   ```
   Revoke the shell grant afterward if not needed. If `su` is not found, check installation status and the requesting app's root permissions/profile. KernelSU can hide `su` from unapproved apps; this result alone does not prove root is absent.

**Solutions by Root Method:**

**Magisk:**

1. **Reinstall to Current Slot**
   - Download the latest stable Magisk APK from [official GitHub](https://github.com/topjohnwu/Magisk/releases/latest)
   - If root still works, open → Install → Direct Install. If installed status is N/A and root is unavailable, patch a matching stock image instead. Use inactive-slot installation only during the documented OTA flow.
   - Reboot
   - See [complete Magisk guide](./rooting-guides/magisk-guide.md) for detailed instructions

2. **Ensure Correct Target Image**
   - For Magisk, verify the actual ramdisk image and device-specific workflow: `boot`, `init_boot`, `vendor_boot` or recovery may apply. The presence of `init_boot` or an Android version alone does not determine the target. Samsung uses a separate AP-tar workflow.
   - Extract from your exact firmware build

3. **Enable Zygisk (if needed)**
   - Zygisk is not required for ordinary `su` access. Enable it only for modules that need it
   - Use one compatible implementation and reboot after changes
   - DenyList is not a guarantee of root hiding

4. **Check Module Conflicts**
   - Disable all modules and re-enable one at a time
   - See [Emergency Recovery](#emergency-recovery)

5. **Android 16 QPR2 Compatibility**
   - Check [Magisk's release notes](https://github.com/topjohnwu/Magisk/releases/latest) for Android 16 QPR2 sepolicy and Zygisk support. Use a supported stable release with the relevant fixes rather than testing an older build known to lack them.

**KernelSU:**
- The [upstream requirements](https://github.com/tiann/KernelSU#compatibility-state) list GKI 2.0 (5.10+) and manually built integration for older kernels (4.14+). That is not a guarantee that a release LKM exists for every such kernel.
- Match kernel to your ROM/firmware version and vendor partition
- Use the compatible Manager for your chosen KernelSU variant
- Check the current release assets for an LKM matching your kernel branch/KMI
- See [complete KernelSU guide](./rooting-guides/kernelsu-guide.md) for installation help

**APatch:**
- APatch supports ARM64 kernels 3.18-6.12 subject to required kernel configuration and device restrictions; it is not universal.
- Do not run APatch together with Magisk or KernelSU on the same active slot. Use one root stack at a time.
- Follow [APatch guide](./rooting-guides/apatch-guide.md) for your device/ROM

**Clean Re-install (Magisk, only after confirming the target):**

Extract the correct image from your installed firmware, patch it on the same device, and flash only the partition/slot specified by your device guide. Samsung uses the separate patched AP-tar workflow. Do not overwrite both slots or use someone else's patched image. Recovery ZIP installation is deprecated upstream and is not appropriate for every device.

---

### Bricked Device Recovery

**Check reachability before assuming a hard brick.** A bootloop with working recovery, bootloader fastboot or Download Mode may be recoverable without a reset. A black screen or missing USB device can also be a depleted battery, cable, driver or display problem; it is not a diagnosis of permanent hardware damage.

**Soft Brick Recovery:**

1. Use the manufacturer's exact-model key sequence to reach recovery/bootloader. Record the displayed error and USB mode, then try [read-only checks](#device-won-t-boot-bootloop).
2. If a module caused the failure, use framework rescue before restoring firmware. If an image caused it, identify every partition/slot changed and use an exact-build restoration procedure. For Samsung Magisk, use full-firmware recovery, not isolated stock partitions.
3. If a full restore is necessary, check the [device-specific options](#device-specific-issues), model/region match, rollback limits and wipe behavior first. Pixel factory-image scripts, Mi Flash options and rescue tools can erase data. Legacy OnePlus MSM packages are not universal recovery tools.
4. **A wipe is a last-resort data-erasing operation, not a boot repair diagnostic.** Do not run `fastboot -w` as a preliminary fix. It erases user data and does not restore a patched or mismatched boot image. Reset only when a verified model-specific procedure requires it and you accept losing the data.

**Hard Brick Options:**

If no documented boot or USB mode is reachable after checking charge, cable and drivers, stop and seek manufacturer/service guidance. Qualcomm EDL (9008), MediaTek download modes and board-level repair depend on chipset, signed programmers and authorization. Do not short test points or buy an alleged universal service login based on a generic guide. If the data matters, tell the repair provider before agreeing to a reflash or board replacement.

**Prevention:** keep matching stock firmware and off-device backups, preserve a working fallback where possible, and do not interrupt flashing.

---

## Magisk Troubleshooting

### Installation Fails

#### Error: "Cannot patch boot image"

Check that the file was fully extracted from firmware for the exact device/build and that there is enough free storage. `file boot.img` can identify an image format, but cannot prove it belongs to your device.

- Confirm the correct Magisk target in [upstream installation instructions](https://github.com/topjohnwu/Magisk/blob/master/docs/install.md). Samsung normally requires patching the AP archive rather than an arbitrary standalone image.
- Current [Magisk installation documentation](https://github.com/topjohnwu/Magisk/blob/master/docs/install.md#patching-images) calls the option **Patch firmware / image** and accepts raw images or supported full firmware archives/URLs. Older managers may use different labels. Verify the selected build and output image target even when extraction is automatic.
- If manual extraction is needed, prefer a full OTA and a documented extractor such as [payload-dumper-go](https://github.com/ssut/payload-dumper-go). Incremental payloads may need source images.
- Compare published checksums where available. A checksum you compute yourself detects later file changes, not authenticity by itself.
- Save the patching log and report the image format and exact error. Do not try random firmware, switch to recovery patching blindly, or patch on a different phone.

---

#### Error: "Installation failed! This device is not supported"

Record whether the error comes from the app installer, Magisk patching or the flashing tool; these are different failures.

1. Compare the exact Android build, CPU architecture, image format and manager version with [Magisk's release notes](https://github.com/topjohnwu/Magisk/releases/latest). Verify that your Android version meets the chosen release's minimum requirements; installing an APK does not establish image compatibility.
2. Recheck the stock image source and the device's documented installation method. Do not substitute a different model's image or an unofficial APK just because a forum labels it a fix.
3. If the device needs changes not yet supported upstream, retain stock firmware and seek a maintained exact-model guide or report a reproducible upstream bug. KernelSU and APatch have separate kernel requirements, not automatic fallback compatibility.

---

### Magisk Modules Not Working

Check Magisk's installed status, then inspect the module's compatibility notes, install output and any module-specific logs. Use Magisk's log export instead of assuming `/cache/magisk.log` exists.

1. Disable the suspect module and reboot. If needed, disable all optional modules, then re-enable one at a time.
2. Confirm required dependencies and whether the module needs Zygisk. Use only one Zygisk implementation. For LSPosed/Vector activation or module API errors, follow the [LSPosed/Vector troubleshooting section](./rooting-guides/lsposed-guide.md#troubleshooting).
3. Check for overlapping mounts/hooks with other modules and whether the module supports the current ROM/Android release.
4. If the manager's module list disappears, verify that the device booted the expected slot/framework before reinstalling anything.
5. If Android cannot boot, use [module recovery](#device-won-t-boot-bootloop). Do not format encrypted data to reach the module directory.

A successful ZIP installation does not prove the module mounted or its scripts completed. Include the install output and minimal reproducing module set in a bug report.

---

### DenyList / Root Hiding Not Working

Magisk's DenyList reverts Magisk changes in selected processes; it does not promise undetectable root or passing Play Integrity. First verify the target process selection, current Magisk version and whether a Zygisk module is involved.

- For built-in Zygisk, enable it only when needed and reboot after changing settings.
- For standalone Zygisk, follow its instructions about disabling built-in Zygisk; never run multiple implementations together.
- If using a third-party hiding module, follow **that release's** DenyList enforcement requirements. Instructions for one module are not ordinary enforced-DenyList instructions.
- Test one strategy at a time and record the change. Do not delete `ro.secure`/`ro.debuggable` or install more modules blindly.
- Avoid clearing banking-app data without knowing how to reactivate it. Do not rely on old screenshots of manager APK hiding/repackaging; check the installed release's feature changes. An APK name never changes hardware attestation.
- [Zygisk's API reference](https://github.com/topjohnwu/zygisk-module-sample) describes injection compatibility, not app acceptance. For a standalone provider such as [Zygisk Next](https://github.com/Dr-TSNG/ZygiskNext), check its own root-manager/daemon requirements before installing.

Continue with [Play Integrity and Banking Apps](#play-integrity-and-banking-apps) to distinguish integrity verdicts from app-specific checks.

---

### Magisk Broke OTA Updates

If the updater rejects the package, check whether stock boot/recovery images were restored and read-only partitions remain unmodified. Restore Images is not the same as Complete Uninstall.

Use the [supported A/B flow](#ota-survival-with-magisk-a-b-devices), including its **do not reboot** steps, or the device-specific full-update procedure. If installation already failed, identify which build and slot still boot before restoring any image. Never flash the new build's boot image over an older system as a generic fix.

---

## KernelSU Troubleshooting

### Installation Issues

#### Error: "No KernelSU detected" / App shows "Unsupported"

**Causes:**
- Wrong kernel flashed
- Kernel doesn't have KernelSU built-in
- LKM module not loaded

**Solutions:**

1. **Verify kernel**
   ```bash
   adb shell uname -r
   # Kernel version alone does not prove KernelSU is installed
   ```

2. **Understand running modes**
   - **LKM is the current official path.** Upstream no longer supports/distributes ready-to-flash GKI-mode images. A maintained custom integrated kernel is a separate workflow. See [upstream installation](https://kernelsu.org/guide/installation.html).
   - **LKM mode:** Load KernelSU into a supported kernel. Patch the verified ramdisk image for the device and firmware, not a partition chosen solely from Android version.
   - Kernel and Android OS release labels need not match. Compare the full KMI (kernel branch, Android kernel release and KMI generation), firmware security-patch/rollback requirements and image layout. A matching major kernel number alone is insufficient.
   - Match manager, `ksud` and kernel integration to the same supported release/fork. `Unsupported` and `Not installed` are different manager states; do not force installation with an arbitrary KMI override.

3. **Use ksud tool to patch**
   - Check the [KernelSU guide](./rooting-guides/kernelsu-guide.md#method-2-ksud-from-a-pc) and the tool's help. Host `ksud` patches an image; on-device flash and OTA flags are not PC-side options.

4. **Consider a custom kernel (advanced)**
   - Verify the exact device, kernel/KMI, firmware, anti-rollback rules and recovery plan before building or flashing
   - Follow the device kernel maintainer's and KernelSU's instructions

---

### Modules Don't Install / Don't Work

**Symptoms:** ZIP installation fails, a module is listed but changes are absent, or modules stop working after a framework update.

1. Save the install output. Verify the module supports KernelSU and the current ROM; a Magisk-like ZIP layout does not ensure compatible scripts or mounts.
2. If the module needs system-file mounts, confirm that **one compatible metamodule** is active. Scripts/properties/policy-only modules do not necessarily need mounting. When migrating from built-in mounting, follow the [metamodule migration instructions](https://kernelsu.org/guide/metamodule.html) and reinstall modules as directed.
3. Obtain the mounting implementation through [upstream metamodule documentation](https://kernelsu.org/guide/metamodule.html) or the [official module repository](https://modules.kernelsu.org/). Reboot after installation. Changing/removing a metamodule affects every module that depends on its mounts; follow the documented migration order.
4. Check the target app's App Profile: unmounting modules there can deliberately hide their effects. Disable conflicting optional modules, reboot and retest one at a time.

Do not edit a module ZIP blindly to bypass an installer check. Ask its maintainer whether the required feature is supported. For a bootloop, use [framework rescue](#device-won-t-boot-bootloop).

---

### KernelSU Not Surviving Reboots

First distinguish a temporary `fastboot boot` session from a persistent installation. Then check the manager's supported/working status, installed firmware build and current slot after reboot.

- Use the installation mode and kernel image that match your device's KMI and firmware.
- On supported A/B LKM installations, the [manager OTA workflow](https://kernelsu.org/guide/installation.html#use-the-manager) can restore a saved stock image when an incremental updater requires it, then install to the inactive slot after the OTA finishes and before reboot. Check that the necessary backup exists; not every installation method creates one automatically.
- After rebooting into the new build, repatch its matching ramdisk image if needed. For custom integrated kernels, follow the kernel maintainer's update procedure instead of the LKM procedure.
- Do not flash both slots to make root "stick" and do not disable AVB as a generic fix.
- Save manager/installation logs before retrying. A kernel version string need not contain the word `KernelSU`.

---

### KernelSU-Next (Fork)

[KernelSU Next](https://github.com/KernelSU-Next/KernelSU-Next) is maintained separately from KernelSU. Its README lists a broader kernel integration range, prebuilt/LKM support for compatible GKI 2.0 kernels, metamodules and built-in SUSFS LKM loading. Older-kernel integration is not proof that a prebuilt image exists for your phone.

Use the Next manager with the matching Next integration/daemon. Confirm the exact release artifact, KMI and firmware before flashing; mainline KernelSU instructions about distributed GKI images do not describe this fork. Choose a supported stable build from [Next's releases](https://github.com/KernelSU-Next/KernelSU-Next/releases); nightly builds are a separate testing channel. If SUSFS fails to load, collect the Next bugreport and loader error rather than installing another kernel/hiding stack blindly.

---

### App Profile Issues

**KernelSU combines per-app superuser authorization with configurable root profiles**

**Configuration:**

1. **Set up profiles**
   - KernelSU Manager → Superuser → select an app → edit its profile
   - Adjust root privileges or non-root mount visibility as needed
   - Only permitted apps can access `su`; this does not guarantee other apps cannot detect a modified device. Keep default privilege constraints unless a trusted app has a documented need; do not grant broad capabilities or permissive SELinux rules to fix an unexplained denial.

2. **Profile not applying**
   - Check the installed app/user profile and manager/kernel compatibility
   - Force stop and relaunch the app, then reboot if the mount-visibility change requires it
   - Export the profile and relevant logs, redacting private identifiers; see [upstream App Profiles](https://kernelsu.org/guide/app-profile.html)

---

## APatch Troubleshooting

### Patching Fails

APatch patches the kernel in **`boot.img`**, not the generic ramdisk in `init_boot`. Use the boot image extracted from the exact installed firmware and preserve the original file.

| Symptom | Check before retrying |
|:--------|:---------------------|
| Unsupported image | Correct `boot.img`, ARM64 architecture, supported kernel and required kernel configuration |
| Patching error or timeout | Full patch log, free storage and supported patching method for this release |
| Verification failure | Image source, extraction integrity and exact error; do not disable AVB blindly |
| Flash rejected | Bootloader state, target partition/slot and model-specific flash requirements |

Authentication is release-specific. [APatch's update notice](https://apatch.dev/update.html) describes migration from SuperKey authentication to manager-signature verification. Do not replace a signature-verified manager with a randomly re-signed APK. For SuperKey-based versions, use a strong unique key and never publish it in screenshots, images, logs or issue reports.

The [upstream README](https://github.com/bmax121/APatch) lists ARM64 kernels 3.18-6.12, requires `CONFIG_KALLSYMS=y`, and calls support without `CONFIG_KALLSYMS_ALL=y` initial. It lists protected Samsung support as planned. The [installation guide](https://apatch.dev/install.html) limits its 6.6 testing claim to Xiaomi/OnePlus. A nominal kernel version alone does not confirm support. Use the installed release's instructions for recovery or desktop patching rather than assuming Magisk procedures apply. Do not combine APatch with another root framework on the same active installation.

---

### APatch Module System

APatch supports **APM** Android modules for systemless changes and **KPM** kernel patch modules that execute in the kernel. APM compatibility does not imply KPM compatibility.

Newer APatch versions require [one mounting metamodule](https://apatch.dev/meta-module.html) for APM system-file changes. Without it, installation can succeed while files are not mounted. Reboot after installing the metamodule before adding dependent modules. Script-only modules do not necessarily need file mounts.

Use the documentation and release notes for the installed APatch version before changing mount behavior or adding undocumented marker files. Install one module at a time and retain a recovery path. Kernel code can compromise the entire device; never load an untrusted KPM merely to test whether it fixes an app.

Export APM install logs and distinguish AndroidPatch userspace setup failure from a working KernelPatch root layer. An embedded KPM may require repatching/restoring `boot`; disabling an APM does not necessarily remove kernel patches. Use [APatch's rescue instructions](https://apatch.dev/rescue-bootloop.html) for a failed boot.

[APatch upstream README and releases](https://github.com/bmax121/APatch)

---

### APatch Not Persistent

Confirm that you installed a patched **boot** image rather than merely booting it temporarily. APatch patches the kernel, which is not in `init_boot`.

Check the active slot and whether an OTA replaced the image. For a SuperKey-to-signature upgrade, upstream requires the documented transitional build or a fresh patch of stock `boot.img`; skipping migration can cause loss of root or a bootloop. If a CI transition artifact has expired, use release instructions or fresh patching, not a third-party mirror.

Use the boot image from the currently installed build and follow [APatch's installation instructions](https://apatch.dev/install.html). Do not flash both slots, disable verification indiscriminately, or combine root frameworks on the same active installation.

### APatch OTA Updates

Use [APatch OTA troubleshooting](#ota-survival-with-apatch). Its after-OTA inactive-slot option exists but is explicitly marked unstable upstream; it is not a guaranteed root-survival procedure.

---

## Bootloader and Fastboot Issues

### Bootloader Won't Unlock

Check the exact model, carrier, region and current firmware's unlock eligibility before trying commands. Enabling USB debugging is not the same as enabling OEM unlocking, and neither overrides carrier/manufacturer restrictions.

- **Pixel/Nothing/OnePlus:** follow the exact device guide. Do not use `unlock_critical` as a fallback when ordinary unlock fails.
- **Samsung:** inspect OEM Lock and KnoxGuard status in Download Mode using the [upstream prerequisites](https://github.com/topjohnwu/Magisk/blob/master/docs/install.md#samsung-devices). A missing OEM unlock option may reflect a model, region or firmware restriction, not a missing driver.
- **Xiaomi:** confirm current account/region eligibility and use the official Mi Unlock tool. Follow its actual wait message; a fixed wait period from an old guide is not a guarantee.
- **Motorola:** check the manufacturer's unlock-code eligibility for the exact variant.

Unlocking normally wipes user data. Do not pay for an alleged universal unlock or downgrade around a security restriction: rollback protection can make the device unbootable. If the supported unlock path is unavailable, stop and seek model-specific guidance rather than issuing more flash commands.

[Bootloader unlock guide](./rooting-guides/how-to-unlock-bootloader.md)

---

### fastboot/ADB Not Recognized

Use current [SDK Platform Tools](https://developer.android.com/tools/releases/platform-tools), a data-capable cable and a direct USB port. Check which executable runs (`where.exe adb` in Windows CMD/PowerShell; `command -v adb` on Linux/macOS) to avoid conflicting old installations.

| Result | Next check |
|:-------|:-----------|
| `adb devices -l` shows `unauthorized` | Unlock Android and accept the RSA authorization prompt; reconnect if needed |
| ADB shows `offline` | Reconnect, then try `adb kill-server` and `adb start-server` |
| No ADB device in bootloader mode | Expected: use `fastboot devices`; USB debugging does not enable fastboot |
| Fastboot works but flash command fails | Record the exact error; check lock state, partition name and bootloader vs userspace fastbootd |
| Recovery has only sideload | That recovery may not offer an interactive ADB shell |

**Bootloader `fastboot` vs userspace `fastbootd`:** reboot commands change the running mode, not the lock state. On devices supporting them, `adb reboot bootloader` enters bootloader fastboot and `adb reboot fastboot` (or `fastboot reboot fastboot`) enters userspace fastbootd in recovery. `fastboot getvar is-userspace` is a read-only check where implemented. Logical partitions inside `super` generally need [fastbootd](https://source.android.com/docs/core/ota/dynamic_partitions/implement#fastbootd); root image flashing uses the mode required by the exact device guide. `Partition not found` can also mean a wrong partition name or layout, not merely the wrong mode. Do not flash `super` to fix an ADB detection problem.

Commands here run on the computer. In PowerShell, use `.\adb.exe` or `.\fastboot.exe` if the current directory is not on PATH.

**Windows:** install signed OEM/Google USB drivers appropriate to the device and mode. Check Device Manager while in Android, recovery and bootloader, since each may need a different driver. Do not disable driver-signature enforcement as routine advice.

**Linux:** install distribution-maintained Android udev rules and configure your user's device-access group. Reconnect after applying rules. Avoid world-writable USB rules or running all ADB sessions as root.

**macOS:** Platform Tools normally needs no extra USB driver. Do not disable System Integrity Protection (SIP) for ADB/fastboot troubleshooting.

Samsung Download Mode uses Odin-compatible tooling rather than standard fastboot on most Galaxy devices.

---

### AVB and Verified Boot Errors

Capture the exact error and distinguish the expected unlocked-bootloader warning from a verification failure. Check model, build, slot, image type and rollback restrictions first.

Restore the matching original image or documented firmware package if a flash caused the failure. Do not flash empty/random `vbmeta` files, disable verification on both slots, or relock a modified device to dismiss a warning.

Most Magisk installations do not need AVB disabled. Only follow a verification-disable procedure if the exact device/ROM instructions require it; it weakens verified boot and may force a data wipe. See [Magisk installation](https://github.com/topjohnwu/Magisk/blob/master/docs/install.md).

---

## OTA Update Problems

### OTA Survival with Magisk (A/B Devices)

Follow the [upstream OTA guide](https://github.com/topjohnwu/Magisk/blob/master/docs/ota.md), whose exact workflow is tested on Pixel, and confirm other devices with their maintained instructions. Back up data and stock images first; disable suspect modules. This state-changing flow requires working root, a supported A/B updater and unmodified read-only partitions. Disable **Automatic system updates** in Developer options while coordinating the update manually so the reboot does not occur unexpectedly; this is not advice to stop applying security updates.

1. If the update needs stock images, choose **Uninstall → Restore Images** in Magisk. **Do not reboot.** If a required stock backup is unavailable, stop and use the device's documented full-update method. Upstream notes that Pixel and Googlebook devices normally receive a full OTA when modified, so restoration is not needed there.
2. Install the OTA in the system updater and wait until installation/optimization is complete. **Do not reboot yet.**
3. In Magisk choose **Install → Install to Inactive Slot (After OTA)**, if offered. Do not use this option before installing the OTA.
4. Follow the completion instructions from your Magisk version. Current upstream instructions direct you back to the system updater's **Restart now** button to enter the updated slot.
5. Verify the new build and root status before re-enabling modules individually.

If the device already rebooted, do not blindly patch the inactive slot. Identify the running build and repatch its matching image. If the OTA failed to boot, restore using the device guide rather than flashing one boot image to both slots.

### Non-A/B Devices

The upstream seamless OTA flow above is for supported A/B devices. For a non-A/B device, follow its documented update procedure and, if supported, patch the appropriate image from the new build. **Restore Images** is not a full uninstall. Samsung uses its [separate manual firmware upgrade procedure](https://topjohnwu.github.io/Magisk/install.html#upgrading-the-os), not a generic fastboot flow.

### OTA Survival with APatch

The [APatch update guide](https://apatch.dev/update.html#ota-update-with-apatch-retention) documents **Install to inactive slot (After OTA)** but explicitly marks the functionality unstable.

- On a supported A/B updater, upstream places this action **after OTA installation completes and before reboot**. Keep the exact stock image and a recovery plan; do not assume Magisk's Restore Images backups exist in APatch.
- Upstream specifically warns MIUI/HyperOS users that APatch does not automatically back up stock `boot.img`; an incremental update can fail verification without stock restoration or a full update package. Use only the exact model's documented restoration procedure.
- If avoiding retention or if the phone has already rebooted, obtain the new build's stock `boot.img` and follow the normal patch/install method for that build. Never reuse the previous build's patched image or patch `init_boot`.
- If the update failed, record the actual running build/slot and updater error before doing anything else. Do not switch slots while a Virtual A/B snapshot merge is unresolved or flash both slots as a repair.

---

## Play Integrity and Banking Apps

### Understanding Play Integrity

Play Integrity verdicts, Play Protect certification, DRM/Widevine status and an app's own root checks are different signals. Passing one does not establish that the others will pass.

- **MEETS_BASIC_INTEGRITY:** basic system checks; the bootloader can be unlocked and the device uncertified. On Android 13+, Google also requires a Google-provided attestation root of trust.
- **MEETS_DEVICE_INTEGRITY:** device integrity requirements vary by Android version; on Android 13+ this includes hardware-backed evidence of a locked bootloader and a certified manufacturer image.
- **MEETS_STRONG_INTEGRITY:** on Android 13+, requires `MEETS_DEVICE_INTEGRITY` plus OS and vendor security updates within the last year. On Android 12 and lower, hardware-backed boot integrity is required but recent updates are not. A key file alone is not sufficient.

Use the [official verdict definitions](https://developer.android.com/google/play/integrity/verdicts) to interpret results. An app can enforce additional checks and policy. There is no permanent compatibility guarantee for a modified device.

### Current Module Stack

There is no universally recommended stack. First reproduce the problem with optional modules disabled and identify whether the failure is root detection, device certification, an integrity verdict, or app registration.

- Use **one** supported Zygisk implementation if a module needs it. Disable Magisk's built-in Zygisk when the standalone implementation instructs you to do so.
- Check upstream versions and configuration requirements before adding a hiding or integrity module. Stacking overlapping hooks can cause crashes and obscure the cause.
- Magisk DenyList, KernelSU App Profiles and [SUSFS](./rooting-guides/susfs-guide.md) address different exposure surfaces; none guarantees an app will accept the device. [SUSFS upstream](https://gitlab.com/simonpunk/susfs4ksu) describes experimental kernel/userspace components; a userspace module alone cannot add absent kernel support. Use the branch/driver matching the kernel, not the frozen master branch as a current compatibility reference.
- Never download leaked attestation keys or treat rotating keyboxes as routine maintenance. Key material may be stolen, revoked or privacy-sensitive.
- Use a maintained Play Integrity test app and record the exact verdict and time. Legacy SafetyNet/YASNAC results are not authoritative for Play Integrity.
- Check **Play Store → Settings → About → Play Protect certification** separately. Certification does not guarantee Wallet, DRM or banking compatibility.

See the [root-management tool index](./apps-and-modules/root-management.md#root-hiding-play-integrity) for project links, not a promise of compatibility. If payments or work access are essential, use an unmodified supported device or the service's supported web option. A work profile does not change the bootloader or hardware attestation state.

---

## Device-Specific Issues

### Google Pixel (6/7/8/9/10 Series)

For standard Magisk installations, Pixel 6/6 Pro/6a use `boot`, while Pixel 7/7 Pro/7a use `init_boot`. Google's [GS101](https://android.googlesource.com/device/google/gs101/+/refs/heads/main/BoardConfig-common.mk) and [GS201](https://android.googlesource.com/device/google/gs201/+/refs/heads/main/BoardConfig-common.mk) device configurations show the layout difference; still verify the installed firmware and framework target. Do not extend this mapping to every later model. Google's current store also lists [Pixel 11](https://store.google.com/product/pixel_11); a product listing does not establish root-framework compatibility.

1. **Wrong image or build:** identify the exact model, build and framework first. Magisk follows the ramdisk image; APatch follows the kernel in `boot`. An Android upgrade does not itself change the partition target. Use Google's [factory images](https://developers.google.com/android/images) or [full OTAs](https://developers.google.com/android/ota), not another user's patched file. Current Magisk can suggest a matching Pixel factory image, but verify the model/build before patching.
2. **Bootloop after an Android update:** compare the [framework release notes](https://github.com/topjohnwu/Magisk/releases/latest) with the exact Android build and confirm the required sepolicy/Zygisk fixes are included. Do not generalize old pre-fix failures into a claim that every newer Pixel build is unsupported.
3. **Rollback/fallback risk:** Google's factory-image page includes special bootloader/slot warnings for May 2025 and May 2026 updates. Follow the notice applicable to your model/build, including any required full-OTA step after a successful boot. This is not permission to flash one boot image to both slots or downgrade to an old factory image.
4. **Lost root after OTA:** use the [supported A/B flow](#ota-survival-with-magisk-a-b-devices) if still before reboot. Otherwise identify the running build and repatch its image. Never use inactive-slot installation as a general repair.
5. **Restore choice:** Google describes full OTA sideload as generally easier/safer than factory images; factory-image installation erases data. Verify that the chosen method restores the affected partitions and meets rollback requirements before proceeding.

[Pixel guide](./rooting-guides/how-to-root-pixel-phone.md) · [fastboot vs fastbootd](#fastboot-adb-not-recognized)

---

### Samsung Galaxy (S21-S25, Fold/Flip)

Samsung support varies by model, region, carrier and firmware. Do not infer unlock eligibility from the Galaxy series name or assume an older One UI guide applies to a newer build. This also applies to newer products such as the [Galaxy S26 Ultra](https://www.samsung.com/us/smartphones/galaxy-s26-ultra/); its availability is not evidence of bootloader unlock support.

1. **Check Download Mode first:** verify OEM Lock/KnoxGuard state and the bootloader binary revision using [Magisk's Samsung prerequisites](https://github.com/topjohnwu/Magisk/blob/master/docs/install.md#samsung-devices). Missing unlock controls may be a firmware restriction; do not downgrade blindly.
2. **Understand irreversible effects:** installing Magisk trips the Knox Warranty Bit. Returning to stock does not reset it; Knox-dependent services may remain unavailable. See [Samsung Knox's own explanation](https://docs.samsungknox.com/admin/knox-platform-for-enterprise/faq/).
3. **Use the correct AP workflow:** patch the exact-build AP archive on the target device. Current [Magisk Samsung instructions](https://github.com/topjohnwu/Magisk/blob/master/docs/install.md#samsung-devices) use [samloader-rs](https://github.com/topjohnwu/samloader-rs) for download/flashing; older device guides may use Odin. Do not interchange tool workflows blindly. Transfer patched archives with ADB, not MTP. First installation requires a data wipe in addition to unlocking; HOME_CSC is only for documented upgrade scenarios and is not a backup.
4. **Respect rollback protection:** do not flash a lower bootloader binary revision or mix BL/AP/CP files from unrelated builds.
5. **Prepare recovery before updating:** verify that your exact firmware has a documented upgrade/root path. Do not skip security updates indefinitely to retain root; consider restoring supported stock firmware instead.

[How to Root Samsung Phone](./rooting-guides/how-to-root-samsung-phone.md)

---

### Xiaomi/Redmi/POCO

1. **Mi Unlock rejected or waiting:** use the same eligible Xiaomi account bound in the device's Mi Unlock status. Follow the current Community application and Mi Unlock message. The [Global HyperOS eligibility announcement](https://new.c.mi.com/global/post/850671) is dated March 18, 2024; it distinguishes global and Mainland China devices/accounts, not a permanent guarantee of today's quota, wait or approval. Do not rent accounts or use alleged bypass services.
2. **Rollback/region mismatch:** verify the exact model, region and supported firmware path before restoring. A single `anti` value or the presence of a fastboot ROM does not establish downgrade safety. Avoid Mi Flash options that automatically relock unless the exact signed-firmware restoration procedure explicitly requires them.
3. **Incremental OTA rejected:** patched source partitions can fail verification. Use the framework's documented stock-image/full-update path, not random older firmware. See [APatch's specific warning](#ota-survival-with-apatch).
4. **Modules absent:** verify A-only/A/B layout, framework mode and the installed mount provider. Do not assume every HyperOS issue is fixed by disabling battery optimization or SELinux.

[Xiaomi guide](./rooting-guides/how-to-root-xiaomi-phone.md)

---

### OnePlus

1. **Unlock differs from an older tutorial:** record model, carrier and region. [OnePlus's token instructions](https://service.oneplus.com/ca_en/search/search-detail?id=2073941&articleIndex=1) cover named carrier models and different unlock commands; they are not a current eligibility list for the whole family.
2. **Wrong patched image:** obtain the exact OxygenOS build and inspect its partition layout. Do not choose `boot`, `init_boot` or `vendor_boot` from the OxygenOS version number or another model's guide.
3. **No usable rescue package:** legacy MSMDownloadTool packages do not establish that a newer device has public, unauthenticated EDL recovery. Confirm a maintained exact-model recovery path or seek authorized service before flashing.
4. **Downgrade proposed as recovery:** stop until the model/build's rollback rules and signed firmware path are verified. A bootloader unlock does not disable all anti-rollback enforcement. Do not rely on an unverified list of dangerous firmware suffixes.

[OnePlus guide](./rooting-guides/how-to-root-oneplus-phone.md)

---

### Nothing Phone & CMF Series {#nothing-phone-1-2-2a}

1. **Do not extend one model's unlock claim to all models.** Confirm OEM unlock availability, exact firmware and an actual recovery path. Unlocking normally erases user data.
2. **Match the image to the framework.** Phone (1)/(2) community instructions are not evidence for every later model. Magisk and KernelSU LKM follow the appropriate ramdisk image; APatch patches the kernel in `boot`. KernelSU integrated-kernel images are a different mode. Do not use `boot.img` for every KernelSU installation.
3. **Check model and chipset separately.** Phone (2a), (2a) Plus, (3a), (3a) Pro, (3a) Lite and CMF variants are not interchangeable. Nothing sells [Phone (4a)](https://nothing.tech/products/phone-4a) and [Phone (4a) Pro](https://nothing.tech/products/phone-4a-pro); do not infer root support from their launch. The maintained [Nothing Archive device catalog](https://github.com/spike0en/nothing_archive/blob/main/website/docs/devices.md) distinguishes their model numbers and firmware. This is a community index, not manufacturer confirmation of root/unbrick support. Confirm firmware provenance, region and model number before using an archive.
4. **OTA verification failed:** keep stock images for the exact Nothing OS build and use the applicable framework/update procedure. A Qualcomm recovery package cannot be substituted for a MediaTek device, and sharing a chipset does not establish programmer/package compatibility.

[Nothing/CMF guide](./rooting-guides/how-to-root-nothing-phone.md)

---

### Motorola

1. **Unlock rejected:** check the exact variant through [Motorola's official eligibility process](https://en-us.support.motorola.com/app/standalone/bootloader/unlock-your-device-a). A retail model and its carrier counterpart may differ; a SIM unlock is not a bootloader unlock.
2. **Warranty question:** Motorola's US unlock page warns that obtaining the code ends its warranty coverage. Read the applicable country terms and statutory consumer protections rather than assuming one worldwide rule.
3. **Stock rescue needed:** Motorola now documents [Software Fix's Rescue feature](https://en-in.support.motorola.com/app/answers/detail/a_id/172963/~/how-to-run-a-rescue-software-update), previously called Rescue and Smart Assistant. Confirm the detected model/firmware before proceeding. Rescue erases personal data and does not bypass the Google-account check after reset; it is not a log-collection step or universal hard-brick solution.

[Motorola guide](./rooting-guides/how-to-root-motorola-phone.md)

---

## Performance and Optimization

### Battery Drain After Rooting

**Common Causes:**
- Wakelocks from modules or root apps
- Background services not optimized
- Kernel settings too aggressive

**Solutions:**

1. **Establish a baseline**
   ```bash
   # Read-only battery history/statistics; authorized ADB required
   adb shell dumpsys batterystats
   ```

2. **Optimize root apps**
   - Limit apps with root access
   - Disable root for apps that don't need it
   - Check system battery usage first; aggressive background restrictions can break notifications

3. **Restore stock tuning**
   - Revert overclocking, governor and scheduler changes before comparing drain
   - Compare similar workloads and signal conditions; allow post-update/app-restore work to finish
   - If heat persists at idle without modules, collect logs and investigate the ROM or hardware

4. **Module audit**
   - Disable unnecessary modules
   - Some modules cause wakelocks
   - Test with modules disabled

---

### Performance Tuning

**CPU/GPU Optimization:**

1. **Governor selection**
   - Available governors depend on the kernel; names do not guarantee battery or performance results
   - Keep the stock policy as a baseline and change one setting at a time

2. **Frequency scaling**
   Run these read-only checks in `adb shell` or a device terminal. Paths and access permissions vary by kernel; a missing path is not proof of failure.
   ```sh
   # Check current governor
   cat /sys/devices/system/cpu/cpu0/cpufreq/scaling_governor
   
   # Available governors
   cat /sys/devices/system/cpu/cpu0/cpufreq/scaling_available_governors
   
   # Do not change governors until you understand this kernel's policy and recovery path
   ```

3. **Thermal management**
   - Monitor thermals during stress tests
   - Never disable thermal protection as a troubleshooting fix
   - Use gaming profiles only during actual gaming

**Apps for Performance:**
- [Performance & Gaming Apps](./apps-and-modules/performance.md)
- [Battery Management Tools](./apps-and-modules/performance.md)

**Storage Optimization:**

1. **Trim/FSTRIM**
   - Most modern ROMs do this automatically
   - Do not force repeated trims or storage benchmarks as a generic performance fix

2. **I/O Scheduler**
   - Modern blk-mq kernels expose options such as `mq-deadline`, `kyber`, `bfq`, or `none`
   - Device and kernel dependent

**Warning:** Performance tuning can affect stability and battery life. Test changes thoroughly and revert if issues occur.

---

## App Detection and Compatibility

### Banking Apps Detecting Root

Read the app's supported-device policy and check whether it fails with optional modules disabled. Root detection is separate from Play Integrity; follow [the diagnostic section](#play-integrity-and-banking-apps) instead of installing a bundle of hiding modules.

Avoid repeatedly clearing banking-app data: this can remove device registration and require reactivation. Work profiles do not hide the device's hardware state. For essential access, use an unmodified supported phone or an official web-banking option.

---

### Apps Crashing After Root

**Common causes:**

| Cause | Solution |
|:---|:---|
| Module or Zygisk hook conflict | Reboot with modules disabled first, then re-enable one at a time to isolate the culprit. For LSPosed/Vector modules, check [API compatibility](./rooting-guides/lsposed-guide.md#api-compatibility-check) and [target-app scopes](./rooting-guides/lsposed-guide.md#how-to-enable-a-module) |
| Suspected root or mount detection | Record the exact app error and test without optional hooks; mount exclusions are not guaranteed compatibility fixes |
| Modified system or SELinux state | Remove offending system overlays or restore unmodified stock partitions |
| Attestation / Play Integrity check | Diagnose separately via [Play Integrity and Banking Apps](#play-integrity-and-banking-apps) |

**Diagnostic (host commands, authorized ADB):** reproduce once, note the time, then capture finite logs. The crash buffer may not include native or policy-related failures; include relevant surrounding events from a normal logcat capture if needed.

```bash
adb logcat -b crash -d > crash.txt
adb logcat -d '*:E' > app-errors.txt
```

These read Android logs and write host files, not module logs. Export module/framework logs separately. Redact personal content before sharing and avoid making SELinux permissive to suppress a crash.

---

### Netflix/Streaming Apps Issues

Check Play Protect certification, app support, Widevine provisioning/security level and the actual playback error separately. Root hiding and Play Integrity modules do not restore DRM keys or guarantee HD playback.

Use supported, up-to-date app releases. Do not downgrade to arbitrary APKs as a generic fix. If DRM provisioning was affected by unlocking, consult the manufacturer or restore supported stock firmware; some device-specific changes are irreversible.

---

## Logs and Diagnostics

### Collecting Logs for Help

Use the root manager's built-in log export or bugreport function first. Magisk log paths vary; `/cache/magisk.log` is not a reliable universal location.

```bash
# Finite capture of available Android log buffers
adb logcat -b all -d > logcat.txt
# Quote the filter so the host shell does not expand it
adb logcat -d '*:E' > errors.txt
# Kernel log, only if root is authorized and kernel policy permits
adb shell su -c dmesg > kernel.log
# Comprehensive report; can contain sensitive personal information
adb bugreport bugreport.zip
```

If the phone cannot boot or ADB was not authorized, these commands may not work. Compatible recovery or a privileged shell may expose previous-boot crash data in `/sys/fs/pstore`; availability depends on kernel configuration. Do not wipe the phone just to collect logs.

Record the time of failure, reproduction steps, exact build, kernel, root manager version and module list. Redact serial numbers, account details, tokens, network identifiers and personal app content before sharing. Inspect bugreports locally and share only relevant extracts when possible.

---

## When to Give Up and Restore

Stop experimenting if the correct firmware or rollback limits are unknown, the device no longer has a verified recovery path, or repeated changes obscure the original failure. For critical banking/work access, a supported unmodified device is more reliable than repeated hiding-module changes.

1. **Back up what is still accessible.** Copy personal files off-device and retain account recovery codes. Root backup tools cannot export every hardware-bound secret. If data is irreplaceable and Android cannot boot, ask about data-preserving recovery before authorizing a wipe.
2. **Use the framework's uninstall procedure.** On supported non-Samsung Magisk installations, **Uninstall → Complete Uninstall** differs from **Restore Images**. KernelSU/APatch need their own uninstall procedure for the installed mode/version. Removing a manager APK or denying one root-checker app is not proof of unrooting.
3. **Restore the software actually changed.** Use matching stock images only where the device supports individual restoration; Samsung Magisk requires its [full-firmware recovery cautions](https://github.com/topjohnwu/Magisk/blob/master/docs/install.md#samsung-devices). Account for custom kernels, recovery and other modified partitions. A factory reset only erases user data; it does not restore those images. Full firmware restoration may itself wipe data and cannot undo Knox or other irreversible records.
4. **Relock only if explicitly supported.** First verify the complete signed firmware, region, rollback compatibility and successful stock boot, then follow the exact manufacturer's/model's relock procedure. Never relock a mixed or modified installation to silence warnings. Relocking normally wipes data and can leave incompatible firmware unbootable.
5. **Verify the result.** Check the running build, firmware/bootloader state and relevant app policy separately. Root removal does not guarantee Play Integrity, DRM provisioning or banking acceptance.

[FAQ: unrooting](./faqs.md#how-to-unroot) · [Non-Root Alternatives](./non-root-alternatives.md)

---

## Getting Help

### How to Ask for Help

When asking for help in forums or communities, provide complete information:

**Essential Information:**
```
Device: [Model name and number]
Firmware: [Android version, build number, security patch]
Bootloader: [Unlocked/Locked]
Root Method: [Framework/fork, exact manager version, installation mode]
Kernel/Slot: [Kernel release/KMI, active slot if known]
Modules: [Module list and most recent change]
Recovery: [TWRP/OrangeFox/Stock]

Problem: [Detailed description of what happened]
Steps Taken: [What you've already tried]
Error Messages: [Exact error text or screenshots]
Logs: [Attach logcat, dmesg if available]
```

Report actual build numbers and versions. State whether a cause was confirmed by disabling a module or is still a hypothesis. Include the last successful boot/build and every partition/slot changed, but never publish an IMEI, unlock token, SuperKey or private attestation material.

### Where to Get Help

**XDA Forums**
- Device-specific forums, ROM and kernel threads: [xdaforums.com](https://xdaforums.com/)

**Reddit Communities**
- [r/AndroidRoot](https://reddit.com/r/AndroidRoot)
- [r/Magisk](https://reddit.com/r/Magisk)
- [r/LineageOS](https://reddit.com/r/LineageOS)
- [r/Awesome_Android_Root](https://reddit.com/r/Awesome_Android_Root)

**GitHub Issues (Upstream Bugs Only)**
- Magisk: [topjohnwu/Magisk](https://github.com/topjohnwu/Magisk)
- KernelSU: [tiann/KernelSU](https://github.com/tiann/KernelSU)
- KernelSU Next: [KernelSU-Next/KernelSU-Next](https://github.com/KernelSU-Next/KernelSU-Next)
- APatch: [bmax121/APatch](https://github.com/bmax121/APatch)

### Best Practices

**Before Posting:**
1. Search existing threads for your issue
2. Read device-specific guides
3. Check recent posts for similar problems
4. Gather relevant logs and redact personal data, serial numbers, tokens and key material

**When Posting:**
1. Use descriptive titles
2. Post in correct section/forum
3. Attach logs as files (not inline text)
4. Include screenshots when relevant
5. Be patient and respectful

**After Getting Help:**
1. Follow up with results
2. Mark solutions that worked
3. Help others with similar issues
4. Contribute back to community

---

## Additional Resources

### Quick Links

**Essential Guides:**
- [Complete Rooting Guide](./rooting-guides/index.md)
- [Bootloader Unlock](./rooting-guides/how-to-unlock-bootloader.md)
- [Custom Recovery Installation](./rooting-guides/how-to-install-custom-recovery.md)
- [Root Framework Comparison](./rooting-guides/root-framework-comparison.md)
- [Temporary Root Without Unlocking the Bootloader](./rooting-guides/root-without-unlocking-bootloader.md)

**Device Guides:**
- [Pixel](./rooting-guides/how-to-root-pixel-phone.md)
- [Samsung](./rooting-guides/how-to-root-samsung-phone.md)
- [Xiaomi](./rooting-guides/how-to-root-xiaomi-phone.md)
- [OnePlus](./rooting-guides/how-to-root-oneplus-phone.md)
- [Nothing](./rooting-guides/how-to-root-nothing-phone.md)
- [Motorola](./rooting-guides/how-to-root-motorola-phone.md)

**Root Apps:**
- [Essential Root Apps](./apps-and-modules/#starter-kit-must-have-apps)
- [Ad Blockers](./apps-and-modules/ad-blocking.md)
- [Backup Tools](./apps-and-modules/backup.md)

**General Resources:**
- [Non-Root Alternatives](./non-root-alternatives.md)
- [FAQ](./faqs.md)
- [Contributing](./contributing.md)
- [About](./about.md)

---

**Need more help?** Visit our [FAQ page](./faqs.md) for conceptual questions or join our [community discussions](./resources.md#communities-and-support).
