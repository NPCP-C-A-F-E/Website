"""Tira o texto impresso dos banners atuais (ele volta como texto de verdade na página) e troca o azul claro por #19233e."""
import numpy as np
from pathlib import Path
from PIL import Image, ImageFilter
root = Path(__file__).resolve().parent.parent
src = root.parent / "cimatecjr.com.br/upload/banner"
def blur(a, r):
    h, w = a.shape[0] + 6 * r, a.shape[1] + 6 * r
    g = np.exp(-2 * (np.pi * r) ** 2 * (np.fft.fftfreq(h)[:, None] ** 2 + np.fft.rfftfreq(w)[None] ** 2))
    return np.maximum(np.fft.irfft2(np.fft.rfft2(a, (h, w)) * g, (h, w))[:a.shape[0], :a.shape[1]], 0)
def fill(a, box, dark):
    x0, y0, x1, y1 = box
    p = 130; X0, Y0, X1, Y1 = max(0, x0 - p), max(0, y0 - p), x1 + p, y1 + p
    z = a[Y0:Y1, X0:X1]
    ink = np.zeros(z.shape[:2], bool)
    q = z[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0]
    ink[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0] = (q.min(2) < dark) | (np.ptp(q, 2) > 22)
    ink = np.asarray(Image.fromarray((ink * 255).astype("uint8")).filter(ImageFilter.MaxFilter(19))) > 0
    keep = (~ink).astype("float32"); out = z.copy()
    noise = np.random.default_rng(1).normal(0, 1.2, z.shape[:2])
    for c in range(3):
        n = np.zeros(z.shape[:2]); w = np.zeros(z.shape[:2])
        for r, k in ((9, 1), (22, 1e-2), (60, 1e-4)): n += k * blur(z[..., c] * keep, r); w += k * blur(keep, r)
        f = n / np.maximum(w, 1e-9) + noise
        soft = blur(ink.astype("float32"), 2)
        out[..., c] = np.where(ink, f, z[..., c] * (1 - soft) + f * soft)
    a[Y0:Y1, X0:X1] = out
for name, f, box, dark in (("banner-equipe", "Gyeu9iiDyhlgAErCoCTpReGU277oPpFEkDz1uLX1.jpg", (100, 150, 715, 590), 172), ("banner-qualidade", "Ifsrq9PMOKjVmb3Vb6FEATT0n1gAlBiWrG2k8SNu.jpg", (100, 140, 765, 555), 135)):
    a = np.asarray(Image.open(src / f).convert("RGB")).astype("float32").copy()
    fill(a, box, dark)
    if name == "banner-qualidade":  # azul vivo (0,71,171) -> #19233e
        t = np.clip((a[..., 2] - a[..., 0] - 105) / 45, 0, 1)[..., None]
        near = np.asarray(Image.fromarray(((t[..., 0] > 0.9) * 255).astype("uint8")).filter(ImageFilter.MaxFilter(11))) > 0
        r, g, b = a[..., 0], a[..., 1], a[..., 2]
        line = near & (r - g > 45) & (b - g > 25)  # traço vermelho sobre o azul
        edge = np.where(near, np.clip((g - r - 12) / 22, 0, 1), 0)[..., None]  # contorno das pessoas
        t = np.maximum(t, edge)
        a = a * (1 - t) + np.array([25, 35, 62]) * t
        a[line] = (178, 32, 41)
    Image.fromarray(np.clip(a, 0, 255).astype("uint8")).save(root / f"public/img/{name}.webp", quality=86, method=5)
