/**
 * Navigation and wording for the AI-readable outputs (`llms.txt`,
 * `llms-full.txt`), kept separate from the visual sidebar in ./sidebar.ts.
 *
 * The human sidebars repeat links on purpose (Help, Project, Quick Start and
 * so on appear on several routes). LLM indexes must not, so this list names
 * every published documentation page exactly once, in reading order: the
 * most important material first. vitepress-plugin-llms renders it as the
 * `llms.txt` link list and orders `llms-full.txt` by it. Links use the clean
 * page routes that `scripts/page-index.ts` produces.
 *
 * When a page is added, list it here too: tests/unit/llms.test.ts fails while
 * a published page is missing or listed twice.
 */
import type { DefaultTheme } from 'vitepress'

export interface LlmsSection {
  text: string
  items: { text: string; link: string }[]
}

export const LLMS_SECTIONS: LlmsSection[] = [
  {
    text: 'Getting Started',
    items: [
      { text: 'Home', link: '/' },
      { text: 'Android Rooting Guide', link: '/rooting-guides/' },
      { text: 'Compare Root Frameworks', link: '/rooting-guides/root-framework-comparison' }
    ]
  },
  {
    text: 'Root Methods',
    items: [
      { text: 'Magisk', link: '/rooting-guides/magisk-guide' },
      { text: 'KernelSU', link: '/rooting-guides/kernelsu-guide' },
      { text: 'APatch', link: '/rooting-guides/apatch-guide' },
      { text: 'LSPosed Framework', link: '/rooting-guides/lsposed-guide' },
      { text: 'SUSFS Root Hiding', link: '/rooting-guides/susfs-guide' },
      { text: 'Temporary Root Without Unlocking', link: '/rooting-guides/root-without-unlocking-bootloader' },
      { text: 'Bootloader Mods & Temporary Root', link: '/rooting-guides/temporary-root-solutions' }
    ]
  },
  {
    text: 'Bootloader, Recovery and Custom ROMs',
    items: [
      { text: 'Unlock the Bootloader', link: '/rooting-guides/how-to-unlock-bootloader' },
      { text: 'Install a Custom Recovery', link: '/rooting-guides/how-to-install-custom-recovery' },
      { text: 'Install a Custom ROM', link: '/rooting-guides/custom-rom-installation' }
    ]
  },
  {
    text: 'Device-Specific Guides',
    items: [
      { text: 'Google Pixel', link: '/rooting-guides/how-to-root-pixel-phone' },
      { text: 'Samsung Galaxy', link: '/rooting-guides/how-to-root-samsung-phone' },
      { text: 'Xiaomi, Redmi and POCO', link: '/rooting-guides/how-to-root-xiaomi-phone' },
      { text: 'OnePlus', link: '/rooting-guides/how-to-root-oneplus-phone' },
      { text: 'Motorola', link: '/rooting-guides/how-to-root-motorola-phone' },
      { text: 'Nothing and CMF', link: '/rooting-guides/how-to-root-nothing-phone' }
    ]
  },
  {
    text: 'Apps and Modules',
    items: [
      { text: 'Category Overview', link: '/apps-and-modules/' },
      { text: 'Root Management', link: '/apps-and-modules/root-management' },
      { text: 'System', link: '/apps-and-modules/system' },
      { text: 'Performance & Battery', link: '/apps-and-modules/performance' },
      { text: 'Privacy', link: '/apps-and-modules/privacy' },
      { text: 'Security', link: '/apps-and-modules/security' },
      { text: 'Ad Blocking', link: '/apps-and-modules/ad-blocking' },
      { text: 'App Modifications', link: '/apps-and-modules/app-modifications' },
      { text: 'Debloating', link: '/apps-and-modules/debloating' },
      { text: 'File Management', link: '/apps-and-modules/file-management' },
      { text: 'Backup', link: '/apps-and-modules/backup' },
      { text: 'Customization', link: '/apps-and-modules/customization' },
      { text: 'Audio', link: '/apps-and-modules/audio' },
      { text: 'Networking', link: '/apps-and-modules/networking' },
      { text: 'Gaming', link: '/apps-and-modules/gaming' },
      { text: 'Development', link: '/apps-and-modules/development' },
      { text: 'Utilities', link: '/apps-and-modules/utilities' }
    ]
  },
  {
    text: 'General Android Guides',
    items: [
      { text: 'Guides Overview', link: '/general-guides/' },
      { text: 'Ad Blocking', link: '/general-guides/android-adblocking' },
      { text: 'Debloating', link: '/general-guides/android-apps-debloating' },
      { text: 'Stop Play Store Auto Updates', link: '/general-guides/stop-android-app-auto-updates-play-store' }
    ]
  },
  {
    text: 'Troubleshooting and FAQ',
    items: [
      { text: 'Troubleshooting', link: '/troubleshooting' },
      { text: 'FAQ', link: '/faqs' }
    ]
  },
  {
    text: 'Non-Root Alternatives',
    items: [{ text: 'Non-Root Alternatives', link: '/non-root-alternatives' }]
  },
  {
    text: 'Resources and Community',
    items: [{ text: 'Resources', link: '/resources' }]
  },
  {
    text: 'Project and Contributing',
    items: [
      { text: 'About', link: '/about' },
      { text: 'Contributing', link: '/contributing' },
      { text: 'Contact', link: '/contact' },
      { text: 'Legal Disclaimer & Safety Notice', link: '/legal-disclaimer' },
      { text: 'Privacy', link: '/privacy' }
    ]
  }
]

/** The plugin's sidebar input: one flat list of sections, no route keys. */
export const llmsSidebar: DefaultTheme.SidebarItem[] = LLMS_SECTIONS

/** Short project summary shared by `llms.txt` and `llms-full.txt`. */
export const LLMS_DESCRIPTION =
  'A curated Android rooting knowledge base covering Magisk, KernelSU, APatch, LSPosed, temporary root, device-specific guides, apps and modules, and troubleshooting.'

const withBase = (base: string, path: string) => `${base.replace(/\/$/, '')}${path}`

/**
 * `llms.txt` layout for vitepress-plugin-llms. `{toc}` is generated from
 * LLMS_SECTIONS; the plugin emits its section headings as `###`, and the build
 * promotes them to the `##` file-list sections that llmstxt.org specifies
 * (see scripts/llms-output.ts).
 */
export function llmsTxtTemplate(base: string): string {
  return `# {title}

{description}

{details}

{toc}

## Full Documentation Bundle

- [Complete documentation](${withBase(base, '/llms-full.txt')}): Every page listed above in one Markdown file, with a document directory at the top. Use it to load the whole knowledge base at once.
`
}

/** Guidance for agents, shown under the summary in `llms.txt`. */
export function llmsDetails(base: string): string {
  return `Each link below points to the Markdown version of a page. The rendered page uses the same path without \`.md\`, except the home page (\`${withBase(base, '/index.md')}\` renders at \`${withBase(base, '/')}\`) and section overviews (\`${withBase(base, '/rooting-guides.md')}\` renders at \`${withBase(base, '/rooting-guides/')}\`). Rooting steps depend on the exact device, firmware and root framework, and mistakes can cause data loss or bootloops, so prefer the device-specific guide and its warnings, and use the troubleshooting pages for recovery.`
}
