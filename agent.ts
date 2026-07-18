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

const getUserMessage = async (): Promise<UserMessage> => {
  try {
    const userInput = await rl.question("Hi, what are you building?\n");
    return { userInput, check: true };
  } catch (error) {
    console.log("An error occurred:", error);
  }
  return { userInput: "", check: false };
};

const NewAgent = (
  client: Anthropic,
  getUserMessage: () => Promise<UserMessage>,
): Agent => {
  return {
    client: client,
    getUserMessage: getUserMessage,
  };
};

const callModel = async (
  conversation: Anthropic.MessageParam[],
): Promise<Anthropic.Messages.Message | null> => {
  try {
    const message = await client.messages.create({
      model: "claude-sonnet-4-5",
      max_tokens: 1024,
      messages: conversation,
    });
    return message;
  } catch (error) {
    console.log("An error occured in callModel", error);
  }
  return null;
};

const agent = NewAgent(client, getUserMessage);

const main = async () => {
  const conversations: Anthropic.MessageParam[] = [];

  while (true) {
    process.stdout.write(`\x1b[94mYou\x1b[0m: `);

    const { userInput, check } = await agent.getUserMessage();
    if (!check) {
      rl.close();
      break;
    }

    const userMessage: Anthropic.MessageParam = {
      content: userInput,
      role: "user",
    };
    conversations.push(userMessage);

    const message = await callModel(conversations);
    if (!message) {
      return null;
    }
    conversations.push(...conversations, message);
    console.log("conversations", conversations);

    for (const content of message.content) {
      console.log("here");
      console.log("content", content);
      switch (content.type) {
        case "text":
          process.stdout.write(`\x1b[93mClaude\x1b[0m: ${content}`);
      }
    }
  }
};

main();
