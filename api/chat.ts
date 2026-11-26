import { chat } from '../server/coach';

export function POST(request: Request) {
  return chat(request);
}
