import {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder,
} from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('status')
    .setDescription('Show current bot bindings and their status')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction, database) {
    try {
      const guildId = interaction.guildId;
      const settings = await database.getGuildSettings(guildId);

      if (!settings) {
        await interaction.reply({
          content:
            '❌ No bindings configured for this server. Use `/bind` to set up bindings.',
          ephemeral: true,
        });
        return;
      }

      const embed = new EmbedBuilder()
        .setTitle('🤖 Bot Status & Bindings')
        .setColor('#00ff00')
        .setTimestamp();

      // Check stats channel
      let statsStatus = '❌ Not bound';
      if (settings.stats_channel_id) {
        try {
          const channel = await interaction.guild.channels.fetch(
            settings.stats_channel_id,
          );
          if (channel) {
            statsStatus = `✅ #${channel.name} (${channel.id})`;
          } else {
            statsStatus = '⚠️ Channel not found (may have been deleted)';
          }
        } catch {
          statsStatus = '⚠️ Channel not found (may have been deleted)';
        }
      }

      // Check leaderboard channel
      let leaderboardStatus = '❌ Not bound';
      if (settings.leaderboard_channel_id) {
        try {
          const channel = await interaction.guild.channels.fetch(
            settings.leaderboard_channel_id,
          );
          if (channel) {
            leaderboardStatus = `✅ #${channel.name} (${channel.id})`;
          } else {
            leaderboardStatus = '⚠️ Channel not found (may have been deleted)';
          }
        } catch {
          leaderboardStatus = '⚠️ Channel not found (may have been deleted)';
        }
      }

      // Check admin role
      let adminRoleStatus = '❌ Not bound';
      if (settings.admin_role_id) {
        try {
          const role = await interaction.guild.roles.fetch(
            settings.admin_role_id,
          );
          if (role) {
            adminRoleStatus = `✅ @${role.name} (${role.id})`;
          } else {
            adminRoleStatus = '⚠️ Role not found (may have been deleted)';
          }
        } catch {
          adminRoleStatus = '⚠️ Role not found (may have been deleted)';
        }
      }

      embed.addFields(
        { name: '📊 Stats Channel', value: statsStatus, inline: false },
        {
          name: '🏆 Leaderboard Channel',
          value: leaderboardStatus,
          inline: false,
        },
        { name: '👑 Admin Role', value: adminRoleStatus, inline: false },
      );

      if (settings.updated_at) {
        embed.setFooter({
          text: `Last updated: ${new Date(settings.updated_at).toLocaleString()}`,
        });
      }

      await interaction.reply({
        embeds: [embed],
        ephemeral: true,
      });
    } catch (error) {
      console.error('Error in status command:', error);
      await interaction.reply({
        content: '❌ An error occurred while checking status.',
        ephemeral: true,
      });
    }
  },
};
