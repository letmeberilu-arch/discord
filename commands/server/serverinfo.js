const { SlashCommandBuilder, ChannelType } = require('discord.js');
const { embed } = require('../../utils/embed');

module.exports = {
  category: 'server',
  data: new SlashCommandBuilder()
    .setName('serverinfo')
    .setDescription('Display server information'),

  async execute(interaction) {
    const { guild } = interaction;
    await guild.fetch();

    const channels = guild.channels.cache;
    const text = channels.filter(c => c.type === ChannelType.GuildText).size;
    const voice = channels.filter(c => c.type === ChannelType.GuildVoice).size;
    const categories = channels.filter(c => c.type === ChannelType.GuildCategory).size;

    const verificationLevels = ['None', 'Low', 'Medium', 'High', 'Very High'];
    const boostTiers = { 0: 'No Tier', 1: 'Tier 1', 2: 'Tier 2', 3: 'Tier 3' };

    await interaction.reply({
      embeds: [embed({
        author: { name: guild.name, iconURL: guild.iconURL({ size: 256 }) },
        title: '🏠  Server Information',
        thumbnail: guild.iconURL({ size: 256 }),
        image: guild.bannerURL({ size: 1024 }),
        fields: [
          { name: '👑  Owner', value: `<@${guild.ownerId}>`, inline: true },
          { name: '🌍  Region', value: `\`${guild.preferredLocale}\``, inline: true },
          { name: '🔒  Verification', value: `\`${verificationLevels[guild.verificationLevel]}\``, inline: true },
          { name: '👥  Members', value: `\`${guild.memberCount}\``, inline: true },
          { name: '🏷️  Roles', value: `\`${guild.roles.cache.size}\``, inline: true },
          { name: '😀  Emojis', value: `\`${guild.emojis.cache.size}\``, inline: true },
          { name: '💬  Text Channels', value: `\`${text}\``, inline: true },
          { name: '🔊  Voice Channels', value: `\`${voice}\``, inline: true },
          { name: '📁  Categories', value: `\`${categories}\``, inline: true },
          { name: '🚀  Boost Level', value: `\`${boostTiers[guild.premiumTier]}\``, inline: true },
          { name: '💎  Boosts', value: `\`${guild.premiumSubscriptionCount}\``, inline: true },
          { name: '📅  Created', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:R>`, inline: true },
        ],
        footer: `Server ID: ${guild.id}`,
        color: 'primary',
      })],
    });
  },
};
