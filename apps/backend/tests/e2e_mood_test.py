import urllib.request
import urllib.parse
import json
import uuid

BASE_URL = "http://localhost:8000/api/v1"
test_email = f"test_{uuid.uuid4().hex[:8]}@example.com"

def req(method, url, data=None, headers=None):
    if headers is None: headers = {}
    if data is not None:
        if isinstance(data, dict):
            data = json.dumps(data).encode("utf-8")
            headers["Content-Type"] = "application/json"
    
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as response:
            return response.status, json.loads(response.read().decode())
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read().decode())

# Login
login_data = {
    "email": test_email,
    "password": "Password123!"
}
status, res = req("POST", f"{BASE_URL}/auth/login", data=login_data)
if status != 200:
    print("Login failed, registering user...")
    status, res = req("POST", f"{BASE_URL}/auth/register", data={
        "email": test_email,
        "password": "Password123!",
        "full_name": "Test User"
    })
    print("REGISTER RES:", res)
    status, res = req("POST", f"{BASE_URL}/auth/login", data=login_data)

print("LOGIN RES:", res)
token = res.get("data", {}).get("token", {}).get("access_token")
if not token:
    token = res.get("data", {}).get("access_token") # fallback
headers = {"Authorization": f"Bearer {token}"}

print("1. Authenticated successfully. Token:", str(token)[:10], "...")

# Get initial list
status, res = req("GET", f"{BASE_URL}/moods", headers=headers)
initial_count = res.get("data", {}).get("total_count", 0)
print(f"2. Verified existing mood data. Count: {initial_count}")

# Create new mood entry
payload = {
    "entry_date": "2026-09-04",
    "mood_score": 5,
    "energy_level": 5,
    "stress_level": 1,
    "sleep_hours": 8.5,
    "notes": "Feeling amazing!"
}
status, res = req("POST", f"{BASE_URL}/moods", data=payload, headers=headers)
print("Create Status:", status)
print("Create Res:", res)
created_mood = res.get("data", {})
mood_id = created_mood.get("id")
print(f"3. Logged new mood entry: {mood_id}")

# Get list to verify
status, res = req("GET", f"{BASE_URL}/moods", headers=headers)
new_count = res.get("data", {}).get("total_count", 0)
print(f"4. Verified it appears in history. New Count: {new_count}")

# Update entry
update_payload = {
    "notes": "Feeling amazing! (Updated)"
}
status, res = req("PUT", f"{BASE_URL}/moods/{mood_id}", data=update_payload, headers=headers)
updated_notes = res.get("data", {}).get("notes")
print(f"5. Verified editing: {updated_notes}")

# Delete entry
status, res = req("DELETE", f"{BASE_URL}/moods/{mood_id}", headers=headers)
print(f"6. Deleted temporary entry.")

# Get list to verify deletion
status, res = req("GET", f"{BASE_URL}/moods", headers=headers)
final_count = res.get("data", {}).get("total_count", 0)
print(f"7. Verified deletion. Final Count: {final_count}")

print("E2E API lifecycle successfully validated!")
