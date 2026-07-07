const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const { embed } = require('../../utils/embed');

const categoryEmojis = {
  utility: '🔧',
  moderation: '🛡️',
  server: '🏠',
};

module.exports = {
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('List all available commands'),

  async execute(interaction, client) {
    const categories = {};

    for (const cmd of client.commands.values()) {
      const category = cmd.category ?? 'utility';
      if (!categories[category]) categories[category] = [];
      categories[category].push(cmd);
    }

    const fields = Object.entries(categories).map(([cat, cmds]) => ({
      name: `${categoryEmojis[cat] ?? '📁'}  ${cat.charAt(0).toUpperCase() + cat.slice(1)}`,
      value: cmds.map(c => `\`/${c.data.name}\` — ${c.data.description}`).join('\n'),
    }));

    await interaction.reply({
      embeds: [embed({
        author: { name: `${interaction.client.user.username} Commands`, iconURL: interaction.client.user.displayAvatarURL() },
        title: '📖  Command List',
        description: `> Here's everything I can do! Use \`/command\` to run any of them.`,
        fields,
        footer: `${client.commands.size} commands available • Requested by ${interaction.user.username}`,
        color: 'purple',
      })],
      flags: MessageFlags.Ephemeral,
    });
  },
};
