const { SlashCommandBuilder } = require('discord.js');
const { embed } = require('../../utils/embed');
const { load } = require('../../utils/db');

function xpForLevel(level) {
  return 100 * level * level;
}

function xpBar(percent) {
  const filled = Math.floor(percent / 10);
  return '▰'.repeat(filled) + '▱'.repeat(10 - filled);
}

module.exports = {
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('rank')
    .setDescription("Check your or another user's rank")
    .addUserOption(opt => opt.setName('user').setDescription('Target user').setRequired(false)),

  async execute(interaction) {
    const user = interaction.options.getUser('user') ?? interaction.user;
    const db = load('levels.json');
    const guildData = db[interaction.guild.id] ?? {};
    const data = guildData[user.id] ?? { xp: 0, level: 0 };

    const required = xpForLevel(data.level + 1);
    const percent = Math.floor((data.xp / required) * 100);
    const sorted = Object.entries(guildData).sort(([, a], [, b]) => b.level - a.level || b.xp - a.xp);
    const rank = sorted.findIndex(([id]) => id === user.id) + 1;

    const levelEmoji = data.level >= 50 ? '💎' : data.level >= 30 ? '🏆' : data.level >= 20 ? '🥇' : data.level >= 10 ? '⭐' : '🌱';

    await interaction.reply({
      embeds: [embed({
        author: { name: `${user.username}'s Rank Card`, iconURL: user.displayAvatarURL({ size: 256 }) },
        title: `${levelEmoji}  Level ${data.level}`,
        thumbnail: user.displayAvatarURL({ size: 256 }),
        description: `> \`${xpBar(percent)}\` **${percent}%**`,
        fields: [
          { name: '✨  Current XP', value: `\`${data.xp.toLocaleString()} XP\``, inline: true },
          { name: '🎯  Next Level', value: `\`${required.toLocaleString()} XP\``, inline: true },
          { name: '🏅  Server Rank', value: `\`#${rank} of ${sorted.length}\``, inline: true },
        ],
        footer: `Keep chatting to level up! • ${interaction.guild.name}`,
        color: 'level',
      })],
    });
  },
};
