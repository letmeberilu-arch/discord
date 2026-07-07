const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { embed } = require('../../utils/embed');

module.exports = {
  category: 'server',
  data: new SlashCommandBuilder()
    .setName('avatar')
    .setDescription('Get a user\'s avatar')
    .addUserOption(opt => opt.setName('user').setDescription('Target user').setRequired(false)),

  async execute(interaction) {
    const user = interaction.options.getUser('user') ?? interaction.user;
    const avatar = user.displayAvatarURL({ size: 4096, extension: 'png' });

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setLabel('Open in Browser').setStyle(ButtonStyle.Link).setURL(avatar).setEmoji('🔗')
    );

    await interaction.reply({
      embeds: [embed({
        author: { name: `${user.username}'s Avatar`, iconURL: avatar },
        image: avatar,
        footer: `Requested by ${interaction.user.username}`,
        color: 'primary',
      })],
      components: [row],
    });
  },
};
