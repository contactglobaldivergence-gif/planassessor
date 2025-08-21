'use server';

/**
 * Parses the content of a file from a data URI.
 * @param dataUri The data URI of the file.
 * @returns The extracted text content of the file.
 */
export async function parseDocument(dataUri: string): Promise<string> {
  const match = dataUri.match(/^data:(.*?);base64,(.*)$/);
  if (!match) {
    throw new Error('Invalid data URI format.');
  }

  const mimeType = match[1];
  const base64Data = match[2];
  const buffer = Buffer.from(base64Data, 'base64');

  if (mimeType.startsWith('text/')) {
    return buffer.toString('utf-8');
  }

  // ToDo: Add PDF and DOCX parsing here when libraries are available.
  if (mimeType === 'application/pdf') {
     // For now, return a placeholder. In the future, we would use a library like pdf-parse.
    return '[PDF content parsing is not yet implemented.]';
  }

  if (mimeType.includes('document')) { // Catches .doc, .docx, .odt etc.
    // For now, return a placeholder. In the future, we would use a library like mammoth.js.
    return '[Word document parsing is not yet implemented.]';
  }


  throw new Error(`Unsupported file type: ${mimeType}`);
}
