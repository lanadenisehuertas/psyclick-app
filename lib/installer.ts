// The one canonical Windows installer. Every "Download for Windows" action on
// the page (header, hero, download chapter, closing credits) uses this record.
export const INSTALLER = {
  // newest release; each release must attach an asset with this exact name
  href: 'https://github.com/lanadenisehuertas/psyclick/releases/latest/download/PsyClick-Secure-Setup.exe',
  file: 'PsyClick-Secure-Setup.exe',
  host: 'GitHub',
} as const
