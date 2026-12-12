// Boost X entry: four quote posts on X answer four of make.fun's newest posts.
// The house reads POSTS.json from this repository and scores the posts'
// reposts, quotes and likes itself; this program only hands the list over
// by validating POSTS.json (non-empty, unique X status URLs) and writing it
// into the output directory, deterministically and with no network, so both
// grader runs write the same bytes. A summary line goes to stdout.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const postsFile = 'POSTS.json';

const STATUS_URL = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;

function loadPosts(): string[] {
  const raw = readFileSync(join(botDir, postsFile), 'utf8');
  const data: unknown = JSON.parse(raw);
  if (typeof data !== 'object' || data === null || !('posts' in data)) {
    throw new Error(`${postsFile} must be an object with a "posts" array`);
  }
  const posts = (data as { posts: unknown }).posts;
  if (!Array.isArray(posts) || posts.length === 0) {
    throw new Error(`${postsFile} "posts" must be a non-empty array`);
  }
  for (const post of posts) {
    if (typeof post !== 'string' || !STATUS_URL.test(post)) {
      throw new Error(`invalid X status URL in ${postsFile}: ${String(post)}`);
    }
  }
  if (new Set(posts).size !== posts.length) {
    throw new Error(`${postsFile} contains duplicate post URLs`);
  }
  return posts as string[];
}

mkdirSync(outputDir, { recursive: true });
try {
  const posts = loadPosts();
  writeFileSync(join(outputDir, postsFile), JSON.stringify({ posts }) + '\n');
  const accounts = [...new Set(posts.map((url) => url.split('/')[3]))];
  console.log(`boost-x: ${posts.length} quote post(s) from @${accounts.join(', @')} written to ${join(outputDir, postsFile)}`);
  for (const url of posts) console.log(`  ${url}`);
} catch (err) {
  console.error(`could not prepare ${postsFile} from ${botDir}: ${(err as Error).message}`);
  process.exit(1);
}
