const { sendLog } = require('../utils/logger');
const { embed } = require('../utils/embed');

module.exports = {
  name: 'messageUpdate',
  async execute(oldMessage, newMessage, client) {
    if (!newMessage.guild || newMessage.author?.bot) return;
    if (oldMessage.content === newMessage.content) return;

    sendLog(client, newMessage.guild.id, 'general', embed({
      title: '✏️  Message Edited',
      fields: [
        { name: '👤  Author', value: `${newMessage.author} \`(${newMessage.author.id})\``, inline: true },
        { name: '📍  Channel', value: `${newMessage.channel}`, inline: true },
        { name: '📄  Jump', value: `[Click here](${newMessage.url})`, inline: true },
        { name: '📝  Before', value: oldMessage.content ? `\`\`\`${oldMessage.content.slice(0, 500)}\`\`\`` : '`Unknown`' },
        { name: '✅  After', value: `\`\`\`${newMessage.content.slice(0, 500)}\`\`\`` },
      ],
      footer: `Message ID: ${newMessage.id}`,
      color: 'warning',
    }));
  },
};
