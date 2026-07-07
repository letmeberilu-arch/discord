const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const { embed } = require('../../utils/embed');

module.exports = {
  category: 'moderation',
  data: new SlashCommandBuilder()
    .setName('unban')
    .setDescription('Unban a user from the server')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addStringOption(opt => opt.setName('userid').setDescription('User ID to unban').setRequired(true))
    .addStringOption(opt => opt.setName('reason').setDescription('Reason').setRequired(false)),

  async execute(interaction) {
    const userId = interaction.options.getString('userid');
    const reason = interaction.options.getString('reason') ?? 'No reason provided';

    const ban = await interaction.guild.bans.fetch(userId).catch(() => null);
    if (!ban) {
      return interaction.reply({ embeds: [embed({ description: '> ❌ This user is not banned.', color: 'error' })], flags: MessageFlags.Ephemeral });
    }

    await interaction.guild.members.unban(userId, reason);

    await interaction.reply({
      embeds: [embed({
        title: '✅  Member Unbanned',
        fields: [
          { name: '👤  User', value: `\`${ban.user.tag}\` \`(${userId})\``, inline: true },
          { name: '🛡️  Moderator', value: `${interaction.user}`, inline: true },
          { name: '📝  Reason', value: `\`${reason}\`` },
        ],
        footer: `User ID: ${userId}`,
        color: 'success',
      })],
    });
  },
};
