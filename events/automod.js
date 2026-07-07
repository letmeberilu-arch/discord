const { PermissionFlagsBits, ChannelType } = require('discord.js');
const { load, save } = require('../utils/db');
const { embed } = require('../utils/embed');
const { modLog } = require('../utils/logger');

// Anti-spam tracker: userId -> [timestamps]
const spamTracker = new Map();
// Anti-raid tracker: guildId -> [timestamps]
const raidTracker = new Map();

const SPAM_LIMIT = 5;       // messages
const SPAM_WINDOW = 5000;   // ms
const RAID_LIMIT = 10;      // joins
const RAID_WINDOW = 10000;  // ms

const URL_REGEX = /(https?:\/\/|discord\.gg\/|www\.)\S+/gi;

module.exports = {
  name: 'messageCreate',
  async execute(message) {
    if (message.author.bot || !message.guild) return;
    if (message.member?.permissions.has(PermissionFlagsBits.ManageMessages)) return;

    const config = load('config.json');
    const am = config[message.guild.id]?.automod;
    if (!am) return;

    // --- Anti-Link ---
    if (am.antilink && URL_REGEX.test(message.content)) {
      await message.delete().catch(() => {});
      const warn = await message.channel.send({
        embeds: [embed({ description: `> 🔗 ${message.author} Links are not allowed here!`, color: 'error' })],
      });
      setTimeout(() => warn.delete().catch(() => {}), 5000);
      return;
    }

    // --- Bad Words ---
    if (am.badwords && am.wordlist?.length) {
      const lower = message.content.toLowerCase();
      const found = am.wordlist.find(w => lower.includes(w));
      if (found) {
        await message.delete().catch(() => {});
        const warn = await message.channel.send({
          embeds: [embed({ description: `> 🤬 ${message.author} Watch your language!`, color: 'error' })],
        });
        setTimeout(() => warn.delete().catch(() => {}), 5000);
        return;
      }
    }

    // --- Anti-Spam ---
    if (am.antispam) {
      const now = Date.now();
      const key = `${message.guild.id}-${message.author.id}`;
      const timestamps = spamTracker.get(key) ?? [];
      const recent = timestamps.filter(t => now - t < SPAM_WINDOW);
      recent.push(now);
      spamTracker.set(key, recent);

      if (recent.length >= SPAM_LIMIT) {
        spamTracker.delete(key);
        await message.member.timeout(60_000, 'Auto-Mod: Spamming').catch(() => {});
        const warn = await message.channel.send({
          embeds: [embed({
            description: `> 🚫 ${message.author} has been timed out for **1 minute** for spamming.`,
            color: 'error',
          })],
        });
        setTimeout(() => warn.delete().catch(() => {}), 8000);
        modLog(message.client, message.guild, {
          action: 'Timeout', target: message.author,
          moderator: message.guild.members.me.user,
          reason: 'Auto-Mod: Spamming', duration: '1 minute',
        });
      }
    }
  },
};
