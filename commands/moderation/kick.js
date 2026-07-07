const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const { embed } = require('../../utils/embed');
const { modLog } = require('../../utils/logger');

module.exports = {
  category: 'moderation',
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Kick a member from the server')
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addUserOption(opt => opt.setName('user').setDescription('User to kick').setRequired(true))
    .addStringOption(opt => opt.setName('reason').setDescription('Reason for kick').setRequired(false)),

  async execute(interaction) {
    const user = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') ?? 'No reason provided';
    const member = await interaction.guild.members.fetch(user.id).catch(() => null);

    if (!member) return interaction.reply({ embeds: [embed({ description: '> ❌ User not found in this server.', color: 'error' })], flags: MessageFlags.Ephemeral });
    if (!member.kickable) return interaction.reply({ embeds: [embed({ description: '> ❌ I cannot kick this user.', color: 'error' })], flags: MessageFlags.Ephemeral });

    await member.kick(reason);

    await interaction.reply({
      embeds: [embed({
        title: '👢  Member Kicked',
        fields: [
          { name: '👤  User', value: `${user} \`(${user.id})\``, inline: true },
          { name: '🛡️  Moderator', value: `${interaction.user}`, inline: true },
          { name: '📝  Reason', value: `\`${reason}\`` },
        ],
        footer: `User ID: ${user.id}`,
        color: 'error',
      })],
    });

    modLog(interaction.client, interaction.guild, { action: 'Kick', target: user, moderator: interaction.user, reason });
  },
};
