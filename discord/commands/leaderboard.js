import {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder,
} from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('Post a leaderboard to the bound leaderboard channel')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction, database) {
    try {
      const guildId = interaction.guildId;
      const settings = await database.getGuildSettings(guildId);

      if (!settings || !settings.leaderboard_channel_id) {
        await interaction.reply({
          content:
            '❌ No leaderboard channel bound. Use `/bind leaderboard_channel #channel` to set one up.',
          ephemeral: true,
        });
        return;
      }

      // Try to fetch the bound channel
      let leaderboardChannel;
      try {
        leaderboardChannel = await interaction.guild.channels.fetch(
          settings.leaderboard_channel_id,
        );
        if (!leaderboardChannel) {
          await interaction.reply({
            content:
              '⚠️ The bound leaderboard channel no longer exists. Please rebind it using `/bind`.',
            ephemeral: true,
          });
          return;
        }
      } catch {
        await interaction.reply({
          content:
            '⚠️ The bound leaderboard channel no longer exists. Please rebind it using `/bind`.',
          ephemeral: true,
        });
        return;
      }

      // Create mock leaderboard data
      const mockLeaderboard = [
        { name: 'Player1', points: 100, rank: 1 },
        { name: 'Player2', points: 85, rank: 2 },
        { name: 'Player3', points: 72, rank: 3 },
        { name: 'Player4', points: 68, rank: 4 },
        { name: 'Player5', points: 55, rank: 5 },
      ];

      const embed = new EmbedBuilder()
        .setTitle('🏆 Server Leaderboard')
        .setColor('#ffd700')
        .setDescription('Top players this week')
        .setTimestamp();

      // Add leaderboard entries
      mockLeaderboard.forEach((player, index) => {
        const medal =
          index === 0
            ? '🥇'
            : index === 1
              ? '🥈'
              : index === 2
                ? '🥉'
                : `${player.rank}.`;
        embed.addFields({
          name: `${medal} ${player.name}`,
          value: `${player.points} points`,
          inline: true,
        });
      });

      embed.setFooter({ text: 'Updated just now' });

      // Post to the bound channel
      try {
        await leaderboardChannel.send({ embeds: [embed] });

        await interaction.reply({
          content: `✅ Leaderboard posted to ${leaderboardChannel}!`,
          ephemeral: true,
        });
      } catch (error) {
        console.error('Error posting to leaderboard channel:', error);
        await interaction.reply({
          content:
            '❌ Failed to post leaderboard. Check bot permissions in the bound channel.',
          ephemeral: true,
        });
      }
    } catch (error) {
      console.error('Error in leaderboard command:', error);
      await interaction.reply({
        content: '❌ An error occurred while posting the leaderboard.',
        ephemeral: true,
      });
    }
  },
};
