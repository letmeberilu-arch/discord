const { EmbedBuilder } = require('discord.js');

const Colors = {
  primary:  0x5865F2,
  success:  0x2ECC71,
  error:    0xE74C3C,
  warning:  0xF1C40F,
  info:     0x3498DB,
  purple:   0x9B59B6,
  gold:     0xF9A825,
  ticket:   0x1ABC9C,
  level:    0xE91E63,
};

function embed({ title, description, color = 'primary', fields = [], footer, thumbnail, image, author } = {}) {
  const e = new EmbedBuilder()
    .setColor(Colors[color] ?? color)
    .setTimestamp();

  if (title) e.setTitle(title);
  if (description) e.setDescription(description);
  if (fields.length) e.addFields(fields);
  if (footer) e.setFooter({ text: footer });
  if (thumbnail) e.setThumbnail(thumbnail);
  if (image) e.setImage(image);
  if (author) e.setAuthor(author);

  return e;
}

module.exports = { embed, Colors };
