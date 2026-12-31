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
 * a published page is missing or listed twice. The one exception is
 * /updates: its posts are read from docs/updates/ and listed newest first, so
 * publishing an update never edits this file.
 */
import { fileURLToPath } from 'node:url'
import type { DefaultTheme } from 'vitepress'
import { SITE } from './seo.ts'
import { publishedUpdateSummaries } from './updates-source.ts'

export interface LlmsSection {
  text: string
  items: { text: string; link: string }[]
}

const item = (text: string, link: string) => ({ text, link })
const section = (text: string, items: LlmsSection['items']): LlmsSection => ({ text, items })

/** Published update posts, newest first: a new file in docs/updates needs no entry here. */
const updateItems = (): LlmsSection['items'] =>
  publishedUpdateSummaries(fileURLToPath(new URL('../../', import.meta.url))).map(({ title, route }) => item(title, route))

export const LLMS_SECTIONS: LlmsSection[] = [
  section('Getting Started', [
    item('Home', '/'),
    item('Android Rooting Guide', '/rooting-guides/'),
    item('Compare Root Frameworks', '/rooting-guides/root-framework-comparison')
  ]),
  section('Root Methods', [
    item('Magisk', '/rooting-guides/magisk-guide'),
    item('KernelSU', '/rooting-guides/kernelsu-guide'),
    item('APatch', '/rooting-guides/apatch-guide'),
    item('LSPosed Framework', '/rooting-guides/lsposed-guide'),
    item('SUSFS Root Hiding', '/rooting-guides/susfs-guide'),
    item('Temporary Root Without Unlocking', '/rooting-guides/root-without-unlocking-bootloader'),
    item('Bootloader Mods & Temporary Root', '/rooting-guides/temporary-root-solutions')
  ]),
  section('Bootloader, Recovery and Custom ROMs', [
    item('Unlock the Bootloader', '/rooting-guides/how-to-unlock-bootloader'),
    item('Install a Custom Recovery', '/rooting-guides/how-to-install-custom-recovery'),
    item('Install a Custom ROM', '/rooting-guides/custom-rom-installation')
  ]),
  section('Device-Specific Guides', [
    item('Google Pixel', '/rooting-guides/how-to-root-pixel-phone'),
    item('Samsung Galaxy', '/rooting-guides/how-to-root-samsung-phone'),
    item('Xiaomi, Redmi and POCO', '/rooting-guides/how-to-root-xiaomi-phone'),
    item('OnePlus', '/rooting-guides/how-to-root-oneplus-phone'),
    item('Motorola', '/rooting-guides/how-to-root-motorola-phone'),
    item('Nothing and CMF', '/rooting-guides/how-to-root-nothing-phone')
  ]),
  section('Apps and Modules', [
    item('Category Overview', '/apps-and-modules/'),
    item('Root Management', '/apps-and-modules/root-management'),
    item('System', '/apps-and-modules/system'),
    item('Performance & Battery', '/apps-and-modules/performance'),
    item('Privacy', '/apps-and-modules/privacy'),
    item('Security', '/apps-and-modules/security'),
    item('Ad Blocking', '/apps-and-modules/ad-blocking'),
    item('App Modifications', '/apps-and-modules/app-modifications'),
    item('Debloating', '/apps-and-modules/debloating'),
    item('File Management', '/apps-and-modules/file-management'),
    item('Backup', '/apps-and-modules/backup'),
    item('Customization', '/apps-and-modules/customization'),
    item('Audio', '/apps-and-modules/audio'),
    item('Networking', '/apps-and-modules/networking'),
    item('Gaming', '/apps-and-modules/gaming'),
    item('Development', '/apps-and-modules/development'),
    item('Utilities', '/apps-and-modules/utilities')
  ]),
  section('General Android Guides', [
    item('Guides Overview', '/general-guides/'),
    item('Ad Blocking', '/general-guides/android-adblocking'),
    item('Debloating', '/general-guides/android-apps-debloating'),
    item('Stop Play Store Auto Updates', '/general-guides/stop-android-app-auto-updates-play-store')
  ]),
  section('Troubleshooting and FAQ', [
    item('Troubleshooting', '/troubleshooting'),
    item('FAQ', '/faqs')
  ]),
  section('Non-Root Alternatives', [item('Non-Root Alternatives', '/non-root-alternatives')]),
  section('Resources and Community', [item('Resources', '/resources')]),
  section('Updates', [
    item('Updates', '/updates/'),
    ...updateItems()
  ]),
  section('Project and Contributing', [
    item('About', '/about'),
    item('Contributing', '/contributing'),
    item('Contact', '/contact'),
    item('Legal Disclaimer & Safety Notice', '/legal-disclaimer'),
    item('Privacy', '/privacy')
  ])
]

/** The plugin's sidebar input: one flat list of sections, no route keys. */
export const llmsSidebar: DefaultTheme.SidebarItem[] = LLMS_SECTIONS

/** Short project summary shared by `llms.txt` and `llms-full.txt`. */
export const LLMS_DESCRIPTION =
  'A curated Android rooting knowledge base covering Magisk, KernelSU, APatch, LSPosed, temporary root, device-specific guides, apps and modules, and troubleshooting.'

const withBase = (base: string, path: string) => `${base.replace(/\/$/, '')}${path}`

/** Absolute site root used by llms.txt v2.1 to resolve relative links. */
export const llmsBaseUrl = (base: string): string => `${SITE}${withBase(base, '/')}`

/**
 * `llms.txt` layout for vitepress-plugin-llms. `{toc}` is generated from
 * LLMS_SECTIONS, and the plugin emits v2.1 H2 file-list sections directly.
 * `{baseUrl}` is populated from the absolute site URL, including `SITE_BASE`.
 */
export function llmsTxtTemplate(base: string): string {
  return `# {title}

{description}

{baseUrl}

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
