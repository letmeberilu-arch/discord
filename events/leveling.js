const { load, save } = require('../utils/db');
const { embed } = require('../utils/embed');

const XP_PER_MESSAGE = { min: 15, max: 25 };
const COOLDOWN_MS = 60_000;
const cooldowns = new Map();

function xpForLevel(level) {
  return 100 * level * level;
}

const levelEmoji = (level) =>
  level >= 50 ? '💎' : level >= 30 ? '🏆' : level >= 20 ? '🥇' : level >= 10 ? '⭐' : '🌱';

module.exports = {
  name: 'messageCreate',
  async execute(message) {
    if (message.author.bot || !message.guild) return;

    const now = Date.now();
    const key = `${message.guild.id}-${message.author.id}`;
    if (cooldowns.has(key) && now - cooldowns.get(key) < COOLDOWN_MS) return;
    cooldowns.set(key, now);

    const db = load('levels.json');
    if (!db[message.guild.id]) db[message.guild.id] = {};
    const user = db[message.guild.id][message.author.id] ?? { xp: 0, level: 0 };

    const gained = Math.floor(Math.random() * (XP_PER_MESSAGE.max - XP_PER_MESSAGE.min + 1)) + XP_PER_MESSAGE.min;
    user.xp += gained;

    const required = xpForLevel(user.level + 1);
    if (user.xp >= required) {
      user.level += 1;
      user.xp -= required;

      await message.channel.send({
        embeds: [embed({
          author: { name: message.author.username, iconURL: message.author.displayAvatarURL({ size: 256 }) },
          title: `${levelEmoji(user.level)}  Level Up!`,
          description: [
            `> Congrats ${message.author}! 🎉`,
            `> You've reached **Level ${user.level}**!`,
          ].join('\n'),
          footer: `Keep chatting to level up more!`,
          thumbnail: message.author.displayAvatarURL({ size: 256 }),
          color: 'level',
        })],
      });
    }

    db[message.guild.id][message.author.id] = user;
    save('levels.json', db);
  },
};
