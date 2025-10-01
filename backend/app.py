from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from ai_model import get_suggestions, generate_image
from utils import get_image_dimensions
import os

app = Flask(__name__)
CORS(app)
UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

@app.route('/api/design', methods=['POST'])
def process_design():
    file = request.files['image']
    theme = request.form.get('theme', 'Modern')
    furniture = request.form.get('furniture', '')
    dimensions = request.form.get('dimensions', '')

    filepath = os.path.join(UPLOAD_FOLDER, file.filename)
    file.save(filepath)

    if not dimensions:
        dimensions = get_image_dimensions(filepath)

    suggestions = get_suggestions(filepath, theme, furniture)

    return jsonify({
        "dimensions": dimensions,
        "suggestions": suggestions
    })

@app.route('/api/generate', methods=['POST'])
def generate_result():
    data = request.get_json()
    image_path = os.path.join(UPLOAD_FOLDER, data['imageName'])
    idea = data['idea']
    color = data['color']
    position = data['position']

    output_image_path = generate_image(image_path, idea, color, position)
    return send_file(output_image_path, mimetype='image/png')

if __name__ == '__main__':
    app.run(debug=True)
