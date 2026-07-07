const { createAudioPlayer, createAudioResource, AudioPlayerStatus, NoSubscriberBehavior } = require('@discordjs/voice');
const playdl = require('play-dl');

class MusicQueue {
  constructor(guild, channel, voiceChannel) {
    this.guild = guild;
    this.textChannel = channel;
    this.voiceChannel = voiceChannel;
    this.connection = null;
    this.player = createAudioPlayer({ behaviors: { noSubscriber: NoSubscriberBehavior.Pause } });
    this.tracks = [];
    this.current = null;
    this.volume = 80;
    this.loop = 'off';
    this.playing = false;
    this.paused = false;

    this.player.on(AudioPlayerStatus.Idle, () => this._onTrackEnd());
    this.player.on('error', err => {
      console.error('Player error:', err.message);
      this._onTrackEnd();
    });
  }

  async _onTrackEnd() {
    if (this.loop === 'track' && this.current) return this._play(this.current);
    if (this.loop === 'queue' && this.current) this.tracks.push(this.current);

    if (!this.tracks.length) {
      this.current = null;
      this.playing = false;
      const { embed } = require('./embed');
      this.textChannel.send({
        embeds: [embed({ description: '> 🎵 Queue finished! Add more songs with `/play`.', color: 'info' })],
      }).catch(() => {});
      setTimeout(() => { if (!this.playing) this.destroy(); }, 30000);
      return;
    }

    this.current = this.tracks.shift();
    await this._play(this.current);
  }

  async _play(track) {
    try {
      const stream = await playdl.stream(track.url, { quality: 2 });
      const resource = createAudioResource(stream.stream, {
        inputType: stream.type,
        inlineVolume: true,
      });
      resource.volume?.setVolume(this.volume / 100);
      this.player.play(resource);
      this.playing = true;
      this.paused = false;
      this.current = track;
    } catch (err) {
      console.error('Play error:', err.message);
      this._onTrackEnd();
    }
  }

  async add(track) {
    if (!this.playing) {
      this.current = track;
      await this._play(track);
    } else {
      this.tracks.push(track);
    }
  }

  skip() { this.player.stop(); }
  pause() { this.player.pause(); this.paused = true; }
  resume() { this.player.unpause(); this.paused = false; }

  setVolume(vol) {
    this.volume = vol;
    const resource = this.player.state?.resource;
    resource?.volume?.setVolume(vol / 100);
  }

  setLoop(mode) { this.loop = mode; }
  clear() { this.tracks = []; }

  destroy() {
    this.tracks = [];
    this.current = null;
    this.playing = false;
    this.player.stop();
    this.connection?.destroy();
    queues.delete(this.guild.id);
  }
}

const queues = new Map();

function getQueue(guildId) { return queues.get(guildId); }
function setQueue(guildId, queue) { queues.set(guildId, queue); }
function deleteQueue(guildId) { queues.delete(guildId); }

module.exports = { MusicQueue, getQueue, setQueue, deleteQueue };
