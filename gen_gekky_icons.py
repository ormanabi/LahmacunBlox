import struct, zlib, math, os

def make_png(w, h, pixels):
    raw = bytearray()
    for y in range(h):
        raw.append(0)
        row_start = y * w * 4
        raw.extend(pixels[row_start:row_start + w * 4])
    compressed = zlib.compress(bytes(raw), 9)
    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xffffffff)
    ihdr = struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", compressed) + chunk(b"IEND", b"")

def render_block_emblem(size, c1, c2, c3, letter="L"):
    pixels = bytearray(size * size * 4)
    cx = (size - 1) / 2.0
    cy = (size - 1) / 2.0
    half = size * 0.42
    aa = 1.35
    ang = -0.14 if letter == "L" else 0.12
    ca, sa = math.cos(ang), math.sin(ang)
    for y in range(size):
        for x in range(size):
            dx, dy = x - cx, y - cy
            rx = dx * ca - dy * sa
            ry = dx * sa + dy * ca
            # Rounded tilted classic toy block SDF
            cr = size * 0.09
            qx = abs(rx) - (half - cr)
            qy = abs(ry) - (half - cr)
            d_box = math.hypot(max(qx, 0.0), max(qy, 0.0)) + min(max(qx, qy), 0.0) - cr
            alpha = max(0.0, min(1.0, 0.5 - d_box / aa))
            if alpha > 0.001:
                t = max(0.0, min(1.0, (rx + half) / (2.0 * half) * 0.5 + (ry + half) / (2.0 * half) * 0.5))
                if t < 0.5:
                    u = t * 2.0
                    r = int(c1[0] * (1 - u) + c2[0] * u)
                    g = int(c1[1] * (1 - u) + c2[1] * u)
                    b = int(c1[2] * (1 - u) + c2[2] * u)
                else:
                    u = (t - 0.5) * 2.0
                    r = int(c2[0] * (1 - u) + c3[0] * u)
                    g = int(c2[1] * (1 - u) + c3[1] * u)
                    b = int(c2[2] * (1 - u) + c3[2] * u)

                # Classic white border bevel
                if abs(d_box + size * 0.03) < size * 0.025:
                    r = min(255, r + 65); g = min(255, g + 65); b = min(255, b + 65)

                # Bold 'L' or 'S' glyph inside the tilted block
                nx, ny = rx / (size * 0.24), ry / (size * 0.24)
                in_glyph = False
                if letter == "L":
                    v_stem = (-0.68 <= nx <= -0.18) and (-0.78 <= ny <= 0.78)
                    h_foot = (-0.68 <= nx <= 0.68) and (0.30 <= ny <= 0.78)
                    in_glyph = v_stem or h_foot
                else:
                    top_b = (-0.62 <= nx <= 0.62) and (-0.78 <= ny <= -0.38)
                    mid_b = (-0.62 <= nx <= 0.62) and (-0.20 <= ny <= 0.20)
                    bot_b = (-0.62 <= nx <= 0.62) and (0.38 <= ny <= 0.78)
                    l_top = (-0.62 <= nx <= -0.20) and (-0.78 <= ny <= 0.20)
                    r_bot = (0.20 <= nx <= 0.62) and (-0.20 <= ny <= 0.78)
                    in_glyph = top_b or mid_b or bot_b or l_top or r_bot
                if in_glyph:
                    r, g, b = 255, 255, 255

                idx = (y * size + x) * 4
                pixels[idx] = r; pixels[idx+1] = g; pixels[idx+2] = b; pixels[idx+3] = int(alpha * 255)
    return make_png(size, size, pixels)

def save_ico(path, c1, c2, c3, letter):
    sizes = [256, 64, 48, 32, 16]
    pngs = [render_block_emblem(s, c1, c2, c3, letter) for s in sizes]
    header = struct.pack("<HHH", 0, 1, len(sizes))
    offset = 6 + 16 * len(sizes)
    entries, blobs = bytearray(), bytearray()
    for s, p in zip(sizes, pngs):
        w_byte = 0 if s == 256 else s
        entries.extend(struct.pack("<BBBBHHII", w_byte, w_byte, 0, 0, 1, 32, len(p), offset))
        blobs.extend(p)
        offset += len(p)
    with open(path, "wb") as f:
        f.write(header + entries + blobs)

web_dir = r"C:\Users\Orhan Emre KILINÇ\.gemini\antigravity\scratch\GekkyBlox\src\WebAssets"
save_ico(os.path.join(web_dir, "game.ico"), (220, 38, 38), (185, 28, 28), (127, 29, 29), "L")
save_ico(os.path.join(web_dir, "studio.ico"), (59, 130, 246), (37, 99, 235), (29, 78, 216), "S")
print("LahmacunBlox Classic Tilted Block Icons Generated!")
