import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
const sqlite = new DatabaseSync(':memory:')
sqlite.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'))

// Match the D1 methods used by the hosted room handler.
export const db = {
  prepare(sql) {
    const statement = sqlite.prepare(sql)
    return {
      bind(...params) {
        return {
          first: () => statement.get(...params),
          run: () => statement.run(...params),
          execute: () => /^\s*select/i.test(sql)
            ? {results: statement.all(...params)}
            : {meta: statement.run(...params)}
        }
      }
    }
  },
  batch(queries) {
    sqlite.exec('BEGIN')
    try {
      const results = queries.map(q => q.execute())
      sqlite.exec('COMMIT')
      return results
    } catch (err) {
      sqlite.exec('ROLLBACK')
      throw err
    }
  }
}
