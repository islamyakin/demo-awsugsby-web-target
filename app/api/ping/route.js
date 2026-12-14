import { exec } from 'node:child_process';
import { promisify } from 'node:util';

// A05:2025 Injection — OS command injection: host is passed to a shell (host=127.0.0.1;id).
export async function GET(req) {
  const host = new URL(req.url).searchParams.get('host') ?? '127.0.0.1';
  try {
    const { stdout, stderr } = await promisify(exec)(`ping -c 1 ${host}`, { timeout: 5000 });
    return new Response(stdout + stderr);
  } catch (e) {
    return new Response(`${e.stdout ?? ''}${e.stderr ?? ''}${e.message}`, { status: 500 });
  }
}
