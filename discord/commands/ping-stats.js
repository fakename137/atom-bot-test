import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('ping-stats')
    .setDescription('Ping the bound stats channel')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction, database) {
    try {
      const guildId = interaction.guildId;
      const settings = await database.getGuildSettings(guildId);

      if (!settings || !settings.stats_channel_id) {
        await interaction.reply({
          content:
            '❌ No stats channel bound. Use `/bind stats_channel #channel` to set one up.',
          ephemeral: true,
        });
        return;
      }

      // Try to fetch the bound channel
      let statsChannel;
      try {
        statsChannel = await interaction.guild.channels.fetch(
          settings.stats_channel_id,
        );
        if (!statsChannel) {
          await interaction.reply({
            content:
              '⚠️ The bound stats channel no longer exists. Please rebind it using `/bind`.',
            ephemeral: true,
          });
          return;
        }
      } catch {
        await interaction.reply({
          content:
            '⚠️ The bound stats channel no longer exists. Please rebind it using `/bind`.',
          ephemeral: true,
        });
        return;
      }

      // Post "pong" to the bound channel
      try {
        await statsChannel.send('🏓 **Pong!**');

        await interaction.reply({
          content: `✅ Ping sent to ${statsChannel}!`,
          ephemeral: true,
        });
      } catch (error) {
        console.error('Error posting to stats channel:', error);
        await interaction.reply({
          content:
            '❌ Failed to send ping. Check bot permissions in the bound channel.',
          ephemeral: true,
        });
      }
    } catch (error) {
      console.error('Error in ping-stats command:', error);
      await interaction.reply({
        content: '❌ An error occurred while sending ping.',
        ephemeral: true,
      });
    }
  },
};
