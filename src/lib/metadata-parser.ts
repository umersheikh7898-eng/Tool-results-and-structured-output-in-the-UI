export interface QualificationMetadata {
  status: string;
  percent: number;
}

/**
 * Extracts and concatenates all text parts from a UIMessage object.
 * In AI SDK v4, messages are composed of content parts.
 */
export function getMessageText(message: any): string {
  if (!message || !Array.isArray(message.parts)) return '';
  return message.parts
    .filter((part: any) => part.type === 'text')
    .map((part: any) => part.text)
    .join('');
}

/**
 * Parses the qualification metadata tags incrementally as they stream in.
 * Handles half-formed tags gracefully to ensure the UI updates in real time.
 */
export function parseIncrementalMetadata(text: string, defaultPercent = 10): QualificationMetadata {
  let status = 'Initializing Qualification...';
  let percent = defaultPercent;

  // Extract status content, matching even if unclosed
  const statusMatch = text.match(/<progress_status>([\s\S]*?)(?:<\/progress_status>|$)/);
  if (statusMatch && statusMatch[1]) {
    status = statusMatch[1].trim();
  }

  // Extract percentage content, matching even if unclosed
  const percentMatch = text.match(/<progress_pct>(\d*)(?:<\/progress_pct>|$)/);
  if (percentMatch && percentMatch[1]) {
    const val = parseInt(percentMatch[1], 10);
    if (!isNaN(val)) {
      percent = Math.min(100, Math.max(0, val));
    }
  }

  return { status, percent };
}

/**
 * Strips the XML metadata tags and their contents from the AI message text
 * so they are not rendered in the chat interface.
 */
export function cleanMessageText(text: string): string {
  // Strip the entire qualification_metadata element and anything inside it
  let cleaned = text.replace(/<qualification_metadata>[\s\S]*?(?:<\/qualification_metadata>|$)/g, '');
  
  // Clean up any individual stray/unclosed tags just in case
  cleaned = cleaned.replace(/<qualification_metadata>/g, '');
  cleaned = cleaned.replace(/<\/qualification_metadata>/g, '');
  cleaned = cleaned.replace(/<progress_status>[\s\S]*?(?:<\/progress_status>|$)/g, '');
  cleaned = cleaned.replace(/<progress_pct>[\s\S]*?(?:<\/progress_pct>|$)/g, '');
  
  return cleaned.trim();
}
