const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits } = require('discord.js');
const { embed } = require('../../utils/embed');

module.exports = {
  cooldown: 10,
  category: 'moderation',
  data: new SlashCommandBuilder()
    .setName('ticket')
    .setDescription('Send the ticket panel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction) {
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('ticket_open')
        .setLabel('Open a Ticket')
        .setEmoji('🎫')
        .setStyle(ButtonStyle.Primary)
    );

    await interaction.reply({
      embeds: [embed({
        title: '🎫  Support Center',
        description: [
          '> Need help? We\'re here for you!',
          '',
          '**How it works:**',
          '╠ 🖱️ Click the button below',
          '╠ 📬 A private channel will be created',
          '╚ 👥 Our team will assist you shortly',
        ].join('\n'),
        footer: `${interaction.guild.name} Support`,
        thumbnail: interaction.guild.iconURL({ size: 256 }),
        color: 'ticket',
      })],
      components: [row],
    });
  },
};
