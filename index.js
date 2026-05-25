require("dotenv").config();
const express = require("express");
const app = express();

app.get("/", (req, res) => {
  res.send("PA Carnival Bot is running.");
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Web server running on port ${PORT}`);
});

const {
  Client,
  GatewayIntentBits,
  Events,
  EmbedBuilder,
  REST,
  Routes,
  SlashCommandBuilder,
  Partials,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
} = require("discord.js");

const TOKEN = process.env.DISCORD_TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;
const GUILD_ID = process.env.GUILD_ID;

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMessageReactions,
  ],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction],
});

// Change these role names to match your server roles EXACTLY.
const schoolRoles = {
  "1️⃣": "school 1",
  "2️⃣": "school 2",
  "3️⃣": "school 3",
  "4️⃣": "school 4",
  "5️⃣": "school 5",
  "6️⃣": "school 6",
  "7️⃣": "school 7",
  "8️⃣": "Western",
};

// This finds a channel even if it has an emoji before it.
// Example: "👋welcome-bienvenu" still matches "welcome-bienvenu"
function findChannel(guild, keyword) {
  return guild.channels.cache.find(
    (ch) =>
      ch.name &&
      ch.name.toLowerCase().includes(keyword.toLowerCase())
  );
}

function getRoleMention(guild, roleName) {
  const role = guild.roles.cache.find(
    (r) => r.name.toLowerCase() === roleName.toLowerCase()
  );

  if (!role) return `@${roleName}`;
  return `<@&${role.id}>`;
}

const commands = [
  new SlashCommandBuilder()
    .setName("schools")
    .setDescription("Post the school role selection message."),

  new SlashCommandBuilder()
    .setName("team")
    .setDescription("Post the team role list."),

  new SlashCommandBuilder()
    .setName("intro")
    .setDescription("Introduce yourself for the carnival."),

  new SlashCommandBuilder()
    .setName("steps")
    .setDescription("Post the welcome steps."),

  new SlashCommandBuilder()
    .setName("rules")
    .setDescription("Post the server rules."),

  new SlashCommandBuilder()
    .setName("question")
    .setDescription("Ask a question for the carnival team."),

  new SlashCommandBuilder()
    .setName("questionsteps")
    .setDescription("Post the question channel instructions."),
].map((command) => command.toJSON());

async function registerCommands() {
  const rest = new REST({ version: "10" }).setToken(TOKEN);

  try {
    console.log("Registering slash commands...");

    await rest.put(Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID), {
      body: commands,
    });

    console.log("Slash commands registered.");
  } catch (error) {
    console.error("Error registering slash commands:");
    console.error(error);
  }
}

client.once(Events.ClientReady, (readyClient) => {
  console.log(`Logged in as ${readyClient.user.tag}`);
});

// Automatic welcome message when someone joins
client.on(Events.GuildMemberAdd, async (member) => {
  console.log(`${member.user.tag} joined the server.`);

  const channel = findChannel(member.guild, "welcome-bienvenu");

  if (!channel) {
    console.log("Could not find welcome channel.");
    return;
  }

  const embed = new EmbedBuilder()
    .setColor(0x6f35c2)
    .setTitle("🎡 Welcome to Purple Arms Carnival! / Bienvenue!")
    .setThumbnail(member.user.displayAvatarURL())
    .setDescription(
      `Welcome ${member}! We’re happy to have you here.\n\n` +
        `Bienvenue ${member}! Nous sommes contents de t’accueillir ici.\n\n` +

        "**1️⃣ Read the rules / Lis les règles**\n" +
        "Go to 📋rules and make sure you understand the server expectations.\n\n" +

        "**2️⃣ Pick your school role / Choisis le rôle de ton école**\n" +
        "Go to ⚙️roles-rôles and select your school so you can receive the right updates.\n\n" +

        "**3️⃣ Introduce yourself / Présente-toi**\n" +
        "Go to 🗣️introduction and use `/intro` to introduce yourself to everyone.\n\n" +

        "**4️⃣ Ask questions / Pose tes questions**\n" +
        "Go to ❓questions and use `/question` if you need help.\n\n" +

        "**5️⃣ Check announcements / Consulte les annonces**\n" +
        "Keep an eye on 📣announcements-annonces for important event updates."
    )
    .setFooter({ text: "Purple Arms Carnival • Welcome / Bienvenue" });

  try {
    await channel.send({
      content: `Welcome ${member}! / Bienvenue ${member}!`,
      embeds: [embed],
    });
  } catch (error) {
    console.error("Could not send welcome message:");
    console.error(error);
  }
});

// Slash commands and modal handling
client.on(Events.InteractionCreate, async (interaction) => {
  // /schools
  if (interaction.isChatInputCommand() && interaction.commandName === "schools") {
    const guild = interaction.guild;

    const embed = new EmbedBuilder()
      .setColor(0x6f35c2)
      .setTitle("School Selection / Sélection de l’école")
      .setDescription(
        "Use the reaction emojis below to select your school role. These roles may be pinged with updates for the carnival.\n\n" +
          "Utilisez les émojis de réaction ci-dessous pour sélectionner le rôle de votre école. Ces rôles peuvent recevoir des mises à jour concernant le carnaval.\n\n" +
          `1️⃣ ${getRoleMention(guild, "school 1")}\n` +
          `2️⃣ ${getRoleMention(guild, "school 2")}\n` +
          `3️⃣ ${getRoleMention(guild, "school 3")}\n` +
          `4️⃣ ${getRoleMention(guild, "school 4")}\n` +
          `5️⃣ ${getRoleMention(guild, "school 5")}\n` +
          `6️⃣ ${getRoleMention(guild, "school 6")}\n` +
          `7️⃣ ${getRoleMention(guild, "school 7")}\n` +
          `8️⃣ ${getRoleMention(guild, "Western")}`
      )
      .setFooter({ text: "Purple Arms Carnival" });

    await interaction.reply({
      content: "@here",
      embeds: [embed],
    });

    const message = await interaction.fetchReply();

    for (const emoji of Object.keys(schoolRoles)) {
      await message.react(emoji);
    }

    return;
  }

  // /team
  if (interaction.isChatInputCommand() && interaction.commandName === "team") {
    const guild = interaction.guild;

    const embed = new EmbedBuilder()
      .setColor(0x6f35c2)
      .setTitle("Purple Arms Carnival Team / Équipe")
      .setDescription(
        `${getRoleMention(guild, "Co-Chairs")} - Allie & Lyndsey\n` +
          `${getRoleMention(guild, "VP Finance")} - Christian\n` +
          `${getRoleMention(guild, "VP Logistics")} - Shiv\n` +
          `${getRoleMention(guild, "VP Comms")} - Zain\n` +
          `${getRoleMention(guild, "VP Sponsors")} - Dhyaanam & Shrey\n` +
          `${getRoleMention(guild, "Games Team")} - Wei & Daniel`
      )
      .setFooter({ text: "Purple Arms Carnival • Team / Équipe" });

    await interaction.reply({
      content: "@here",
      embeds: [embed],
    });

    return;
  }

  // /rules
  if (interaction.isChatInputCommand() && interaction.commandName === "rules") {
    const embed = new EmbedBuilder()
      .setColor(0x6f35c2)
      .setTitle("🎡 Purple Arms Carnival Server Rules / Règles du serveur")
      .setDescription(
        "**Welcome to the Purple Arms Carnival Discord server!**\n" +
          "This server is here to help students from all schools stay organized, get updates, introduce themselves, and enjoy the event.\n\n" +
          "**Bienvenue au serveur Discord de Purple Arms Carnival!**\n" +
          "Ce serveur est là pour aider les élèves de toutes les écoles à rester organisés, recevoir les mises à jour, se présenter et profiter de l’événement.\n\n" +

          "**1️⃣ Be respectful / Soyez respectueux**\n" +
          "Treat everyone with kindness. No bullying, harassment, hate speech, racism, sexism, homophobia, or discrimination of any kind.\n\n" +

          "**2️⃣ Keep it appropriate / Restez approprié**\n" +
          "Do not post inappropriate, offensive, violent, or explicit content. Keep conversations school/event-friendly.\n\n" +

          "**3️⃣ No spam / Pas de spam**\n" +
          "Do not spam messages, emojis, mentions, links, or images.\n\n" +

          "**4️⃣ Use the correct channels / Utilisez les bons salons**\n" +
          "Please post in the correct channels so everyone can find information easily.\n\n" +

          "**5️⃣ Protect privacy / Protégez la vie privée**\n" +
          "Do not share private information about yourself or others, including phone numbers, addresses, private photos, or personal details.\n\n" +

          "**6️⃣ Listen to organizers / Écoutez les organisateurs**\n" +
          "Please follow instructions from the event team, moderators, and school representatives.\n\n" +

          "**7️⃣ Have fun / Amusez-vous**\n" +
          "This event is for charity, community, and fun. Be positive, welcoming, and respectful to everyone."
      )
      .setFooter({ text: "Purple Arms Carnival • Rules / Règles" });

    await interaction.reply({
      embeds: [embed],
    });

    return;
  }

  // /steps
  if (interaction.isChatInputCommand() && interaction.commandName === "steps") {
    const embed = new EmbedBuilder()
      .setColor(0x6f35c2)
      .setTitle("🎡 Welcome Steps / Étapes de bienvenue")
      .setDescription(
        "**Welcome to the Purple Arms Carnival server!**\n\n" +
          "**Bienvenue au serveur du carnaval Purple Arms!**\n\n" +

          "**Please follow these steps:**\n\n" +
          "1️⃣ Read the rules in 📋rules.\n" +
          "2️⃣ Pick your school role in ⚙️roles-rôles.\n" +
          "3️⃣ Introduce yourself using `/intro` in 🗣️introduction.\n" +
          "4️⃣ Ask questions using `/question` in ❓questions.\n" +
          "5️⃣ Check 📣announcements-annonces for event updates.\n" +
          "6️⃣ Be respectful and have fun!\n\n" +

          "**Veuillez suivre ces étapes :**\n\n" +
          "1️⃣ Lis les règles dans 📋rules.\n" +
          "2️⃣ Choisis le rôle de ton école dans ⚙️roles-rôles.\n" +
          "3️⃣ Présente-toi avec `/intro` dans 🗣️introduction.\n" +
          "4️⃣ Pose tes questions avec `/question` dans ❓questions.\n" +
          "5️⃣ Consulte 📣announcements-annonces pour les mises à jour.\n" +
          "6️⃣ Soyez respectueux et amusez-vous!"
      )
      .setFooter({ text: "Purple Arms Carnival" });

    await interaction.reply({
      embeds: [embed],
    });

    return;
  }

  // /questionsteps
  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "questionsteps"
  ) {
    const embed = new EmbedBuilder()
      .setColor(0x6f35c2)
      .setTitle("❓ Questions / Questions")
      .setDescription(
        "**Have a question about Purple Arms Carnival?**\n" +
          "Use `/question` to submit your question using the bot form.\n\n" +
          "**Tu as une question au sujet du Purple Arms Carnival?**\n" +
          "Utilise `/question` pour envoyer ta question avec le formulaire du bot.\n\n" +

          "**How to ask a question / Comment poser une question**\n\n" +
          "1️⃣ Use `/question` in this channel.\n" +
          "2️⃣ Fill out your name, school, and question.\n" +
          "3️⃣ Add details so the team can help you properly.\n" +
          "4️⃣ Wait for a team member to reply.\n\n" +

          "1️⃣ Utilise `/question` dans ce salon.\n" +
          "2️⃣ Remplis ton nom, ton école et ta question.\n" +
          "3️⃣ Ajoute des détails pour que l’équipe puisse bien t’aider.\n" +
          "4️⃣ Attends qu’un membre de l’équipe te réponde.\n\n" +

          "**Please keep questions respectful and event-related.**\n" +
          "**Veuillez poser des questions respectueuses et liées à l’événement.**"
      )
      .setFooter({ text: "Purple Arms Carnival • Questions" });

    await interaction.reply({
      embeds: [embed],
    });

    return;
  }

  // /intro opens a form
  if (interaction.isChatInputCommand() && interaction.commandName === "intro") {
    const modal = new ModalBuilder()
      .setCustomId("intro_modal")
      .setTitle("Carnival Introduction");

    const nameInput = new TextInputBuilder()
      .setCustomId("intro_name")
      .setLabel("Name / Nom")
      .setStyle(TextInputStyle.Short)
      .setRequired(true);

    const schoolInput = new TextInputBuilder()
      .setCustomId("intro_school")
      .setLabel("School / École")
      .setStyle(TextInputStyle.Short)
      .setRequired(true);

    const gradeInput = new TextInputBuilder()
      .setCustomId("intro_grade")
      .setLabel("Grade or role / Niveau ou rôle")
      .setStyle(TextInputStyle.Short)
      .setRequired(false);

    const funFactInput = new TextInputBuilder()
      .setCustomId("intro_funfact")
      .setLabel("Fun fact / Fait amusant")
      .setStyle(TextInputStyle.Paragraph)
      .setRequired(true);

    const excitedInput = new TextInputBuilder()
      .setCustomId("intro_excited")
      .setLabel("What are you excited for?")
      .setStyle(TextInputStyle.Paragraph)
      .setRequired(false);

    modal.addComponents(
      new ActionRowBuilder().addComponents(nameInput),
      new ActionRowBuilder().addComponents(schoolInput),
      new ActionRowBuilder().addComponents(gradeInput),
      new ActionRowBuilder().addComponents(funFactInput),
      new ActionRowBuilder().addComponents(excitedInput)
    );

    await interaction.showModal(modal);
    return;
  }

  // /question opens a form
  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "question"
  ) {
    const modal = new ModalBuilder()
      .setCustomId("question_modal")
      .setTitle("Ask a Question");

    const nameInput = new TextInputBuilder()
      .setCustomId("question_name")
      .setLabel("Name / Nom")
      .setStyle(TextInputStyle.Short)
      .setRequired(true);

    const schoolInput = new TextInputBuilder()
      .setCustomId("question_school")
      .setLabel("School / École")
      .setStyle(TextInputStyle.Short)
      .setRequired(true);

    const categoryInput = new TextInputBuilder()
      .setCustomId("question_category")
      .setLabel("Question topic / Sujet")
      .setStyle(TextInputStyle.Short)
      .setPlaceholder("Example: food, games, schedule, roles, donations")
      .setRequired(false);

    const questionInput = new TextInputBuilder()
      .setCustomId("question_text")
      .setLabel("Your question / Ta question")
      .setStyle(TextInputStyle.Paragraph)
      .setRequired(true);

    const detailsInput = new TextInputBuilder()
      .setCustomId("question_details")
      .setLabel("Extra details / Détails")
      .setStyle(TextInputStyle.Paragraph)
      .setRequired(false);

    modal.addComponents(
      new ActionRowBuilder().addComponents(nameInput),
      new ActionRowBuilder().addComponents(schoolInput),
      new ActionRowBuilder().addComponents(categoryInput),
      new ActionRowBuilder().addComponents(questionInput),
      new ActionRowBuilder().addComponents(detailsInput)
    );

    await interaction.showModal(modal);
    return;
  }

  // Intro form submission
  if (interaction.isModalSubmit() && interaction.customId === "intro_modal") {
    const name = interaction.fields.getTextInputValue("intro_name");
    const school = interaction.fields.getTextInputValue("intro_school");
    const grade =
      interaction.fields.getTextInputValue("intro_grade") ||
      "Not provided / Non fourni";
    const funFact = interaction.fields.getTextInputValue("intro_funfact");
    const excited =
      interaction.fields.getTextInputValue("intro_excited") ||
      "Not provided / Non fourni";

    const embed = new EmbedBuilder()
      .setColor(0x6f35c2)
      .setTitle("🎡 New Carnival Introduction / Nouvelle présentation")
      .setThumbnail(interaction.user.displayAvatarURL())
      .setDescription(
        `Welcome ${interaction.user} to the Purple Arms Carnival server!\n` +
          `Bienvenue ${interaction.user} au serveur Purple Arms Carnival!`
      )
      .addFields(
        {
          name: "Name / Nom",
          value: name,
          inline: true,
        },
        {
          name: "School / École",
          value: school,
          inline: true,
        },
        {
          name: "Grade or role / Niveau ou rôle",
          value: grade,
          inline: true,
        },
        {
          name: "Fun fact / Fait amusant",
          value: funFact,
          inline: false,
        },
        {
          name: "Excited for / Enthousiaste pour",
          value: excited,
          inline: false,
        }
      )
      .setFooter({
        text: "Purple Arms Carnival • Introduce yourself and meet others!",
      });

    await interaction.channel.send({ embeds: [embed] });

    await interaction.reply({
      content:
        "Your introduction has been posted! / Ta présentation a été publiée!",
      ephemeral: true,
    });

    return;
  }

  // Question form submission
  if (
    interaction.isModalSubmit() &&
    interaction.customId === "question_modal"
  ) {
    const name = interaction.fields.getTextInputValue("question_name");
    const school = interaction.fields.getTextInputValue("question_school");
    const category =
      interaction.fields.getTextInputValue("question_category") ||
      "General / Général";
    const question = interaction.fields.getTextInputValue("question_text");
    const details =
      interaction.fields.getTextInputValue("question_details") ||
      "No extra details / Aucun détail supplémentaire";

    const embed = new EmbedBuilder()
      .setColor(0x6f35c2)
      .setTitle("❓ New Question / Nouvelle question")
      .setThumbnail(interaction.user.displayAvatarURL())
      .setDescription(
        `A new question has been submitted by ${interaction.user}.\n` +
          `Une nouvelle question a été envoyée par ${interaction.user}.`
      )
      .addFields(
        {
          name: "Name / Nom",
          value: name,
          inline: true,
        },
        {
          name: "School / École",
          value: school,
          inline: true,
        },
        {
          name: "Topic / Sujet",
          value: category,
          inline: true,
        },
        {
          name: "Question",
          value: question,
          inline: false,
        },
        {
          name: "Extra details / Détails supplémentaires",
          value: details,
          inline: false,
        }
      )
      .setFooter({ text: "Purple Arms Carnival • Questions" });

    await interaction.channel.send({ embeds: [embed] });

    await interaction.reply({
      content: "Your question has been posted! / Ta question a été publiée!",
      ephemeral: true,
    });

    return;
  }
});

// Reaction roles for school selection
client.on(Events.MessageReactionAdd, async (reaction, user) => {
  if (user.bot) return;

  if (reaction.partial) {
    try {
      await reaction.fetch();
    } catch (error) {
      console.error(error);
      return;
    }
  }

  const message = reaction.message;

  if (message.author?.id !== client.user.id) return;

  const hasSchoolEmbed = message.embeds.some((embed) =>
    embed.title?.includes("School Selection")
  );

  if (!hasSchoolEmbed) return;

  const emoji = reaction.emoji.name;
  const roleName = schoolRoles[emoji];

  if (!roleName) return;

  const guild = message.guild;
  const member = await guild.members.fetch(user.id);

  const role = guild.roles.cache.find(
    (r) => r.name.toLowerCase() === roleName.toLowerCase()
  );

  if (!role) {
    console.log(`Role not found: ${roleName}`);
    return;
  }

  try {
    await member.roles.add(role);
    console.log(`Added ${role.name} to ${user.tag}`);
  } catch (error) {
    console.error("Could not add role:", error);
  }
});

client.on(Events.MessageReactionRemove, async (reaction, user) => {
  if (user.bot) return;

  if (reaction.partial) {
    try {
      await reaction.fetch();
    } catch (error) {
      console.error(error);
      return;
    }
  }

  const message = reaction.message;

  if (message.author?.id !== client.user.id) return;

  const hasSchoolEmbed = message.embeds.some((embed) =>
    embed.title?.includes("School Selection")
  );

  if (!hasSchoolEmbed) return;

  const emoji = reaction.emoji.name;
  const roleName = schoolRoles[emoji];

  if (!roleName) return;

  const guild = message.guild;
  const member = await guild.members.fetch(user.id);

  const role = guild.roles.cache.find(
    (r) => r.name.toLowerCase() === roleName.toLowerCase()
  );

  if (!role) return;

  try {
    await member.roles.remove(role);
    console.log(`Removed ${role.name} from ${user.tag}`);
  } catch (error) {
    console.error("Could not remove role:", error);
  }
});

registerCommands();
client.login(TOKEN);