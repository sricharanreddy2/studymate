from flask import Flask, request, jsonify
from flask_cors import CORS
import PyPDF2
import openai

# --- Set your OpenAI API key ---
openai.api_key = "YOUR_OPENAI_API_KEY"

app = Flask(__name__)
CORS(app)  # Allow frontend to call this API

# --- Function to extract text from PDF ---
def extract_text_from_pdf(pdf_file):
    reader = PyPDF2.PdfReader(pdf_file)
    text = ""
    for page in reader.pages:
        text += page.extract_text() + "\n"
    return text

# --- API endpoint for asking questions ---
@app.route("/api/ask", methods=["POST"])
def ask():
    pdf = request.files.get("pdf")
    question = request.form.get("question")
    
    if not pdf or not question:
        return jsonify({"error": "PDF or question missing"}), 400
    
    # Extract PDF text
    pdf_text = extract_text_from_pdf(pdf)
    
    # Create prompt for OpenAI
    prompt = f"Answer the question based on the following PDF content:\n\n{pdf_text}\n\nQuestion: {question}"
    
    # Call OpenAI API
    response = openai.Completion.create(
        engine="text-davinci-003",
        prompt=prompt,
        max_tokens=200
    )
    
    answer = response.choices[0].text.strip()
    
    return jsonify({"answer": answer})

if __name__ == "__main__":
    app.run(debug=True)
