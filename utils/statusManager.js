const { ActivityType } = require('discord.js');
const os = require('os');
const { recordMetrics } = require('./metricsTracker');

// Rotate every 15 seconds
const INTERVAL_MS = 15_000;

function getStatuses(client) {
  const totalMembers = client.guilds.cache.reduce((acc, g) => acc + g.memberCount, 0);
  const totalServers = client.guilds.cache.size;
  const totalCommands = client.commands.size;

  return [
    // Watching
    { type: ActivityType.Watching, name: `over ${totalMembers.toLocaleString()} members` },
    { type: ActivityType.Watching, name: `${totalServers} servers 🌍` },
    // Playing
    { type: ActivityType.Playing, name: `with ${totalCommands} commands ⚡` },
    { type: ActivityType.Playing, name: `discord.js v14 🚀` },
    // Listening
    { type: ActivityType.Listening, name: `/help for commands` },
    { type: ActivityType.Listening, name: `your requests 🎧` },
    // Competing
    { type: ActivityType.Competing, name: `being the best bot 🏆` },
    // Custom
    { type: ActivityType.Custom, name: `⚡ Powered by andi.js` },
    { type: ActivityType.Custom, name: `🛡️ Keeping servers safe` },
    { type: ActivityType.Custom, name: `🎫 Ready to help!` },
  ];
}

const statusCycle = ['online', 'idle', 'online', 'online', 'online', 'online', 'online', 'online', 'online', 'online'];

let currentIndex = 0;
let intervalId = null;
let paused = false;

function startRotation(client) {
  if (intervalId) clearInterval(intervalId);

  const rotate = () => {
    if (paused) return;
    const statuses = getStatuses(client);
    const status = statuses[currentIndex % statuses.length];
    const onlineStatus = statusCycle[currentIndex % statusCycle.length];

    client.user.setPresence({
      activities: [{ name: status.name, type: status.type }],
      status: onlineStatus,
    });

    // Record metrics for graph
    const memUsed = process.memoryUsage().heapUsed / 1024 / 1024;
    const memTotal = os.totalmem() / 1024 / 1024;
    const memPercent = Math.round((memUsed / memTotal) * 100);
    const cpus = os.cpus();
    const cpuLoad = cpus.reduce((acc, cpu) => {
      const total = Object.values(cpu.times).reduce((a, b) => a + b, 0);
      return acc + ((1 - cpu.times.idle / total) * 100);
    }, 0) / cpus.length;
    const safePing = client.ws.ping < 0 ? 0 : client.ws.ping;
    recordMetrics(safePing, Math.round(cpuLoad), memPercent);

    currentIndex++;
  };

  rotate();
  intervalId = setInterval(rotate, INTERVAL_MS);
}

function stopRotation() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

function pauseRotation() { paused = true; }
function resumeRotation() { paused = false; }

module.exports = { startRotation, stopRotation, pauseRotation, resumeRotation, getStatuses, INTERVAL_MS };
