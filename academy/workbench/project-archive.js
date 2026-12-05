/* Adapted from App Composer’s Launch Kit ZIP writer (MIT). Only writing is used.
MIT License

Copyright (c) 2026 Dean Lofts

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/

function safeName(path) {
    const parts = path.split('/');
    return parts.length > 0 && parts.every(part =>
        /^[a-z0-9_.-]+$/i.test(part) && part !== '.' && part !== '..');
}
const encoder = new TextEncoder();
const MAX_PACKAGE = 8 * 1024 * 1024;
function crc32(bytes) {
    let crc = 0xffffffff;
    for (const byte of bytes) {
        crc ^= byte;
        for (let b = 0; b < 8; b++)
            crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
    return (crc ^ 0xffffffff) >>> 0;
}
function zip(files) {
    if (files.size > 20)
        throw Error("Too many package files.");
    const chunks = [], directory = [];
    let offset = 0, centralSize = 0;
    for (const [name, bytes] of files) {
        if (!safeName(name))
            throw Error("Unsafe package filename.");
        const n = encoder.encode(name), crc = crc32(bytes), local = new Uint8Array(30 + n.length), v = new DataView(local.buffer);
        v.setUint32(0, 0x04034b50, true);
        v.setUint16(4, 20, true);
        v.setUint16(12, 33, true);
        v.setUint32(14, crc, true);
        v.setUint32(18, bytes.length, true);
        v.setUint32(22, bytes.length, true);
        v.setUint16(26, n.length, true);
        local.set(n, 30);
        const central = new Uint8Array(46 + n.length), c = new DataView(central.buffer);
        c.setUint32(0, 0x02014b50, true);
        c.setUint16(4, 20, true);
        c.setUint16(6, 20, true);
        c.setUint16(14, 33, true);
        c.setUint32(16, crc, true);
        c.setUint32(20, bytes.length, true);
        c.setUint32(24, bytes.length, true);
        c.setUint16(28, n.length, true);
        c.setUint32(42, offset, true);
        central.set(n, 46);
        chunks.push(local, bytes);
        directory.push(central);
        offset += local.length + bytes.length;
        centralSize += central.length;
        if (offset + centralSize + 22 > MAX_PACKAGE)
            throw Error("The generated package exceeds 8 MiB. Reduce the source detail.");
    }
    const end = new Uint8Array(22), e = new DataView(end.buffer);
    e.setUint32(0, 0x06054b50, true);
    e.setUint16(8, files.size, true);
    e.setUint16(10, files.size, true);
    e.setUint32(12, centralSize, true);
    e.setUint32(16, offset, true);
    const result = new Uint8Array(offset + centralSize + 22);
    let p = 0;
    for (const c of [...chunks, ...directory, end]) {
        result.set(c, p);
        p += c.length;
    }
    return result;
}
