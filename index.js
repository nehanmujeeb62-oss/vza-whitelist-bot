const express = require('express');
const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder } = require('discord.js');
require('dotenv').config();

// ==========================================
// 1. WEB SERVER TO KEEP BOT ALIVE ON RENDER
// ==========================================
const app = express();
const port = process.env.PORT || 3000;

app.get('/', (req, res) => {
    res.send('VZA Whitelist Bot is alive and running 24/7!');
});

app.listen(port, () => {
    console.log(`🌐 Web server running on port ${port}`);
});

// ==========================================
// 2. DISCORD BOT CONFIGURATION
// ==========================================
const client = new Client({ intents: [GatewayIntentBits.Guilds] });

// Define the Slash Commands
const commands = [
    new SlashCommandBuilder()
        .setName('accept')
        .setDescription('Accept a player\'s VZA Whitelist application')
        .addUserOption(option => option.setName('user').setDescription('The user who got accepted').setRequired(true))
        .addStringOption(option => option.setName('ign').setDescription('In-Game Name').setRequired(true)),

    new SlashCommandBuilder()
        .setName('reject')
        .setDescription('Reject a player\'s VZA Whitelist application')
        .addUserOption(option => option.setName('user').setDescription('The user who got rejected').setRequired(true))
        .addStringOption(option => option.setName('reason').setDescription('Reason for rejection').setRequired(true)),

    new SlashCommandBuilder()
        .setName('pending')
        .setDescription('Put a player\'s VZA Whitelist application on pending')
        .addUserOption(option => option.setName('user').setDescription('The user on hold').setRequired(true))
        .addStringOption(option => option.setName('vc').setDescription('Waiting Voice Channel Name/Link').setRequired(true))
].map(command => command.toJSON());

// Register commands with Discord
client.once('ready', async () => {
    console.log(`🤖 Bot is online as ${client.user.tag}!`);
    
    const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);
    try {
        console.log('⏳ Started refreshing application (/) commands...');
        await rest.put(
            Routes.applicationCommands(client.user.id),
            { body: commands },
        );
        console.log('✅ Successfully reloaded application (/) commands.');
    } catch (error) {
        console.error(error);
    }
});

// Handle the commands when staff use them
client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;

    const targetUser = interaction.options.getUser('user');

    // 1. ACCEPT COMMAND
    if (interaction.commandName === 'accept') {
        const ign = interaction.options.getString('ign');
        const message = 
`==================================================
         [ VZA ] WHITELIST STATUS: PASSED
==================================================

CONGRATULATIONS! 

Your whitelist application submitted in 🥀〢・𝗥ᴇǫʀᴜɪᴛᴍᴇɴᴛ-𝗖ʜᴀᴛ 
has been officially REVIEWED and PASSED.

• APPLICANT    : ${targetUser}
• IN-GAME NAME : ${ign}
• STATUS       : WHITELISTED ✅

==================================================
📌 **Next Steps:**
1. Your details are being added to the server database. Give it **5–10 minutes** before logging in.
2. Make sure your Discord is properly linked to your game client.
3. Welcome to the server! Follow the rules and enjoy your stay.`;

        await interaction.reply({ content: message });
    }

    // 2. REJECT COMMAND
    if (interaction.commandName === 'reject') {
        const reason = interaction.options.getString('reason');
        const message = 
`==================================================
         [ VZA ] WHITELIST STATUS: FAILED
==================================================

We regret to inform you that your whitelist application 
has been REJECTED by the review team.

• APPLICANT : ${targetUser}
• STATUS    : REJECTED ❌
• REASON    : ${reason}

==================================================
📌 **Note to Applicant:**
* You may re-apply once you have corrected the issues mentioned above. 
* Please read the server rules thoroughly before submitting a new form in 🥀〢・𝗥ᴇǫʀᴜɪᴛᴍᴇɴᴛ-𝗖ʜᴀᴛ.`;

        await interaction.reply({ content: message });
    }

    // 3. PENDING COMMAND
    if (interaction.commandName === 'pending') {
        const vcName = interaction.options.getString('vc');
        const message = 
`==================================================
        [ VZA ] WHITELIST STATUS: PENDING
==================================================

Your application is currently on hold. We need to complete 
a quick review or interview before final approval.

• APPLICANT : ${targetUser}
• STATUS    : PENDING / INTERVIEW REQUIRED ⏳
• LOCATION  : ${vcName}

==================================================
📌 **Next Steps:**
1. Join the **${vcName}** and wait for a Whitelist Staff member to call you.
2. Keep your DMs open so staff can reach out to you directly.
3. Be ready to answer a few quick questions regarding the server rules.`;

        await interaction.reply({ content: message });
    }
});

client.login(process.env.TOKEN);