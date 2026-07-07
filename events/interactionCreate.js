const { Collection, MessageFlags } = require('discord.js');
const { embed } = require('../utils/embed');

module.exports = {
  name: 'interactionCreate',
  async execute(interaction, client) {
    if (!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    // Cooldown handling
    const { cooldowns } = client;
    if (!cooldowns.has(command.data.name)) cooldowns.set(command.data.name, new Collection());

    const now = Date.now();
    const timestamps = cooldowns.get(command.data.name);
    const cooldownMs = (command.cooldown ?? 3) * 1000;

    if (timestamps.has(interaction.user.id)) {
      const expiry = timestamps.get(interaction.user.id) + cooldownMs;
      if (now < expiry) {
        const left = ((expiry - now) / 1000).toFixed(1);
        return interaction.reply({
          embeds: [embed({ description: `⏳ Wait **${left}s** before using \`/${command.data.name}\` again.`, color: 'warning' })],
          flags: MessageFlags.Ephemeral,
        });
      }
    }

    timestamps.set(interaction.user.id, now);
    setTimeout(() => timestamps.delete(interaction.user.id), cooldownMs);

    try {
      await command.execute(interaction, client);
    } catch (err) {
      console.error(err);
      const errEmbed = embed({ description: '❌ An error occurred.', color: 'error' });
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp({ embeds: [errEmbed], flags: MessageFlags.Ephemeral });
      } else {
        await interaction.reply({ embeds: [errEmbed], flags: MessageFlags.Ephemeral });
      }
    }
  },
};
