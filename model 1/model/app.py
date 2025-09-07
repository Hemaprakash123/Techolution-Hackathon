from flask import Flask, request, jsonify
from flask_cors import CORS
from pdf_service import save_pdf, extract_text_from_pdf
from gemini_service import analyze_text_with_gemini, parse_gemini_response

app = Flask(__name__)
CORS(app)

@app.route("/")
def index():
    return "PDF Project Analyzer API is running!"

@app.route("/analyze_pdf", methods=["POST"])
def analyze_pdf():
    if "file" not in request.files:
        return jsonify({"error": "No file part"}), 400
    file = request.files["file"]
    if file.filename == "":
        return jsonify({"error": "No selected file"}), 400
    
    pdf_path = save_pdf(file)
    text = extract_text_from_pdf(pdf_path)
    
    response = analyze_text_with_gemini(text)
    project_data = parse_gemini_response(response)
    
    if project_data is None:
        return jsonify({"error": "Failed to parse Gemini response"}), 500
    
    return jsonify(project_data)

if __name__ == "__main__":
    app.run(debug=True, port=5005)