// Tiny syntax colouring for JSON, SQL, JavaScript and shell snippets.
// It is not a full parser: it just colours keys, strings, numbers and keywords.
const SQL_WORDS =
  /\b(SELECT|FROM|WHERE|ORDER BY|LIMIT|INSERT INTO|VALUES|UPDATE|SET|DELETE FROM|JOIN|ON|AND|OR|DESC|ASC|ALTER TABLE|ADD COLUMN|CREATE TABLE|TEXT|RETURNING)\b/g
const JS_WORDS = /\b(await|const|let|return|async|function|import|from|export)\b/g

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export function highlight(text, lang) {
  const tokens = []
  // placeholders use letters (a–j) instead of digits so the number rule skips them
  const hold = (html) => `\u0000${String(tokens.push(html) - 1).replace(/\d/g, (d) => 'abcdefghij'[d])}\u0000`
  let s = esc(text)
  // strings first, so keywords inside strings stay uncoloured
  s = s.replace(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')(\s*:)?/g, (m, str, colon) =>
    colon && lang === 'json' ? hold(`<span class="text-ink-2">${str}</span>`) + colon : hold(`<span class="text-[#a8321f]">${str}</span>`),
  )
  if (lang === 'sql') s = s.replace(SQL_WORDS, (m) => hold(`<span class="font-semibold text-[#1a4fb3]">${m}</span>`))
  if (lang === 'js') s = s.replace(JS_WORDS, (m) => hold(`<span class="font-semibold text-[#1a4fb3]">${m}</span>`))
  s = s.replace(/\b(true|false|null)\b/g, (m) => hold(`<span class="text-[#6a3399]">${m}</span>`))
  s = s.replace(/(?<![\w#])(-?\d+(?:\.\d+)?)\b/g, (m) => hold(`<span class="text-[#7a5200]">${m}</span>`))
  return s.replace(/\u0000([a-j]+)\u0000/g, (m, code) => tokens[Number(code.replace(/[a-j]/g, (c) => c.charCodeAt(0) - 97))])
}

export default function Code({ text, lang = 'json', className = '', ...rest }) {
  return <pre className={`whitespace-pre font-mono leading-[1.55] text-ink ${className}`} dangerouslySetInnerHTML={{ __html: highlight(text, lang) }} {...rest} />
}
