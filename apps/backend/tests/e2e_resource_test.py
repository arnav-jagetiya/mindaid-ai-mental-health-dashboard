import urllib.request
import urllib.parse
import json
import sys

BASE_URL = "http://localhost:8000/api/v1"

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
    except Exception as e:
        return 500, str(e)

# 1. Fetch categories
status, res = req("GET", f"{BASE_URL}/resources/categories")
if status != 200:
    print(f"Categories failed: {status} {res}")
    sys.exit(1)

categories = res.get("data", [])
print(f"Categories found: {len(categories)}")

# 2. Fetch resources list
status, res = req("GET", f"{BASE_URL}/resources?limit=5")
if status != 200:
    print(f"Resources list failed: {status} {res}")
    sys.exit(1)

resources = res.get("data", {}).get("items", [])
print(f"Total resources found: {res.get('data', {}).get('total_count', 0)}")
if len(resources) > 0:
    print(f"First resource: {resources[0]['title']} ({resources[0]['content_type']})")
    
    # 3. Fetch single resource by slug
    slug = resources[0]['slug']
    status, res = req("GET", f"{BASE_URL}/resources/{slug}")
    if status == 200:
        print(f"Successfully fetched single resource by slug: {slug}")
    else:
        print(f"Failed to fetch resource by slug: {status} {res}")
        sys.exit(1)
else:
    print("No resources seeded in database.")

print("E2E Resource API test successful!")
