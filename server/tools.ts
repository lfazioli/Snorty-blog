import { parsePublishAt } from "./publication.js";
import { pool } from "./db.js";
import { additionalTools, applicationSecurityTools, blueTeamTools, defensiveTools, initialTools, kaliTools, latestTools, platformTools, professionalTools } from "./tool-seed.js";

let ready: Promise<void> | null = null;
export function ensureTools(): Promise<void> {
  if (!ready) ready = migrate().catch((error) => { ready = null; throw error; });
  return ready;
}
async function migrate() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(73628194)");
    await client.query(`CREATE TABLE IF NOT EXISTS tools (
      id SERIAL PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL,
      description TEXT NOT NULL, "howTo" TEXT NOT NULL, href TEXT NOT NULL,
      image TEXT NOT NULL DEFAULT '', badge TEXT NOT NULL DEFAULT '',
      published BOOLEAN NOT NULL DEFAULT TRUE
    )`);
    await client.query("ALTER TABLE tools ADD COLUMN IF NOT EXISTS publish_at TIMESTAMPTZ");
    await client.query("CREATE TABLE IF NOT EXISTS tool_migrations (name TEXT PRIMARY KEY)");
    const initialMigration = await client.query("SELECT name FROM tool_migrations WHERE name = $1", ["initial-tools-v1"]);
    if (!initialMigration.rowCount) {
      for (const tool of initialTools) {
        await client.query(`INSERT INTO tools (name, category, description, "howTo", href, image, badge) VALUES ($1,$2,$3,$4,$5,$6,$7)`,
          [tool.name, tool.category, tool.description, tool.howTo, tool.href, tool.image, tool.badge]);
      }
      await client.query("INSERT INTO tool_migrations (name) VALUES ($1)", ["initial-tools-v1"]);
    }
    const additionalMigration = await client.query("SELECT name FROM tool_migrations WHERE name = $1", ["curated-tools-v2"]);
    if (!additionalMigration.rowCount) {
      for (const tool of additionalTools) {
        await client.query(
          `INSERT INTO tools (name, category, description, "howTo", href, image, badge)
           SELECT $1,$2,$3,$4,$5,$6,$7
           WHERE NOT EXISTS (SELECT 1 FROM tools WHERE href = $5)`,
          [tool.name, tool.category, tool.description, tool.howTo, tool.href, tool.image, tool.badge],
        );
      }
      await client.query("INSERT INTO tool_migrations (name) VALUES ($1)", ["curated-tools-v2"]);
    }
    const burpImageMigration = await client.query("SELECT name FROM tool_migrations WHERE name = $1", ["burp-suite-local-image-v1"]);
    if (!burpImageMigration.rowCount) {
      await client.query("UPDATE tools SET image = $1 WHERE href = $2", [
        "/tools/burp-suite.jpg",
        "https://portswigger.net/burp/communitydownload",
      ]);
      await client.query("INSERT INTO tool_migrations (name) VALUES ($1)", ["burp-suite-local-image-v1"]);
    }
    const latestToolsMigration = await client.query("SELECT name FROM tool_migrations WHERE name = $1", ["curated-tools-v3"]);
    if (!latestToolsMigration.rowCount) {
      for (const tool of latestTools) {
        await client.query(
          `INSERT INTO tools (name, category, description, "howTo", href, image, badge)
           SELECT $1,$2,$3,$4,$5,$6,$7
           WHERE NOT EXISTS (SELECT 1 FROM tools WHERE href = $5)`,
          [tool.name, tool.category, tool.description, tool.howTo, tool.href, tool.image, tool.badge],
        );
      }
      await client.query("INSERT INTO tool_migrations (name) VALUES ($1)", ["curated-tools-v3"]);
    }
    const kaliToolsMigration = await client.query("SELECT name FROM tool_migrations WHERE name = $1", ["kali-defensive-tools-v4"]);
    if (!kaliToolsMigration.rowCount) {
      for (const tool of kaliTools) {
        await client.query(
          `INSERT INTO tools (name, category, description, "howTo", href, image, badge)
           SELECT $1,$2,$3,$4,$5,$6,$7
           WHERE NOT EXISTS (SELECT 1 FROM tools WHERE href = $5)`,
          [tool.name, tool.category, tool.description, tool.howTo, tool.href, tool.image, tool.badge],
        );
      }
      await client.query("INSERT INTO tool_migrations (name) VALUES ($1)", ["kali-defensive-tools-v4"]);
    }
    const blueTeamToolsMigration = await client.query("SELECT name FROM tool_migrations WHERE name = $1", ["blue-team-tools-v5"]);
    if (!blueTeamToolsMigration.rowCount) {
      for (const tool of blueTeamTools) {
        await client.query(
          `INSERT INTO tools (name, category, description, "howTo", href, image, badge)
           SELECT $1,$2,$3,$4,$5,$6,$7
           WHERE NOT EXISTS (SELECT 1 FROM tools WHERE href = $5)`,
          [tool.name, tool.category, tool.description, tool.howTo, tool.href, tool.image, tool.badge],
        );
      }
      await client.query("INSERT INTO tool_migrations (name) VALUES ($1)", ["blue-team-tools-v5"]);
    }
    const professionalToolsMigration = await client.query("SELECT name FROM tool_migrations WHERE name = $1", ["professional-tools-v6"]);
    if (!professionalToolsMigration.rowCount) {
      for (const tool of professionalTools) {
        await client.query(
          `INSERT INTO tools (name, category, description, "howTo", href, image, badge)
           SELECT $1,$2,$3,$4,$5,$6,$7
           WHERE NOT EXISTS (SELECT 1 FROM tools WHERE href = $5)`,
          [tool.name, tool.category, tool.description, tool.howTo, tool.href, tool.image, tool.badge],
        );
      }
      await client.query("INSERT INTO tool_migrations (name) VALUES ($1)", ["professional-tools-v6"]);
    }
    const platformToolsMigration = await client.query("SELECT name FROM tool_migrations WHERE name = $1", ["platform-tools-v7"]);
    if (!platformToolsMigration.rowCount) {
      for (const tool of platformTools) {
        await client.query(
          `INSERT INTO tools (name, category, description, "howTo", href, image, badge)
           SELECT $1,$2,$3,$4,$5,$6,$7
           WHERE NOT EXISTS (SELECT 1 FROM tools WHERE href = $5)`,
          [tool.name, tool.category, tool.description, tool.howTo, tool.href, tool.image, tool.badge],
        );
      }
      await client.query("INSERT INTO tool_migrations (name) VALUES ($1)", ["platform-tools-v7"]);
    }
    const platformToolImagesMigration = await client.query("SELECT name FROM tool_migrations WHERE name = $1", ["platform-tool-images-v8"]);
    if (!platformToolImagesMigration.rowCount) {
      for (const tool of platformTools) {
        await client.query("UPDATE tools SET image = $1 WHERE href = $2", [tool.image, tool.href]);
      }
      await client.query("INSERT INTO tool_migrations (name) VALUES ($1)", ["platform-tool-images-v8"]);
    }
    const professionalToolImagesMigration = await client.query("SELECT name FROM tool_migrations WHERE name = $1", ["professional-tool-images-v9"]);
    if (!professionalToolImagesMigration.rowCount) {
      for (const tool of professionalTools) {
        await client.query("UPDATE tools SET image = $1 WHERE href = $2 AND image = ''", [tool.image, tool.href]);
      }
      await client.query("INSERT INTO tool_migrations (name) VALUES ($1)", ["professional-tool-images-v9"]);
    }
    const defensiveToolsMigration = await client.query("SELECT name FROM tool_migrations WHERE name = $1", ["defensive-tools-v10"]);
    if (!defensiveToolsMigration.rowCount) {
      for (const tool of defensiveTools) {
        await client.query(
          `INSERT INTO tools (name, category, description, "howTo", href, image, badge)
           SELECT $1,$2,$3,$4,$5,$6,$7
           WHERE NOT EXISTS (SELECT 1 FROM tools WHERE href = $5)`,
          [tool.name, tool.category, tool.description, tool.howTo, tool.href, tool.image, tool.badge],
        );
      }
      await client.query("INSERT INTO tool_migrations (name) VALUES ($1)", ["defensive-tools-v10"]);
    }
    const applicationSecurityToolsMigration = await client.query("SELECT name FROM tool_migrations WHERE name = $1", ["application-security-tools-v11"]);
    if (!applicationSecurityToolsMigration.rowCount) {
      for (const tool of applicationSecurityTools) {
        await client.query(
          `INSERT INTO tools (name, category, description, "howTo", href, image, badge)
           SELECT $1,$2,$3,$4,$5,$6,$7
           WHERE NOT EXISTS (SELECT 1 FROM tools WHERE href = $5)`,
          [tool.name, tool.category, tool.description, tool.howTo, tool.href, tool.image, tool.badge],
        );
      }
      await client.query("INSERT INTO tool_migrations (name) VALUES ($1)", ["application-security-tools-v11"]);
    }
    const netfoxCategoryMigration = await client.query("SELECT name FROM tool_migrations WHERE name = $1", ["netfox-category-v12"]);
    if (!netfoxCategoryMigration.rowCount) {
      await client.query("UPDATE tools SET category = $1 WHERE href = $2", [
        "macOS network security",
        "https://netfox.app/",
      ]);
      await client.query("INSERT INTO tool_migrations (name) VALUES ($1)", ["netfox-category-v12"]);
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally { client.release(); }
}

export function validateTool(body: unknown) {
  if (!body || typeof body !== "object") throw new Error("Invalid tool");
  const data = body as Record<string, unknown>;
  const text = (key: string, max: number, required = true): string => {
    const value = data[key];
    if (!required && (value === undefined || value === null)) return "";
    if (typeof value !== "string" || (required && !value.trim()) || value.length > max) throw new Error(`Invalid ${key}`);
    return value.trim();
  };
  const name = text("name", 120), category = text("category", 80);
  const description = text("description", 2000), howTo = text("howTo", 4000);
  const href = text("href", 2048), image = text("image", 2048, false), badge = text("badge", 80, false);
  const httpUrl = (value: string) => { try { return ["https:", "http:"].includes(new URL(value).protocol); } catch { return false; } };
  if (!httpUrl(href)) throw new Error("Tool URL must start with https:// or http://");
  if (image && !httpUrl(image) && !/^\/(?!\/)[a-zA-Z0-9/_.-]+$/.test(image)) throw new Error("Invalid image URL");
  if (typeof data.published !== "boolean") throw new Error("Invalid publication status");
  return [name, category, description, howTo, href, image, badge, data.published, parsePublishAt(data.publish_at)];
}
