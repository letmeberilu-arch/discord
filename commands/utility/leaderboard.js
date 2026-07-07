const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const { embed } = require('../../utils/embed');
const { load } = require('../../utils/db');

module.exports = {
  cooldown: 10,
  data: new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('Show the top 10 most active members'),

  async execute(interaction) {
    const db = load('levels.json');
    const guildData = db[interaction.guild.id] ?? {};

    const sorted = Object.entries(guildData)
      .sort(([, a], [, b]) => b.level - a.level || b.xp - a.xp)
      .slice(0, 10);

    if (!sorted.length) {
      return interaction.reply({
        embeds: [embed({ description: '> 💬 No data yet — start chatting to earn XP!', color: 'warning' })],
        flags: MessageFlags.Ephemeral,
      });
    }

    const medals = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];
    const description = sorted.map(([id, data], i) =>
      `${medals[i]}  <@${id}>\n> ╰ **Level ${data.level}** • \`${data.xp.toLocaleString()} XP\``
    ).join('\n\n');

    await interaction.reply({
      embeds: [embed({
        title: '🏆  Server Leaderboard',
        description,
        footer: `${interaction.guild.name} • Top ${sorted.length} members`,
        thumbnail: interaction.guild.iconURL({ size: 256 }),
        color: 'gold',
      })],
    });
  },
};
