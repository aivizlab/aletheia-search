from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import requests
from dotenv import load_dotenv
from functools import wraps
from werkzeug.security import check_password_hash
import pyotp
import qrcode
import io
import base64

load_dotenv()

app = Flask(__name__)
CORS(app, origins=[os.getenv('FRONTEND_URL')], supports_credentials=True)

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
SEARXNG_URL = os.getenv("SEARXNG_URL")

HEADERS = {
    "Authorization": f"Bearer {GROQ_API_KEY}",
    "Content-Type": "application/json"
}

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
MODEL = "llama-3.3-70b-versatile"

def generate_totp_secret():
    return pyotp.random_base32()

def generate_qr_code(secret, username):
    totp = pyotp.TOTP(secret)
    provisioning_uri = totp.provisioning_uri(username, issuer_name="Research Portal")
    
    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(provisioning_uri)
    qr.make(fit=True)
    
    img_buffer = io.BytesIO()
    qr.make_image(fill_color="black", back_color="white").save(img_buffer, format='PNG')
    img_str = base64.b64encode(img_buffer.getvalue()).decode()
    
    return img_str

@app.route("/api/setup-mfa", methods=["POST"])
def setup_mfa():
    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "No data provided"}), 400
            
        username = data.get("username")
        if not username:
            return jsonify({"error": "Username is required"}), 400
            
        secret = generate_totp_secret()
        qr_code = generate_qr_code(secret, username)
        
        return jsonify({
            "secret": secret,
            "qr_code": qr_code,
            "setup_instructions": [
                "1. Install Google Authenticator or any TOTP-compatible app",
                "2. Scan the QR code or manually enter the secret key",
                "3. Enter the 6-digit code to verify setup"
            ]
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/verify-mfa", methods=["POST"])
def verify_mfa():
    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "No data provided"}), 400
            
        token = data.get("token")
        secret = data.get("secret")
        
        if not token or not secret:
            return jsonify({"error": "Token and secret are required"}), 400
            
        totp = pyotp.TOTP(secret)
        is_valid = totp.verify(token)
        
        return jsonify({"valid": is_valid})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

def require_mfa(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        mfa_token = request.headers.get('X-MFA-Token')
        if not mfa_token:
            return jsonify({"error": "MFA token is required"}), 401
            
        try:
            totp = pyotp.TOTP(mfa_token)
            if not totp.verify(mfa_token):
                return jsonify({"error": "Invalid MFA token"}), 401
        except Exception:
            return jsonify({"error": "Invalid MFA token format"}), 401
            
        return f(*args, **kwargs)
    return decorated

def search_web(query, num_results=5):
    params = {
        "q": query,
        "format": "json",
        "engines": "google,duckduckgo,bing,wikipedia",
        "results": num_results
    }
    
    try:
        response = requests.get(f"{SEARXNG_URL}/search", params=params)
        if not response.ok:
            print(f"Search failed: {response.status_code}")
            return []
            
        data = response.json()
        results = []
        
        for item in data.get("results", []):
            title = item.get("title")
            url = item.get("url")
            snippet = item.get("content", "")
            results.append(f"{title}\n{snippet}\nSource: {url}")
        
        return results
    except Exception as e:
        print(f"Search error: {e}")
        return []

def build_prompt(context_docs, question):
    sources = "\n\n".join(context_docs)
    return f"""You are a helpful research assistant. Using the following web search snippets, answer the question as accurately and concisely as possible. Cite sources using "Source: URL" format.

Sources:
{sources}

Question: {question}

Answer:"""

def generate_answer_groq(messages):
    try:
        payload = {
            "model": MODEL,
            "messages": messages,
            "temperature": 0.5
        }
        response = requests.post(GROQ_URL, headers=HEADERS, json=payload)
        response.raise_for_status()
        return response.json()["choices"][0]["message"]["content"]
    except Exception as e:
        print(f"GROQ API error: {e}")
        raise

@app.route("/api/chat", methods=["POST"])
@require_mfa
def chat():
    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "No data provided"}), 400
            
        query = data.get("query")
        if not query:
            return jsonify({"error": "Query is required"}), 400
            
        messages = data.get("messages", [])

        # Web search for the query
        docs = search_web(query)
        if not docs:
            return jsonify({"error": "No search results found"}), 404
            
        prompt = build_prompt(docs, query)

        # Add system and user messages
        conversation = [
            {"role": "system", "content": "You are a helpful research assistant that cites sources."},
            *messages,
            {"role": "user", "content": prompt}
        ]

        # Generate answer
        answer = generate_answer_groq(conversation)
        return jsonify({"answer": answer})
        
    except Exception as e:
        print(f"Chat error: {e}")
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    port = int(os.getenv("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=True)