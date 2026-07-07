const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { embed } = require('../../utils/embed');

module.exports = {
  category: 'server',
  data: new SlashCommandBuilder()
    .setName('slowmode')
    .setDescription('Set slowmode for a channel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addIntegerOption(opt => opt.setName('seconds').setDescription('Slowmode in seconds (0 to disable)').setMinValue(0).setMaxValue(21600).setRequired(true))
    .addChannelOption(opt => opt.setName('channel').setDescription('Channel (defaults to current)').setRequired(false)),

  async execute(interaction) {
    const seconds = interaction.options.getInteger('seconds');
    const channel = interaction.options.getChannel('channel') ?? interaction.channel;

    await channel.setRateLimitPerUser(seconds);

    await interaction.reply({
      embeds: [embed({
        description: seconds === 0
          ? `> ✅ Slowmode disabled in ${channel}.`
          : `> ⏱️ Slowmode set to \`${seconds}s\` in ${channel}.`,
        footer: `Set by ${interaction.user.username}`,
        color: seconds === 0 ? 'success' : 'warning',
      })],
    });
  },
};
