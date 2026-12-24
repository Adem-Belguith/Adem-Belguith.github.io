/** The events the site may count (src/site/count.ts). Anything else is refused. */
export const EVENTS = ["1_opening_shown", "2_chose_watch", "3_chose_portfolio", "4_scrolled_past", "5_left_alone", "6_replay_skipped", "7_replay_finished"];

type State = { storage: { sql: { exec(query: string, ...values: unknown[]): unknown } } };

/**
 * One small table: day, event, how many times. No address, no id, nothing
 * about the visitor. Read it in Cloudflare's Data Studio (see README.md).
 */
export class Counter {
  private sql: State["storage"]["sql"];
  constructor(state: State) {
    this.sql = state.storage.sql;
    this.sql.exec("CREATE TABLE IF NOT EXISTS clicks (day TEXT NOT NULL, event TEXT NOT NULL, times INTEGER NOT NULL, PRIMARY KEY (day, event))");
  }
  async fetch(request: Request): Promise<Response> {
    const event = await request.text();
    this.sql.exec("INSERT INTO clicks (day, event, times) VALUES (?, ?, 1) ON CONFLICT (day, event) DO UPDATE SET times = times + 1", new Date().toISOString().slice(0, 10), event);
    return new Response(null, { status: 204 });
  }
}
