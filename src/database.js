import sqlite3 from 'sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class Database {
  constructor() {
    this.dbPath = path.join(__dirname, '..', 'data', 'bot.db');
    this.ensureDataDir();
    this.db = new sqlite3.Database(this.dbPath);
    this.init();
  }

  ensureDataDir() {
    const dataDir = path.dirname(this.dbPath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
  }

  async init() {
    return new Promise((resolve, reject) => {
      this.db.serialize(() => {
        // Run migrations
        const migrationPath = path.join(
          __dirname,
          '..',
          'migrations',
          '001_create_guild_settings.sql',
        );
        const migrationSQL = fs.readFileSync(migrationPath, 'utf8');

        this.db.exec(migrationSQL, err => {
          if (err) {
            console.error('Migration failed:', err);
            reject(err);
          } else {
            console.log('Database initialized successfully');
            resolve();
          }
        });
      });
    });
  }

  async getGuildSettings(guildId) {
    return new Promise((resolve, reject) => {
      this.db.get(
        'SELECT * FROM guild_settings WHERE guild_id = ?',
        [guildId],
        (err, row) => {
          if (err) reject(err);
          else resolve(row || null);
        },
      );
    });
  }

  async updateGuildSettings(guildId, updates) {
    return new Promise((resolve, reject) => {
      // First, get existing settings
      this.db.get(
        'SELECT * FROM guild_settings WHERE guild_id = ?',
        [guildId],
        (err, existingRow) => {
          if (err) {
            reject(err);
            return;
          }

          // Merge existing settings with new updates
          const mergedSettings = {
            ...existingRow,
            ...updates,
            guild_id: guildId,
            updated_at: new Date().toISOString(),
          };

          // Remove undefined/null values
          Object.keys(mergedSettings).forEach(key => {
            if (
              mergedSettings[key] === undefined ||
              mergedSettings[key] === null
            ) {
              delete mergedSettings[key];
            }
          });

          const fields = Object.keys(mergedSettings);
          const placeholders = fields.map(() => '?').join(', ');
          const values = Object.values(mergedSettings);

          const sql = `INSERT OR REPLACE INTO guild_settings (${fields.join(', ')}) VALUES (${placeholders})`;

          this.db.run(sql, values, function (err) {
            if (err) reject(err);
            else resolve(this.lastID);
          });
        },
      );
    });
  }

  async deleteGuildSettings(guildId) {
    return new Promise((resolve, reject) => {
      this.db.run(
        'DELETE FROM guild_settings WHERE guild_id = ?',
        [guildId],
        function (err) {
          if (err) reject(err);
          else resolve(this.changes);
        },
      );
    });
  }

  close() {
    this.db.close();
  }
}

export default Database;
