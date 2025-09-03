-- Migration: Create guild_settings table
-- This migration is idempotent - running it multiple times won't break anything

CREATE TABLE IF NOT EXISTS guild_settings (
    guild_id TEXT PRIMARY KEY,
    stats_channel_id TEXT,
    leaderboard_channel_id TEXT,
    admin_role_id TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_guild_settings_guild_id ON guild_settings(guild_id);
