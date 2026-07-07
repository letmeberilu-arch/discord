const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags, ActivityType, AttachmentBuilder } = require('discord.js');
const { embed } = require('../../utils/embed');
const { startRotation, stopRotation, pauseRotation, resumeRotation, getStatuses, INTERVAL_MS } = require('../../utils/statusManager');
const { getHistory } = require('../../utils/metricsTracker');
const { generateGraph } = require('../../utils/graphGenerator');
const os = require('os');

const activityTypes = {
  playing: ActivityType.Playing,
  watching: ActivityType.Watching,
  listening: ActivityType.Listening,
  competing: ActivityType.Competing,
  custom: ActivityType.Custom,
};

module.exports = {
  category: 'utility',
  data: new SlashCommandBuilder()
    .setName('botstatus')
    .setDescription('View or control the bot status')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addSubcommand(sub => sub
      .setName('info')
      .setDescription('View bot stats and current status'))
    .addSubcommand(sub => sub
      .setName('set')
      .setDescription('Set a custom status (stops rotation)')
      .addStringOption(opt => opt.setName('type').setDescription('Activity type').setRequired(true)
        .addChoices(
          { name: '🎮 Playing', value: 'playing' },
          { name: '👀 Watching', value: 'watching' },
          { name: '🎧 Listening', value: 'listening' },
          { name: '🏆 Competing', value: 'competing' },
          { name: '💬 Custom', value: 'custom' },
        ))
      .addStringOption(opt => opt.setName('text').setDescription('Status text').setRequired(true))
      .addStringOption(opt => opt.setName('presence').setDescription('Online presence').setRequired(false)
        .addChoices(
          { name: '🟢 Online', value: 'online' },
          { name: '🟡 Idle', value: 'idle' },
          { name: '🔴 Do Not Disturb', value: 'dnd' },
        )))
    .addSubcommand(sub => sub
      .setName('rotate')
      .setDescription('Resume the auto-rotating status'))
    .addSubcommand(sub => sub
      .setName('pause')
      .setDescription('Pause the auto-rotating status')),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const client = interaction.client;

    if (sub === 'info') {
      await interaction.deferReply();

      const uptime = process.uptime();
      const days = Math.floor(uptime / 86400);
      const hours = Math.floor((uptime % 86400) / 3600);
      const minutes = Math.floor((uptime % 3600) / 60);
      const seconds = Math.floor(uptime % 60);
      const uptimeStr = `${days}d ${hours}h ${minutes}m ${seconds}s`;

      const memUsed = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1);
      const memTotal = (os.totalmem() / 1024 / 1024 / 1024).toFixed(2);
      const memFree = (os.freemem() / 1024 / 1024 / 1024).toFixed(2);
      const memPercent = Math.round((memUsed / (os.totalmem() / 1024 / 1024)) * 100);
      const cpus = os.cpus();
      const cpuLoad = (cpus.reduce((acc, cpu) => {
        const total = Object.values(cpu.times).reduce((a, b) => a + b, 0);
        return acc + ((1 - cpu.times.idle / total) * 100);
      }, 0) / cpus.length).toFixed(1);
      const cpuModel = cpus[0].model.split(' ').slice(0, 4).join(' ');
      const totalMembers = client.guilds.cache.reduce((a, g) => a + g.memberCount, 0);
      const ping = client.ws.ping < 0 ? 0 : client.ws.ping;

      const pingStatus = ping < 100 ? '🟢 Healthy' : ping < 200 ? '🟡 Moderate' : '🔴 High';
      const cpuStatus = cpuLoad < 50 ? '🟢 Normal' : cpuLoad < 80 ? '🟡 Watch' : '🔴 Critical';
      const memStatus = memPercent < 60 ? '🟢 Normal' : memPercent < 80 ? '🟡 Watch' : '🔴 Critical';
      const memBar = '█'.repeat(Math.floor(memPercent / 10)) + '░'.repeat(10 - Math.floor(memPercent / 10));

      // Generate graph
      const history = getHistory();
      let graphAttachment = null;
      if (history.ping.length >= 2) {
        const graphBuffer = generateGraph(history, client);
        graphAttachment = new AttachmentBuilder(graphBuffer, { name: 'graph.png' });
      }

      const statsEmbed = embed({
        author: { name: `${client.user.username}  •  Bot Status`, iconURL: client.user.displayAvatarURL() },
        title: '📊  Live Runtime Metrics & Trend Tracking',
        thumbnail: client.user.displayAvatarURL({ size: 256 }),
        fields: [
          {
            name: '📸  Snapshot',
            value: [
              `> 🏠 **Server:** \`${interaction.guild.name}\``,
              `> 👥 **Members:** \`${interaction.guild.memberCount}\``,
              `> 📅 **Created:** <t:${Math.floor(interaction.guild.createdTimestamp / 1000)}:D>`,
              `> ⏱️ **Uptime:** \`${uptimeStr}\``,
            ].join('\n'),
            inline: false,
          },
          {
            name: '⚡  Live Performance',
            value: [
              `> 📡 **Gateway Ping:** \`${ping}ms\` (${pingStatus})`,
              `> 🖥️ **CPU Load:** \`${cpuLoad}%\` (${cpuStatus})`,
              `> 💾 **Bot Memory:** \`${memUsed} MB\``,
              `> 🧠 **System Memory:** \`${memFree} GB free / ${memTotal} GB total\``,
              `> 📊 **Memory Usage:** \`${memPercent}%\` \`[${memBar}]\` (${memStatus})`,
            ].join('\n'),
            inline: false,
          },
          {
            name: '📦  Environment',
            value: [
              `> 🟢 **Node.js:** \`${process.version}\``,
              `> 📦 **discord.js:** \`v${require('discord.js').version}\``,
              `> 🌍 **Servers:** \`${client.guilds.cache.size}\` | **Members:** \`${totalMembers.toLocaleString()}\``,
              `> ⚡ **Commands:** \`${client.commands.size}\` | **Platform:** \`${os.platform()} ${os.arch()}\``,
            ].join('\n'),
            inline: false,
          },
        ],
        footer: `Trend window: last ${history.ping.length} updates • Last updated ${new Date().toLocaleString()}`,
        color: ping < 150 ? 'success' : 'warning',
      });

      if (graphAttachment) {
        statsEmbed.setImage('attachment://graph.png');
        await interaction.editReply({ embeds: [statsEmbed], files: [graphAttachment] });
      } else {
        statsEmbed.setDescription('> ⏳ Graph will appear after a few status rotations...');
        await interaction.editReply({ embeds: [statsEmbed] });
      }
    }

    if (sub === 'set') {
      const type = interaction.options.getString('type');
      const text = interaction.options.getString('text');
      const presence = interaction.options.getString('presence') ?? 'online';

      stopRotation();
      client.user.setPresence({
        activities: [{ name: text, type: activityTypes[type] }],
        status: presence,
      });

      await interaction.reply({
        embeds: [embed({
          description: `> ✅ Status set to **${type}** \`${text}\`\n> Rotation has been stopped.`,
          color: 'success',
        })],
        flags: MessageFlags.Ephemeral,
      });
    }

    if (sub === 'rotate') {
      resumeRotation();
      startRotation(client);
      await interaction.reply({
        embeds: [embed({ description: '> 🔄 Auto-rotating status resumed.', color: 'success' })],
        flags: MessageFlags.Ephemeral,
      });
    }

    if (sub === 'pause') {
      pauseRotation();
      await interaction.reply({
        embeds: [embed({ description: '> ⏸️ Status rotation paused.', color: 'warning' })],
        flags: MessageFlags.Ephemeral,
      });
    }
  },
};
