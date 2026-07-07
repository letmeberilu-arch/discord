const { load: loadDb } = require('../utils/db');
const { embed } = require('../utils/embed');
const { sendLog } = require('../utils/logger');

module.exports = {
  name: 'guildMemberRemove',
  async execute(member, client) {
    const config = loadDb('config.json');
    const guildConfig = config[member.guild.id] ?? {};

    // --- Goodbye Message ---
    const goodbye = guildConfig.goodbye;
    if (goodbye?.enabled && goodbye?.channelId) {
      const channel = await client.channels.fetch(goodbye.channelId).catch(() => null);
      if (channel) {
        const customMsg = goodbye.message
          ?.replace('{user}', member.user.username)
          ?.replace('{server}', member.guild.name)
          ?.replace('{count}', member.guild.memberCount);

        await channel.send({
          embeds: [embed({
            author: { name: member.guild.name, iconURL: member.guild.iconURL({ size: 256 }) },
            title: `👋  Goodbye ${member.user.username}!`,
            description: customMsg ?? `> **${member.user.username}** has left **${member.guild.name}**.\n> We now have **${member.guild.memberCount}** members.`,
            thumbnail: member.user.displayAvatarURL({ size: 256 }),
            fields: [
              { name: '📥  Joined', value: member.joinedTimestamp ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>` : '`Unknown`', inline: true },
              { name: '👥  Members Left', value: `\`${member.guild.memberCount}\``, inline: true },
            ],
            footer: `User ID: ${member.user.id}`,
            color: 'error',
          })],
        }).catch(() => {});
      }
    }

    // --- Leave Log ---
    const roles = member.roles.cache.filter(r => r.id !== member.guild.id).map(r => `${r}`).join(' ') || '`None`';
    sendLog(client, member.guild.id, 'general', embed({
      title: '📤  Member Left',
      thumbnail: member.user.displayAvatarURL({ size: 256 }),
      fields: [
        { name: '👤  User', value: `${member.user} \`(${member.user.id})\``, inline: true },
        { name: '📥  Joined', value: member.joinedTimestamp ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>` : '`Unknown`', inline: true },
        { name: '👥  Member Count', value: `\`${member.guild.memberCount}\``, inline: true },
        { name: '🏷️  Roles', value: roles.length > 1024 ? '`Too many to display`' : roles },
      ],
      footer: `User ID: ${member.user.id}`,
      color: 'error',
    }));
  },
};
