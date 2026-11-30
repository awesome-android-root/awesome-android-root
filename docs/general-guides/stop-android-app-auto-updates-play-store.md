---
layout: doc
title: Stop Play Store App Auto Updates
description: "Step-by-step guide to stop automatic Google Play Store app updates on a rooted device by detaching apps with the Zygisk Detach module."
head:
  # Canonical and preconnect links
  - - meta
    - property: og:title
      content: Stop Play Store App Auto Updates | Zygisk Detach Guide
  - - meta
    - property: og:description
      content: Step-by-step guide to stop automatic Google Play Store app updates on rooted Android devices by detaching apps with Zygisk Detach.
  - - meta
    - property: og:image
      content: https://awesome-android-root.xyz/images/og/zygisk-detach.png
  - - meta
    - property: og:image:secure_url
      content: https://awesome-android-root.xyz/images/og/zygisk-detach.png
  - - meta
    - property: og:image:alt
      content: How to Stop Android App Auto Updates from Play Store - Zygisk Detach Guide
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
    - property: og:updated_time
      content: 2026-10-15T00:00:00Z

  # Stop App Updates specific Twitter Card
  - - meta
    - name: twitter:creator
      content: "@awsm_and_root"
  - - meta
    - name: twitter:title
      content: Stop Play Store App Auto Updates | Zygisk Detach Tutorial
  - - meta
    - name: twitter:description
      content: Stop automatic Google Play Store app updates on Magisk, KernelSU, or APatch by detaching selected apps with Zygisk Detach.
  - - meta
    - name: twitter:image
      content: https://awesome-android-root.xyz/images/og/zygisk-detach.png
  - - meta
    - name: twitter:image:alt
      content: Android app auto updates disable guide - Zygisk Detach method for rooted devices

  # Stop App Updates specific social tags
  - - meta
    - property: article:author
      content: https://github.com/awesome-android-root/awesome-android-root
  - - meta
    - property: article:publisher
      content: https://awesome-android-root.xyz
  - - meta
    - property: article:section
      content: Android Root Guides
  - - meta
    - property: article:tag
      content: Stop App Updates
  - - meta
    - property: article:tag
      content: Disable Auto Update Android
  - - meta
    - property: article:tag
      content: Zygisk Detach
  - - meta
    - property: article:tag
      content: Magisk Modules
  - - meta
    - property: article:tag
      content: KernelSU
  - - meta
    - property: article:tag
      content: Play Store Auto Update
  - - meta
    - property: article:tag
      content: Android App Management
  - - meta
    - property: article:tag
      content: Root Android Apps
  - - meta
    - property: article:tag
      content: Prevent App Updates
  - - meta
    - property: article:tag
      content: Detach Apps Play Store

  # SEO optimization meta tags
  - - meta
    - name: robots
      content: index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1
  - - meta
    - name: googlebot
      content: index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1
  - - meta
    - name: bingbot
      content: index, follow
  # Stop App Updates specific keywords

---

# How to Stop App Updates from Play Store (Detach Apps)

Unchecking **Enable auto update** on an app's Play Store page stops background updates for that app, but Google Play still lists it under **Pending downloads** and overwrites modified builds (such as root-mounted ReVanced or downgraded APKs) when you tap **Update all**. **Zygisk Detach** hooks the Play Store database via Zygisk so selected packages disappear from Play Store update lists while Zygisk remains active.

## What is App Detaching?

App detaching removes the ownership link between an installed package and Google Play Store's local library database. While the module is active, detached apps do not appear in Play Store update queues. If you prefer an Xposed/LSPosed hook instead of a Zygisk module, see update-blocking modules such as **UpdateLocker** in [App Modifications](../apps-and-modules/app-modifications.md).

## Prerequisites

**Need root first?** Start with the [rooting guides](../rooting-guides/) and follow the instructions for your device.

**Required:**
- ✅ **Rooted Android device** ([Magisk](../rooting-guides/magisk-guide.md), [KernelSU](../rooting-guides/kernelsu-guide.md), or [APatch](../rooting-guides/apatch-guide.md))
- ✅ **One active Zygisk implementation** (Magisk's built-in Zygisk, or a standalone provider such as [ZygiskNext, ReZygisk, or NeoZygisk](../resources.md#zygisk-implementations) on KernelSU/APatch). Ensure Google Play Store (`com.android.vending`) is **not** unmounted or placed on an enforced DenyList that strips Zygisk hooks before Zygisk Detach runs.

## Method 1: Using GUI App (Easiest)

### Step 1: Install Zygisk Detach Module

1. **Download** [Zygisk Detach Module](https://github.com/j-hc/zygisk-detach/releases) (latest `.zip` file)
2. **Flash in Magisk/KernelSU:**
   - Open your root manager → Modules → Install from storage
   - Select the downloaded zip file
3. **Reboot** your device

### Step 2: Install Detach App

1. **Download** [Zygisk Detach App](https://github.com/j-hc/zygisk-detach-app/releases) (latest `.apk` file)
2. **Install** the APK on your device
3. **Open** the app and grant root permissions
4. **Select apps** you want to detach
5. **Apply changes** - done!

## Method 2: Using Terminal (Advanced)

### Step 1: Install Module (Same as above)

Follow Step 1 from Method 1.

### Step 2: Use Terminal Commands

1. **Open terminal** (Termux or similar)
2. **Run detach command:**
   ```bash
   su
   detach
   ```
3. **Select apps** from the list to detach
4. Changes apply immediately

*If command fails, try:*
```bash
su -c /data/adb/modules/zygisk-detach/detach
```

## Enable Zygisk (If Not Enabled)

**Magisk users:**
1. Open Magisk → Settings → Enable "Zygisk" → Reboot

**KernelSU and APatch users:**
1. Install one compatible Zygisk module ([ZygiskNext, ReZygisk, or NeoZygisk](../resources.md#zygisk-implementations)) if your setup does not already include built-in Zygisk → Reboot

## Verify Detachment

1. Force-stop and reopen Google Play Store
2. Search for the detached app or check **Manage apps & device**
3. Detached apps no longer appear in your **Updates available** queue
4. ✅ App successfully detached!

## How to Re-attach Apps

**Using GUI App:** Open the detach app → Select detached apps → Re-attach

**Using Terminal:** Run `su` then `detach` → Select apps to re-attach

## Troubleshooting

**Module not working?**
- Ensure device is properly rooted and Zygisk shows active in your root manager
- Check that Google Play Store is not blocked from Zygisk injection by DenyList or KernelSU App Profile umount settings
- Reboot after installing the module

**Command not found?**
- Try full path: `su -c /data/adb/modules/zygisk-detach/detach`
- Verify module is installed and active

**Apps still updating?**
- Re-apply detachment in Zygisk Detach and force-stop Google Play Store
- Only clear Google Play Store data (**Settings → Apps → Google Play Store → Storage → Clear storage**) as a last resort, as clearing storage resets Play Store preferences and account selection; re-detach immediately afterward
- Note that booting into Safe Mode or losing root disables Zygisk, allowing Play Store to re-sync app ownership until Zygisk Detach runs again

## Important Notes

**Security Warning:** Detached apps won't receive security updates. Only detach apps you specifically don't want updated.

✅ **Best Practices:**
- Keep banking/security apps attached
- Manually check for important updates
- Backup data before detaching critical apps

## Related Guides

- [Zygisk modules and tools](../apps-and-modules/root-management#zygisk)
- [Rooting guides](../rooting-guides/)
- [Troubleshooting](../troubleshooting.md)
