import { health } from '../server/coach';

export function GET() {
  return health();
}
