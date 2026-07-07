const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const { embed } = require('../../utils/embed');
const { modLog } = require('../../utils/logger');

const durations = {
  '60': 60 * 1000,
  '300': 5 * 60 * 1000,
  '600': 10 * 60 * 1000,
  '1800': 30 * 60 * 1000,
  '3600': 60 * 60 * 1000,
  '21600': 6 * 60 * 60 * 1000,
  '86400': 24 * 60 * 60 * 1000,
  '259200': 3 * 24 * 60 * 60 * 1000,
  '604800': 7 * 24 * 60 * 60 * 1000,
};

const durationLabels = {
  '60': '1 minute', '300': '5 minutes', '600': '10 minutes',
  '1800': '30 minutes', '3600': '1 hour', '21600': '6 hours',
  '86400': '1 day', '259200': '3 days', '604800': '7 days',
};

module.exports = {
  category: 'moderation',
  data: new SlashCommandBuilder()
    .setName('timeout')
    .setDescription('Timeout or remove timeout from a member')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addSubcommand(sub => sub
      .setName('add')
      .setDescription('Timeout a member')
      .addUserOption(opt => opt.setName('user').setDescription('User to timeout').setRequired(true))
      .addStringOption(opt => opt.setName('duration').setDescription('Duration').setRequired(true)
        .addChoices(
          { name: '1 Minute', value: '60' },
          { name: '5 Minutes', value: '300' },
          { name: '10 Minutes', value: '600' },
          { name: '30 Minutes', value: '1800' },
          { name: '1 Hour', value: '3600' },
          { name: '6 Hours', value: '21600' },
          { name: '1 Day', value: '86400' },
          { name: '3 Days', value: '259200' },
          { name: '7 Days', value: '604800' },
        ))
      .addStringOption(opt => opt.setName('reason').setDescription('Reason').setRequired(false)))
    .addSubcommand(sub => sub
      .setName('remove')
      .setDescription('Remove timeout from a member')
      .addUserOption(opt => opt.setName('user').setDescription('User to untimeout').setRequired(true))
      .addStringOption(opt => opt.setName('reason').setDescription('Reason').setRequired(false))),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const user = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') ?? 'No reason provided';
    const member = await interaction.guild.members.fetch(user.id).catch(() => null);

    if (!member) return interaction.reply({ embeds: [embed({ description: '> ❌ User not found.', color: 'error' })], flags: MessageFlags.Ephemeral });
    if (!member.moderatable) return interaction.reply({ embeds: [embed({ description: '> ❌ I cannot moderate this user.', color: 'error' })], flags: MessageFlags.Ephemeral });

    if (sub === 'add') {
      const durationKey = interaction.options.getString('duration');
      const ms = durations[durationKey];
      const label = durationLabels[durationKey];

      await member.timeout(ms, reason);

      await interaction.reply({
        embeds: [embed({
          title: '⏱️  Member Timed Out',
          fields: [
            { name: '👤  User', value: `${user} \`(${user.id})\``, inline: true },
            { name: '🛡️  Moderator', value: `${interaction.user}`, inline: true },
            { name: '⏳  Duration', value: `\`${label}\``, inline: true },
            { name: '📝  Reason', value: `\`${reason}\`` },
            { name: '🔓  Expires', value: `<t:${Math.floor((Date.now() + ms) / 1000)}:R>` },
          ],
          footer: `User ID: ${user.id}`,
          color: 'warning',
        })],
      });

      modLog(interaction.client, interaction.guild, { action: 'Timeout', target: user, moderator: interaction.user, reason, duration: label });
    }

    if (sub === 'remove') {
      await member.timeout(null, reason);

      await interaction.reply({
        embeds: [embed({
          title: '✅  Timeout Removed',
          fields: [
            { name: '👤  User', value: `${user} \`(${user.id})\``, inline: true },
            { name: '🛡️  Moderator', value: `${interaction.user}`, inline: true },
            { name: '📝  Reason', value: `\`${reason}\`` },
          ],
          footer: `User ID: ${user.id}`,
          color: 'success',
        })],
      });

      modLog(interaction.client, interaction.guild, { action: 'Untimeout', target: user, moderator: interaction.user, reason });
    }
  },
};
