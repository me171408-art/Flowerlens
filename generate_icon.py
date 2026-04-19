from PIL import Image, ImageDraw, ImageFilter
import math, os

assets = '/Users/sahabettinadiyaman/Downloads/FlowerLens-Android/assets'

def draw_flower(img, cx, cy, s, petal_color1, petal_color2, petal_color3, leaf_color):
    """Draw lotus flower at (cx, cy) on img. s = reference size."""
    d = ImageDraw.Draw(img)

    def draw_petal_layer(num, rx, ry, dist, color, angle_offset=0):
        for i in range(num):
            angle_deg = i * (360 / num) + angle_offset
            layer = Image.new('RGBA', img.size, (0, 0, 0, 0))
            ld = ImageDraw.Draw(layer)
            ld.ellipse([cx - rx, cy - dist - ry, cx + rx, cy - dist + ry], fill=color)
            layer = layer.rotate(-angle_deg, center=(cx, cy))
            composite = Image.alpha_composite(img, layer)
            img.paste(composite, (0, 0))

    draw_petal_layer(8, s*0.075, s*0.155, s*0.175, petal_color1, 0)
    draw_petal_layer(7, s*0.065, s*0.125, s*0.135, petal_color2, 25)
    draw_petal_layer(6, s*0.05,  s*0.09,  s*0.095, petal_color3, 15)

    d = ImageDraw.Draw(img)

    # Leaves
    lx, ly = cx - s*0.07, cy + s*0.19
    d.ellipse([lx - s*0.09, ly - s*0.045, lx + s*0.05, ly + s*0.045], fill=leaf_color)
    rx2, ry2 = cx + s*0.07, cy + s*0.19
    d.ellipse([rx2 - s*0.05, ry2 - s*0.045, rx2 + s*0.09, ry2 + s*0.045], fill=leaf_color)

    # Center
    yc_r = s * 0.085
    d.ellipse([cx-yc_r, cy-yc_r, cx+yc_r, cy+yc_r], fill=(255, 210, 40, 255))
    yc_r2 = s * 0.055
    d.ellipse([cx-yc_r2, cy-yc_r2, cx+yc_r2, cy+yc_r2], fill=(240, 175, 20, 255))
    dot_r = s * 0.012
    for a in range(0, 360, 60):
        ar = math.radians(a)
        dx = cx + math.cos(ar) * s * 0.028
        dy = cy + math.sin(ar) * s * 0.028
        d.ellipse([dx-dot_r, dy-dot_r, dx+dot_r, dy+dot_r], fill=(200, 140, 10, 255))


def draw_icon(size):
    s = size
    img = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    # Green rounded square background
    radius = int(s * 0.22)
    d.rounded_rectangle([0, 0, s-1, s-1], radius=radius, fill=(29, 158, 117, 255))

    # Subtle highlight
    hl = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    hd = ImageDraw.Draw(hl)
    hd.rounded_rectangle([0, 0, s-1, s-1], radius=radius, fill=(255, 255, 255, 0))
    hd.ellipse([-s*0.15, -s*0.15, s*0.65, s*0.55], fill=(255, 255, 255, 20))
    img = Image.alpha_composite(img, hl)

    cx, cy = s * 0.5, s * 0.47

    # White glow circle
    glow = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    cr = s * 0.32
    gd.ellipse([cx-cr, cy-cr, cx+cr, cy+cr], fill=(255, 255, 255, 50))
    img = Image.alpha_composite(img, glow)

    draw_flower(img, cx, cy, s,
                (220, 90, 130, 240),
                (240, 130, 160, 240),
                (255, 180, 200, 240),
                (34, 120, 60, 220))

    d = ImageDraw.Draw(img)
    # Scan brackets (white)
    m = int(s * 0.08)
    bl = int(s * 0.11)
    bw = int(s * 0.032)
    bc = (255, 255, 255, 200)
    d.rounded_rectangle([m, m, m+bl, m+bw], radius=bw//2, fill=bc)
    d.rounded_rectangle([m, m, m+bw, m+bl], radius=bw//2, fill=bc)
    d.rounded_rectangle([s-m-bl, m, s-m, m+bw], radius=bw//2, fill=bc)
    d.rounded_rectangle([s-m-bw, m, s-m, m+bl], radius=bw//2, fill=bc)
    d.rounded_rectangle([m, s-m-bw, m+bl, s-m], radius=bw//2, fill=bc)
    d.rounded_rectangle([m, s-m-bl, m+bw, s-m], radius=bw//2, fill=bc)
    d.rounded_rectangle([s-m-bl, s-m-bw, s-m, s-m], radius=bw//2, fill=bc)
    d.rounded_rectangle([s-m-bw, s-m-bl, s-m, s-m], radius=bw//2, fill=bc)

    return img


def draw_splash(w, h):
    """Full-screen splash: deep green gradient + white flower centered."""
    img = Image.new('RGBA', (w, h), (22, 140, 100, 255))

    # Darker gradient overlay at bottom
    overlay = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    for y in range(h):
        alpha = int(60 * (y / h))
        od.line([(0, y), (w, y)], fill=(0, 60, 40, alpha))
    img = Image.alpha_composite(img, overlay)

    # Soft radial glow in center
    glow = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    glow_r = int(w * 0.55)
    cx, cy = w // 2, h // 2 - int(h * 0.04)
    gd.ellipse([cx-glow_r, cy-glow_r, cx+glow_r, cy+glow_r], fill=(255, 255, 255, 22))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=glow_r // 3))
    img = Image.alpha_composite(img, glow)

    # White flower
    flower_s = int(w * 0.52)
    flower_img = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    fcx, fcy = w * 0.5, h * 0.5 - h * 0.03

    draw_flower(flower_img, fcx, fcy, flower_s,
                (255, 255, 255, 220),
                (255, 255, 255, 180),
                (255, 255, 255, 140),
                (180, 255, 210, 200))

    img = Image.alpha_composite(img, flower_img)
    return img


# --- App icon ---
icon = draw_icon(1024)
icon.save(os.path.join(assets, 'icon.png'))
print('icon.png saved')

icon.save(os.path.join(assets, 'adaptive-icon.png'))
print('adaptive-icon.png saved')

# --- Splash screen (full green, white flower) ---
splash = draw_splash(1080, 1920)
splash.save(os.path.join(assets, 'splash-icon.png'))
print('splash-icon.png saved')
