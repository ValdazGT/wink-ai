// Watch an existing cloud task by msg_id and print progress lines.
//
//   node examples/progress.mjs <msg_id> [poll_ms]
//
// Useful after a render printed its msg_id, or after the process exited.
// formatLine() shows the state, percentage when the server reports an ETA,
// elapsed algorithm time, and completed stage flags.

import { WinkHD, formatLine } from '../index.mjs';

const [msgId, pollArg] = process.argv.slice(2);
if (!msgId) {
  console.error('usage: node examples/progress.mjs <msg_id> [poll_ms]');
  process.exit(1);
}
const pollMs = Number(pollArg) > 0 ? Number(pollArg) : 5000;

console.log('msg_id     :', msgId);

const hd = new WinkHD();
const res = await hd.progress(msgId, {
  pollMs,
  onProgress: (snap, raw, n) => {
    console.error(formatLine(snap, n));
  },
});

console.log('result url :', res.result.media_data);
console.log('profile    :', JSON.stringify(res.result.media_profiles));
