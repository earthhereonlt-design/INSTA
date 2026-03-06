import os
import json
import requests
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

# ScraperAPI Config
SCRAPER_API_KEY = os.environ.get("SCRAPER_API_KEY", "cd3bdcff939e0251440edcc4b68c853d")

def fetch_with_scraperapi(username):
    """Fetch Instagram data using ScraperAPI to bypass blocks."""
    try:
        # Instagram JSON endpoint
        url = f"https://www.instagram.com/{username}/?__a=1&__d=dis"
        payload = {'api_key': SCRAPER_API_KEY, 'url': url}
        print(f"Attempting ScraperAPI for {username}...")
        r = requests.get('https://api.scraperapi.com/', params=payload, timeout=30)
        
        if r.status_code == 200:
            data = r.json()
            user_data = data.get('graphql', {}).get('user', {})
            if not user_data:
                # Some versions of the API return different structures
                user_data = data.get('data', {}).get('user', {})
            
            if user_data:
                return {
                    "username": user_data.get("username"),
                    "followers": user_data.get("edge_followed_by", {}).get("count", 0),
                    "following": user_data.get("edge_follow", {}).get("count", 0),
                    "posts": user_data.get("edge_owner_to_timeline_media", {}).get("count", 0),
                    "full_name": user_data.get("full_name"),
                    "profile_pic_url": user_data.get("profile_pic_url_hd") or user_data.get("profile_pic_url"),
                    "is_private": user_data.get("is_private")
                }
        return None
    except Exception as e:
        print(f"ScraperAPI Error for {username}: {e}")
        return None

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
    # Use 'source=scraper' for ScraperAPI
    # Use default (instaloader) for specific user searches
    source = request.args.get('source', 'instaloader')
    
    if source == 'ai':
        data = fetch_with_gemini(username)
        if data:
            return jsonify(data)
            
    if source == 'scraper':
        data = fetch_with_scraperapi(username)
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
        
        # Fallback 1: ScraperAPI
        data = fetch_with_scraperapi(username)
        if data:
            data["warning"] = "Instaloader blocked. Used ScraperAPI fallback."
            return jsonify(data)
            
        # Fallback 2: Gemini AI
        data = fetch_with_gemini(username)
        if data:
            data["warning"] = "Scraping methods blocked. Used AI Search fallback."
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
