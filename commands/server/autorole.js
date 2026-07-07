const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const { embed } = require('../../utils/embed');
const { load, save } = require('../../utils/db');

module.exports = {
  category: 'server',
  data: new SlashCommandBuilder()
    .setName('autorole')
    .setDescription('Manage auto role on member join')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addSubcommand(sub => sub
      .setName('set')
      .setDescription('Set the auto role')
      .addRoleOption(opt => opt.setName('role').setDescription('Role to assign').setRequired(true)))
    .addSubcommand(sub => sub
      .setName('remove')
      .setDescription('Remove the auto role'))
    .addSubcommand(sub => sub
      .setName('view')
      .setDescription('View current auto role')),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const config = load('config.json');
    if (!config[interaction.guild.id]) config[interaction.guild.id] = {};

    if (sub === 'set') {
      const role = interaction.options.getRole('role');
      if (role.managed || role.id === interaction.guild.id) {
        return interaction.reply({ embeds: [embed({ description: '> ❌ Cannot use this role as autorole.', color: 'error' })], flags: MessageFlags.Ephemeral });
      }
      config[interaction.guild.id].autorole = role.id;
      save('config.json', config);
      return interaction.reply({ embeds: [embed({ description: `> ✅ Auto role set to ${role}.`, color: 'success' })] });
    }

    if (sub === 'remove') {
      delete config[interaction.guild.id].autorole;
      save('config.json', config);
      return interaction.reply({ embeds: [embed({ description: '> ✅ Auto role removed.', color: 'success' })] });
    }

    if (sub === 'view') {
      const roleId = config[interaction.guild.id].autorole;
      const role = roleId ? interaction.guild.roles.cache.get(roleId) : null;
      return interaction.reply({
        embeds: [embed({ description: role ? `> 🏷️ Current auto role: ${role}` : '> ❌ No auto role set.', color: role ? 'success' : 'warning' })],
        flags: MessageFlags.Ephemeral,
      });
    }
  },
};
