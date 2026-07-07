const { SlashCommandBuilder, ActionRowBuilder, StringSelectMenuBuilder, MessageFlags } = require('discord.js');
const { useMainPlayer } = require('discord-player');
const { embed } = require('../../utils/embed');

module.exports = {
  category: 'music',
  data: new SlashCommandBuilder()
    .setName('search')
    .setDescription('Search and pick a song to play')
    .addStringOption(opt => opt.setName('query').setDescription('Search query').setRequired(true)),

  async execute(interaction) {
    const query = interaction.options.getString('query');
    const voiceChannel = interaction.member.voice.channel;

    if (!voiceChannel) {
      return interaction.reply({
        embeds: [embed({ description: '> ❌ You need to be in a voice channel!', color: 'error' })],
        flags: MessageFlags.Ephemeral,
      });
    }

    await interaction.deferReply();

    try {
      const player = useMainPlayer();
      const results = await player.search(query, { requestedBy: interaction.user });

      if (!results.hasTracks()) {
        return interaction.editReply({ embeds: [embed({ description: '> ❌ No results found.', color: 'error' })] });
      }

      const tracks = results.tracks.slice(0, 5);
      const emojis = ['1️⃣','2️⃣','3️⃣','4️⃣','5️⃣'];

      const menu = new StringSelectMenuBuilder()
        .setCustomId(`search_${interaction.user.id}`)
        .setPlaceholder('🎵 Select a song to play...')
        .addOptions(tracks.map((t, i) => ({
          label: t.title.slice(0, 100),
          description: `${t.author} • ${t.duration}`,
          value: t.url,
          emoji: emojis[i],
        })));

      const row = new ActionRowBuilder().addComponents(menu);
      const desc = tracks.map((t, i) =>
        `${emojis[i]} **[${t.title}](${t.url})**\n> ╰ \`${t.author}\` • \`${t.duration}\``
      ).join('\n\n');

      await interaction.editReply({
        embeds: [embed({
          title: `🔍 Results for "${query}"`,
          description: desc,
          footer: 'Select a song below • Expires in 30s',
          color: 'primary',
        })],
        components: [row],
      });

      const collector = interaction.channel.createMessageComponentCollector({
        filter: i => i.customId === `search_${interaction.user.id}` && i.user.id === interaction.user.id,
        time: 30_000,
        max: 1,
      });

      collector.on('collect', async i => {
        await i.deferUpdate();
        const url = i.values[0];

        const { track } = await player.play(voiceChannel, url, {
          nodeOptions: {
            metadata: { channel: interaction.channel, user: interaction.user },
            volume: 80,
            leaveOnEmpty: true,
            leaveOnEmptyCooldown: 30000,
            leaveOnEnd: true,
            leaveOnEndCooldown: 30000,
          },
        });

        await interaction.editReply({
          embeds: [embed({
            author: { name: '🎵 Added to Queue', iconURL: interaction.user.displayAvatarURL() },
            title: track.title,
            url: track.url,
            thumbnail: track.thumbnail,
            fields: [
              { name: '👤 Artist', value: `\`${track.author}\``, inline: true },
              { name: '⏱️ Duration', value: `\`${track.duration}\``, inline: true },
              { name: '🎤 Requested by', value: `${interaction.user}`, inline: true },
            ],
            color: 'primary',
            footer: `${interaction.guild.name} Music`,
          })],
          components: [],
        });
      });

      collector.on('end', (_, reason) => {
        if (reason === 'time') interaction.editReply({ components: [] }).catch(() => {});
      });

    } catch (err) {
      console.error(err);
      await interaction.editReply({ embeds: [embed({ description: `> ❌ Error: \`${err.message}\``, color: 'error' })] });
    }
  },
};
