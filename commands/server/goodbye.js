const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags, ChannelType } = require('discord.js');
const { embed } = require('../../utils/embed');
const { load, save } = require('../../utils/db');

module.exports = {
  category: 'server',
  data: new SlashCommandBuilder()
    .setName('goodbye')
    .setDescription('Configure the goodbye system')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand(sub => sub
      .setName('set')
      .setDescription('Set the goodbye channel')
      .addChannelOption(opt => opt.setName('channel').setDescription('Goodbye channel').addChannelTypes(ChannelType.GuildText).setRequired(true)))
    .addSubcommand(sub => sub
      .setName('message')
      .setDescription('Set a custom goodbye message')
      .addStringOption(opt => opt.setName('message').setDescription('Use {user} {server} {count} as variables').setRequired(true)))
    .addSubcommand(sub => sub
      .setName('toggle')
      .setDescription('Enable or disable goodbye messages')
      .addBooleanOption(opt => opt.setName('enabled').setDescription('Enable or disable').setRequired(true)))
    .addSubcommand(sub => sub
      .setName('view')
      .setDescription('View current goodbye settings')),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const config = load('config.json');
    if (!config[interaction.guild.id]) config[interaction.guild.id] = {};
    const g = config[interaction.guild.id];
    if (!g.goodbye) g.goodbye = {};

    if (sub === 'set') {
      const channel = interaction.options.getChannel('channel');
      g.goodbye.channelId = channel.id;
      save('config.json', config);
      return interaction.reply({ embeds: [embed({ description: `> ✅ Goodbye channel set to ${channel}.`, color: 'success' })] });
    }

    if (sub === 'message') {
      const message = interaction.options.getString('message');
      g.goodbye.message = message;
      save('config.json', config);
      return interaction.reply({
        embeds: [embed({
          description: `> ✅ Goodbye message updated.\n> **Preview variables:** \`{user}\` \`{server}\` \`{count}\``,
          color: 'success',
        })],
        flags: MessageFlags.Ephemeral,
      });
    }

    if (sub === 'toggle') {
      const enabled = interaction.options.getBoolean('enabled');
      g.goodbye.enabled = enabled;
      save('config.json', config);
      return interaction.reply({
        embeds: [embed({ description: `> ${enabled ? '✅ Goodbye messages enabled.' : '❌ Goodbye messages disabled.'}`, color: enabled ? 'success' : 'error' })],
      });
    }

    if (sub === 'view') {
      const gb = g.goodbye;
      return interaction.reply({
        embeds: [embed({
          title: '👋  Goodbye System Settings',
          fields: [
            { name: '📍  Channel', value: gb.channelId ? `<#${gb.channelId}>` : '`Not set`', inline: true },
            { name: '🔘  Status', value: gb.enabled ? '`✅ Enabled`' : '`❌ Disabled`', inline: true },
            { name: '💬  Message', value: gb.message ? `\`\`\`${gb.message}\`\`\`` : '`Default`' },
          ],
          color: 'primary',
        })],
        flags: MessageFlags.Ephemeral,
      });
    }
  },
};
