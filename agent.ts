import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";

// Your agent. Written by you, from the ideas in
// https://ampcode.com/notes/how-to-build-an-agent
//
// The shape (no code spoilers — that's the exercise):
//   1. a conversation: an array of messages you keep appending to
//   2. three tools, each = a name + description + JSON input schema + a function
//   3. THE LOOP: send conversation -> if the model asks for a tool, run it,
//      append the result, repeat -> otherwise print the reply and read stdin
//
// Done = it can complete "rename function X to Y in this project"
// while you can explain every line.

const client = new Anthropic();

// ... yours from here.
