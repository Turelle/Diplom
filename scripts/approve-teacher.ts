import { Client } from "pg";
import * as dotenv from "dotenv";
dotenv.config();

async function main() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  const res = await client.query(
    `UPDATE "Teacher" SET is_approved = true WHERE email = 'olegivanchenko@teach.com' RETURNING email, is_approved`
  );
  console.log("✅ Done:", res.rows[0]);
  await client.end();
}

main().catch((e) => { console.error(e); process.exit(1); });
