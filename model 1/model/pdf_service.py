import os
from PyPDF2 import PdfReader

UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

def save_pdf(file):
    path = os.path.join(UPLOAD_FOLDER, file.filename)
    file.save(path)
    return path

def extract_text_from_pdf(pdf_path):
    text = ""
    with open(pdf_path, "rb") as f:
        reader = PdfReader(f)
        for page in reader.pages:
            text += page.extract_text() + "\n"
    return text