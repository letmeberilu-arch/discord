const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const { embed } = require('../../utils/embed');
const { load, save } = require('../../utils/db');

module.exports = {
  category: 'moderation',
  data: new SlashCommandBuilder()
    .setName('automod')
    .setDescription('Configure auto moderation')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand(sub => sub.setName('status').setDescription('View current automod settings'))
    .addSubcommand(sub => sub
      .setName('antispam')
      .setDescription('Toggle anti-spam (auto timeout spammers)')
      .addBooleanOption(opt => opt.setName('enabled').setDescription('Enable or disable').setRequired(true)))
    .addSubcommand(sub => sub
      .setName('antilink')
      .setDescription('Toggle anti-link (delete messages with links)')
      .addBooleanOption(opt => opt.setName('enabled').setDescription('Enable or disable').setRequired(true)))
    .addSubcommand(sub => sub
      .setName('badwords')
      .setDescription('Toggle bad words filter')
      .addBooleanOption(opt => opt.setName('enabled').setDescription('Enable or disable').setRequired(true)))
    .addSubcommand(sub => sub
      .setName('antiraid')
      .setDescription('Toggle anti-raid (lockdown on mass joins)')
      .addBooleanOption(opt => opt.setName('enabled').setDescription('Enable or disable').setRequired(true)))
    .addSubcommand(sub => sub
      .setName('addword')
      .setDescription('Add a word to the bad words list')
      .addStringOption(opt => opt.setName('word').setDescription('Word to add').setRequired(true)))
    .addSubcommand(sub => sub
      .setName('removeword')
      .setDescription('Remove a word from the bad words list')
      .addStringOption(opt => opt.setName('word').setDescription('Word to remove').setRequired(true))),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const config = load('config.json');
    if (!config[interaction.guild.id]) config[interaction.guild.id] = {};
    const g = config[interaction.guild.id];
    if (!g.automod) g.automod = {};

    if (sub === 'status') {
      const am = g.automod;
      return interaction.reply({
        embeds: [embed({
          title: '🛡️  AutoMod Status',
          fields: [
            { name: '🚫  Anti-Spam', value: am.antispam ? '`✅ Enabled`' : '`❌ Disabled`', inline: true },
            { name: '🔗  Anti-Link', value: am.antilink ? '`✅ Enabled`' : '`❌ Disabled`', inline: true },
            { name: '🤬  Bad Words', value: am.badwords ? '`✅ Enabled`' : '`❌ Disabled`', inline: true },
            { name: '🚨  Anti-Raid', value: am.antiraid ? '`✅ Enabled`' : '`❌ Disabled`', inline: true },
            { name: '📋  Bad Words List', value: am.wordlist?.length ? am.wordlist.map(w => `\`${w}\``).join(', ') : '`None set`' },
          ],
          color: 'primary',
        })],
        flags: MessageFlags.Ephemeral,
      });
    }

    if (sub === 'addword') {
      const word = interaction.options.getString('word').toLowerCase();
      if (!g.automod.wordlist) g.automod.wordlist = [];
      if (g.automod.wordlist.includes(word)) {
        return interaction.reply({ embeds: [embed({ description: '> ⚠️ Word already in list.', color: 'warning' })], flags: MessageFlags.Ephemeral });
      }
      g.automod.wordlist.push(word);
      save('config.json', config);
      return interaction.reply({ embeds: [embed({ description: `> ✅ Added \`${word}\` to bad words list.`, color: 'success' })], flags: MessageFlags.Ephemeral });
    }

    if (sub === 'removeword') {
      const word = interaction.options.getString('word').toLowerCase();
      g.automod.wordlist = (g.automod.wordlist ?? []).filter(w => w !== word);
      save('config.json', config);
      return interaction.reply({ embeds: [embed({ description: `> ✅ Removed \`${word}\` from bad words list.`, color: 'success' })], flags: MessageFlags.Ephemeral });
    }

    const toggle = interaction.options.getBoolean('enabled');
    g.automod[sub] = toggle;
    save('config.json', config);

    await interaction.reply({
      embeds: [embed({
        description: `> ${toggle ? '✅ Enabled' : '❌ Disabled'} **${sub}**.`,
        color: toggle ? 'success' : 'error',
      })],
    });
  },
};
