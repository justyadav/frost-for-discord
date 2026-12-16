from pathlib import Path
from PIL import Image, ImageOps

# Source logo path (supports PNG, JPG, WEBP, etc.)
SOURCE_IMAGE = Path("logo.png")
OUTPUT_DIR = Path("icons")
SIZES = [16, 32, 48, 128]


def generate_extension_icons(source_path: Path, output_dir: Path, sizes: list[int]) -> None:
    if not source_path.exists():
        raise FileNotFoundError(f"Source image not found: {source_path.resolve()}")

    output_dir.mkdir(parents=True, exist_ok=True)

    with Image.open(source_path) as img:
        # Preserve transparency (RGBA)
        rgba_img = img.convert("RGBA")

        for size in sizes:
            # Center-crops if slightly non-square, otherwise performs a clean Lanczos downscale
            resized = ImageOps.fit(
                rgba_img,
                (size, size),
                method=Image.Resampling.LANCZOS,
            )
            out_file = output_dir / f"icon{size}.png"
            resized.save(out_file, format="PNG", optimize=True)
            print(f"Created {out_file} ({size}x{size})")


if __name__ == "__main__":
    generate_extension_icons(SOURCE_IMAGE, OUTPUT_DIR, SIZES)