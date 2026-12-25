---
layout: doc
title: "Android Rooting FAQ: Methods & Risks"
description: "Android rooting FAQ on root methods, bootloaders, partitions, OTA updates, banking compatibility, module safety and returning to stock."
head:
  - - meta
    - property: og:title
      content: "Android Rooting FAQ: Methods & Risks"
  - - meta
    - property: og:description
      content: Android rooting FAQ on root methods, bootloaders, partitions, OTA updates, banking compatibility, module safety and returning to stock.
  - - meta
    - name: twitter:creator
      content: "@awsm_and_root"
  - - meta
    - name: twitter:title
      content: "Android Rooting FAQ: Methods & Risks"
  - - meta
    - name: twitter:description
      content: Android rooting FAQ on root methods, bootloaders, partitions, OTA updates, banking compatibility, module safety and returning to stock.
  - - meta
    - name: twitter:image:alt
      content: "Android Rooting FAQ: Methods & Risks"
  - - meta
    - name: author
      content: Awesome Android Root Project
  - - meta
    - property: article:author
      content: https://github.com/awesome-android-root/awesome-android-root
  - - meta
    - property: article:section
      content: Android Rooting Support
  - - meta
    - property: article:tag
      content: Android Root FAQ
  - - meta
    - property: article:tag
      content: Rooting Troubleshooting
  - - meta
    - property: article:tag
      content: Emergency Recovery
  - - meta
    - property: article:tag
      content: App Compatibility
  - - meta
    - property: article:tag
      content: Play Integrity
  - - meta
    - name: robots
      content: index, follow, max-image-preview:large
---

# Android Rooting FAQ

Answers about root access, framework choices, updates and compatibility. Check the exact device, firmware and framework requirements rather than Android version alone.

:::tip Quick Help
Looking for troubleshooting? Visit our [Troubleshooting Guide](./troubleshooting.md) for step-by-step fixes.
:::

## Table of Contents

### Getting Started
- [What is Rooting?](#what-is-rooting)
- [Is Rooting Safe?](#is-rooting-safe)
- [Should I Root My Device?](#should-i-root-my-device)
- [Which Root Method Should I Use?](#which-root-method-should-i-use)

### Technical Questions
- [Root Methods Comparison](#root-methods-comparison): [How do KernelSU and its forks differ?](#how-do-kernelsu-and-its-forks-differ) · [Why does Magisk v31+ no longer show root prompts?](#why-does-magisk-v31-no-longer-show-root-prompts)
- [Bootloader and Security](#bootloader-and-security)
- [Understanding Android Partitions](#understanding-android-partitions)
- [OTA Updates and Root](#ota-updates-and-root)

### Compatibility
- [Will My Apps Still Work?](#will-my-apps-still-work)
- [Can I Use Banking Apps?](#can-i-use-banking-apps)
- [What About Warranty?](#what-about-warranty)
- [Device-Specific Considerations](#device-specific-considerations)

### After Rooting
- [What Should I Do After Rooting?](#what-should-i-do-after-rooting)
- [How to Manage Modules Safely?](#how-to-manage-modules-safely)
- [How to Unroot?](#how-to-unroot)
- [Community and Support](#community-and-support): [Where Can I Get Help?](#where-can-i-get-help)
- [Quick Reference](#quick-reference): [Essential Commands](#essential-commands) · [Useful Resources](#useful-resources)

---

## Getting Started

### What is Rooting?

**Rooting grants superuser (su) access** to your Android device, similar to administrator privileges on a PC. It allows apps and scripts to perform system-level operations that are normally restricted. Root does not automatically bypass SELinux, decrypt hardware-bound secrets or unlock the bootloader.

**What You Can Do:**
- **System Modification:** Remove bloatware, customize UI, install system-wide ad blockers
- **App Backups:** Back up accessible app data with tools such as Neo Backup or Swift Backup; hardware-backed keys and some protected data cannot be exported
- **Automation:** Enhanced Tasker automation with root actions
- **Performance Tuning:** Custom kernels, CPU/GPU governors, memory management
- **Privacy Control:** Firewall apps, per-app permissions, network monitoring
- **Module System:** Apply systemless modifications through a compatible root framework

**Popular Uses:**
- System-wide ad blocking ([AdAway guide](./general-guides/android-adblocking.md))
- App and file backups ([backup apps](./apps-and-modules/backup#backup-restore)); verify what each tool actually saves
- Custom recovery and ROM installation ([guide](./rooting-guides/custom-rom-installation.md)) usually require an unlockable bootloader, not root itself
- Removing carrier bloatware ([debloating guide](./general-guides/android-apps-debloating.md))
- Advanced theming and customization ([customization apps](./apps-and-modules/customization))
- Enhanced privacy controls ([privacy apps](./apps-and-modules/privacy))

**Related Resources:**
- [Essential Root Apps](./apps-and-modules/index.md#starter-kit-must-have-apps)
- [Root Framework Comparison](./rooting-guides/root-framework-comparison.md)
- [Complete Rooting Guide](./rooting-guides/index.md)

---

### Is Rooting Safe?

**Rooting is not risk-free, even when the instructions are correct.** Compatibility changes, firmware mistakes and privileged apps can affect security, data and essential services.

**Benefits:**
- Run privileged backup, firewall and automation tools
- Apply changes that Android does not expose to ordinary apps
- Customize supported system behavior without editing read-only partitions directly

**Risks:**
- **Warranty:** Coverage depends on manufacturer terms, region, local law and whether modification caused the fault
- **Data Loss:** Standard bootloader unlocking wipes user data; app backups are not a substitute for copying personal files and recovery codes off-device
- **Bricking:** Recovery can require a data wipe, authorized service or board-level repair; a working fastboot connection does not guarantee a safe restore
- **Security:** Root access can be exploited by malicious apps if not managed carefully
- **App Compatibility:** Some apps check for root/unlocked bootloader (banking, DRM, mobile payments)

**Permanent Changes:**
- **Samsung Knox:** Installing custom binaries such as Magisk can trip the irreversible Warranty Bit (0x1)
- **Bootloader Unlock:** Some devices record unlock status permanently
- **Device History:** Relocking does not necessarily erase unlock/tamper records

**Is It Safe for You?**

Consider rooting if:
- You're comfortable with technical procedures
- You can afford potential app compatibility issues
- You don't rely solely on apps requiring device integrity
- You want deep customization and control

Avoid rooting if:
- You need banking/payment apps that strictly check device integrity
- Your device is under warranty you want to keep
- You're not comfortable troubleshooting issues
- You use corporate MDM/enterprise apps

**Safety Practices:**
- Follow device-specific guides from trusted sources (XDA, official docs)
- Back up everything before starting
- Use official root tools (Magisk, KernelSU, APatch)
- Only grant root to trusted apps
- Keep backups of stock firmware

**Learn More:**
- [Bootloader Unlock Guide](./rooting-guides/how-to-unlock-bootloader.md)
- [Legal Disclaimer](./legal-disclaimer.md)
- [Troubleshooting Guide](./troubleshooting.md)

---

### Should I Root My Device?

**Ask yourself these questions:**

**1. Why do you want root?**
- If you have specific needs root fulfills → Consider it
- If you just want to "try it out" → Maybe wait and research more
- If you're unsure what you'd use it for → Probably not yet

**2. What are your must-have apps?**
- Banking, mobile payment, DRM streaming apps may have issues
- Corporate/work apps often don't allow rooted devices
- Gaming apps with anti-cheat may detect root

**3. Is your device supported?**
- Check if bootloader can be unlocked (US Samsung often cannot)
- Verify root method compatibility for your device
- Research your specific model on XDA Forums

**4. Do you need alternatives to root?**

Many customizations don't require root anymore:
- **ADB Commands:** Debloating, some system tweaks
- **Shizuku:** Grant ADB-level permissions to apps without root
- **DNS-based Ad Blocking:** NextDNS, AdGuard DNS (no root)
- **Launcher Customization:** Icon packs, gestures (no root)
- **Work Profile:** Separate work/personal apps with Shelter

**Alternatives Without Root:**
- [Non-Root Alternatives Guide](./non-root-alternatives.md) - Options for common root-dependent tasks
- [Android Ad Blocking](./general-guides/android-adblocking.md) - Including DNS-based methods
- [App Debloating Guide](./general-guides/android-apps-debloating.md) - ADB-based debloating

**Decision Flowchart:**

```
Need system-level modifications? → Yes → Root likely needed
    ↓ No
Can you achieve goal with ADB/Shizuku? → Yes → Try non-root first
    ↓ No
Will you lose critical apps? → Yes → Consider non-root alternatives
    ↓ No
Comfortable troubleshooting? → Yes → Root is viable option
    ↓ No
Research more and ask community
```

---

### Which Root Method Should I Use?

Choose a framework supported by the exact device, kernel and firmware, then check the modules you need:

- **Magisk:** Patches the image containing the boot ramdisk, or recovery on supported recovery-based devices. Samsung has a separate AP-archive workflow. It includes Zygisk. Use [upstream installation instructions](https://github.com/topjohnwu/Magisk/blob/master/docs/install.md), not an Android-version-to-partition shortcut.
- **KernelSU:** Kernel-based access control. Current official installations use LKM mode on supported GKI kernels; older/non-GKI kernels need maintained device-specific integration. KernelSU delegates system-file mounting to a metamodule. See [installation](https://kernelsu.org/guide/installation.html) and [metamodules](https://kernelsu.org/guide/metamodule.html).
- **KernelSU Next:** A separate fork, not a drop-in manager upgrade. Its kernel support, SUSFS integration and release artifacts differ. Follow [its own requirements](https://github.com/KernelSU-Next/KernelSU-Next).
- **APatch:** Patches the kernel in `boot.img`. Upstream lists ARM64 kernels 3.18-6.12, subject to kernel configuration and device restrictions, not blanket compatibility. It supports Android modules (APM) and kernel patch modules (KPM). Read the [requirements](https://apatch.dev/install.html) and [authentication migration notice](https://apatch.dev/update.html) before upgrading.
- **Temporary root:** Exploit-based access is restricted to vulnerable kernels, vendor backports and supported loader profiles. An Android version or security-patch date alone cannot establish eligibility. A full reboot normally ends the session, not necessarily changes made with it; some loaders can rerun automatically. See [temporary-root limitations](./rooting-guides/root-without-unlocking-bootloader.md).

For Xposed/`libxposed` ART hooking on any of the three persistent frameworks, pair a single Zygisk provider with **[LSPosed (`lsposed.zip`) or open-source Vector](./rooting-guides/lsposed-guide.md)**. See the [Root Methods Comparison](#root-methods-comparison) table below and the full [Root Framework Comparison](./rooting-guides/root-framework-comparison.md) for side-by-side details.

---

## Technical Questions

### Root Methods Comparison

**Full breakdown:** [Root Framework Comparison Guide](./rooting-guides/root-framework-comparison.md)

| Feature | Magisk | KernelSU | APatch | Temporary root |
|:---|:---|:---|:---|:---|
| **Installation Method** | Patch `init_boot` / `boot` / `vendor_boot` / recovery or Samsung `AP` | Supported LKM; custom kernel integration where maintained | Patch kernel in `boot.img` | Run a verified loader for a supported vulnerable build |
| **Bootloader** | Unlocked | Unlocked for standard install | Unlocked | Locked on supported vulnerable builds |
| **Across Full Reboot** | Persistent (recovery installs need special boot combo) | Persistent | Persistent | Ends on reboot; session must be re-run |
| **Module System** | Magisk modules + built-in Zygisk | KernelSU modules + metamodule (for mounts) | APM + mounting metamodule; KPM kernel modules | Loader-dependent |
| **Access Isolation** | DenyList reverts Magisk mounts per process | Kernel-enforced `su` visibility + App Profiles | Release-specific authentication + per-app exclusion | No Integrity or hiding guarantee |
| **OTA Handling** | Inactive-slot flow on supported A/B devices | LKM inactive-slot install or repatch | Unstable A/B retention option or repatch updated `boot.img` | Updates may remove exploit eligibility |

**Guides:** [Magisk](./rooting-guides/magisk-guide.md) · [KernelSU](./rooting-guides/kernelsu-guide.md) · [APatch](./rooting-guides/apatch-guide.md) · [Vector / LSPosed](./rooting-guides/lsposed-guide.md) · [Temporary Root](./rooting-guides/root-without-unlocking-bootloader.md)

### How do KernelSU and its forks differ?

Official [KernelSU](https://github.com/tiann/KernelSU) focuses on GKI kernels using LKM mode and a clean baseline of App Profiles and metamodule support. Community forks such as [KernelSU Next](https://github.com/KernelSU-Next/KernelSU-Next) and [SukiSU Nova](https://github.com/SukiSU-Nova/SukiSU-Nova) add alternative features such as broader kernel integration, SUSFS integration, or KPM kernel patch modules, while other forks target specific kernels or legacy setups. Kernel and manager compatibility are not interchangeable across forks; do not flash a kernel or install a manager from a different fork unless upstream documents support for it. See the [KernelSU variant selection table](./rooting-guides/kernelsu-guide.md#kernelsu-variants) and [KernelSU forks list](./apps-and-modules/root-management.md#kernelsu-forks).

### Why does Magisk v31+ no longer show root prompts?

Starting in Magisk v31 (supporting Headless System User Mode devices), Magisk removed reactive interactive `su` prompts. Instead of popping up a dialog when an app requests root, superuser access is now granted ahead of time directly in the **Superuser** tab of the Magisk app. Additionally, app hiding (package repackaging) was removed; because interactive prompts no longer require the app to stay installed at runtime, upstream suggests uninstalling the Magisk app after configuring superuser policies and modules if you want to hide it. See the [Magisk v31.1 release notes](https://github.com/topjohnwu/Magisk/releases/tag/v31.1) and [Magisk guide](./rooting-guides/magisk-guide.md#initial-configuration).

---

### Bootloader and Security

**Q: What is a bootloader?**

The bootloader is part of the early boot chain. It loads Android and, in a locked verified-boot configuration, checks signed software before handing off execution.

**Q: Why do I need to unlock the bootloader?**

An unlocked bootloader allows you to:
- Flash custom recovery (TWRP, OrangeFox)
- Install custom ROMs
- Install a standard persistent root image
- Flash modified boot images

**Q: Is unlocking the bootloader safe?**

Unlocking has important consequences:
- **Wipes all data** - backup first
- **May affect warranty**, depending on terms and local law
- **Permanent records** on some devices; Samsung custom-binary installation can trip Knox
- **Security implications** - easier for thieves to access data if device is stolen

**Q: Can I lock the bootloader after rooting?**

Do not relock a rooted installation. A lock operation can wipe data and leave mismatched or unsigned firmware unable to boot. Restore and successfully boot the complete manufacturer-signed firmware first, then follow the exact model's relock instructions. Some alternative operating systems support their own verified-boot trust model on specific devices; that is not permission to relock arbitrary custom firmware. See [returning to stock](./troubleshooting.md#when-to-give-up-and-restore).

**Q: Can I root without unlocking the bootloader?**

The standard Magisk, KernelSU and APatch installation paths require permission to boot modified images, normally through bootloader unlocking. Firmware-specific exploits can sometimes grant temporary privileges, but there is no general "no-unlock" method.

Treat named exploits, CVE numbers and affected-patch claims as unverified until backed by the original disclosure and reproducible device-specific evidence. A locked bootloader does not make an exploit APK safe, and temporary root does not guarantee that banking apps, Knox services or attestation will remain unaffected. Do not stay on vulnerable firmware solely to retain root.

**Safety note on real-world malware reuse:** Root exploits such as Dirty Frag (`CVE-2026-43284`) and GhostLock (`CVE-2026-43499`) have been observed in the wild in the **GhostBroker** Android malware family, distributed through the fake AuroraEx investment app ([ESET Research](https://www.eset.com/blog/en/research/trading-trouble-ghostbroker-roots-android-devices-darkswordbroker-targets-ios/)), and both vulnerabilities are addressed at the **5 November 2026** Android security patch level. Never sideload untrusted apps, and install security updates promptly rather than staying on vulnerable firmware.

**Learn More:**
- [Temporary Root Without Unlocking the Bootloader](./rooting-guides/root-without-unlocking-bootloader.md)
- [Bootloader Modification & Temporary Root Solutions](./rooting-guides/temporary-root-solutions.md)
- [Complete Bootloader Unlock Guide](./rooting-guides/how-to-unlock-bootloader.md)
- [OEM Unlock Policies by Manufacturer](./rooting-guides/how-to-unlock-bootloader.md#manufacturer-policy-overview)

---

### Understanding Android Partitions

**Q: What's the difference between boot.img and init_boot.img?**

| Partition | Used On | Contains | When to Patch |
|:---|:---|:---|:---|
| **boot.img** | Devices with kernel here; ramdisk location varies | Kernel, and sometimes generic ramdisk | Magisk if boot ramdisk is here; APatch patches this kernel image |
| **init_boot.img** | Many devices launched with Android 13+; not every upgraded device | Generic ramdisk, not kernel | Magisk where this partition exists and the device guide specifies it |

**Important:** Follow the framework and model-specific guide. Upgrading to Android 13+ does not automatically add `init_boot`. Some Magisk devices use recovery; Samsung commonly uses a patched AP archive. See [upstream Magisk installation](https://github.com/topjohnwu/Magisk/blob/master/docs/install.md).

**Q: What are A/B partitions?**

A/B devices maintain slotted boot-critical partitions and install an update for the inactive slot. User data is shared, not backed up by the second slot. Fallback is conditional, not a recovery guarantee. [Virtual A/B](https://source.android.com/docs/core/ota/virtual_ab) uses snapshots for dynamic partitions rather than duplicating all system storage. A-only devices have no inactive-slot root-install workflow.

`super` contains logical partitions such as `system`, `vendor` and `product`; it is not the normal root-patching target. Their flashing may require userspace `fastbootd`, distinct from bootloader fastboot. `vendor_boot` holds vendor boot components; recovery can be separate or share boot-related images. Use the [AOSP boot-layout reference](https://source.android.com/docs/core/architecture/partitions/generic-boot) and the exact device guide.

**Q: What is vbmeta and AVB?**

- **AVB (Android Verified Boot):** Security feature that verifies system integrity
- **vbmeta partition:** Contains verification metadata
- **dm-verity:** Block-level integrity checking for verified partitions

Disabling verification is not a general root requirement or recovery fix. [Verified Boot](https://source.android.com/docs/security/features/verifiedboot) also includes rollback protection: an unlocked bootloader does not make every older image safe to flash.

---

### OTA Updates and Root

An OTA may replace the patched image or switch slots. Root survival depends on the updater, installation mode and whether verified partitions were modified. Back up data and keep the matching stock firmware before updating.

- **Magisk:** The [upstream A/B retention flow](https://github.com/topjohnwu/Magisk/blob/master/docs/ota.md) is tested on Pixel; other devices need confirmation. Restore Images restores Magisk's saved originals without being a Complete Uninstall. Where required, restore before the OTA, do not reboot, and install to the updated inactive slot only after the OTA finishes. Samsung uses a separate manual AP-patching upgrade procedure.
- **KernelSU:** Supported LKM installations offer an after-OTA inactive-slot action. Custom integrated kernels need the maintainer's update procedure and a kernel compatible with the new firmware.
- **APatch:** Upstream documents inactive-slot retention but explicitly warns that it is unstable. Repatching the new build's stock `boot.img` is another installation path; do not reuse an old image.
- **Non-A/B:** No inactive-slot method applies. Follow the device's documented update and root reinstallation procedure.

Use [OTA troubleshooting](./troubleshooting.md#ota-update-problems) for the ordered steps and failure checks. Never flash both slots or switch slots blindly to recover root.

---

## Compatibility

### Will My Apps Still Work?

Ordinary apps may work unchanged, but compatibility is an app policy, not a property any root framework guarantees. Banking, payments, enterprise management, DRM streaming and anti-cheat software can reject root, hooks, an unlocked bootloader or uncertified firmware independently.

Magisk DenyList reverts Magisk changes in selected processes. KernelSU App Profiles control privileges and mount visibility. Neither changes the bootloader's hardware-attested state. Zygisk is an injection interface, not a hiding mechanism.

If an app fails, first test without optional modules and collect its exact error. Avoid clearing app data unless you can restore credentials, registration and local content. See [app compatibility diagnostics](./troubleshooting.md#app-detection-and-compatibility).

---

### Can I Use Banking Apps?

**It depends on the service, device state and current app policy.** No root framework or module stack can guarantee compatibility, even if a test app reports passing Play Integrity.

- **Play Integrity** verdicts, **Play Protect certification**, and an app's own root checks are separate.
- On Android 13+, `MEETS_DEVICE_INTEGRITY` requires hardware-backed evidence of a locked bootloader and a certified manufacturer image. `MEETS_STRONG_INTEGRITY` additionally requires OS and vendor security updates within the last year on Android 13+. See [Google's verdict definitions](https://developer.android.com/google/play/integrity/verdicts).
- Test the actual app, but do not rely on today's result to predict future access. Updates and server-side policies can change behavior.
- A work profile does not give the phone a different bootloader or attestation state.
- Do not import leaked attestation keys or repeatedly clear banking/Google Play Services data as routine troubleshooting.

Start with [Play Integrity and Banking Apps](./troubleshooting.md#play-integrity-and-banking-apps). For mission-critical banking, payments or work access, keep an unmodified supported device or use the service's official web option.

---

### What About Warranty?

**There is no universal warranty rule.** Manufacturer commercial warranties, carrier terms and statutory consumer rights differ by region. Modification-related damage may be excluded without eliminating all rights for unrelated hardware faults.

- Read the current warranty and unlock warning for your exact model and country.
- Do not assume relocking restores warranty coverage or erases an unlock record.
- On supported Samsung devices, installing Magisk trips the **irreversible Knox Warranty Bit**. Restoring stock firmware does not reset it; affected Knox-dependent services may remain unavailable. See [Magisk's Samsung warnings](https://github.com/topjohnwu/Magisk/blob/master/docs/install.md#samsung-devices).
- Some devices have irreversible DRM/provisioning consequences; verify the manufacturer's warning before unlocking.

[Legal Disclaimer](./legal-disclaimer.md) · [Device-Specific Considerations](#device-specific-considerations)

---

### Device-Specific Considerations

Unlock eligibility depends on the model number, carrier, region and firmware, not just the brand.

| Family | Check before proceeding |
|:---|:---|
| **Pixel** | Use Google's exact-model [factory images and rollback notices](https://developers.google.com/android/images). Root-patching targets differ between frameworks and generations. Carrier restrictions can prevent unlocking. [Pixel guide](./rooting-guides/how-to-root-pixel-phone.md) |
| **Samsung** | Check OEM Lock and KnoxGuard in Download Mode. Magisk uses an AP-archive workflow; installing it trips the irreversible Knox Warranty Bit. Do not assume every international model is unlockable. [Samsung guide](./rooting-guides/how-to-root-samsung-phone.md) |
| **Xiaomi/Redmi/POCO** | Mi Unlock account eligibility and HyperOS policies differ between global and Mainland China devices. Follow current tool messages, not a promised fixed wait. Respect anti-rollback and avoid automatic relocking options. [Xiaomi guide](./rooting-guides/how-to-root-xiaomi-phone.md) |
| **OnePlus** | Match model, region and OxygenOS build. Older token/MSMDownloadTool procedures do not establish support or recovery access for newer devices. [OnePlus guide](./rooting-guides/how-to-root-oneplus-phone.md) |
| **Nothing/CMF** | Confirm the exact model's unlock path, chipset and ramdisk partition. A Phone (1)/(2) guide is not a guide for every later Phone or CMF model. [Nothing guide](./rooting-guides/how-to-root-nothing-phone.md) |
| **Motorola** | Check eligibility through the [official unlock program](https://en-us.support.motorola.com/app/standalone/bootloader/unlock-your-device-a); obtaining a code carries Motorola warranty warnings. Statutory rights depend on jurisdiction. [Motorola guide](./rooting-guides/how-to-root-motorola-phone.md) |

For recovery tools and model-specific cautions, see [device troubleshooting](./troubleshooting.md#device-specific-issues).

---

## After Rooting

### What Should I Do After Rooting?

**Immediate Steps:**

1. **Verify root works:**
   - Install a trusted root checker app or Termux and grant it access in your root manager first
   - Test: `su -c "id"` in Termux
   - Should show `uid=0(root)`

2. **Configure root manager:**
   - Grant root only to trusted apps; follow the installed release's [authorization instructions](https://github.com/topjohnwu/Magisk/releases/latest). Builds without interactive root prompts require granting access in the Superuser tab before an app calls `su`
   - Enable Zygisk only if a trusted module requires it; use one implementation
   - Configure DenyList if you want Magisk modifications reverted in selected processes; it is not a root-hiding guarantee

3. **Make a backup:**
   - TWRP/OrangeFox: Only if your exact device/build is supported and data decrypts; recovery backups may omit internal storage
   - Swift Backup: Accessible app data; test restoration and retain separate authentication recovery codes
   - Copy to external storage/cloud

4. **Essential apps to install:**
   - See our [complete starter kit](./apps-and-modules/#starter-kit-must-have-apps) for must-have apps
   - [AdAway](./apps-and-modules/ad-blocking#ad-tracker-blocking) - System-wide ad blocking
   - [Backup apps](./apps-and-modules/backup#backup-restore) - Check each tool's coverage
   - [File managers](./apps-and-modules/file-management#file-managers) - Root-enabled file access
   - [Firewall tools](./apps-and-modules/security#firewalls-filtering) - Network control
   - [Browse the 900+ app and module collection](./apps-and-modules/) for more

**Next Steps:**

1. **Debloat system:**
   - Identify packages before disabling them; keep a record and an undo path
   - Do not remove setup, telephony, update or security components blindly
   - **Will ADB debloating survive a reboot?** Yes. `adb shell pm uninstall --user 0 <package>` and `adb shell pm disable-user --user 0 <package>` persist across reboots. The disabled or uninstalled package is removed only for user `0` (the primary profile), remains in the system partition, and may reappear as active after a factory reset or major OS update. Restore a package with `adb shell cmd package install-existing <package>` (or `pm enable` for disabled packages).
   - [Debloating Guide](./general-guides/android-apps-debloating.md)

2. **Install useful modules (Magisk):**
   - Start with essential modules only
   - Test one at a time
   - [Essential Root Apps](./apps-and-modules/index.md#starter-kit-must-have-apps)

3. **Configure ad blocking:**
   - System-wide with AdAway or hosts file
   - DNS-based blocking
   - [Ad Blocking Guide](./general-guides/android-adblocking.md)

4. **Set up automation:**
   - Tasker with root actions
   - Scheduled backups
   - Custom scripts

**Safety Reminders:**
- Only grant root to apps you trust
- Keep backups updated
- Test changes before making multiple modifications
- Know how to recover from bootloop

---

### How to Manage Modules Safely?

**Best Practices:**

1. **Install one module at a time:**
   - Install module
   - Reboot
   - Exercise affected apps and confirm a clean boot before making another change
   - Verify no issues before installing next

2. **Read module descriptions carefully:**
   - Check compatibility with your device/ROM
   - For Xposed/`libxposed` modules, use the [LSPosed/Vector guide](./rooting-guides/lsposed-guide.md#choosing-your-version) for current framework choices and [module API requirements](./rooting-guides/lsposed-guide.md#api-compatibility-check)
   - Read recent reviews/issues
   - Read the source/release history and unresolved issues; a recent timestamp is not proof of safety

3. **Keep modules updated:**
   - Check for updates regularly
   - Read changelog before updating
   - Some updates may break compatibility

4. **Know how to remove problematic modules:**
   - Use the installed framework's rescue instructions: [Magisk](./rooting-guides/magisk-guide.md#managing-installed-modules), [KernelSU](https://kernelsu.org/guide/rescue-from-bootloop.html) or [APatch](https://apatch.dev/rescue-bootloop.html)
   - [Emergency Recovery Guide](./troubleshooting.md#device-won-t-boot-bootloop)

**Red Flags (Avoid These Modules):**
- Unverifiable origin or a binary that does not match the developer's release; open source alone does not prove safety
- Requests excessive permissions
- Poor reviews or many issue reports
- Unresolved compatibility/security reports; an old release date alone does not prove abandonment
- Claims to do impossible things

**Recommended Module Sources:**
- The module author's upstream releases (Magisk no longer has its old built-in centralized module repository)
- GitHub (open source, verifiable)
- XDA Developers (established developers)
- [Curated Root Apps List](./apps-and-modules/index.md)

**Troubleshooting Modules:**
- [Module Conflicts](./troubleshooting.md#magisk-troubleshooting)
- [Bootloop from Modules](./troubleshooting.md#device-won-t-boot-bootloop)

---

### How to Unroot?

Uninstalling the manager APK is not unrooting. Use the installed framework's uninstall instructions, then verify what was actually restored. For failure recovery, see [restoring stock](./troubleshooting.md#when-to-give-up-and-restore).

**Method 1: Using Magisk (supported non-Samsung devices)**

Open Magisk and choose **Uninstall → Complete Uninstall**. **Restore Images** is not a complete uninstall. Verify the manager's installed status and use your device's instructions to confirm the firmware state; a root-checker denial alone does not prove the device is stock. Play Integrity may still fail with an unlocked bootloader.

If Magisk was installed on Samsung, follow [Magisk's full-firmware recovery instructions](https://topjohnwu.github.io/Magisk/install.html#samsung-devices) instead of restoring individual stock partitions. Recovery can wipe data and cannot undo the Knox warranty bit.

**Method 2: Restore the Image Actually Modified**

On devices where individual image restoration is supported, follow the exact model's instructions and restore the matching stock image to every affected partition and slot, including any partition flashed by mistake. APatch patches `boot`; Magisk can modify `boot`, `init_boot`, `vendor_boot` or recovery. Do not flash both slots or choose an image by Android version alone. Restoring an image may leave root-related files or settings behind; consult the framework's uninstall instructions. See [Emergency Recovery](./troubleshooting.md#emergency-recovery).

**Method 3: Stock Firmware Restoration**

Use a complete matching signed firmware package when individual image restoration is insufficient. Restore tools and rollback restrictions differ by model; see [device-specific recovery](./troubleshooting.md#device-specific-issues). A factory reset alone erases user data, not patched boot images. Back up off-device before any restore that may wipe data.

**Method 4: Relock Bootloader (Advanced)**

Relocking is not an unroot method and is not required merely to remove root.

:::danger Warning
Relocking with modified, mismatched or unsigned software can leave the device unbootable. Never use a generic lock command as an unroot shortcut.
:::

Only consider relocking after restoring and successfully booting the complete signed firmware and verifying the exact model's relock requirements. Expect another data wipe where specified. Relocking does not undo the Knox Warranty Bit or necessarily erase other tamper records.

**After Unrooting:** root-dependent apps lose access, but app acceptance, Play Integrity and DRM state need separate checks. Restoring firmware cannot reverse every consequence of unlocking or custom software.

---

## Community and Support

### Where Can I Get Help?

**Having issues?** Visit our [Troubleshooting Guide](./troubleshooting.md) for step-by-step solutions.

**Community Resources:**

**Forums:**
- [XDA Forums](https://xdaforums.com/) - Device-specific forums, ROM discussions
- [r/AndroidRoot](https://reddit.com/r/AndroidRoot) - General rooting help
- [r/Magisk](https://reddit.com/r/Magisk) - Magisk-specific
- [r/Awesome_Android_Root](https://reddit.com/r/Awesome_Android_Root) - This project's community

**Official Project Trackers & Releases:**
- [Magisk GitHub](https://github.com/topjohnwu/Magisk)
- [KernelSU GitHub](https://github.com/tiann/KernelSU)
- [APatch GitHub](https://github.com/bmax121/APatch)
- [KernelSU Next GitHub](https://github.com/KernelSU-Next/KernelSU-Next)
- [LSPosed Official Site (`lsposed.org`)](https://lsposed.org/) & [Downloads (`lsposed.zip`)](https://lsposed.zip/)
- [Vector (Open-Source LSPosed Fork) GitHub](https://github.com/JingMatrix/Vector)

**When Asking for Help:**

Provide complete information:
```
Device: [Model + variant]
Firmware: [Android version, build number, security patch]
Root: [Framework/fork + manager version + installation mode]
Kernel/slot: [Kernel release/KMI + active slot if known]
Modules: [Installed modules + last change]
Issue: [Detailed description]
Steps Tried: [What you've already attempted]
Logs: [Relevant redacted logs; never share tokens, keyboxes or private identifiers]
```

Supply the build actually shown by your phone, and distinguish a suspected module conflict from a confirmed cause.

---

## Quick Reference

### Essential Commands

Run host commands with current [SDK Platform Tools](https://developer.android.com/tools/releases/platform-tools). ADB needs an authorized connection and a running Android/recovery ADB service; a sideload-only recovery may not offer a shell. Fastboot commands need a supported bootloader/fastbootd interface, not Samsung Download Mode.

**Read-only host diagnostics:**
```bash
adb devices -l
adb shell getprop ro.build.fingerprint
adb shell getprop ro.boot.slot_suffix  # Empty on some devices
adb shell uname -r
fastboot devices
fastboot getvar product              # Where supported
fastboot getvar current-slot         # Supported A/B devices only
```

**State-changing actions:** save work before rebooting; `push` writes a device file. `adb reboot fastboot` requires a device with fastbootd support. These actions do not unlock, flash or intentionally wipe partitions.
```bash
adb reboot bootloader
adb reboot recovery
adb reboot fastboot
adb push file.zip /sdcard/
adb pull /sdcard/file.zip             # Reads device file, writes host copy
fastboot reboot
```

**Root verification in Termux or an ADB shell:** authorize only this trusted client in the root manager first, then revoke the grant if no longer needed.
```sh
su -c id                             # Successful grant shows uid=0(root)
su -c 'magisk --version'              # Magisk only
```

A missing `su` can mean access is hidden from that client, not that root is absent. Unlock, wipe, flash, slot-change, verification-disable and relock commands are intentionally omitted; use an exact-model guide.

---

### Useful Resources

**Guides:**
- [Complete Rooting Guide](./rooting-guides/index.md)
- [Root Framework Comparison](./rooting-guides/root-framework-comparison.md)
- [Troubleshooting Guide](./troubleshooting.md)
- [Non-Root Alternatives](./non-root-alternatives.md)

**Apps:**
- [Featured Root Apps](./apps-and-modules/index.md#starter-kit-must-have-apps)
- [All Root Apps](./apps-and-modules/index.md)

**General Android:**
- [Ad Blocking Guide](./general-guides/android-adblocking.md)
- [App Debloating](./general-guides/android-apps-debloating.md)
- [Stop Auto-Updates](./general-guides/stop-android-app-auto-updates-play-store.md)

**Legal:**
- [Legal Disclaimer](./legal-disclaimer.md)
- [Contributing Guidelines](./contributing.md)

---

**Have more questions?** Check our [Troubleshooting Guide](./troubleshooting.md) or [join the community](./resources.md#communities-and-support)!
