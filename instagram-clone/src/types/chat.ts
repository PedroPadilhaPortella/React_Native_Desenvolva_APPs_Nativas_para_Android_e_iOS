export type Conversation = {
  id: string;
  participants: string[];
  lastMessage: string;
  lastMessageAt: string;
  unread: Record<string, number>;
};

export type Message = {
  id: string;
  senderUid: string;
  text: string;
  createdAt: string;
};
