const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const { embed } = require('../../utils/embed');
const { load, save } = require('../../utils/db');

module.exports = {
  category: 'moderation',
  data: new SlashCommandBuilder()
    .setName('setlog')
    .setDescription('Configure log channels')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand(sub => sub
      .setName('mod')
      .setDescription('Set the moderation log channel')
      .addChannelOption(opt => opt.setName('channel').setDescription('Log channel').addChannelTypes(ChannelType.GuildText).setRequired(true)))
    .addSubcommand(sub => sub
      .setName('general')
      .setDescription('Set the general log channel (joins, deletes, edits)')
      .addChannelOption(opt => opt.setName('channel').setDescription('Log channel').addChannelTypes(ChannelType.GuildText).setRequired(true))),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const channel = interaction.options.getChannel('channel');
    const config = load('config.json');
    if (!config[interaction.guild.id]) config[interaction.guild.id] = {};

    if (sub === 'mod') {
      config[interaction.guild.id].modLogChannel = channel.id;
      save('config.json', config);
      return interaction.reply({ embeds: [embed({ description: `> ✅ Mod log channel set to ${channel}`, color: 'success' })] });
    }

    config[interaction.guild.id].logChannel = channel.id;
    save('config.json', config);
    await interaction.reply({ embeds: [embed({ description: `> ✅ General log channel set to ${channel}`, color: 'success' })] });
  },
};
