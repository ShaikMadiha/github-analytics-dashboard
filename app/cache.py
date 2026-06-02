import time

cache = {}

CACHE_TIME = 60  # seconds


def get_cache(key):
    if key in cache:
        data, timestamp = cache[key]

        if time.time() - timestamp < CACHE_TIME:
            return data

    return None


def set_cache(key, value):
    cache[key] = (value, time.time())