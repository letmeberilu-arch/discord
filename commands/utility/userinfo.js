const { SlashCommandBuilder } = require('discord.js');
const { embed } = require('../../utils/embed');

module.exports = {
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('userinfo')
    .setDescription('Get info about a user')
    .addUserOption(opt => opt.setName('user').setDescription('Target user').setRequired(false)),

  async execute(interaction) {
    const user = interaction.options.getUser('user') ?? interaction.user;
    const member = await interaction.guild?.members.fetch(user.id).catch(() => null);
    const roles = member?.roles.cache.filter(r => r.id !== interaction.guild.id).map(r => `${r}`).join(' ') || '`None`';

    await interaction.reply({
      embeds: [embed({
        author: { name: user.tag, iconURL: user.displayAvatarURL({ size: 256 }) },
        title: `👤  ${user.username}`,
        thumbnail: user.displayAvatarURL({ size: 256 }),
        fields: [
          { name: '🪪  User ID', value: `\`${user.id}\``, inline: true },
          { name: '🤖  Bot', value: user.bot ? '`Yes`' : '`No`', inline: true },
          { name: '📅  Account Created', value: `<t:${Math.floor(user.createdTimestamp / 1000)}:R>`, inline: true },
          ...(member ? [
            { name: '📥  Joined Server', value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>`, inline: true },
            { name: '🎨  Nickname', value: member.nickname ? `\`${member.nickname}\`` : '`None`', inline: true },
            { name: `🏷️  Roles [${member.roles.cache.size - 1}]`, value: roles.length > 1024 ? '`Too many to display`' : roles },
          ] : []),
        ],
        footer: `Requested by ${interaction.user.username}`,
        color: member?.displayHexColor !== '#000000' ? member?.displayColor ?? 'primary' : 'primary',
      })],
    });
  },
};
