const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags, ChannelType, AttachmentBuilder } = require('discord.js');
const { embed } = require('../../utils/embed');
const { load, save } = require('../../utils/db');
const { generateWelcomeCard } = require('../../utils/welcomeCard');

module.exports = {
  category: 'server',
  data: new SlashCommandBuilder()
    .setName('welcome')
    .setDescription('Configure the welcome card system')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand(sub => sub
      .setName('set')
      .setDescription('Set the welcome channel')
      .addChannelOption(opt => opt.setName('channel').setDescription('Welcome channel').addChannelTypes(ChannelType.GuildText).setRequired(true)))
    .addSubcommand(sub => sub
      .setName('toggle')
      .setDescription('Enable or disable welcome cards')
      .addBooleanOption(opt => opt.setName('enabled').setDescription('Enable or disable').setRequired(true)))
    .addSubcommand(sub => sub
      .setName('test')
      .setDescription('Preview the welcome card'))
    .addSubcommand(sub => sub
      .setName('view')
      .setDescription('View current welcome settings')),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const config = load('config.json');
    if (!config[interaction.guild.id]) config[interaction.guild.id] = {};
    const g = config[interaction.guild.id];
    if (!g.welcome) g.welcome = {};

    if (sub === 'set') {
      const channel = interaction.options.getChannel('channel');
      g.welcome.channelId = channel.id;
      save('config.json', config);
      return interaction.reply({ embeds: [embed({ description: `> ✅ Welcome channel set to ${channel}.`, color: 'success' })] });
    }

    if (sub === 'toggle') {
      const enabled = interaction.options.getBoolean('enabled');
      g.welcome.enabled = enabled;
      save('config.json', config);
      return interaction.reply({
        embeds: [embed({ description: `> ${enabled ? '✅ Welcome cards enabled.' : '❌ Welcome cards disabled.'}`, color: enabled ? 'success' : 'error' })],
      });
    }

    if (sub === 'test') {
      await interaction.deferReply();
      try {
        const card = await generateWelcomeCard(interaction.member, interaction.guild);
        const attachment = new AttachmentBuilder(card, { name: 'welcome.png' });
        return interaction.editReply({ content: `> 🧪 Welcome card preview for ${interaction.user}`, files: [attachment] });
      } catch (err) {
        console.error(err);
        return interaction.editReply({ embeds: [embed({ description: '> ❌ Failed to generate card.', color: 'error' })] });
      }
    }

    if (sub === 'view') {
      const w = g.welcome;
      return interaction.reply({
        embeds: [embed({
          title: '👋  Welcome System Settings',
          fields: [
            { name: '📍  Channel', value: w.channelId ? `<#${w.channelId}>` : '`Not set`', inline: true },
            { name: '🔘  Status', value: w.enabled ? '`✅ Enabled`' : '`❌ Disabled`', inline: true },
          ],
          color: 'primary',
        })],
        flags: MessageFlags.Ephemeral,
      });
    }
  },
};

async function sendWelcomeCard(channel, member, guild) {
  try {
    const card = await generateWelcomeCard(member, guild);
    const attachment = new AttachmentBuilder(card, { name: 'welcome.png' });
    await channel.send({ content: `> 👋 Welcome ${member.user}!`, files: [attachment] });
  } catch (err) {
    console.error('Welcome card error:', err);
  }
}

module.exports.sendWelcomeCard = sendWelcomeCard;
