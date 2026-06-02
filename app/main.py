
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.github_service import (
    get_repository,
    get_contributors,
    get_languages,
    get_commit_activity
)
from app.analytics import calculate_health_score, generate_insights

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)
@app.get("/")
def home():
    return {"status": "running"}

@app.get("/repo/{repo_name:path}")
def repo(repo_name):

    data = get_repository(repo_name)

    print("REPO NAME =", repo_name)
    print("DATA =", data)
    if data is None:
        return {"error":"not found"}

    contributors = get_contributors(repo_name)
    top_contributors = [
    {
        "name": c["login"],
        "contributions": c["contributions"]
    }
    for c in contributors[:5]
]
    languages = get_languages(repo_name)
    commit_activity = get_commit_activity(repo_name)

    stars = data["stargazers_count"]
    forks = data["forks_count"]
    issues = data["open_issues_count"]

    return {
        "stars": stars,
        "forks": forks,
        "watchers": data["watchers_count"],
        "issues": issues,
        "contributors": len(contributors),
        "top_contributors": top_contributors,
        "health_score": calculate_health_score(stars, forks, len(contributors), issues),
        "languages": languages,
        "commit_activity": commit_activity,
        "insights": generate_insights(stars, forks, issues, len(contributors)),
        "name": data["name"],
        "description": data["description"],
        "owner": data["owner"]["login"],
        "license": data["license"]["name"] if data["license"] else "No License",
        "created_at": data["created_at"],
        "updated_at": data["updated_at"],
    }