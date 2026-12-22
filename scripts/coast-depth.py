# /// script
# requires-python = ">=3.12"
# dependencies = ["pillow", "numpy", "scipy"]
# ///
"""Sharpens the hero's depth map in place. Run: uv run scripts/coast-depth.py

src/app/(landing)/coast-depth.webp stacks two maps of the artwork: nearness on top, and below it a matte of
the meadow and Poteto. Soft edges in the depth smear when the scene moves, so each edge becomes a step that
sits just outside the outline.
"""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import maximum_filter, median_filter, minimum_filter

FILE = Path(__file__).parent.parent / "src/app/(landing)/coast-depth.webp"
RADIUS, EDGE = 13, 0.14

atlas = np.asarray(Image.open(FILE).convert("L"), np.float32) / 255
half = atlas.shape[0] // 2
depth, matte = atlas[:half], atlas[half:]
depth = median_filter(depth, 3)
low, high = minimum_filter(depth, RADIUS), maximum_filter(depth, RADIUS)
outline = maximum_filter(matte, 5) > 0.35
near_outline = maximum_filter(matte, RADIUS) - minimum_filter(matte, RADIUS) > 0.5
near = np.where(near_outline, outline, depth > low + 0.4 * (high - low))
depth = np.where(high - low > EDGE, np.where(near, high, low), depth)
out = (np.vstack([depth, matte]) * 255).round().astype(np.uint8)
Image.fromarray(out).save(FILE, quality=88, method=6)
print(f"{FILE.stat().st_size} bytes")
