---
title: "Android Debloating"
description: "Remove or disable pre-installed Android bloatware using App Manager, Canta with Shizuku, or ADB commands, with recovery steps and FOSS replacements."
head:
  - - meta
    - name: author
      content: Awesome Android Root
  - - meta
    - name: robots
      content: index, follow
  - - meta
    - property: og:title
      content: "Remove Android Bloatware with App Manager, Canta & ADB"
  - - meta
    - property: og:description
      content: "Remove or disable pre-installed Android bloatware using App Manager, Canta with Shizuku, or ADB commands, with recovery steps and FOSS replacements."
  - - meta
    - property: og:image
      content: https://awesome-android-root.xyz/images/og/android-debloating.png
  - - meta
    - name: twitter:title
      content: "Remove Android Bloatware with App Manager, Canta & ADB"
  - - meta
    - name: twitter:description
      content: "Remove or disable pre-installed Android bloatware using App Manager, Canta with Shizuku, or ADB commands, with recovery steps and FOSS replacements."
  - - meta
    - name: twitter:creator
      content: "@awsm_and_root"
  - - meta
    - name: twitter:image
      content: https://awesome-android-root.xyz/images/og/android-debloating.png
  - - meta
    - name: twitter:image:alt
      content: Android Debloating Guide - Remove Bloatware Safely
---

# How to Remove Bloatware Safely Using App Manager or Canta

Android devices often ship with pre-installed apps (bloatware) that consume storage, run in the background, and duplicate basic utilities. This guide covers on-device debloating with **App Manager** and **Canta**, plus desktop ADB options such as **[Universal Android Debloater Next Generation (UAD-ng)](https://github.com/Universal-Debloater-Alliance/universal-android-debloater-next-generation)**.

## What is Bloatware?

Bloatware refers to pre-installed applications that:
- Come bundled with your device by the manufacturer
- Cannot be easily uninstalled through normal means
- Often include tracking, advertising, or unnecessary functionality
- Consume system resources even when not actively used
- May include Google apps, social media apps, carrier apps, and OEM utilities

## Important Safety Information

**WARNING**: Always create a backup before debloating and understand the risks:

- **Not truly deleted**: System apps remain in `/system` partition but are disabled for users
- **Factory reset restores**: All debloated apps return after factory reset
- **Dependency risks**: Some system functions may depend on these apps
- **Recovery possible**: Most changes can be reversed using the same tools

## Method 1: App Manager Debloater

App Manager includes a built-in debloater that uses the comprehensive [Android Debloat List](https://github.com/MuntashirAkon/android-debloat-list) project for intelligent recommendations. Find it in our [app management collection](../apps-and-modules/system#app-package-management).

### Requirements

- **App Manager v4.0.0+** installed
- **Root access** ([rooting guide](../rooting-guides/)) OR **ADB debugging** enabled ([setup guide](../rooting-guides/how-to-unlock-bootloader.md#step-5-test-adb-connection))
- Android 5.0+ (recommended Android 7.0+)

### Setup Instructions

#### For Root Users
1. Install App Manager from [F-Droid](https://f-droid.org/packages/io.github.muntashirakon.AppManager) or [GitHub](https://github.com/MuntashirAkon/AppManager/releases)
2. Grant root permission when prompted
3. Open App Manager - it will automatically detect root access

#### For ADB or Shizuku Users (No Root)
1. **Recommended on Android 11+:** Enable **Developer Options → Wireless Debugging** and pair App Manager directly in its settings, or start **[Shizuku](https://github.com/RikkaApps/Shizuku/releases)** and set App Manager's mode to **ADB** / **Shizuku**.
2. **Android 10 and older (USB-started TCP ADB):** Connect to a PC, run `adb tcpip 5555`, and set App Manager's mode to **ADB over TCP**. Only use `adb tcpip 5555` on a trusted private network, because port 5555 is unauthenticated until reboot.

### Using App Manager Debloater

#### Step 1: Access Debloater
1. Open App Manager
2. Tap the **three-dots menu** in top-right corner
3. Select **Debloater**

#### Step 2: Review Bloatware Categories
App Manager categorizes apps based on safety levels:

- **Safe (Recommended)**: Can be removed without issues
- **Caution (Advanced)**: May break minor functionality
- **Expert**: May break important features
- **Unsafe**: High risk of system instability

#### Step 3: Select Apps for Removal
1. **Review descriptions**: Tap any app to see detailed information
2. **Check alternatives**: Many entries suggest replacement apps
3. **Start conservative**: Begin with "Safe" category only
4. **Use filters**: Sort by OEM, Google, or carrier apps

#### Step 4: Remove Bloatware
1. Select apps using checkboxes
2. Tap **Disable** (or **Freeze** on root) first when testing unfamiliar OEM services, or **Uninstall** once confirmed safe:
   - **Disable / Freeze (recommended first):** Keeps the package installed while stopping execution and background activity, making reversal immediate
   - **Uninstall:** In non-root ADB mode, removes the package for the current user (`--user 0`) while keeping the base APK in `/system`; in root mode, verify you are uninstalling for the user rather than modifying read-only system partitions

#### Step 5: Create Backup Profile (Optional)
1. Go to **Profiles** page
2. Create new profile with selected debloat apps
3. Save for easy restoration if needed

### Advanced Features

#### Batch Operations
- Remove multiple apps simultaneously
- Export/import debloating configurations
- Apply profiles across multiple devices

#### Component Blocking
For apps you can't fully remove:
1. Open app in **App Details**
2. Go to **Components** tabs
3. Block specific **trackers** or **services**
4. Apply rules to prevent background activity

## Method 2: Canta (Shizuku-Based)

Canta is a modern, user-friendly debloating tool that works without root using the Shizuku framework.

### Requirements

- **Android 9.0+** (API level 28+)
- **Shizuku** app installed and activated
- **Canta** app installed

### Setup Instructions

#### Step 1: Install Shizuku
1. Download Shizuku from [GitHub Releases](https://github.com/RikkaApps/Shizuku/releases) (most current) or [Google Play](https://play.google.com/store/apps/details?id=moe.shizuku.privileged.api). On Android 16+, use a maintained [Shizuku fork](../apps-and-modules/development.md#shizuku-forks) if the upstream build fails to pair.
2. **Android 11+:** Enable **Developer Options → Wireless Debugging**, pair Shizuku, and tap **Start** inside the app.
3. **Android 9-10:** Enable **USB Debugging**, connect to a PC, and run the `adb shell sh ...` start command shown inside the Shizuku app.

#### Step 2: Install Canta  
Download from:
- [F-Droid](https://f-droid.org/en/packages/io.github.samolego.canta/)
- [GitHub Releases](https://github.com/samolego/Canta/releases)
- [Google Play Store](https://play.google.com/store/apps/details?id=io.github.samolego.canta) (testing)

### Using Canta

#### Step 1: Verify Shizuku Connection
1. Open Canta
2. Ensure Shizuku permission is granted
3. Check for green "Connected" status

#### Step 2: Browse and Filter Apps
1. **Search**: Use search bar for specific apps
2. **Filter**: Switch between All/System/User apps
3. **Categories**: View by app type or OEM

#### Step 3: Review App Information
Canta shows detailed info for each app:
- **Package name** and **description**
- **Safety rating** from Universal Debloat List
- **Alternative suggestions** when available
- **Dependencies** and **warnings**

#### Step 4: Remove Bloatware
1. **Long-press** app or use **checkbox selection**
2. Tap **trash/delete icon**
3. Confirm removal in dialog
4. Apps are uninstalled for current user

#### Step 5: Monitor Removed Apps
- **"See uninstalled"** tab shows removed apps
- **Restore** any app if issues occur
- **Auto-detection** finds previously removed apps

### Advanced Canta Features

#### Batch Selection
- **Select All** button for bulk operations
- **Filter then select** for targeted removal
- **Multi-select** with checkboxes

#### Safety Features
- **No bootloop risk** - system partition unchanged
- **Restore capability** - easily undo changes
- **Dependency warnings** - alerts about app relationships

## Best Practices for Safe Debloating

### Pre-Debloating Checklist

1. **✅ Research thoroughly**: Understand what each app does
2. **✅ Start small**: Remove only obvious bloatware initially
3. **✅ Create backups**: Note removed apps for restoration
4. **✅ Test functionality**: Verify core features work after removal
5. **✅ Keep tools available**: Maintain ADB/root access for fixes

### Recommended Removal Order

#### Phase 1: Obviously Safe Apps
- **Social media** (Facebook, Instagram, Twitter)
- **Games** and **entertainment** apps
- **Carrier bloatware** (carrier-specific apps)
- **OEM duplicates** (when Google equivalent exists)

#### Phase 2: Advanced Removals
- **Google apps** you don't use (Google Books, Movies, etc.)
- **Assistant/AI features** (Google Assistant, Bixby)
- **Cloud services** you don't need (Google Drive if using alternatives)

#### Phase 3: Expert Level
- **System UI elements** (certain themes, wallpapers)
- **Backup/sync services** (if using alternatives)
- **Accessibility services** (if unused)

### Apps to NEVER Remove

❌ **Critical System Components**:
- Android System/System UI
- Phone/Dialer apps
- Settings app
- Package installer
- Core Google Play Services (if using Play Store)

## Troubleshooting Common Issues

### App Still Appears After Removal
**Cause**: App disabled but not fully removed  
**Solution**: 
- Try "Uninstall for all users" in App Manager
- Use ADB command: `adb shell pm uninstall --user 0 package.name`

### Feature Stopped Working
**Cause**: Removed dependency app  
**Solution**:
1. Check recently removed apps
2. Restore most recent removals one by one
3. Test functionality after each restoration

### Boot Loop (Rare)
**Cause**: Critical system dependency disabled or uninstalled
**Solution**:
1. If USB Debugging was authorized and ADB comes online during boot, restore the package before wiping data:
   ```bash
   adb wait-for-device shell cmd package install-existing <package.name>
   adb shell pm enable <package.name>
   ```
2. If ADB cannot connect and the device cannot boot into Safe Mode, boot into stock recovery and perform a **factory reset** (this wipes all user data and restores per-user uninstalled system apps).

### ADB Connection Issues
**Cause**: Network or permission problems  
**Solution**:
- Restart ADB daemon: `adb kill-server && adb start-server`
- Re-enable USB debugging
- Use different USB port/cable

## Alternative Apps and Replacements

Before disabling a default dialer, launcher, or keyboard, install and set a working replacement first so you do not lose input or home-screen access. Open-source options (explore more in our [apps collection](../apps-and-modules/)):

### Core Apps
- **Launcher**: [Lawnchair](https://lawnchair.app/) (see [more launchers](../apps-and-modules/customization#launchers-home-screen))
- **Gallery**: [Fossify Gallery](https://github.com/FossifyOrg/Gallery)
- **File Manager**: [Material Files](https://github.com/zhanghai/MaterialFiles) (see [file managers](../apps-and-modules/file-management#file-managers))
- **Camera**: [Open Camera](https://opencamera.sourceforge.io/)

### Communication
- **SMS**: [QUIK SMS](https://github.com/quik-sms/quik)
- **Email**: [FairEmail](https://email.faircode.eu/), [Thunderbird / K-9 Mail](https://k9mail.app/)
- **Browser**: [Firefox](https://www.mozilla.org/en-US/firefox/mobile/), [Brave](https://github.com/brave/brave-browser)

### Productivity
- **Notes**: [Standard Notes](https://standardnotes.com/), [Joplin](https://joplinapp.org/)
- **Calendar**: [Fossify Calendar](https://github.com/FossifyOrg/Calendar)
- **Keyboard**: [HeliBoard](https://github.com/HeliBorg/HeliBoard)

## Monitoring and Maintenance

### Regular Maintenance Tasks

1. **Review new bloatware**: Check after system updates
2. **Monitor battery usage**: Ensure removed apps aren't running
3. **Update debloat lists**: Keep App Manager updated for latest recommendations
4. **Test core functions**: Periodically verify all essential features work

For performance tools unrelated to app removal, browse [performance optimization apps](../apps-and-modules/performance#performance-optimization).

## Command Line Debloating

For advanced users, use ADB commands:

```bash
# List all packages
adb shell pm list packages

# Uninstall specific package
adb shell pm uninstall --user 0 com.example.bloatware

# Disable package
adb shell pm disable-user --user 0 com.example.bloatware

# Restore package
adb shell cmd package install-existing com.example.bloatware
```

## Choosing a method

- Choose **App Manager** for root/ADB access, safety categories, component blocking, and profile support.
- Choose **Canta** for a Shizuku-based workflow without conventional root.

Use the restore steps above if an app or device feature stops working.

## Related Guides

- [How to Root Android Devices](../rooting-guides/) - Get root access for advanced debloating
- [ADB Setup Guide](../rooting-guides/how-to-unlock-bootloader.md#step-5-test-adb-connection) - Enable USB debugging
- [System-Wide Ad Blocking](./android-adblocking.md) - Block ads after debloating
- [App Management Tools](../apps-and-modules/system#app-package-management) - More app control solutions
- [Performance Optimization Apps](../apps-and-modules/performance#performance-optimization) - Further speed improvements
- [Backup Solutions](../apps-and-modules/backup#backup-restore) - Protect your data before debloating
