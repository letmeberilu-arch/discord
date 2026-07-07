const { SlashCommandBuilder, PermissionFlagsBits, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');

module.exports = {
  category: 'server',
  data: new SlashCommandBuilder()
    .setName('embed')
    .setDescription('Send a custom embed to a channel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addChannelOption(opt => opt.setName('channel').setDescription('Channel to send embed').setRequired(true)),

  async execute(interaction) {
    const channel = interaction.options.getChannel('channel');

    const modal = new ModalBuilder()
      .setCustomId(`embedbuilder_${channel.id}`)
      .setTitle('Embed Builder');

    modal.addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('title').setLabel('Title').setStyle(TextInputStyle.Short).setRequired(false).setMaxLength(256)
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('description').setLabel('Description').setStyle(TextInputStyle.Paragraph).setRequired(true).setMaxLength(4000)
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('color').setLabel('Color (hex e.g. #5865F2)').setStyle(TextInputStyle.Short).setRequired(false).setMaxLength(7)
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('footer').setLabel('Footer text').setStyle(TextInputStyle.Short).setRequired(false).setMaxLength(256)
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('image').setLabel('Image URL').setStyle(TextInputStyle.Short).setRequired(false)
      ),
    );

    await interaction.showModal(modal);
  },
};
