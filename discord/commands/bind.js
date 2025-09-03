import {
  SlashCommandBuilder,
  PermissionFlagsBits,
  ChannelType,
} from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('bind')
    .setDescription('Bind a resource to a channel or role')
    .addStringOption(option =>
      option
        .setName('resource')
        .setDescription('The resource to bind')
        .setRequired(true)
        .addChoices(
          { name: 'Stats Channel', value: 'stats_channel' },
          { name: 'Leaderboard Channel', value: 'leaderboard_channel' },
          { name: 'Admin Role', value: 'admin_role' },
        ),
    )
    .addChannelOption(option =>
      option
        .setName('channel')
        .setDescription('The channel to bind to (for stats/leaderboard)')
        .addChannelTypes(ChannelType.GuildText)
        .setRequired(false),
    )
    .addRoleOption(option =>
      option
        .setName('role')
        .setDescription('The role to bind to (for admin)')
        .setRequired(false),
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction, database) {
    try {
      const resource = interaction.options.getString('resource');
      const channel = interaction.options.getChannel('channel');
      const role = interaction.options.getRole('role');
      const guildId = interaction.guildId;

      // Validate that the correct option is provided based on resource
      if (resource === 'admin_role') {
        if (!role) {
          await interaction.reply({
            content:
              '❌ Admin role must be bound to a role! Please provide a role.',
            ephemeral: true,
          });
          return;
        }
        if (channel) {
          await interaction.reply({
            content:
              '❌ Admin role should not be bound to a channel! Please provide a role instead.',
            ephemeral: true,
          });
          return;
        }
      } else {
        // stats_channel or leaderboard_channel
        if (!channel) {
          await interaction.reply({
            content:
              '❌ Channels must be bound to a channel! Please provide a channel.',
            ephemeral: true,
          });
          return;
        }
        if (role) {
          await interaction.reply({
            content:
              '❌ Channels should not be bound to roles! Please provide a channel instead.',
            ephemeral: true,
          });
          return;
        }
      }

      // Map resource names to database fields
      const resourceMap = {
        stats_channel: 'stats_channel_id',
        leaderboard_channel: 'leaderboard_channel_id',
        admin_role: 'admin_role_id',
      };

      const dbField = resourceMap[resource];
      const targetId = resource === 'admin_role' ? role.id : channel.id;
      const targetName =
        resource === 'admin_role' ? `@${role.name}` : `#${channel.name}`;

      // Update database
      await database.updateGuildSettings(guildId, {
        [dbField]: targetId,
      });

      await interaction.reply({
        content: `✅ Successfully bound **${resource.replace('_', ' ')}** to ${targetName}`,
        ephemeral: true,
      });
    } catch (error) {
      console.error('Error in bind command:', error);

      // Check if interaction was already replied to
      if (!interaction.replied && !interaction.deferred) {
        await interaction.reply({
          content: '❌ An error occurred while binding the resource.',
          ephemeral: true,
        });
      }
    }
  },
};
