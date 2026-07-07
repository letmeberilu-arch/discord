const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const { embed } = require('../../utils/embed');

module.exports = {
  category: 'server',
  data: new SlashCommandBuilder()
    .setName('snipe')
    .setDescription('Show the last deleted message in this channel'),

  async execute(interaction) {
    const snipe = interaction.client.snipes?.get(interaction.channel.id);
    if (!snipe) {
      return interaction.reply({
        embeds: [embed({ description: '> 🔍 No recently deleted messages found.', color: 'warning' })],
        flags: MessageFlags.Ephemeral,
      });
    }

    await interaction.reply({
      embeds: [embed({
        author: { name: snipe.author.tag, iconURL: snipe.author.displayAvatarURL() },
        title: '🔍  Sniped Message',
        description: snipe.content || '`No text content`',
        footer: `Deleted in #${interaction.channel.name}`,
        color: 'warning',
      })],
    });
  },
};
