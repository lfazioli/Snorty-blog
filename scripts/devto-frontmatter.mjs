export function removeCanonicalFromFrontMatter(markdown) {
  return markdown.replace(
    /^(---(\r?\n))([\s\S]*?)(\r?\n---(?=\r?\n|$))/,
    (frontMatter, _opening, lineBreak, content, closing) => {
      const lines = content.split(/\r?\n/);
      const cleanedLines = lines.filter((line) => !/^canonical_url\s*:/i.test(line));
      if (cleanedLines.length === lines.length) return frontMatter;
      return `---${lineBreak}${cleanedLines.join(lineBreak)}${closing}`;
    },
  );
}
