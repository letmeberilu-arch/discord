const { embed } = require('../utils/embed');

module.exports = {
  name: 'clientReady',
  once: true,
  execute(client) {
    const { startRotation } = require('../utils/statusManager');
    console.log(`✅ Logged in as ${client.user.tag}`);
    console.log(`📊 Serving ${client.guilds.cache.size} servers | ${client.guilds.cache.reduce((a, g) => a + g.memberCount, 0)} members`);
    console.log(`⚡ ${client.commands.size} commands loaded`);
    startRotation(client);

    const player = client.player;

    player.events.on('playerStart', (queue, track) => {
      const channel = queue.metadata?.channel;
      channel?.send({
        embeds: [embed({
          author: { name: '🎵 Now Playing', iconURL: track.requestedBy?.displayAvatarURL() },
          title: track.title,
          url: track.url,
          thumbnail: track.thumbnail,
          fields: [
            { name: '👤 Artist', value: `\`${track.author}\``, inline: true },
            { name: '⏱️ Duration', value: `\`${track.duration}\``, inline: true },
            { name: '🔊 Volume', value: `\`${queue.node.volume}%\``, inline: true },
            { name: '📋 In Queue', value: `\`${queue.tracks.size} more\``, inline: true },
            { name: '🎤 Requested by', value: `${track.requestedBy}`, inline: true },
          ],
          color: 'primary',
          footer: `${channel.guild?.name} Music`,
        })],
      }).catch(() => {});
    });

    player.events.on('emptyQueue', queue => {
      const channel = queue.metadata?.channel;
      channel?.send({
        embeds: [embed({ description: '> 🎵 Queue finished! Add more songs with `/play`.', color: 'info' })],
      }).catch(() => {});
    });

    player.events.on('disconnect', queue => {
      const channel = queue.metadata?.channel;
      channel?.send({
        embeds: [embed({ description: '> 👋 Disconnected from voice channel.', color: 'warning' })],
      }).catch(() => {});
    });

    player.events.on('error', (queue, error) => {
      console.error('Player error:', error);
      const channel = queue.metadata?.channel;
      channel?.send({
        embeds: [embed({ description: `> ❌ Music error: \`${error.message}\``, color: 'error' })],
      }).catch(() => {});
    });

    player.events.on('playerError', (queue, error) => {
      console.error('Player error:', error);
      const channel = queue.metadata?.channel;
      channel?.send({
        embeds: [embed({ description: `> ❌ Playback error: \`${error.message}\``, color: 'error' })],
      }).catch(() => {});
    });
  },
};
