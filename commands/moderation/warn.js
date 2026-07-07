const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const { embed } = require('../../utils/embed');
const { load, save } = require('../../utils/db');
const { modLog } = require('../../utils/logger');

module.exports = {
  category: 'moderation',
  data: new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Manage warnings for a member')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addSubcommand(sub => sub
      .setName('add')
      .setDescription('Warn a member')
      .addUserOption(opt => opt.setName('user').setDescription('User to warn').setRequired(true))
      .addStringOption(opt => opt.setName('reason').setDescription('Reason').setRequired(true)))
    .addSubcommand(sub => sub
      .setName('list')
      .setDescription('View warnings for a member')
      .addUserOption(opt => opt.setName('user').setDescription('User to check').setRequired(true)))
    .addSubcommand(sub => sub
      .setName('clear')
      .setDescription('Clear all warnings for a member')
      .addUserOption(opt => opt.setName('user').setDescription('User to clear').setRequired(true))),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const user = interaction.options.getUser('user');
    const db = load('warnings.json');
    if (!db[interaction.guild.id]) db[interaction.guild.id] = {};

    if (sub === 'add') {
      const reason = interaction.options.getString('reason');
      if (!db[interaction.guild.id][user.id]) db[interaction.guild.id][user.id] = [];

      const warning = { reason, moderator: interaction.user.id, timestamp: Date.now() };
      db[interaction.guild.id][user.id].push(warning);
      save('warnings.json', db);

      const total = db[interaction.guild.id][user.id].length;

      await interaction.reply({
        embeds: [embed({
          title: '⚠️  Member Warned',
          fields: [
            { name: '👤  User', value: `${user} \`(${user.id})\``, inline: true },
            { name: '🛡️  Moderator', value: `${interaction.user}`, inline: true },
            { name: '📊  Total Warnings', value: `\`${total}\``, inline: true },
            { name: '📝  Reason', value: `\`${reason}\`` },
          ],
          footer: `User ID: ${user.id}`,
          color: 'warning',
        })],
      });

      modLog(interaction.client, interaction.guild, { action: 'Warn', target: user, moderator: interaction.user, reason });
    }

    if (sub === 'list') {
      const warns = db[interaction.guild.id][user.id] ?? [];
      if (!warns.length) {
        return interaction.reply({
          embeds: [embed({ description: `> ✅ ${user} has no warnings.`, color: 'success' })],
          flags: MessageFlags.Ephemeral,
        });
      }

      const description = warns.map((w, i) =>
        `**${i + 1}.** \`${w.reason}\`\n> ╰ By <@${w.moderator}> • <t:${Math.floor(w.timestamp / 1000)}:R>`
      ).join('\n\n');

      await interaction.reply({
        embeds: [embed({
          title: `⚠️  Warnings for ${user.username}`,
          description,
          thumbnail: user.displayAvatarURL({ size: 256 }),
          footer: `${warns.length} total warning(s) • User ID: ${user.id}`,
          color: 'warning',
        })],
        flags: MessageFlags.Ephemeral,
      });
    }

    if (sub === 'clear') {
      db[interaction.guild.id][user.id] = [];
      save('warnings.json', db);

      await interaction.reply({
        embeds: [embed({ description: `> ✅ Cleared all warnings for ${user}.`, color: 'success' })],
      });
    }
  },
};
