"use client";

import { usePathname } from "next/navigation";
import ChatBot from "./ChatBot";

// The course landing page floats its intro video in that corner instead of the chat bot
const ChatBotGate = () => (usePathname() === "/earn-with-ai-video-editing" ? null : <ChatBot />);

export default ChatBotGate;
