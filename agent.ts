import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";
import * as readline from "readline/promises";

type UserMessage = {
  userInput: string;
  check: boolean;
};

type Agent = {
  client: Anthropic;
  getUserMessage: () => Promise<UserMessage>;
};

const client = new Anthropic();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const input = async (): Promise<UserMessage> => {
  try {
    const userInput = await rl.question(`\x1b[1;94mYou:\x1b[0m `);
    return { userInput, check: true };
  } catch (error) {
    console.log("An error occurred:", error);
  }
  return { userInput: "", check: false };
};

const NewAgent = (
  client: Anthropic,
  input: () => Promise<UserMessage>,
): Agent => {
  return {
    client: client,
    getUserMessage: input,
  };
};

const run = async (agent: Agent): Promise<Anthropic.MessageParam[]> => {
  const conversation: Anthropic.MessageParam[] = [];

  while (true) {
    const { userInput, check } = await agent.getUserMessage();

    if (!check) {
      rl.close();
      break;
    }

    const userMessage: Anthropic.MessageParam = {
      content: userInput,
      role: "user",
    };

    conversation.push(userMessage);
    const message = await callModel(agent, conversation);

    if (!message) {
      break;
    }

    for (const content of message.content) {
      switch (content.type) {
        case "text":
          conversation.push({
            content: content.text,
            role: message.role,
          });
          process.stdout.write(
            `\x1b[1;38;2;217;119;87mClaude:\x1b[0m ${content.text}\n`,
          );
      }
    }
  }
  return conversation;
};

const callModel = async (
  agent: Agent,
  conversation: Anthropic.MessageParam[],
): Promise<Anthropic.Messages.Message | null> => {
  try {
    const message = await agent.client.messages.create({
      model: "claude-sonnet-5",
      max_tokens: 1024,
      messages: conversation,
    });
    return message;
  } catch (error) {
    console.log("An error occured in callModel", error);
  }
  return null;
};

const agent = NewAgent(client, input);

const main = async () => {
  console.log("Chat with Claude (use 'ctrl-c' to quit)\n");
  await run(agent);
};

main();
