import requests

import os

TOKEN = os.getenv("TOKEN")


HEADERS = {
    "Authorization": f"Bearer {TOKEN}",
    "Accept": "application/vnd.github+json"
}

GITHUB_API = "https://api.github.com/repos/"


def get_repository(repo_name):
    try:
        url = GITHUB_API + repo_name
        print("REQUEST:", url)

        res = requests.get(
            url,
            headers=HEADERS,
            timeout=10
        )

        print("STATUS:", res.status_code)

        if res.status_code != 200:
            print("RESPONSE:", res.text)
            return None

        return res.json()

    except Exception as e:
        print("Error fetching repo:", e)
        return None


def get_contributors(repo_name):
    try:
        res = requests.get(
            GITHUB_API + repo_name + "/contributors",
            headers=HEADERS,
            timeout=10
        )

        if res.status_code != 200:
            return []

        return res.json()

    except Exception:
        return []


def get_languages(repo_name):
    try:
        res = requests.get(
            GITHUB_API + repo_name + "/languages",
            headers=HEADERS,
            timeout=10
        )

        if res.status_code != 200:
            return {}

        return res.json()

    except Exception:
        return {}
def get_commit_activity(repo_name):

    try:
        res = requests.get(
            GITHUB_API + repo_name + "/stats/commit_activity",
            timeout=10
        )

        if res.status_code != 200:
            return []

        return res.json()

    except:
        return []