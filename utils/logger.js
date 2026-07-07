const { load } = require('./db');
const { embed } = require('./embed');

async function sendLog(client, guildId, type, data) {
  const config = load('config.json');
  const guildConfig = config[guildId];
  if (!guildConfig) return;

  const channelId = type === 'mod' ? guildConfig.modLogChannel : guildConfig.logChannel;
  if (!channelId) return;

  const channel = await client.channels.fetch(channelId).catch(() => null);
  if (!channel) return;

  await channel.send({ embeds: [data] }).catch(() => {});
}

function modLog(client, guild, { action, target, moderator, reason, duration } = {}) {
  const colors = { Ban: 'error', Kick: 'error', Timeout: 'warning', Untimeout: 'success', Mute: 'warning', Unmute: 'success', Warn: 'warning' };
  const icons = { Ban: '🔨', Kick: '👢', Timeout: '⏱️', Untimeout: '✅', Mute: '🔇', Unmute: '🔊', Warn: '⚠️' };

  const fields = [
    { name: '👤  Target', value: `${target} \`(${target.id})\``, inline: true },
    { name: '🛡️  Moderator', value: `${moderator}`, inline: true },
    { name: '📝  Reason', value: `\`${reason ?? 'No reason provided'}\`` },
  ];
  if (duration) fields.splice(2, 0, { name: '⏳  Duration', value: `\`${duration}\``, inline: true });

  sendLog(client, guild.id, 'mod', embed({
    title: `${icons[action] ?? '🔧'}  ${action}`,
    fields,
    footer: `User ID: ${target.id}`,
    color: colors[action] ?? 'primary',
  }));
}

module.exports = { sendLog, modLog };
