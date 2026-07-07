const { SlashCommandBuilder } = require('discord.js');
const { embed } = require('../../utils/embed');

module.exports = {
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Check bot latency'),

  async execute(interaction, client) {
    const { resource } = await interaction.reply({ embeds: [embed({ description: '> 📡 Measuring latency...', color: 'info' })], withResponse: true });
    const sent = resource.message;
    const roundtrip = sent.createdTimestamp - interaction.createdTimestamp;
    const ws = client.ws.ping;
    const quality = ws < 100 ? '🟢 Excellent' : ws < 200 ? '🟡 Good' : '🔴 Poor';

    await interaction.editReply({
      embeds: [embed({
        author: { name: 'Latency Check', iconURL: client.user.displayAvatarURL() },
        title: '🏓  Pong!',
        fields: [
          { name: '╔ 🔁 Roundtrip', value: `\`\`\`${roundtrip}ms\`\`\``, inline: true },
          { name: '╠ 📶 WebSocket', value: `\`\`\`${ws}ms\`\`\``, inline: true },
          { name: '╚ 📊 Quality', value: `\`\`\`${quality}\`\`\``, inline: true },
        ],
        footer: `Requested by ${interaction.user.username}`,
        color: ws < 150 ? 'success' : 'warning',
      })],
    });
  },
};
