// The one canonical Windows installer. Every "Download for Windows" action on
// the page (header, hero, download chapter, closing credits) uses this record.
export const INSTALLER = {
  // newest release; each release must attach an asset with this exact name
  href: 'https://github.com/lanadenisehuertas/psyclick/releases/latest/download/PsyClick-Secure-Setup.exe',
  file: 'PsyClick-Secure-Setup.exe',
  host: 'GitHub',
  // shown under the download button: update these with each release
  version: '1.0.0',
  released: '9 Dec 2026',
  size: '139 MB',
  notes: 'https://github.com/lanadenisehuertas/psyclick/releases/latest',
} as const
