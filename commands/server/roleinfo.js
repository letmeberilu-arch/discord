const { SlashCommandBuilder } = require('discord.js');
const { embed } = require('../../utils/embed');

module.exports = {
  category: 'server',
  data: new SlashCommandBuilder()
    .setName('roleinfo')
    .setDescription('Get information about a role')
    .addRoleOption(opt => opt.setName('role').setDescription('Role to inspect').setRequired(true)),

  async execute(interaction) {
    const role = interaction.options.getRole('role');
    const permissions = role.permissions.toArray().map(p =>
      p.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase())
    ).join(', ') || 'None';

    await interaction.reply({
      embeds: [embed({
        title: `🏷️  Role: ${role.name}`,
        fields: [
          { name: '🆔  ID', value: `\`${role.id}\``, inline: true },
          { name: '🎨  Color', value: `\`${role.hexColor}\``, inline: true },
          { name: '👥  Members', value: `\`${role.members.size}\``, inline: true },
          { name: '📌  Position', value: `\`${role.position}\``, inline: true },
          { name: '🔔  Mentionable', value: role.mentionable ? '`Yes`' : '`No`', inline: true },
          { name: '📌  Hoisted', value: role.hoist ? '`Yes`' : '`No`', inline: true },
          { name: '📅  Created', value: `<t:${Math.floor(role.createdTimestamp / 1000)}:R>`, inline: true },
          { name: '🔑  Permissions', value: `\`\`\`${permissions.slice(0, 1000)}\`\`\`` },
        ],
        footer: `Role ID: ${role.id}`,
        color: role.color || 'primary',
      })],
    });
  },
};
