export function redactText(input: string, patterns: readonly RegExp[]): string {
  return patterns.reduce((value, pattern) => value.replace(pattern, "[REDACTED]"), input);
}

export function redactLines(lines: readonly string[], patterns: readonly RegExp[]): string[] {
  return lines.map((line) => redactText(line, patterns));
}
