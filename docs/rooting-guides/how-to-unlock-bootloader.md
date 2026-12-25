---
layout: doc
title: How to Unlock an Android Bootloader
description: "Learn how to unlock an Android bootloader safely: warnings, OEM unlocking, ADB and Fastboot, manufacturer-specific steps and common errors."
head:
  - - meta
    - property: og:title
      content: How to Unlock an Android Bootloader
  - - meta
    - property: og:description
      content: Step-by-step Android bootloader unlocking with data-wipe warnings, OEM unlocking, ADB/Fastboot and Pixel, Samsung, Xiaomi, OnePlus and Motorola guidance.
  - - meta
    - property: og:image
      content: https://awesome-android-root.xyz/images/og/bootloader.png
  - - meta
    - name: twitter:title
      content: How to Unlock an Android Bootloader
  - - meta
    - name: twitter:description
      content: Unlock an Android bootloader with practical preparation, manufacturer-specific instructions and troubleshooting.
  - - meta
    - name: twitter:creator
      content: "@awsm_and_root"
  - - meta
    - name: twitter:image
      content: https://awesome-android-root.xyz/images/og/bootloader.png
  - - meta
    - name: twitter:image:alt
      content: Android Bootloader Unlocking Guide
  - - meta
    - name: author
      content: Awesome Android Root Project
  - - meta
    - property: article:author
      content: https://github.com/awesome-android-root/awesome-android-root
  - - meta
    - property: article:section
      content: Bootloader Unlocking
  - - meta
    - property: article:tag
      content: Bootloader Unlock
  - - meta
    - property: article:tag
      content: Android Bootloader
  - - meta
    - property: article:tag
      content: Fastboot
  - - meta
    - property: article:tag
      content: OEM Unlocking
  - - meta
    - name: robots
      content: index, follow
---

# How to Unlock an Android Bootloader

**Bootloader unlocking is the usual first step before permanent Android root, custom recovery or a custom ROM.** The process varies by manufacturer and model, but it normally enables OEM unlocking, uses ADB/Fastboot or a vendor tool, and factory-resets the phone. Check the exact model and region before you follow any command.

<div class="guide-summary">
<strong>Before you begin</strong>
<p><b>Time:</b> Varies by device and manufacturer. <b>Difficulty:</b> Advanced. <b>Risk:</b> High, including data loss and reduced device security.</p>
<p><b>What you need:</b> An unlockable device, a verified backup, a computer, a data-capable USB cable and the appropriate manufacturer tools.</p>
<p><b>What gets erased:</b> Unlocking normally factory-resets user data. Follow the device-specific instructions below.</p>
</div>

<StepChecklist id="bootloader-preparation" :steps="['Check the exact device and manufacturer instructions', 'Back up data and verify the backup', 'Charge the phone and prepare a data cable', 'Read the warnings and requirements below']" />

## Quick Navigation

- [What is a bootloader?](#what-is-an-android-bootloader)
- [Should you unlock it?](#should-you-unlock-your-bootloader)
- [Important warnings and data wipe](#prerequisites)
- [Requirements](#essential-requirements)
- [Enable Developer Options, OEM Unlocking and USB Debugging](#universal-preparation-all-devices)
- [Manufacturer-specific instructions](#manufacturer-specific-guides)
- [Common errors](#troubleshooting)
- [What to do after unlocking](#post-unlock-steps)

**Continue to:** [Pixel rooting guide](./how-to-root-pixel-phone.md) · [Samsung rooting guide](./how-to-root-samsung-phone.md) · [OnePlus rooting guide](./how-to-root-oneplus-phone.md) · [Motorola rooting guide](./how-to-root-motorola-phone.md)

**Related guides:** [Magisk root guide](./magisk-guide.md) · [KernelSU guide](./kernelsu-guide.md) · [APatch guide](./apatch-guide.md) · [Custom recovery installation](./how-to-install-custom-recovery.md) · [FAQ](../faqs.md)

---

## What is an Android bootloader?

The bootloader is your device's startup manager - the first program that runs when powering on, responsible for loading the operating system and enforcing security policies.

## Should You Unlock Your Bootloader?

**Unlocking enables:**
- **Custom recovery installation** (TWRP, OrangeFox)
- **Root access** via Magisk, KernelSU
- **Custom ROM installation** (LineageOS, GrapheneOS)
- **Kernel modifications** for performance tuning
- **Advanced system modifications** and tweaks

### Locked vs Unlocked

| Locked Bootloader | Unlocked Bootloader |
|-------------------|---------------------|
| Maximum security | Full customization freedom |
| OTA updates work seamlessly | Can install custom ROMs |
| Banking apps work normally | Can install custom recovery |
| Cannot install custom software | Root access possible |
| Limited modification | Warranty void (usually) |

> [!TIP]
> **Can't unlock, or unlocking isn't worth the trade-offs?** On specific vulnerable builds, **DirtyFrag** or **GhostLock** can provide temporary root with a locked bootloader. A full reboot clears active root, not necessarily files changed during the session; Knox and app compatibility are not guaranteed. See [Root Without Unlocking the Bootloader](./root-without-unlocking-bootloader.md) and [Temporary Root Solutions](./temporary-root-solutions.md).

---

## Prerequisites

### Critical Warnings

::: danger IRREVERSIBLE CONSEQUENCES
**Data Erasure** - Unlocking bootloader completely wipes all data. Backup everything before proceeding.

**Warranty Void** - Most manufacturers permanently void warranty. Some devices show permanent unlock warnings.

**Banking Apps** - Many financial apps detect unlocked bootloaders and refuse to work.

**Device Security** - Unlocked bootloaders reduce device security. Physical access can compromise data.
:::

### Essential Requirements

**Hardware**
- Android device with unlockable bootloader
- 50% or higher battery charge
- Quality USB cable (data-capable)
- Computer (Windows, macOS, or Linux)

**Software**
- [Android Platform Tools](https://developer.android.com/studio/releases/platform-tools) (ADB/Fastboot)
- Device-specific USB drivers (Windows)
- Manufacturer-specific tools (Mi Unlock Tool, Odin, etc.)

**Knowledge**
- Basic command line usage
- Device model and variant identification
- Ability to follow instructions precisely

### Manufacturer Policy Overview

| Manufacturer | Typical method | Waiting period | Important limitation |
|--------------|----------------|-----------------|---------------------|
| Google Pixel | Fastboot command | Usually none | OEM Unlocking must be available; carrier variants can differ. |
| OnePlus | Fastboot command | Usually none | T-Mobile and some regional variants have extra restrictions. |
| Nothing | Fastboot command | Usually none | Confirm the model's current unlock policy. |
| Xiaomi/Redmi/POCO | Mi Unlock Tool | Often 7–30 days | Mi Account binding and Xiaomi policy apply. |
| Motorola | Unlock code | Usually none | The exact model must qualify for an unlock code. |
| Samsung | Download Mode, model-dependent | Varies | No generic fastboot unlock; region, chipset and One UI version matter. |
| Huawei | Generally unavailable on current devices | N/A | Official unlock codes are not generally offered. |

**Notes:**
- US carrier-locked models (Verizon, AT&T) often cannot unlock bootloader
- Always verify your specific model's unlockability

> [!IMPORTANT]
> ### Bootloader Unlock: Wall of Shame
> This community-maintained [repository](https://github.com/zenfyrdev/bootloader-unlock-wall-of-shame) tracks companies that make bootloader unlocking difficult or impossible. Check it before buying a new device.

EU residents interested in policy advocacy can review [Own Your Phone](https://www.ownyourphone.org/en/eci/), a draft European Citizens' Initiative proposing rules for bootloader unlocking and non-discrimination in essential services.

For AOSP's technical specification of unlock states and mandatory data erasure, see [Locking and Unlocking the Bootloader](https://source.android.com/docs/core/architecture/bootloader/locking_unlocking) and the [Android bootloader unlocking overview on Wikipedia](https://en.wikipedia.org/wiki/Bootloader_unlocking#Android).


---

## Universal Preparation (All Devices)

Complete these steps regardless of manufacturer before attempting bootloader unlock.

### Step 1: Enable Developer Options

1. Open **Settings**
2. Navigate to **About Phone** (or **About Device**)
3. Find **Build Number**
4. Tap **Build Number** 7 times rapidly
5. Enter your PIN/password when prompted
6. "Developer options now enabled" message appears

### Step 2: Enable Critical Developer Settings

1. Go to **Settings** > **System** > **Developer Options**
2. Enable **OEM Unlocking** (critical - required for unlock)
3. Enable **USB Debugging** (allows computer communication)
4. Enable **USB Debugging (Security Settings)** if available

**If OEM Unlocking is missing or greyed out:**
- Connect to WiFi and wait 24-48 hours
- Try different network (mobile data vs WiFi)
- Some carrier devices permanently block this option
- Device may not support unlocking

### Step 3: Install Platform Tools

**Windows:**
1. Download [Platform Tools](https://developer.android.com/studio/releases/platform-tools)
2. Extract to `C:\platform-tools\`
3. Add to PATH or use Command Prompt in that directory

**macOS:**
```bash
brew install android-platform-tools
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt install android-tools-adb android-tools-fastboot
```

**Linux (Arch):**
```bash
sudo pacman -S android-tools
```

### Step 4: Install USB Drivers (Windows Only)

Download and install manufacturer-specific drivers:
- [Google USB Driver](https://developer.android.com/studio/run/win-usb) (Pixel)
- [Samsung USB Driver](https://developer.samsung.com/android-usb-driver)
- Xiaomi USB Driver: included with Mi Unlock Tool
- For other OEMs, check this list: [OEM USB Drivers](https://developer.android.com/studio/run/oem-usb#Drivers)


### Step 5: Test ADB Connection

1. Connect device to computer via USB
2. Select **File Transfer** mode on device
3. Allow USB debugging when prompted (check "Always allow from this computer")
4. Open terminal/command prompt
5. Test connection:

```bash
adb devices
```

Expected output:
```
List of devices attached
1234567890ABCDEF    device
```

If device not listed:
- Reconnect USB cable
- Try different USB port
- Reinstall drivers (Windows)
- Verify USB debugging is enabled

### Step 6: Backup Your Data

**Essential backups:**
- Photos and videos (Google Photos, cloud storage, or direct USB copy)
- Contacts (Google Contacts sync or `.vcf` export)
- Messages (SMS Backup & Restore)
- App data (Google One / Android backup, [non-root backup options](../non-root-alternatives.md#backup), or [backup apps](../apps-and-modules/backup#backup-restore))
- Important documents and downloads
- Two-factor authentication recovery codes and passkeys

**Reminder:** Unlocking the bootloader erases all user data (`userdata` and metadata partitions).

---

## Manufacturer-Specific Guides

Select your device manufacturer for detailed instructions.

### Google Pixel

**Models:** Factory-unlocked Google Pixel devices (Pixel 1 through Pixel 10 series)

**Steps:**

1. Complete [Universal Preparation](#universal-preparation-all-devices)

2. Boot to fastboot mode:
```bash
adb reboot bootloader
```

Hardware method: Power off, then hold Power + Volume Down

3. Verify fastboot connection and unlock eligibility:
```bash
fastboot devices
fastboot flashing get_unlock_ability
```

(`get_unlock_ability: 1` confirms OEM Unlocking is allowed; `0` means OEM Unlocking is still disabled or carrier-blocked.)

::: danger DATA WIPE WARNING
Running `fastboot flashing unlock` and confirming on-device **permanently erases all user data** via a mandatory factory reset. Do not run `fastboot flashing unlock_critical` unless a low-level bootloader repair guide for your exact model explicitly requires it.
:::

4. Unlock bootloader:
```bash
fastboot flashing unlock
```

5. Use Volume keys to navigate to "Unlock the bootloader"

6. Press Power button to confirm

7. Device will factory reset and reboot

8. Verify unlock:
```bash
adb reboot bootloader
fastboot getvar unlocked
```

Should return: `unlocked: yes`

**Notes:**
- No waiting period or external unlock code on factory-unlocked Google Store / retail variants
- US carrier-locked variants (especially Verizon models, and carrier-financed phones until paid off and SIM-unlocked) gray out **OEM unlocking** permanently
- Ready for next step? See [Pixel rooting guide](./how-to-root-pixel-phone.md)

---

### Xiaomi / Redmi / POCO

**Requirements:**
- Eligible Xiaomi Account and SIM card with mobile data
- Xiaomi Community app authorization (required on HyperOS Global/EEA devices, subject to daily server quotas)
- Official Mi Unlock Tool (Windows)
- Server-assigned waiting period (commonly 72 to 720 hours depending on account history, model, and HyperOS policy)

**Phase 1: Apply for Unlock Permission**

1. On **HyperOS**, confirm unlock eligibility first (on Global/EEA builds, apply through **Xiaomi Community → Me → Unlock bootloader**; China-region HyperOS models enforce strict mainland account/level restrictions and many cannot be unlocked outside mainland China).
2. Bind your Xiaomi Account on the phone:
   - **Settings → Additional Settings → Developer Options → Mi Unlock Status**
   - Enable mobile data (turn Wi-Fi off temporarily) and tap **Add account and device**
3. Keep the SIM inserted and Xiaomi Account signed in during any server-assigned wait timer (commonly 72 hours / 3 days up to 720 hours / 30 days; follow the exact hours shown by the official tool).

**Phase 2: Unlock with Mi Unlock Tool**

1. Download the official [Mi Unlock Tool](https://en.miui.com/unlock/) (Windows)
2. Boot device to fastboot mode (`adb reboot bootloader`) and connect via USB
3. Sign in to Mi Unlock Tool with the exact same Xiaomi Account

::: danger DATA WIPE WARNING
Clicking **Unlock** in Mi Unlock Tool **erases all user data** on the device. Back up everything off-device before proceeding.
:::

4. Click **Unlock** and wait for verification, factory reset, and reboot

**Troubleshooting:**
- "Couldn't verify device" / remaining hours message: Wait the exact remaining period without logging out of your Xiaomi Account
- "Account not bound": Re-bind under **Mi Unlock Status** over mobile data
- Connection failure on AMD Ryzen USB 3 ports: Use a USB 2.0 port or powered USB 2.0 hub

**Next:** See [Xiaomi rooting guide](./how-to-root-xiaomi-phone.md) for full HyperOS eligibility rules, Anti-Rollback (ARB) checks, and rooting steps. Avoid unverified "bypass" tools or modified system APKs from third-party channels.

---

### OnePlus

**Models:** Factory-unlocked OnePlus devices (carrier-locked T-Mobile/Verizon variants require carrier SIM unlock or unlock token where supported)

**Steps:**

1. Complete [Universal Preparation](#universal-preparation-all-devices)

2. Boot to fastboot mode:
```bash
adb reboot bootloader
```

3. Verify fastboot connection:
```bash
fastboot devices
```

::: danger DATA WIPE WARNING
Unlocking the bootloader **wipes all user data**. Use the standard command for your generation rather than running random fastboot commands interchangeably.
:::

4. Unlock bootloader (modern OnePlus models):
```bash
fastboot flashing unlock
```

(Legacy OnePlus models from the OnePlus 6 era and older used `fastboot oem unlock`.)

5. Use Volume keys to select **UNLOCK THE BOOTLOADER** and press Power to confirm

6. Device will factory reset and reboot

**Notes:**
- Displays an Orange State / unlocked bootloader warning on boot
- Check `.500`/`.501`/`.503` anti-rollback (ARB) restrictions on newer OxygenOS 16 builds before flashing older images
- Continue with [OnePlus rooting guide](./how-to-root-oneplus-phone.md)

---

### Samsung Galaxy

**Critical:** Samsung unlocking is strictly model-, region-, and firmware-dependent. North American Snapdragon models (`U`, `U1`, `W`) keep the bootloader locked. Many international Exynos and eligible international Snapdragon models (`B`, `E`, `F`, `0`) allow unlocking in Download Mode, though newer One UI updates restrict OEM Unlocking in some regions. Verify your exact model number and CSC before proceeding.

**Compatibility Check:**

1. Enable **Developer Options** (tap **Settings → About phone → Software information → Build number** 7 times), connect to Wi-Fi, and check whether the **OEM unlocking** toggle appears.
2. In **Download Mode**, inspect the bootloader status screen: if **KG Status** (`KnoxGuard`) shows `Locked` or `Prenormal`, or `OEM Lock` remains locked without an unlock option, the current firmware/device state cannot be unlocked. See [Magisk's Samsung prerequisites](https://topjohnwu.github.io/Magisk/install.html#samsung-devices).

**Unlock Process (Supported International Models):**

1. Complete [Universal Preparation](#universal-preparation-all-devices) and toggle **OEM unlocking** ON in Developer Options.
2. Power off the device completely.
3. Hold **Volume Up + Volume Down** while plugging the USB cable into a computer to enter the Download Mode splash screen.

::: danger DATA WIPE & KNOX WARNING
Confirming bootloader unlock in Download Mode **factory-resets the phone and erases all user data**. Subsequent flashing of non-Samsung-signed images (such as Magisk or custom recovery) permanently blows the hardware **Knox Warranty Bit (`0x1`)**, which cannot be reset even after reflashing stock firmware and reflashing/relocking.
:::

4. **Long-press Volume Up** to enter **Device unlock mode**, then press **Volume Up** again to confirm bootloader unlock.
5. Wait for the automatic factory reset, complete initial setup, connect to Wi-Fi, and verify in Developer Options that **OEM unlocking** is present and greyed out in the **ON** state before flashing anything in Odin.

**Knox `0x1` Consequences (Permanent once tripped):**
- Hardware eFuse (`0x1`) is irreversibly tripped when unofficial binaries are flashed
- Samsung Wallet / Samsung Pay, Samsung Pass, Secure Folder, and Auto Blocker features relying on hardware Knox attestation stop working permanently
- Commercial warranty coverage for modification-related claims may be denied (statutory consumer rights vary by jurisdiction; see [Legal Disclaimer](../legal-disclaimer.md))

**Next Steps:**
- Continue with [Samsung rooting guide](./how-to-root-samsung-phone.md)
- Or review [Non-Root Alternatives](../non-root-alternatives.md) if preserving Knox features is essential

---

### Motorola

**Steps:**

**Phase 1: Obtain Unlock Code**

1. Visit [Motorola Bootloader Unlock](https://motorola-global-portal.custhelp.com/app/standalone/bootloader/unlock-your-device-a)

2. Sign in or create Motorola account

3. Complete [Universal Preparation](#universal-preparation-all-devices)

4. Boot to fastboot mode:
```bash
adb reboot bootloader
```

5. Get device identifier:
```bash
fastboot oem get_unlock_data
```

6. Copy the returned string (combine all lines, remove spaces and "(bootloader)" text)

7. Submit string on Motorola website

8. Receive unlock code via email (usually within hours)

**Phase 2: Apply Unlock Code**

1. Boot to fastboot mode if not already there

::: danger DATA WIPE & WARRANTY WARNING
Requesting and applying Motorola's unlock code records the unlock with Motorola, voids Motorola's standard commercial warranty per its portal agreement, and **erases all user data**.
:::

2. Apply unlock code:
```bash
fastboot oem unlock UNLOCK_CODE
```

Replace `UNLOCK_CODE` with code from email

3. Confirm unlock on device screen

4. Device will factory reset and reboot

**Notes:**
- Shows permanent "Bootloader Unlocked" warning on every boot
- Carrier-branded variants (Verizon, AT&T, Cricket, Tracfone) generally return ineligible on Motorola's portal
- Next: [Motorola rooting guide](./how-to-root-motorola-phone.md)

---

### Nothing Phone

**Models:** Nothing Phone (1), (2), (2a) / (2a) Plus, (3), (3a) series, and CMF Phone (1) / (2) Pro

**Steps:**

1. Complete [Universal Preparation](#universal-preparation-all-devices)

2. Boot to fastboot mode:
```bash
adb reboot bootloader
```

::: danger DATA WIPE WARNING
Running `fastboot flashing unlock` and confirming on-device **erases all user data**.
:::

3. Unlock bootloader:
```bash
fastboot flashing unlock
```

4. Use Volume keys to select unlock option

5. Press Power to confirm

6. Device will factory reset and reboot

**Notes:**
- Standard fastboot unlock works across both Snapdragon (`1`, `2`, `3`, `3a`) and MediaTek Dimensity (`2a`, `2a Plus`, CMF) Nothing models
- Partition targets (`boot` vs `init_boot`) vary by model; see [Nothing Phone rooting guide](./how-to-root-nothing-phone.md)

---

### Sony Xperia

**Steps:**

**Phase 1: Check Eligibility**

1. Visit [Sony Developer Portal](https://developer.sony.com/develop/open-devices/get-started/unlock-bootloader/)

2. Enter IMEI (dial `*#06#`)

3. Check if "bootloader unlock allowed: yes"
   - If no: Device cannot be unlocked

**Phase 2: Get Unlock Code**

1. Create Sony Developer account

2. Enter device details and IMEI

3. Receive unlock code

**Phase 3: Unlock**

1. Boot to fastboot mode

2. Apply unlock code:
```bash
fastboot oem unlock 0xUNLOCK_CODE
```

Replace `UNLOCK_CODE` with provided code

3. Device unlocks and reboots

**DRM Keys Loss:**
- Camera quality degrades (especially low-light)
- Some DRM-protected content may not play
- Cannot be reversed
- Some custom ROMs include camera fixes

---

### Other Manufacturers

**ASUS ROG Phone:**
- Official unlock tool available from ASUS
- Download from ASUS support site
- Follow in-app instructions

**Realme:**
- Deep Testing app method
- 7-day waiting period
- Limited model support

**OPPO:**
- Deep Testing app method
- 7-day waiting period
- Very limited model support

**Huawei/Honor:**
- No longer supported since 2018
- Cannot unlock newer models

---

## Post-Unlock Steps

After the phone reboots and you complete initial setup, choose a root method rather than flashing files at random. Continue with the [Magisk root guide](./magisk-guide.md), [KernelSU guide](./kernelsu-guide.md) or [APatch guide](./apatch-guide.md). If you need a recovery first, follow the [custom recovery installation guide](./how-to-install-custom-recovery.md).
After successfully unlocking bootloader:

### Step 1: Initial Setup

Device boots to setup wizard (all data erased).

1. Complete Android setup process
2. Re-enable Developer Options (tap Build Number 7 times)
3. Enable USB Debugging again
4. Optionally re-enable OEM Unlocking (for future modifications)

### Step 2: Verify Unlock

```bash
adb reboot bootloader
fastboot getvar unlocked
```

Should return: `unlocked: yes` or `unlocked: 1`

Or:
```bash
fastboot oem device-info
```

Look for "Device unlocked: true"

### Step 3: Next Steps

**Typical progression:**

1. **Root Your Device (Image Patching, No Custom Recovery Needed):**
   - [Magisk Guide](./magisk-guide.md) - Patches `init_boot` / `boot` / Samsung `AP`; widest compatibility
   - [KernelSU Guide](./kernelsu-guide.md) - Kernel-enforced root with App Profiles and metamodules
   - [APatch Guide](./apatch-guide.md) - Kernel-patching root for supported `boot.img` kernels
   - [Compare all methods](./root-framework-comparison.md)

2. **Optional Custom Recovery or Custom ROM (Only When Needed):**
   - Modern Android 10+ root setups do **not** require TWRP or OrangeFox. Only install a custom recovery if a [Custom ROM](./custom-rom-installation.md) or device-specific workflow explicitly calls for one; see the [Custom Recovery Guide](./how-to-install-custom-recovery.md).

3. **Post-Root Configuration:**
   - Install [essential starter apps](../apps-and-modules/#starter-kit-must-have-apps)
   - Configure [system-wide ad blocking](../general-guides/android-adblocking.md)
   - [Safely remove bloatware](../general-guides/android-apps-debloating.md)
   - Browse [900+ apps and modules](../apps-and-modules/)

### Step 4: Security Considerations

**Important reminders:**
- Banking apps may detect unlocked bootloader (see [root hiding solutions](../apps-and-modules/root-management#root-hiding-play-integrity))
- Set up strong screen lock
- Only install trusted software
- Be cautious with root permissions
- Keep device software updated
- Review our [troubleshooting guide](../troubleshooting.md) for common issues

---

## Troubleshooting

### OEM Unlocking Missing or Greyed Out

**Causes:**
- Carrier restriction (permanent)
- FRP (Factory Reset Protection) active
- Device not connected to internet
- Insufficient wait time after initial setup

**Solutions:**
- Connect to WiFi and wait 24-48 hours
- Try mobile data instead of WiFi (or vice versa)
- Remove Google account, factory reset, wait 48 hours
- If carrier device, may be permanently locked

### Fastboot Not Recognized

**Symptoms:** Computer doesn't detect device in fastboot mode

**Solutions:**
- Install proper USB drivers (Windows)
- Try different USB port (USB 2.0 often more reliable)
- Use different USB cable (must support data transfer)
- Boot to fastboot using hardware keys instead of ADB
- Try different computer
- Disable USB Selective Suspend (Windows Power Options)

### "Remote: Not Allowed" Error

**Causes:**
- OEM Unlocking not enabled
- Device doesn't support unlocking
- Carrier restriction

**Solutions:**
- Verify OEM Unlocking is enabled in Developer Options
- Check device compatibility
- Verify not carrier-locked model

### Device Won't Boot After Unlock

**Symptoms:** Stuck on boot logo or bootloop

**Solutions:**
1. Wait 10 minutes (first boot after userdata wipe rebuilds storage encryption and system caches)
2. Force restart: Hold Power button 10-15 seconds
3. Boot into stock recovery and run **Wipe data / factory reset** (modern A/B devices do not have a separate `/cache` partition)
4. Flash matching stock firmware using your manufacturer's official tool (Android Flash Tool, Odin, Mi Flash, or Rescue and Smart Assistant); see [Emergency Recovery](../troubleshooting.md#emergency-recovery)

**Prevention:** Always download matching stock firmware before unlocking for emergency recovery.

### "Waiting for Device" Message

**Causes:** Fastboot/ADB connection issues

**Solutions:**
- Verify device appears in `fastboot devices` or `adb devices`
- Reinstall USB drivers (Windows)
- Try different USB port
- Use USB 2.0 port instead of USB 3.0
- Run command prompt as administrator (Windows)

### Unlock Process Interrupted

If power loss or USB disconnect occurs during unlock:

1. Boot back into bootloader (`fastboot`) or Download Mode using hardware buttons
2. Check lock state (`fastboot getvar unlocked` on fastboot devices) and re-run the manufacturer's documented unlock step if still locked
3. Do **not** flash a random `boot.img`; if the device still fails to boot, restore the complete matching stock firmware package per [Emergency Recovery](../troubleshooting.md#emergency-recovery)

---

## Additional Resources

**Official Documentation:**
- [AOSP Locking and Unlocking the Bootloader](https://source.android.com/docs/core/architecture/bootloader/locking_unlocking)
- [Fastboot Documentation](https://android.googlesource.com/platform/system/core/+/master/fastboot/)

**Community Resources:**
- [XDA Forums](https://xdaforums.com/) - Device-specific guides
- [Bootloader Unlock Wall of Shame](https://github.com/zenfyrdev/bootloader-unlock-wall-of-shame) - Manufacturer restrictions tracker

**Emergency Recovery:**
- Keep stock firmware downloaded
- Know your device's EDL/download mode
- Bookmark device-specific unbrick guides

**Related Guides:**
- [Main Rooting Guide](./index.md) - Complete overview
- [Custom Recovery Installation](./how-to-install-custom-recovery.md) - Optional custom recovery setup
- [Magisk Root Guide](./magisk-guide.md) - Primary root method
- [FAQ](../faqs.md) - Additional Q&A
- [Troubleshooting Guide](../troubleshooting.md) - Common issues

---

## Safety Reminder

Bootloader unlocking is the standard prerequisite for persistent root and custom ROMs, and carries important consequences:

- All user data is erased during unlock
- Commercial warranty coverage for modification-related damage may be affected (and hardware flags such as Samsung Knox `0x1` cannot be reset once tripped)
- Verified boot protections are relaxed while unlocked
- Apps enforcing hardware-backed Play Integrity (`MEETS_DEVICE_INTEGRITY` / `STRONG`) may refuse to run

Only proceed after backing up all data off-device and confirming the exact restore procedure for your model.

**When ready:** Proceed to [Custom Recovery Installation](./how-to-install-custom-recovery.md) or [Root Installation](./index.md#choosing-a-root-method)

----
