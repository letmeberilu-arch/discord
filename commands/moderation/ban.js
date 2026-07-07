const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const { embed } = require('../../utils/embed');
const { modLog } = require('../../utils/logger');

module.exports = {
  category: 'moderation',
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Ban a member from the server')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addUserOption(opt => opt.setName('user').setDescription('User to ban').setRequired(true))
    .addStringOption(opt => opt.setName('reason').setDescription('Reason for ban').setRequired(false))
    .addIntegerOption(opt => opt.setName('days').setDescription('Delete message history (days)').setMinValue(0).setMaxValue(7).setRequired(false)),

  async execute(interaction) {
    const user = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') ?? 'No reason provided';
    const days = interaction.options.getInteger('days') ?? 0;
    const member = await interaction.guild.members.fetch(user.id).catch(() => null);

    if (member && !member.bannable) {
      return interaction.reply({ embeds: [embed({ description: '> ❌ I cannot ban this user.', color: 'error' })], flags: MessageFlags.Ephemeral });
    }

    await interaction.guild.members.ban(user, { reason, deleteMessageDays: days });

    await interaction.reply({
      embeds: [embed({
        title: '🔨  Member Banned',
        fields: [
          { name: '👤  User', value: `${user} \`(${user.id})\``, inline: true },
          { name: '🛡️  Moderator', value: `${interaction.user}`, inline: true },
          { name: '📝  Reason', value: `\`${reason}\`` },
        ],
        footer: `User ID: ${user.id}`,
        color: 'error',
      })],
    });

    modLog(interaction.client, interaction.guild, { action: 'Ban', target: user, moderator: interaction.user, reason });
  },
};
