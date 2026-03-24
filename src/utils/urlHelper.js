// Convert pageid → stable curid URL. Title-based URLs break on renames;
// curid links survive article moves and are the canonical permanent reference.
export function toWikipediaUrl(pageid) {
    return `https://en.wikipedia.org/?curid=${pageid}`;
}