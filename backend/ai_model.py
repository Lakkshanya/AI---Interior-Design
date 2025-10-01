import os
from PIL import Image
from rembg import remove
from io import BytesIO

SUGGESTIONS_FOLDER = os.path.join(os.getcwd(), 'backend', 'suggestions')

def get_suggestions(image_path, theme, furniture):
    theme = theme.lower()

    # New positions
    positions = ["left", "right", "center", "corner left", "corner right"]

    # Theme-specific furniture
    theme_customizations = {
        "modern": [
            {"idea": "Glass Table", "colors": ["Transparent", "Black", "Chrome"]},
            {"idea": "LED Lamp", "colors": ["White", "Neon Blue", "Silver"]},
            {"idea": "Minimal Sofa", "colors": ["Grey", "White", "Beige"]}
        ],
        "industrial": [
            {"idea": "Concrete Table", "colors": ["Grey", "Ash", "Charcoal"]},
            {"idea": "Rustic Lamp", "colors": ["Bronze", "Iron", "Rust"]},
            {"idea": "Steel Bookshelf", "colors": ["Black", "Steel", "Dark Grey"]}
        ],
        "traditional": [
            {"idea": "Antique Lamp", "colors": ["Gold", "Bronze", "Brass"]},
            {"idea": "Classic Painting", "colors": ["Oil Tones", "Muted", "Rich Hues"]},
            {"idea": "Wooden Chair", "colors": ["Mahogany", "Oak", "Walnut"]}
        ],
        "minimalistic": [
            {"idea": "Slim Table", "colors": ["White", "Pine", "Ash"]},
            {"idea": "Neutral Sofa", "colors": ["Cream", "Light Grey", "Taupe"]},
            {"idea": "Plain Rug", "colors": ["Beige", "Ivory", "Dusty Pink"]}
        ]
    }

    suggestions = []
    if theme in theme_customizations:
        for item in theme_customizations[theme]:
            for color in item["colors"]:
                for pos in positions:
                    suggestions.append({
                        "idea": item["idea"],
                        "color": color,
                        "position": pos
                    })

    # If user asked for specific furniture, filter
    if furniture:
        suggestions = [s for s in suggestions if s["idea"].lower() == furniture.lower()]

    return suggestions


def generate_image(background_path, idea, color, position):
    # Open the background image (supporting JPEG, JPG, and PNG)
    background = Image.open(background_path).convert("RGBA")
    bg_width, bg_height = background.size

    # Normalize position name
    position_formatted = position.lower().strip().replace("_", " ")

    # Construct filename
    suggestion_image_name = f"{color.lower()}_{idea.lower()}_{position_formatted}.jpg"
    suggestion_image_path = os.path.join(SUGGESTIONS_FOLDER, suggestion_image_name)

    if not os.path.exists(suggestion_image_path):
        raise FileNotFoundError(f"Suggestion image not found: {suggestion_image_path}")

    # Remove background from suggestion image (supporting various formats)
    with open(suggestion_image_path, "rb") as f:
        input_bytes = f.read()
        output_bytes = remove(input_bytes)

    suggestion = Image.open(BytesIO(output_bytes)).convert("RGBA")

    # Resize suggestion to fit nicely
    new_width = int(bg_width * 0.65)
    new_height = int(new_width * suggestion.height / suggestion.width)
    suggestion = suggestion.resize((new_width, new_height), Image.Resampling.LANCZOS)

    # Floor placement
    floor_y = int(bg_height * 0.85)
    positions = {
        "left": (10, floor_y - new_height),
        "right": (bg_width - new_width - 10, floor_y - new_height),
        "center": ((bg_width - new_width) // 2, floor_y - new_height),
        "corner left": (10, bg_height - new_height - 10),
        "corner right": (bg_width - new_width - 10, bg_height - new_height - 10)
    }

    paste_position = positions.get(position_formatted, (10, floor_y - new_height))

    # Paste the transparent suggestion onto background
    background.paste(suggestion, paste_position, suggestion)

    # Save the final image with transparent background (PNG)
    output_path = background_path.replace("uploads", "outputs")
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    background.save(output_path, format="PNG")

    return output_path