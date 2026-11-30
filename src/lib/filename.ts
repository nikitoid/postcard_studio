/**
 * Formats a Date into local YYYY-MM-DD-HHmm timestamp for exported files.
 */
export function formatExportTimestamp(date: Date = new Date()): string {
  const pad = (value: number): string => String(value).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());

  return `${year}-${month}-${day}-${hours}${minutes}`;
}

/**
 * Builds a clean, filesystem-safe PNG filename from an optional template title.
 */
export function buildPostcardFileName(templateName?: string, date: Date = new Date()): string {
  const sanitized = templateName
    ? templateName
        .toLowerCase()
        .replace(/[^a-z0-9а-яё]+/gi, '-')
        .replace(/^-+|-+$/g, '')
    : '';

  const baseName = sanitized || 'postcard';
  return `${baseName}-${formatExportTimestamp(date)}.png`;
}
