from pathlib import Path
from PIL import Image
for file in Path("src/assets/generated").glob("*.png"):
 Image.open(file).save(file.with_suffix(".webp"),"WEBP",lossless=True,method=6)
