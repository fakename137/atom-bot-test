import { Client, GatewayIntentBits, Collection } from 'discord.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Database from './database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class Bot {
  constructor() {
    this.client = new Client({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
      ],
    });

    this.commands = new Collection();
    this.database = new Database();

    this.setupEventHandlers();
    this.loadCommands();
    this.loadEvents();
  }

  // Utility function for logging graceful degradation
  logGracefulDegradation(type, resourceId, guildId, reason) {
    const timestamp = new Date().toISOString();
    console.warn(`[${timestamp}] ⚠️ Graceful Degradation: ${type} ${resourceId} in guild ${guildId} - ${reason}`);
  }

  // Utility function for checking resource health
  async checkResourceHealth(guildId, database) {
    try {
      const settings = await database.getGuildSettings(guildId);
      if (!settings) return;

      const healthChecks = [];

      // Check stats channel
      if (settings.stats_channel_id) {
        try {
          const guild = this.client.guilds.cache.get(guildId);
          if (guild) {
            const channel = await guild.channels.fetch(settings.stats_channel_id);
            if (!channel) {
              this.logGracefulDegradation('Stats Channel', settings.stats_channel_id, guildId, 'Channel deleted');
              healthChecks.push({ type: 'stats_channel', status: 'deleted', id: settings.stats_channel_id });
            }
          }
        } catch {
          this.logGracefulDegradation('Stats Channel', settings.stats_channel_id, guildId, 'Channel inaccessible');
          healthChecks.push({ type: 'stats_channel', status: 'inaccessible', id: settings.stats_channel_id });
        }
      }

      // Check leaderboard channel
      if (settings.leaderboard_channel_id) {
        try {
          const guild = this.client.guilds.cache.get(guildId);
          if (guild) {
            const channel = await guild.channels.fetch(settings.leaderboard_channel_id);
            if (!channel) {
              this.logGracefulDegradation('Leaderboard Channel', settings.leaderboard_channel_id, guildId, 'Channel deleted');
              healthChecks.push({ type: 'leaderboard_channel', status: 'deleted', id: settings.leaderboard_channel_id });
            }
          }
        } catch {
          this.logGracefulDegradation('Leaderboard Channel', settings.leaderboard_channel_id, guildId, 'Channel inaccessible');
          healthChecks.push({ type: 'leaderboard_channel', status: 'inaccessible', id: settings.leaderboard_channel_id });
        }
      }

      // Check admin role
      if (settings.admin_role_id) {
        try {
          const guild = this.client.guilds.cache.get(guildId);
          if (guild) {
            const role = await guild.roles.fetch(settings.admin_role_id);
            if (!role) {
              this.logGracefulDegradation('Admin Role', settings.admin_role_id, guildId, 'Role deleted');
              healthChecks.push({ type: 'admin_role', status: 'deleted', id: settings.admin_role_id });
            }
          }
        } catch {
          this.logGracefulDegradation('Admin Role', settings.admin_role_id, guildId, 'Role inaccessible');
          healthChecks.push({ type: 'admin_role', status: 'inaccessible', id: settings.admin_role_id });
        }
      }

      // Log summary if any issues found
      if (healthChecks.length > 0) {
        const timestamp = new Date().toISOString();
        console.warn(`[${timestamp}] 🚨 Resource Health Check: ${healthChecks.length} issues found in guild ${guildId}`);
        healthChecks.forEach((check) => {
          console.warn(`  - ${check.type}: ${check.status} (ID: ${check.id})`);
        });
      }

    } catch (error) {
      console.error('Error during resource health check:', error);
    }
  }

  setupEventHandlers() {
    this.client.on('ready', () => {
      console.log(`Logged in as ${this.client.user.tag}`);
      this.registerCommands();

      // Schedule periodic resource health checks
      setInterval(() => {
        this.client.guilds.cache.forEach(guild => {
          this.checkResourceHealth(guild.id, this.database);
        });
      }, 300000); // Check every 5 minutes
    });

    this.client.on('interactionCreate', async (interaction) => {
      if (!interaction.isCommand()) return;

      try {
        const command = this.commands.get(interaction.commandName);
        if (!command) return;

        await command.execute(interaction, this.database);
      } catch (error) {
        console.error(
          `Error executing command ${interaction.commandName}:`,
          error,
        );

        const errorMessage = 'There was an error while executing this command!';
        if (interaction.replied || interaction.deferred) {
          await interaction.followUp({
            content: errorMessage,
            ephemeral: true,
          });
        } else {
          await interaction.reply({ content: errorMessage, ephemeral: true });
        }
      }
    });

    // Handle guild leave events for cleanup
    this.client.on('guildDelete', (guild) => {
      console.log(`Bot left guild: ${guild.name} (${guild.id})`);
      // Could add cleanup logic here if needed
    });
  }

  async loadCommands() {
    const commandsPath = path.join(__dirname, '..', 'discord', 'commands');
    const commandFiles = fs
      .readdirSync(commandsPath)
      .filter((file) => file.endsWith('.js'));

    for (const file of commandFiles) {
      try {
        const filePath = path.join(commandsPath, file);
        const command = await import(filePath);

        if ('data' in command.default && 'execute' in command.default) {
          this.commands.set(command.default.data.name, command.default);
          console.log(`Loaded command: ${command.default.data.name}`);
        } else {
          console.warn(`Command at ${filePath} is missing required properties`);
        }
      } catch (error) {
        console.error(`Error loading command ${file}:`, error);
      }
    }
  }

  async loadEvents() {
    const eventsPath = path.join(__dirname, '..', 'discord', 'events');
    const eventFiles = fs
      .readdirSync(eventsPath)
      .filter((file) => file.endsWith('.js'));

    for (const file of eventFiles) {
      try {
        const filePath = path.join(eventsPath, file);
        const event = await import(filePath);

        if (event.default.once) {
          this.client.once(event.default.name, (...args) =>
            event.default.execute(...args),
          );
        } else {
          this.client.on(event.default.name, (...args) =>
            event.default.execute(...args),
          );
        }

        console.log(`Loaded event: ${event.default.name}`);
      } catch (error) {
        console.error(`Error loading event ${file}:`, error);
      }
    }
  }

  async registerCommands() {
    try {
      const commands = Array.from(this.commands.values()).map(
        (cmd) => cmd.data,
      );

      // Register commands globally
      await this.client.application.commands.set(commands);
      console.log('Successfully registered application commands');
    } catch (error) {
      console.error('Error registering commands:', error);
    }
  }

  async start() {
    try {
      await this.client.login(process.env.DISCORD_TOKEN);
    } catch (error) {
      console.error('Failed to start bot:', error);
      process.exit(1);
    }
  }

  stop() {
    this.client.destroy();
    this.database.close();
  }
}

export default Bot;
