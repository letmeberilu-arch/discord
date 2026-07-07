const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');
const axios = require('axios');

async function generateWelcomeCard(member, guild) {
  const canvas = createCanvas(900, 300);
  const ctx = canvas.getContext('2d');

  // Background gradient
  const gradient = ctx.createLinearGradient(0, 0, 900, 300);
  gradient.addColorStop(0, '#1a1a2e');
  gradient.addColorStop(0.5, '#16213e');
  gradient.addColorStop(1, '#0f3460');
  ctx.fillStyle = gradient;
  ctx.roundRect(0, 0, 900, 300, 20);
  ctx.fill();

  // Glowing border
  ctx.strokeStyle = '#5865F2';
  ctx.lineWidth = 3;
  ctx.roundRect(4, 4, 892, 292, 18);
  ctx.stroke();

  // Subtle pattern overlay
  ctx.fillStyle = 'rgba(88, 101, 242, 0.05)';
  for (let i = 0; i < 900; i += 30) {
    for (let j = 0; j < 300; j += 30) {
      ctx.fillRect(i, j, 1, 1);
    }
  }

  // Avatar circle background glow
  ctx.shadowColor = '#5865F2';
  ctx.shadowBlur = 30;
  ctx.beginPath();
  ctx.arc(150, 150, 90, 0, Math.PI * 2);
  ctx.fillStyle = '#5865F2';
  ctx.fill();
  ctx.shadowBlur = 0;

  // Avatar
  try {
    const avatarUrl = member.user.displayAvatarURL({ extension: 'png', size: 256 });
    const response = await axios.get(avatarUrl, { responseType: 'arraybuffer' });
    const avatar = await loadImage(Buffer.from(response.data));

    ctx.save();
    ctx.beginPath();
    ctx.arc(150, 150, 85, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(avatar, 65, 65, 170, 170);
    ctx.restore();
  } catch {}

  // Avatar border ring
  ctx.beginPath();
  ctx.arc(150, 150, 88, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Welcome text
  ctx.fillStyle = '#a0a8c0';
  ctx.font = 'bold 22px Sans';
  ctx.fillText('WELCOME TO THE SERVER', 290, 95);

  // Username
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 46px Sans';
  const username = member.user.username.length > 16 ? member.user.username.slice(0, 16) + '...' : member.user.username;
  ctx.fillText(username, 290, 160);

  // Divider line
  ctx.strokeStyle = '#5865F2';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(290, 175);
  ctx.lineTo(860, 175);
  ctx.stroke();

  // Member count
  ctx.fillStyle = '#a0a8c0';
  ctx.font = '22px Sans';
  ctx.fillText(`You are member #${guild.memberCount} of ${guild.name}`, 290, 210);

  // Account age
  const created = Math.floor((Date.now() - member.user.createdTimestamp) / (1000 * 60 * 60 * 24));
  ctx.fillStyle = '#6b7280';
  ctx.font = '18px Sans';
  ctx.fillText(`Account age: ${created} days`, 290, 245);

  return canvas.toBuffer('image/png');
}

module.exports = { generateWelcomeCard };
