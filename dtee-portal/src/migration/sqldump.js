'use strict';
/**
 * Minimal reader for MySQL / MariaDB dump files (mysqldump, phpMyAdmin, cPanel backups).
 *
 * It does not execute SQL: it only reads CREATE TABLE column lists and the values of
 * INSERT statements, so a dump can be converted without installing a database server.
 */

function parseDump(text, { only } = {}) {
  const tables = Object.create(null);
  const want = only ? new Set(only) : null;

  const createRe = /CREATE TABLE (?:IF NOT EXISTS )?`([^`]+)` \(\n([\s\S]*?)\n\)[^;]*;/g;
  for (let m; (m = createRe.exec(text));) {
    if (want && !want.has(m[1])) continue;
    const columns = m[2].split('\n').map((l) => /^\s*`([^`]+)`/.exec(l)).filter(Boolean).map((x) => x[1]);
    tables[m[1]] = { columns, rows: [] };
  }

  const insertRe = /INSERT (?:IGNORE )?INTO `([^`]+)`(?: \(([^)]*)\))? VALUES\s*/g;
  for (let m; (m = insertRe.exec(text));) {
    const name = m[1];
    const { rows, end } = readValues(text, insertRe.lastIndex);
    insertRe.lastIndex = end;
    if (want && !want.has(name)) continue;
    const t = (tables[name] ??= { columns: [], rows: [] });
    if (m[2]) {
      // Explicit column list: reorder values to the CREATE TABLE order.
      const cols = m[2].split(',').map((c) => c.trim().replace(/`/g, ''));
      if (!t.columns.length) t.columns = cols;
      const idx = t.columns.map((c) => cols.indexOf(c));
      for (const r of rows) t.rows.push(idx.map((i) => (i < 0 ? null : r[i])));
    } else {
      for (const r of rows) t.rows.push(r);
    }
  }
  return tables;
}

const ESC = { n: '\n', r: '\r', t: '\t', 0: '\0', Z: '\x1a', b: '\b' };

/** Reads "(v,v,...),(...);" starting at pos. Returns parsed rows and the index after the ';'. */
function readValues(s, pos) {
  const rows = [];
  let i = pos;
  const n = s.length;
  while (i < n) {
    while (s[i] === ' ' || s[i] === '\n' || s[i] === '\r' || s[i] === '\t') i++;
    if (s[i] !== '(') throw new Error(`Malformed INSERT near offset ${i}`);
    i++;
    const row = [];
    for (;;) {
      while (s[i] === ' ') i++;
      if (s[i] === "'") {
        let out = '';
        i++;
        for (;;) {
          const c = s[i];
          if (c === undefined) throw new Error('Unterminated string in dump');
          if (c === '\\') { const e = s[i + 1]; out += ESC[e] ?? e; i += 2; continue; }
          if (c === "'") { if (s[i + 1] === "'") { out += "'"; i += 2; continue; } i++; break; }
          out += c;
          i++;
        }
        row.push(out);
      } else {
        let j = i;
        while (s[j] !== ',' && s[j] !== ')') j++;
        const tok = s.slice(i, j).trim();
        row.push(tok.toUpperCase() === 'NULL' ? null : tok);
        i = j;
      }
      while (s[i] === ' ') i++;
      if (s[i] === ',') { i++; continue; }
      if (s[i] === ')') { i++; break; }
      throw new Error(`Malformed row near offset ${i}`);
    }
    rows.push(row);
    while (s[i] === ' ' || s[i] === '\n' || s[i] === '\r') i++;
    if (s[i] === ',') { i++; continue; }
    if (s[i] === ';') return { rows, end: i + 1 };
    throw new Error(`Expected , or ; near offset ${i}`);
  }
  throw new Error('Unexpected end of dump');
}

/** Turns a parsed table into an array of objects keyed by column name. */
function objects(table) {
  if (!table) return [];
  return table.rows.map((r) => Object.fromEntries(table.columns.map((c, i) => [c, r[i]])));
}

module.exports = { parseDump, objects };
