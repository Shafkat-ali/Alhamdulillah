import { mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { recordings } from '../app/audio.js';

const root = new URL('../audio/', import.meta.url);
mkdirSync(new URL('joined/', root), { recursive: true });

for (const recording of Object.values(recordings)) {
  if (!recording.file?.startsWith('joined/')) continue;
  const inputs = recording.sequence.flatMap(key => ['-i', fileURLToPath(new URL(recordings[key].file, root))]);
  const tracks = recording.sequence.map((_, index, sequence) => {
    const gap = index < sequence.length - 1 ? ',apad=pad_dur=0.26' : '';
    return '[' + index + ':a]aformat=sample_rates=44100:channel_layouts=mono' + gap + '[part' + index + '];';
  }).join('');
  const order = recording.sequence.map((_, index) => '[part' + index + ']').join('');
  const result = spawnSync('ffmpeg', [
    '-nostdin', '-v', 'error', '-y', ...inputs, '-filter_complex',
    tracks + order + 'concat=n=' + recording.sequence.length + ':v=0:a=1[a]',
    '-map', '[a]', '-c:a', 'libmp3lame', '-b:a', '64k', fileURLToPath(new URL(recording.file, root)),
  ], { stdio: 'inherit' });
  if (result.status !== 0) throw new Error('FFmpeg failed for ' + recording.file, { cause: result.error });
}
