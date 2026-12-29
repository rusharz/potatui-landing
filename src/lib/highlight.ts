import type { Kind } from './themes';

export interface Token { text: string; kind: Kind }

const RULES: [Kind, RegExp][] = [
	['comment', /^(\/\/.*|#+ .*)/],
	['string', /^("[^"]*"|`[^`]*`)/],
	['keyword', /^(pub|priv|fn|let|if|else|return|loop|break|struct|enum|namespace|mut|true|false|for|in)\b/],
	['number', /^(0x[0-9A-Fa-f]+|\d+)\b/],
	['type', /^(str|u8|u32|u64|bool|[A-Z]\w*)\b/],
	['function', /^[@.]?[a-z_]\w*(?=\()/],
	['property', /^\.[a-z_]\w*/],
	['variable', /^\w+/],
	['operator', /^(->|\?\?|[=!<>+\-*&|]+)/],
	['variable', /^\s+/]
];

export function highlight(line: string): Token[] {
	const out: Token[] = [];
	while (line) {
		let hit: Token = { text: line[0], kind: 'punctuation' };
		for (const [kind, rule] of RULES) {
			const m = rule.exec(line);
			if (m) { hit = { text: m[0], kind }; break; }
		}
		out.push(hit);
		line = line.slice(hit.text.length);
	}
	return out;
}
