require('dotenv').config();
const { Client, GatewayIntentBits, Collection } = require('discord.js');
const { Player } = require('discord-player');
const { DefaultExtractors } = require('@discord-player/extractor');
const ffmpegPath = require('ffmpeg-static');
const path = require('path');

process.env.PATH = path.dirname(ffmpegPath) + path.delimiter + (process.env.PATH ?? '');

const { loadCommands, registerCommands } = require('./utils/commandLoader');
const { loadEvents } = require('./utils/eventLoader');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates,
  ],
});

client.commands = new Collection();
client.cooldowns = new Collection();

const player = new Player(client);
player.extractors.loadMulti(DefaultExtractors).then(() => {
  console.log('🎵 Music extractors loaded');
});

client.player = player;

(async () => {
  await loadCommands(client);
  await loadEvents(client);
  await registerCommands(client);
  client.login(process.env.TOKEN);
})();
