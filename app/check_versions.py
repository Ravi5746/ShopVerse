import urllib.request
import json
import sys

packages = [
    'fastapi', 'uvicorn', 'python-dotenv', 'pydantic', 'pydantic-settings',
    'langchain-groq', 'langchain-core', 'sentence-transformers',
    'qdrant-client', 'langchain-qdrant', 'httpx'
]

results = []
for p in packages:
    try:
        url = f'https://pypi.org/pypi/{p}/json'
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req) as response:
            data = json.loads(response.read().decode())
            version = data['info']['version']
            results.append(f"{p}=={version}")
    except Exception as e:
        results.append(f"# Failed to fetch {p}: {e}")

print("\n".join(results))
