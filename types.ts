
export interface Message {
  role: 'user' | 'model';
  parts: string;
}
