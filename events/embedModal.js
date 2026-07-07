const { EmbedBuilder, MessageFlags } = require('discord.js');
const { embed } = require('../utils/embed');

module.exports = {
  name: 'interactionCreate',
  async execute(interaction, client) {
    if (!interaction.isModalSubmit()) return;
    if (!interaction.customId.startsWith('embedbuilder_')) return;

    const channelId = interaction.customId.split('_')[1];
    const channel = await interaction.guild.channels.fetch(channelId).catch(() => null);
    if (!channel) return interaction.reply({ content: '> ❌ Channel not found.', ephemeral: true });

    const title = interaction.fields.getTextInputValue('title');
    const description = interaction.fields.getTextInputValue('description');
    const color = interaction.fields.getTextInputValue('color');
    const footer = interaction.fields.getTextInputValue('footer');
    const image = interaction.fields.getTextInputValue('image').trim();

    const isValidUrl = (url) => {
      try { return Boolean(new URL(url)); } catch { return false; }
    };

    const e = new EmbedBuilder().setDescription(description).setTimestamp();
    if (title) e.setTitle(title);
    if (footer) e.setFooter({ text: footer });
    if (image && isValidUrl(image)) e.setImage(image);

    try {
      e.setColor(color || '#5865F2');
    } catch {
      e.setColor('#5865F2');
    }

    await channel.send({ embeds: [e] });
    await interaction.reply({
      embeds: [embed({ description: `> ✅ Embed sent to ${channel}.`, color: 'success' })],
      flags: MessageFlags.Ephemeral,
    });
  },
};
