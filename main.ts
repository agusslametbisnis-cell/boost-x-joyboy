// Boost X entry: four quote posts on X answer four of make.fun's newest posts.
// The house reads POSTS.json from this repository and scores the posts'
// reposts, quotes and likes itself; this program only hands the list over
// by copying POSTS.json into the output directory, deterministically and
// with no network, so both grader runs write the same bytes.

import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const postsFile = 'POSTS.json';

mkdirSync(outputDir, { recursive: true });
try {
  copyFileSync(join(botDir, postsFile), join(outputDir, postsFile));
} catch (err) {
  console.error(`could not copy ${postsFile} from ${botDir}: ${(err as Error).message}`);
  process.exit(1);
}
