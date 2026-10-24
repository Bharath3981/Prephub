// Inside an I/O callback the order IS guaranteed: we are in the poll phase, so the
// next phase is check (setImmediate). Timers only run again on the next lap.
// Expected every time: immediate, then timeout.
import { readFile } from 'node:fs';

//readFile(new URL(import.meta.url), () => {
  setTimeout(() => console.log('timeout'), 0);
  setImmediate(() => console.log('immediate'));
//});
