import os
import json
from flask import Flask, jsonify, send_from_directory, request
from flask_cors import CORS
from google import genai
from google.genai import types
import instaloader

# Set the path to the React build folder (dist)
dist_path = os.path.join(os.getcwd(), 'dist')

app = Flask(__name__, static_folder=dist_path, static_url_path='/')
CORS(app)

# Initialize Gemini Client
client = genai.Client(api_key=os.environ.get("GEMINI_API_KEY"))

# Initialize Instaloader
L = instaloader.Instaloader()
# Note: To access private accounts, you MUST load a session here:
# L.load_session_from_file("your_username")

def fetch_with_gemini(username):
    """Fallback to AI Search if Instaloader is blocked or for fast landing page data."""
    try:
        response = client.models.generate_content(
            model="gemini-2.0-flash",
            contents=f"Find the current Instagram profile statistics for the user '{username}'. I need followers, following, posts, full name, and profile pic URL.",
            config=types.GenerateContentConfig(
                tools=[types.Tool(google_search=types.GoogleSearch())],
                response_mime_type="application/json",
                response_schema={
                    "type": "OBJECT",
                    "properties": {
                        "username": {"type": "STRING"},
                        "followers": {"type": "NUMBER"},
                        "following": {"type": "NUMBER"},
                        "posts": {"type": "NUMBER"},
                        "full_name": {"type": "STRING"},
                        "profile_pic_url": {"type": "STRING"},
                    },
                    "required": ["username", "followers", "following", "posts", "full_name"],
                },
            ),
        )
        data = json.loads(response.text)
        if not data.get("profile_pic_url"):
            data["profile_pic_url"] = f"https://picsum.photos/seed/{username}/200/200"
        return data
    except Exception as e:
        print(f"Gemini Error for {username}: {e}")
        return None

# 1. API Endpoint for Instagram Data
@app.route('/api/instagram/<username>')
def get_instagram_user(username):
    # Use 'source=ai' for fast landing page data (initial city)
    # Use default (instaloader) for specific user searches (supports public/private if session exists)
    source = request.args.get('source', 'instaloader')
    
    if source == 'ai':
        data = fetch_with_gemini(username)
        if data:
            return jsonify(data)
    
    # Default: Try Instaloader (Scraping)
    try:
        print(f"Attempting Instaloader for {username}...")
        profile = instaloader.Profile.from_username(L.context, username)
        
        return jsonify({
            "username": profile.username,
            "followers": profile.followers,
            "following": profile.followees,
            "posts": profile.mediacount,
            "full_name": profile.full_name,
            "profile_pic_url": profile.profile_pic_url,
            "is_private": profile.is_private
        })
    except Exception as e:
        print(f"Instaloader Error for {username}: {e}")
        # Fallback to Gemini if Instaloader fails (common on cloud IPs)
        data = fetch_with_gemini(username)
        if data:
            data["warning"] = "Instaloader blocked. Used AI Search fallback."
            return jsonify(data)
            
        # Final Fallback: Mock Data
        return jsonify({
            "username": username,
            "followers": 1234567,
            "following": 456,
            "posts": 89,
            "full_name": f"{username} (Mock)",
            "profile_pic_url": f"https://picsum.photos/seed/{username}/200/200",
            "warning": "All search methods failed. Using mock data."
        })

# 2. Serve the React Frontend
@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve(path):
    if path != "" and os.path.exists(os.path.join(app.static_folder, path)):
        return send_from_directory(app.static_folder, path)
    else:
        return send_from_directory(app.static_folder, 'index.html')

if __name__ == "__main__":
    app.run(host='0.0.0.0', port=3000)
