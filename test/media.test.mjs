import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { inspectMedia, mediaFields } from 'wink-ai';

const png1x1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=',
  'base64',
);
const jpeg1x1 = Buffer.from(
  '/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0a' +
  'HBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAHwAAAQUBAQEB' +
  'AQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1Fh' +
  'ByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZ' +
  'WmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXG' +
  'x8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/9oACAEBAAA/APn+/9k=',
  'base64',
);

function box(type, payload) {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(8 + payload.length, 0);
  head.write(type, 4, 'ascii');
  return Buffer.concat([head, payload]);
}

function mp4Fixture() {
  const ftyp = box('ftyp', Buffer.from('isom\x00\x00\x02\x00isomiso2', 'latin1'));

  const mvhd = Buffer.alloc(100);
  mvhd.writeUInt32BE(1000, 12);   // timescale
  mvhd.writeUInt32BE(5000, 16);   // duration (ms)

  const tkhd = Buffer.alloc(84);
  tkhd.writeUInt32BE(720 * 65536, 76);
  tkhd.writeUInt32BE(480 * 65536, 80);

  const hdlr = Buffer.alloc(24);
  hdlr.write('vide', 8, 'ascii');

  const mdhd = Buffer.alloc(20);
  mdhd.writeUInt32BE(15360, 12);  // track timescale

  const stts = Buffer.alloc(16);
  stts.writeUInt32BE(1, 4);       // entries
  stts.writeUInt32BE(90, 8);      // count
  stts.writeUInt32BE(512, 12);    // delta

  const stsz = Buffer.alloc(20);
  stsz.writeUInt32BE(90, 8);      // sample count = frames

  const stbl = box('stbl', Buffer.concat([box('stts', stts), box('stsz', stsz)]));
  const minf = box('minf', stbl);
  const mdia = box('mdia', Buffer.concat([box('hdlr', hdlr), box('mdhd', mdhd), minf]));
  const trak = box('trak', Buffer.concat([box('tkhd', tkhd), mdia]));
  const moov = box('moov', Buffer.concat([box('mvhd', mvhd), trak]));
  return Buffer.concat([ftyp, moov]);
}

test('inspectMedia reads PNG and JPEG dimensions', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wink-media-'));
  try {
    const png = path.join(dir, 'a.png');
    const jpg = path.join(dir, 'a.jpg');
    fs.writeFileSync(png, png1x1);
    fs.writeFileSync(jpg, jpeg1x1);
    assert.deepEqual(inspectMedia(png), { kind: 'photo', mime: 'image/png', width: 1, height: 1, size: png1x1.length });
    const j = inspectMedia(jpg);
    assert.equal(j.kind, 'photo');
    assert.equal(j.width, 1);
    assert.equal(j.height, 1);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('inspectMedia reads MP4 dimensions, duration, fps and frame count', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wink-media-'));
  try {
    const file = path.join(dir, 'clip.mp4');
    const data = mp4Fixture();
    fs.writeFileSync(file, data);
    assert.deepEqual(inspectMedia(file), {
      kind: 'video', mime: 'video/mp4', width: 720, height: 480, size: data.length,
      duration: 5000, fps: 30, frames: 90, orientation_tag: 0,
    });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('inspectMedia and mediaFields accept Buffer/Uint8Array input', () => {
  assert.deepEqual(inspectMedia(png1x1), { kind: 'photo', mime: 'image/png', width: 1, height: 1, size: png1x1.length });
  assert.equal(inspectMedia(new Uint8Array(jpeg1x1)).kind, 'photo');
  assert.deepEqual(mediaFields(png1x1), { width: '1', height: '1', size: String(png1x1.length) });
  const clip = mp4Fixture();
  assert.equal(inspectMedia(clip).kind, 'video');
  assert.equal(mediaFields(clip).duration, '5000');
});

test('mediaFields adds the video timing set only for clips', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wink-media-'));
  try {
    const mp4 = path.join(dir, 'clip.mp4');
    fs.writeFileSync(mp4, mp4Fixture());
    assert.deepEqual(mediaFields(mp4), {
      width: '720', height: '480', size: String(fs.statSync(mp4).size),
      duration: '5000', fps: '30', frames: '90', orientation_tag: '0',
    });
    const png = path.join(dir, 'a.png');
    fs.writeFileSync(png, png1x1);
    assert.deepEqual(mediaFields(png), { width: '1', height: '1', size: String(png1x1.length) });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
