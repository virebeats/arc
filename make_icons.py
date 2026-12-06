from PIL import Image, ImageDraw

BG, TEAL, WHITE = (10, 10, 15), (45, 224, 200), (255, 255, 255)
S = 1024                      # draw big, then shrink for smooth edges
cx, cy, R, T = 512, 470, 300, 110   # arch center, outer radius, thickness
bottom = 790                  # where the arch legs end

img = Image.new("RGB", (S, S), BG)
d = ImageDraw.Draw(img)
d.arc([cx - R, cy - R, cx + R, cy + R], 180, 360, fill=TEAL, width=T)   # top curve
for x in (cx - R, cx + R - T):                                         # two legs
    d.rectangle([x, cy - 2, x + T, bottom], fill=TEAL)
    d.ellipse([x, bottom - T // 2, x + T, bottom + T // 2], fill=TEAL)  # rounded feet
d.ellipse([cx - 72, cy + 60 - 72, cx + 72, cy + 60 + 72], fill=WHITE)  # white dot

for size in (180, 192, 512):
    img.resize((size, size), Image.LANCZOS).save(f"icon-{size}.png")
    print(f"saved icon-{size}.png")
