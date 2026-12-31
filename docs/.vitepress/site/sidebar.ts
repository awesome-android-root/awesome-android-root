/** Top navigation and per-section sidebars. `icon` keys become inline SVG via withIcons. */
import { fileURLToPath } from 'node:url'
import type { DefaultTheme } from 'vitepress'
import { withIcons } from '../icons.ts'
import type { IconName } from '../icons.ts'
import { publishedUpdateSummaries } from './updates-source.ts'

const DOCS_DIR = fileURLToPath(new URL('../../', import.meta.url))
/** Recent update posts in the /updates sidebar; older posts stay on the index. */
const RECENT_UPDATES = 10

type NavLink = { text: string; link: string; icon?: IconName }
type MenuGroup = { text: string; items: MenuItem[]; icon?: IconName }
type LinkedGroup = MenuGroup & { link: string }
type MenuItem = NavLink | MenuGroup

const link = (text: string, href: string, icon?: IconName): NavLink => ({ text, link: href, ...(icon ? { icon } : {}) })

const group = (text: string, items: MenuItem[], icon?: IconName): MenuGroup =>
  ({ text, items, ...(icon ? { icon } : {}) })
const PROJECT_LINKS = [
  link('About', '/about'),
  link('Contributing', '/contributing'),
  link('Contact', '/contact'),
  link('Privacy', '/privacy'),
  link('Legal Disclaimer', '/legal-disclaimer')
]
const HELP_LINKS = [
  link('FAQ', '/faqs'),
  link('Troubleshooting', '/troubleshooting'),
  link('Resources', '/resources'),
  link('Non-Root Alternatives', '/non-root-alternatives')
]

const PROJECT_GROUP = group('Project', PROJECT_LINKS, 'file-text')
const HELP_GROUP = group('Help', HELP_LINKS, 'circle-question-mark')

/** A category page: its group links to the page, its items to the page sections. */
const category = (text: string, page: string, icon: IconName, sections: [string, string][]): LinkedGroup =>
  ({ ...group(text, sections.map(([label, anchor]) => link(label, `/apps-and-modules/${page}#${anchor}`)), icon), link: `/apps-and-modules/${page}` })

export const nav = withIcons([
  { text: 'Home', link: '/' },
  { text: 'Apps & Modules', link: '/apps-and-modules/', activeMatch: '^/apps-and-modules/' },
  { text: 'Rooting Guides', link: '/rooting-guides/', activeMatch: '^/rooting-guides/' },
  { text: 'Tutorials', link: '/general-guides/', activeMatch: '^/general-guides/' },
  { text: 'Updates', link: '/updates/', activeMatch: '^/updates/' },
  {
    text: 'Help',
    items: [
      { text: 'Support', items: HELP_LINKS },
      { text: 'Project', items: PROJECT_LINKS }
    ]
  }
])

const APP_CATEGORIES: LinkedGroup[] = [
  category('Root Management', 'root-management', 'wrench', [
    ['Root Managers', 'root-managers'],
    ['Temporary Root (Locked Bootloader)', 'temporary-root-locked-bootloader'],
    ['Module Managers', 'module-managers'],
    ['Metamodules', 'metamodules'],
    ['LSPosed & Xposed', 'lsposed-xposed'],
    ['Zygisk', 'zygisk'],
    ['Root Hiding & Play Integrity', 'root-hiding-play-integrity'],
    ['Susfs', 'susfs'],
    ['Bootloop Protection', 'bootloop-protection'],
    ['Root Detection & Testing', 'root-detection-testing']
  ]),
  category('System', 'system', 'settings', [
    ['System Tweaks', 'system-tweaks'],
    ['WebView', 'webview'],
    ['System UI & Framework', 'system-ui-framework'],
    ['AOSP (Android Open Source Project)', 'aosp-android-open-source-project'],
    ['ColorOS (Oppo)', 'coloros-oppo'],
    ['Flyme (Meizu)', 'flyme-meizu'],
    ['HyperOS (Xiaomi)', 'hyperos-xiaomi'],
    ['NothingOS', 'nothingos'],
    ['One UI (Samsung)', 'one-ui-samsung'],
    ['Onyx', 'onyx'],
    ['OriginOS (vivo)', 'originos-vivo'],
    ['Oxygen OS (OnePlus)', 'oxygen-os-oneplus'],
    ['ZUI', 'zui'],
    ['Boot & Startup', 'boot-startup'],
    ['App & Package Management', 'app-package-management'],
    ['Permissions & AppOps', 'permissions-appops'],
    ['System Information & Diagnostics', 'system-information-diagnostics']
  ]),
  category('Performance & Battery', 'performance', 'zap', [
    ['Performance Optimization', 'performance-optimization'],
    ['Kernel Management', 'kernel-management'],
    ['Memory & RAM', 'memory-ram'],
    ['Battery Optimization', 'battery-optimization'],
    ['Charging & Power', 'charging-power'],
    ['Task & Process Management', 'task-process-management']
  ]),
  category('Privacy', 'privacy', 'eye-off', [
    ['Privacy Tools', 'privacy-tools'],
    ['Device ID & Spoofing', 'device-id-spoofing'],
    ['App Isolation', 'app-isolation'],
    ['Location & GPS', 'location-gps']
  ]),
  category('Security', 'security', 'lock-keyhole', [
    ['Security Tools', 'security-tools'],
    ['Firewalls & Filtering', 'firewalls-filtering']
  ]),
  category('Ad Blocking', 'ad-blocking', 'shield-off', [
    ['Ad & Tracker Blocking', 'ad-tracker-blocking'],
    ['DNS & Network Filtering', 'dns-network-filtering']
  ]),
  category('App Modifications', 'app-modifications', 'puzzle', [
    ['App Patchers', 'app-patchers'],
    ['App Mods', 'app-mods'],
    ['Social Media Mods', 'social-media-mods'],
    ['Browser Mods', 'browser-mods'],
    ['Media & Camera Mods', 'media-camera-mods'],
    ['Signature & Verification', 'signature-verification']
  ]),
  category('Debloating', 'debloating', 'eraser', [['Debloating Apps & Modules', 'debloating-apps-modules']]),
  category('File Management', 'file-management', 'folder-tree', [
    ['File Managers', 'file-managers'],
    ['Cleaning', 'cleaning'],
    ['File & Partition Tools', 'file-partition-tools']
  ]),
  category('Backup & Restore', 'backup', 'database-backup', [['Backup & Restore', 'backup-restore']]),
  category('Customization', 'customization', 'palette', [
    ['Themes & Visual Mods', 'themes-visual-mods'],
    ['Launchers & Home Screen', 'launchers-home-screen'],
    ['Status Bar & Navigation', 'status-bar-navigation'],
    ['Gestures & Controls', 'gestures-controls'],
    ['Fonts & Emojis', 'fonts-emojis'],
    ['Notifications', 'notifications'],
    ['Lockscreen & AOD', 'lockscreen-aod'],
    ['Screen & Display', 'screen-display']
  ]),
  category('Audio', 'audio', 'audio-lines', [
    ['Audio Enhancement', 'audio-enhancement'],
    ['Audio Control', 'audio-control'],
    ['Audio Effects', 'audio-effects']
  ]),
  category('Networking', 'networking', 'globe', [
    ['VPN & Proxy', 'vpn-proxy'],
    ['Network Tools', 'network-tools'],
    ['Wi-Fi & Mobile Data', 'wi-fi-mobile-data'],
    ['Bluetooth & NFC', 'bluetooth-nfc']
  ]),
  category('Gaming', 'gaming', 'gamepad-2', [
    ['Gaming Optimization', 'gaming-optimization'],
    ['Game Modifications & Tools', 'game-modifications-tools']
  ]),
  category('Development & Automation', 'development', 'square-terminal', [
    ['Terminal & Shell', 'terminal-shell'],
    ['ADB & Debugging', 'adb-debugging'],
    ['Developer Tools', 'developer-tools'],
    ['Linux Environments', 'linux-environments'],
    ['Automation', 'automation'],
    ['Hardware & Sensors', 'hardware-sensors']
  ]),
  category('General Utilities', 'utilities', 'box', [
    ['Sync & File Transfer', 'sync-file-transfer'],
    ['Reboot & Power', 'reboot-power'],
    ['Sharing & Intent Tools', 'sharing-intent-tools'],
    ['Communication & Messaging', 'communication-messaging'],
    ['General Toolboxes', 'general-toolboxes']
  ])
]

const sidebarGroups: Record<string, MenuItem[]> = withIcons({
  '/rooting-guides/': [
    group('Guide Overview', [
      link('Table of Contents', '/rooting-guides/'),
      link('Understanding Root', '/rooting-guides/#understanding-root-access'),
      link('Benefits vs Risks', '/rooting-guides/#benefits-vs-risks'),
      link('Safety First', '/rooting-guides/#prerequisites-and-safety')
    ], 'book-open'),
    group('Root Methods', [
      link('Compare Methods', '/rooting-guides/root-framework-comparison'),
      link('Magisk (Recommended)', '/rooting-guides/magisk-guide'),
      link('KernelSU', '/rooting-guides/kernelsu-guide'),
      link('SUSFS Root Hiding', '/rooting-guides/susfs-guide'),
      link('APatch', '/rooting-guides/apatch-guide'),
      link('Temporary Root, No Unlock', '/rooting-guides/root-without-unlocking-bootloader')
    ]),
    group('Locked-Bootloader Options', [
      link('DirtyFrag & GhostLock', '/rooting-guides/root-without-unlocking-bootloader'),
      link('Bootloader Mods & Temp Root', '/rooting-guides/temporary-root-solutions')
    ], 'lock'),
    group('Step-by-Step Process', [
      link('1️⃣ Unlock Bootloader', '/rooting-guides/how-to-unlock-bootloader'),
      link('2️⃣ Install Custom Recovery', '/rooting-guides/how-to-install-custom-recovery'),
      link('3️⃣ Root Your Device', '/rooting-guides/#universal-rooting-process'),
      link('4️⃣ Install LSPosed Framework', '/rooting-guides/lsposed-guide'),
      link('5️⃣ Install Custom ROM (Optional)', '/rooting-guides/custom-rom-installation')
    ], 'wrench'),
    group('Device-Specific Guides', [
      link('All Supported Devices', '/rooting-guides/#device-specific-guides', 'clipboard-list'),
      group('Popular Brands', [
        link('Google Pixel Phones', '/rooting-guides/how-to-root-pixel-phone'),
        link('Samsung Galaxy Devices', '/rooting-guides/how-to-root-samsung-phone'),
        link('Xiaomi/Redmi/POCO', '/rooting-guides/how-to-root-xiaomi-phone'),
        link('OnePlus Smartphones', '/rooting-guides/how-to-root-oneplus-phone'),
        link('Motorola Phones', '/rooting-guides/how-to-root-motorola-phone'),
        link('Nothing Phone Series', '/rooting-guides/how-to-root-nothing-phone')
      ], 'trophy')
    ], 'smartphone'),
    group('Help & Support', [
      link('Troubleshooting Guide', '/troubleshooting'),
      link('Frequently Asked Questions', '/faqs'),
      link('General Tutorials', '/general-guides/'),
      link('Non-Root Alternatives', '/non-root-alternatives'),
      link('Community Help & Resources', '/rooting-guides/#community-and-support'),
      link('Rooting Glossary', '/apps-and-modules/#glossary')
    ])
  ],

  '/apps-and-modules/': [
    group('Quick Access', [
      link('Category Overview', '/apps-and-modules/'),
      link('Must-Have Apps', '/apps-and-modules/#starter-kit-must-have-apps', 'star'),
      link('Glossary & Badges', '/apps-and-modules/#glossary', 'book'),
      link('Safety Checklist', '/apps-and-modules/#safety-legal', 'shield')
    ], 'star'),
    ...APP_CATEGORIES,
    group('More Resources', [
      link('Rooting Guides', '/rooting-guides/'),
      link('General Guides', '/general-guides/'),
      link('Troubleshooting', '/troubleshooting'),
      link('FAQs', '/faqs'),
      link('Community Resources', '/resources')
    ], 'book-open')
  ],

  '/general-guides/': [
    group('General Guides', [
      link('Overview', '/general-guides/'),
      link('Privacy & Ad Blocking', '/general-guides/#privacy-ad-blocking'),
      link('App Management', '/general-guides/#app-management'),
      link('Related Documentation', '/general-guides/#related-documentation')
    ], 'book-open'),
    group('Privacy & Ad Blocking', [
      link('Android Ad Blocking', '/general-guides/android-adblocking')
    ], 'shield'),
    group('App Management', [
      link('Safely Debloat Android Apps', '/general-guides/android-apps-debloating'),
      link('Stop Play Store Auto-Updates', '/general-guides/stop-android-app-auto-updates-play-store')
    ], 'box'),
    group('More Documentation', [
      link('Non-root Alternatives', '/non-root-alternatives'),
      link('Rooting Guides', '/rooting-guides/'),
      link('Troubleshooting', '/troubleshooting'),
      link('FAQs', '/faqs'),
      link('Apps & Modules', '/apps-and-modules/')
    ])
  ],

  '/troubleshooting': [
    group('Troubleshooting', [
      link('Emergency Recovery', '/troubleshooting#emergency-recovery'),
      link('Magisk Troubleshooting', '/troubleshooting#magisk-troubleshooting'),
      link('KernelSU Troubleshooting', '/troubleshooting#kernelsu-troubleshooting'),
      link('APatch Troubleshooting', '/troubleshooting#apatch-troubleshooting'),
      link('Bootloader & Fastboot', '/troubleshooting#bootloader-and-fastboot-issues'),
      link('Play Integrity', '/troubleshooting#play-integrity-and-banking-apps')
    ]),
    group('Related', [
      link('Back to Guides', '/rooting-guides/'),
      link('FAQ', '/faqs'),
      link('Community Help', '/resources')
    ])
  ],

  '/faqs': [
    group('FAQ', [
      link('Getting Started', '/faqs#getting-started'),
      link('Technical Questions', '/faqs#technical-questions'),
      link('Compatibility', '/faqs#compatibility'),
      link('After Rooting', '/faqs#after-rooting'),
      link('Community and Support', '/faqs#community-and-support')
    ]),
    group('Related', [
      link('Back to Guides', '/rooting-guides/'),
      link('Troubleshooting', '/troubleshooting'),
      link('Resources', '/resources')
    ])
  ],

  '/resources': [
    group('Resources', [
      link('Core Tooling', '/resources#core-tooling'),
      link('Learning and Reference', '/resources#learning-and-reference'),
      link('Communities and Support', '/resources#communities-and-support'),
      link('Firmware and Device Data', '/resources#firmware-and-device-data'),
      link('Emergency and Recovery', '/resources#emergency-and-recovery'),
      link('Advanced Engineering', '/resources#advanced-engineering')
    ]),
    group('Quick Links', [
      link('Rooting Guides', '/rooting-guides/'),
      link('Browse Apps', '/apps-and-modules/'),
      link('FAQ', '/faqs')
    ])
  ],

  '/about': [
    group('About', [
      link('Overview', '/about'),
      link('What the Project Covers', '/about#what-the-project-covers'),
      link('Getting Started', '/about#getting-started'),
      link('Community & Contributions', '/about#community-and-contributions')
    ]),
    group('Get Involved', [
      link('Contribute', '/contributing'),
      link('GitHub', 'https://github.com/awesome-android-root/awesome-android-root')
    ])
  ],

  '/contributing': [
    group('Contributing', [
      link('Add an App or Module', '/contributing#add-an-app-or-module'),
      link('Entry Format', '/contributing#entry-format'),
      link('Badges', '/contributing#badges'),
      link('Quality Checklist', '/contributing#quality-checklist'),
      link('Before Opening a PR', '/contributing#before-opening-a-pr'),
      link('Other Contributions', '/contributing#other-contributions')
    ]),
    group('Resources', [
      link('GitHub Issues', 'https://github.com/awesome-android-root/awesome-android-root/issues'),
      link('Discussions', 'https://github.com/awesome-android-root/awesome-android-root/discussions'),
      link('Project Home', '/')
    ])
  ],

  '/non-root-alternatives': [
    group('Non-Root Alternatives', [
      link('Overview', '/non-root-alternatives'),
      link('Quick Assessment', '/non-root-alternatives#quick-assessment'),
      link('Foundation Technologies', '/non-root-alternatives#foundation-technologies'),
      link('Solutions by Need', '/non-root-alternatives#solutions-by-need'),
      link('Non-Root Toolkit', '/non-root-alternatives#non-root-toolkit'),
      link('Key ADB Commands', '/non-root-alternatives#key-adb-commands'),
      link('Limitations', '/non-root-alternatives#limitations'),
      link('Decision Guide', '/non-root-alternatives#decision-guide'),
      link('Quick Start Guide', '/non-root-alternatives#quick-start-guide'),
      link('Resources', '/non-root-alternatives#resources')
    ]),
    group('Related', [
      link('Benefits vs Risks', '/rooting-guides/#benefits-vs-risks'),
      link('Root Apps', '/apps-and-modules/'),
      link('Home', '/')
    ])
  ],

  '/updates/': [
    group('Updates', [
      link('All updates', '/updates/'),
      ...publishedUpdateSummaries(DOCS_DIR).slice(0, RECENT_UPDATES).map(({ title, route }) => link(title, route))
    ]),
    group('Related', [
      link('Rooting Guides', '/rooting-guides/'),
      link('Apps & Modules', '/apps-and-modules/'),
      link('Troubleshooting', '/troubleshooting')
    ])
  ],

  '/contact': [PROJECT_GROUP, HELP_GROUP],
  '/privacy': [PROJECT_GROUP, HELP_GROUP],
  '/legal-disclaimer': [PROJECT_GROUP, HELP_GROUP],

  // Fallback sidebar for routes without a dedicated entry.
  // Keep this key last: VitePress keeps config order when route prefixes
  // match equally, so the standalone page entries above must be checked first.
  '/': [
    group('Quick Start', [
      link('What is Android Root?', '/rooting-guides/#understanding-root-access'),
      link('Complete Rooting Guide', '/rooting-guides/'),
      link('Browse All Apps & Modules', '/apps-and-modules/'),
      link('Essential Must-Have Apps', '/apps-and-modules/#starter-kit-must-have-apps')
    ], 'rocket'),
    group('Root Methods', [
      link('Compare Root Methods', '/rooting-guides/root-framework-comparison', 'scale'),
      link('Magisk (Recommended)', '/rooting-guides/magisk-guide', 'medal'),
      link('KernelSU', '/rooting-guides/kernelsu-guide', 'zap'),
      link('APatch', '/rooting-guides/apatch-guide', 'bot'),
      link('LSPosed Framework', '/rooting-guides/lsposed-guide', 'settings'),
      link('Temporary Root (No Unlock)', '/rooting-guides/root-without-unlocking-bootloader', 'ghost')
    ], 'trophy'),
    group('Device Guides', [
      link('Google Pixel', '/rooting-guides/how-to-root-pixel-phone', 'smartphone'),
      link('Samsung Galaxy', '/rooting-guides/how-to-root-samsung-phone', 'smartphone'),
      link('Xiaomi/Redmi/POCO', '/rooting-guides/how-to-root-xiaomi-phone', 'smartphone'),
      link('OnePlus', '/rooting-guides/how-to-root-oneplus-phone', 'smartphone'),
      link('Nothing Phone', '/rooting-guides/how-to-root-nothing-phone', 'smartphone'),
      link('Motorola', '/rooting-guides/how-to-root-motorola-phone', 'smartphone'),
      link('View All Devices', '/rooting-guides/#device-specific-guides', 'clipboard-list')
    ], 'smartphone'),
    group('Help & Resources', [
      link('Frequently Asked Questions', '/faqs', 'circle-question-mark'),
      link('Troubleshooting Guide', '/troubleshooting', 'wrench'),
      link('Rooting Glossary', '/apps-and-modules/#glossary', 'book-open'),
      link('Community Resources', '/resources', 'globe'),
      link('Non-Root Alternatives', '/non-root-alternatives', 'shuffle')
    ], 'book-open')
  ]
})

// VitePress opens a group containing the active route after mount.
export const sidebar: DefaultTheme.Sidebar = Object.fromEntries(
  Object.entries(sidebarGroups).map(([route, groups]) => [
    route,
    groups.map((entry) => ({ ...entry, collapsed: true }))
  ])
)
