const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { embed } = require('../../utils/embed');

module.exports = {
  category: 'moderation',
  data: new SlashCommandBuilder()
    .setName('channel')
    .setDescription('Lock or unlock a channel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addSubcommand(sub => sub
      .setName('lock')
      .setDescription('Lock a channel')
      .addChannelOption(opt => opt.setName('channel').setDescription('Channel to lock (defaults to current)').setRequired(false))
      .addStringOption(opt => opt.setName('reason').setDescription('Reason').setRequired(false)))
    .addSubcommand(sub => sub
      .setName('unlock')
      .setDescription('Unlock a channel')
      .addChannelOption(opt => opt.setName('channel').setDescription('Channel to unlock (defaults to current)').setRequired(false))),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const channel = interaction.options.getChannel('channel') ?? interaction.channel;
    const reason = interaction.options.getString('reason') ?? 'No reason provided';

    if (sub === 'lock') {
      await channel.permissionOverwrites.edit(interaction.guild.id, { SendMessages: false });
      await interaction.reply({
        embeds: [embed({
          title: '🔒  Channel Locked',
          description: `> ${channel} has been locked.\n> **Reason:** \`${reason}\``,
          footer: `Locked by ${interaction.user.username}`,
          color: 'error',
        })],
      });
    }

    if (sub === 'unlock') {
      await channel.permissionOverwrites.edit(interaction.guild.id, { SendMessages: null });
      await interaction.reply({
        embeds: [embed({
          title: '🔓  Channel Unlocked',
          description: `> ${channel} has been unlocked.`,
          footer: `Unlocked by ${interaction.user.username}`,
          color: 'success',
        })],
      });
    }
  },
};
