const { AuditLogEvent } = require('discord.js');
const { sendLog } = require('../utils/logger');
const { embed } = require('../utils/embed');

module.exports = {
  name: 'messageDelete',
  async execute(message, client) {
    if (!message.guild || message.author?.bot) return;

    // Store for snipe command
    if (message.content) {
      if (!client.snipes) client.snipes = new Map();
      client.snipes.set(message.channel.id, { content: message.content, author: message.author });
      setTimeout(() => client.snipes.delete(message.channel.id), 60_000);
    }

    sendLog(client, message.guild.id, 'general', embed({
      title: '🗑️  Message Deleted',
      fields: [
        { name: '👤  Author', value: `${message.author ?? 'Unknown'} \`(${message.author?.id ?? 'N/A'})\``, inline: true },
        { name: '📍  Channel', value: `${message.channel}`, inline: true },
        { name: '💬  Content', value: message.content ? `\`\`\`${message.content.slice(0, 1000)}\`\`\`` : '`No content`' },
      ],
      footer: `Message ID: ${message.id}`,
      color: 'error',
    }));
  },
};
