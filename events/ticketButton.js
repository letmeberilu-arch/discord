const { ChannelType, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags } = require('discord.js');
const { embed } = require('../utils/embed');

module.exports = {
  name: 'interactionCreate',
  async execute(interaction, client) {
    if (!interaction.isButton()) return;

    if (interaction.customId === 'ticket_open') {
      await interaction.deferReply({ flags: MessageFlags.Ephemeral });

      const existing = interaction.guild.channels.cache.find(
        c => c.name === `🎫・${interaction.user.username.toLowerCase()}`
      );
      if (existing) {
        return interaction.editReply({ content: `> ⚠️ You already have an open ticket: ${existing}` });
      }

      const channel = await interaction.guild.channels.create({
        name: `🎫・${interaction.user.username.toLowerCase()}`,
        type: ChannelType.GuildText,
        topic: `Support ticket for ${interaction.user.tag} | Opened <t:${Math.floor(Date.now() / 1000)}:R>`,
        permissionOverwrites: [
          { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
          { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
          { id: interaction.guild.members.me.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] },
        ],
      });

      const closeRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('ticket_close')
          .setLabel('Close Ticket')
          .setEmoji('🔒')
          .setStyle(ButtonStyle.Danger)
      );

      await channel.send({
        content: `${interaction.user}`,
        embeds: [embed({
          title: '🎫  Ticket Opened',
          description: [
            `> Welcome ${interaction.user}! 👋`,
            '',
            '**Please describe your issue and a staff member will assist you shortly.**',
            '',
            '╠ 📝 Be as detailed as possible',
            '╠ ⏳ Average response time: < 24h',
            `╚ 🔒 Click below to close when resolved`,
          ].join('\n'),
          footer: `Ticket opened by ${interaction.user.username}`,
          thumbnail: interaction.user.displayAvatarURL({ size: 256 }),
          color: 'ticket',
        })],
        components: [closeRow],
      });

      await interaction.editReply({ content: `> ✅ Your ticket has been created: ${channel}` });
    }

    if (interaction.customId === 'ticket_close') {
      await interaction.reply({
        embeds: [embed({
          title: '🔒  Closing Ticket',
          description: '> This ticket will be deleted in **5 seconds**.\n> Thank you for contacting support!',
          color: 'error',
        })],
      });
      setTimeout(() => interaction.channel.delete().catch(() => {}), 5000);
    }
  },
};
