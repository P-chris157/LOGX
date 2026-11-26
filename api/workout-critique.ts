import { critique } from '../server/coach';

export function POST(request: Request) {
  return critique(request);
}
