const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const { useMainPlayer } = require('discord-player');
const { embed } = require('../../utils/embed');

module.exports = {
  category: 'music',
  data: new SlashCommandBuilder()
    .setName('play')
    .setDescription('Play a song from YouTube, Spotify or SoundCloud')
    .addStringOption(opt => opt.setName('query').setDescription('Song name or URL').setRequired(true)),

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
      const { track } = await player.play(voiceChannel, query, {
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
      });

    } catch (err) {
      console.error(err);
      await interaction.editReply({
        embeds: [embed({ description: `> ❌ Error: \`${err.message}\``, color: 'error' })],
      });
    }
  },
};
