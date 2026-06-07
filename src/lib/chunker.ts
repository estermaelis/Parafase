/**
 * Text chunking utility.
 * Splits long text into manageable chunks at sentence boundaries.
 */

const MAX_CHUNK_WORDS = 500;

/**
 * Split text into chunks of ~MAX_CHUNK_WORDS words,
 * breaking at sentence boundaries when possible.
 */
export function chunkText(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];

  const wordCount = trimmed.split(/\s+/).length;
  if (wordCount <= MAX_CHUNK_WORDS) {
    return [trimmed];
  }

  // Split into sentences
  const sentences = trimmed.match(/[^.!?]+[.!?]+[\s]*/g) || [trimmed];
  const chunks: string[] = [];
  let currentChunk = "";
  let currentWordCount = 0;

  for (const sentence of sentences) {
    const sentenceWordCount = sentence.trim().split(/\s+/).length;

    if (currentWordCount + sentenceWordCount > MAX_CHUNK_WORDS && currentChunk) {
      chunks.push(currentChunk.trim());
      currentChunk = "";
      currentWordCount = 0;
    }

    currentChunk += sentence;
    currentWordCount += sentenceWordCount;
  }

  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }

  return chunks;
}

/**
 * Count words in text.
 */
export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}
