const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const { useQueue, QueueRepeatMode } = require('discord-player');
const { embed } = require('../../utils/embed');

function noQueue(interaction) {
  return interaction.reply({
    embeds: [embed({ description: '> ❌ Nothing is playing right now!', color: 'error' })],
    flags: MessageFlags.Ephemeral,
  });
}

function notInChannel(interaction) {
  const queue = useQueue(interaction.guild.id);
  if (!queue) return false;
  if (interaction.member.voice.channelId !== queue.channel?.id) {
    interaction.reply({
      embeds: [embed({ description: '> ❌ You must be in the same voice channel!', color: 'error' })],
      flags: MessageFlags.Ephemeral,
    });
    return true;
  }
  return false;
}

module.exports = {
  category: 'music',
  data: new SlashCommandBuilder()
    .setName('music')
    .setDescription('Music controls')
    .addSubcommand(s => s.setName('skip').setDescription('Skip the current song'))
    .addSubcommand(s => s.setName('pause').setDescription('Pause the music'))
    .addSubcommand(s => s.setName('resume').setDescription('Resume the music'))
    .addSubcommand(s => s.setName('stop').setDescription('Stop music and clear queue'))
    .addSubcommand(s => s.setName('nowplaying').setDescription('Show current song'))
    .addSubcommand(s => s.setName('queue').setDescription('Show the music queue'))
    .addSubcommand(s => s.setName('shuffle').setDescription('Shuffle the queue'))
    .addSubcommand(s => s.setName('clear').setDescription('Clear the queue'))
    .addSubcommand(s => s
      .setName('volume')
      .setDescription('Set the volume')
      .addIntegerOption(o => o.setName('level').setDescription('Volume 1-100').setMinValue(1).setMaxValue(100).setRequired(true)))
    .addSubcommand(s => s
      .setName('loop')
      .setDescription('Set loop mode')
      .addStringOption(o => o.setName('mode').setDescription('Loop mode').setRequired(true)
        .addChoices(
          { name: '🚫 Off', value: 'off' },
          { name: '🔂 Track', value: 'track' },
          { name: '🔁 Queue', value: 'queue' },
        ))),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const queue = useQueue(interaction.guild.id);

    if (sub === 'nowplaying') {
      if (!queue?.currentTrack) return noQueue(interaction);
      const track = queue.currentTrack;
      return interaction.reply({
        embeds: [embed({
          author: { name: '🎵 Now Playing' },
          title: track.title,
          url: track.url,
          thumbnail: track.thumbnail,
          fields: [
            { name: '👤 Artist', value: `\`${track.author}\``, inline: true },
            { name: '⏱️ Duration', value: `\`${track.duration}\``, inline: true },
            { name: '🔊 Volume', value: `\`${queue.node.volume}%\``, inline: true },
            { name: '🔁 Loop', value: `\`${['off','track','queue','autoplay'][queue.repeatMode]}\``, inline: true },
            { name: '⏸️ Status', value: queue.node.isPaused() ? '`Paused`' : '`Playing`', inline: true },
            { name: '📋 In Queue', value: `\`${queue.tracks.size} more\``, inline: true },
            { name: '🎤 Requested by', value: `${track.requestedBy}`, inline: true },
          ],
          color: 'primary',
          footer: `${interaction.guild.name} Music`,
        })],
      });
    }

    if (sub === 'queue') {
      if (!queue?.currentTrack) return noQueue(interaction);
      const tracks = queue.tracks.toArray().slice(0, 10);
      const desc = tracks.length
        ? tracks.map((t, i) => `\`${i + 1}.\` [${t.title}](${t.url}) • \`${t.duration}\` • ${t.requestedBy}`).join('\n')
        : '> No upcoming songs';

      return interaction.reply({
        embeds: [embed({
          title: '📋 Music Queue',
          description: desc,
          fields: [
            { name: '🎵 Now Playing', value: `[${queue.currentTrack.title}](${queue.currentTrack.url})` },
            { name: '📊 Total', value: `\`${queue.tracks.size} songs\``, inline: true },
            { name: '🔁 Loop', value: `\`${['off','track','queue','autoplay'][queue.repeatMode]}\``, inline: true },
            { name: '🔊 Volume', value: `\`${queue.node.volume}%\``, inline: true },
          ],
          color: 'primary',
          footer: queue.tracks.size > 10 ? `+${queue.tracks.size - 10} more songs` : `${interaction.guild.name} Music`,
        })],
      });
    }

    if (!queue?.currentTrack) return noQueue(interaction);
    if (notInChannel(interaction)) return;

    if (sub === 'skip') {
      const title = queue.currentTrack.title;
      queue.node.skip();
      return interaction.reply({ embeds: [embed({ description: `> ⏭️ Skipped **${title}**.`, color: 'success' })] });
    }

    if (sub === 'pause') {
      if (queue.node.isPaused()) return interaction.reply({ embeds: [embed({ description: '> ⚠️ Already paused.', color: 'warning' })], flags: MessageFlags.Ephemeral });
      queue.node.pause();
      return interaction.reply({ embeds: [embed({ description: '> ⏸️ Music paused.', color: 'warning' })] });
    }

    if (sub === 'resume') {
      if (!queue.node.isPaused()) return interaction.reply({ embeds: [embed({ description: '> ⚠️ Already playing.', color: 'warning' })], flags: MessageFlags.Ephemeral });
      queue.node.resume();
      return interaction.reply({ embeds: [embed({ description: '> ▶️ Music resumed.', color: 'success' })] });
    }

    if (sub === 'stop') {
      queue.delete();
      return interaction.reply({ embeds: [embed({ description: '> ⏹️ Music stopped and queue cleared.', color: 'error' })] });
    }

    if (sub === 'volume') {
      const level = interaction.options.getInteger('level');
      queue.node.setVolume(level);
      const bar = '█'.repeat(Math.floor(level / 10)) + '░'.repeat(10 - Math.floor(level / 10));
      return interaction.reply({ embeds: [embed({ description: `> 🔊 Volume set to \`${level}%\`\n> \`[${bar}]\``, color: 'success' })] });
    }

    if (sub === 'loop') {
      const mode = interaction.options.getString('mode');
      const modes = { off: QueueRepeatMode.OFF, track: QueueRepeatMode.TRACK, queue: QueueRepeatMode.QUEUE };
      const icons = { off: '🚫', track: '🔂', queue: '🔁' };
      queue.setRepeatMode(modes[mode]);
      return interaction.reply({ embeds: [embed({ description: `> ${icons[mode]} Loop set to \`${mode}\`.`, color: 'success' })] });
    }

    if (sub === 'shuffle') {
      queue.tracks.shuffle();
      return interaction.reply({ embeds: [embed({ description: '> 🔀 Queue shuffled!', color: 'success' })] });
    }

    if (sub === 'clear') {
      queue.tracks.clear();
      return interaction.reply({ embeds: [embed({ description: '> 🗑️ Queue cleared.', color: 'success' })] });
    }
  },
};
