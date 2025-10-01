from PIL import Image

def get_image_dimensions(image_path):
    with Image.open(image_path) as img:
        return f"{img.width}x{img.height}"
