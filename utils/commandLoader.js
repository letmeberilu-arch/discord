const { REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');

async function loadCommands(client) {
  const foldersPath = path.join(__dirname, '..', 'commands');
  const folders = fs.readdirSync(foldersPath);

  for (const folder of folders) {
    const files = fs.readdirSync(path.join(foldersPath, folder)).filter(f => f.endsWith('.js'));
    for (const file of files) {
      const command = require(path.join(foldersPath, folder, file));
      if ('data' in command && 'execute' in command) {
        client.commands.set(command.data.name, command);
      }
    }
  }
}

async function registerCommands(client) {
  const rest = new REST().setToken(process.env.TOKEN);
  const commands = client.commands.map(c => c.data.toJSON());

  await rest.put(Routes.applicationCommands(process.env.CLIENT_ID), { body: commands });
  console.log(`✅ Registered ${commands.length} slash command(s).`);
}

module.exports = { loadCommands, registerCommands };
