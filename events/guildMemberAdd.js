const { PermissionFlagsBits } = require('discord.js');
const { load: loadDb } = require('../utils/db');
const { embed } = require('../utils/embed');
const { sendLog } = require('../utils/logger');
const { sendWelcomeCard } = require('../commands/server/welcome');

const raidTracker = new Map();
const RAID_LIMIT = 10;
const RAID_WINDOW = 10000;

module.exports = {
  name: 'guildMemberAdd',
  async execute(member, client) {
    const config = loadDb('config.json');
    const guildConfig = config[member.guild.id] ?? {};

    // --- Autorole ---
    if (guildConfig.autorole) {
      const role = member.guild.roles.cache.get(guildConfig.autorole);
      if (role) await member.roles.add(role).catch(() => {});
    }

    // --- Welcome Card ---
    const welcome = guildConfig.welcome;
    if (welcome?.enabled && welcome?.channelId) {
      const channel = await client.channels.fetch(welcome.channelId).catch(() => null);
      if (channel) await sendWelcomeCard(channel, member, member.guild);
    }

    // --- Anti-Raid ---
    const am = guildConfig.automod;
    if (am?.antiraid) {
      const now = Date.now();
      const timestamps = raidTracker.get(member.guild.id) ?? [];
      const recent = timestamps.filter(t => now - t < RAID_WINDOW);
      recent.push(now);
      raidTracker.set(member.guild.id, recent);

      if (recent.length >= RAID_LIMIT) {
        raidTracker.delete(member.guild.id);
        const channels = member.guild.channels.cache.filter(c => c.isTextBased() && c.permissionsFor(member.guild.id)?.has(PermissionFlagsBits.SendMessages));
        for (const [, channel] of channels) {
          await channel.permissionOverwrites.edit(member.guild.id, { SendMessages: false }).catch(() => {});
        }
        sendLog(client, member.guild.id, 'mod', embed({
          title: '🚨  Anti-Raid Triggered!',
          description: `> **${RAID_LIMIT}+ members joined within ${RAID_WINDOW / 1000}s.**\n> All channels locked. Use \`/channel unlock\` to restore.`,
          color: 'error',
        }));
      }
    }

    // --- Join Log ---
    sendLog(client, member.guild.id, 'general', embed({
      title: '📥  Member Joined',
      thumbnail: member.user.displayAvatarURL({ size: 256 }),
      fields: [
        { name: '👤  User', value: `${member.user} \`(${member.user.id})\``, inline: true },
        { name: '📅  Account Created', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`, inline: true },
        { name: '👥  Member Count', value: `\`${member.guild.memberCount}\``, inline: true },
      ],
      footer: `User ID: ${member.user.id}`,
      color: 'success',
    }));
  },
};
