
import { User as FirebaseUser } from 'firebase/auth';

export type User = FirebaseUser;

export interface FileNode {
  id: string;
  name: string;
  path: string;
  content: string;
  type: 'file';
}

export interface Project {
  id: string;
  name: string;
  language: string;
  files: FileNode[];
  ownerId: string;
}

export enum MessageSender {
  USER = 'user',
  AGENT = 'agent',
}

export interface ChatMessage {
  sender: MessageSender;
  text: string;
  isLoading?: boolean;
}

export enum AiMode {
    AGENT = 'Agent',
    CHAT = 'Chat',
}

export type AiAction = 
    | { action: 'SPEAK'; payload: { message: string } }
    | { action: 'WRITE_FILE'; payload: { path: string; content: string } }
    | { action: 'OPEN_FILE'; payload: { path: string } }
    | { action: 'DELETE_FILE'; payload: { path: string } }
    | { action: 'EDIT_FILE'; payload: { path: string; content: string } };
