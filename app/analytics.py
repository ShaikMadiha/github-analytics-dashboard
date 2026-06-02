def calculate_health_score(stars, forks, contributors, issues): 
    score = 0 
    score += min(stars / 1000 * 40, 40) 
    score += min(forks / 500 * 20, 20) 
    score += min(contributors * 2, 20) 
    
    if issues < 50: 
        score += 20 
    elif issues < 200: 
        score += 10 
    return round(score) 
def generate_insights(stars, forks, issues, contributors_count): 
    insights = [] 
    if stars > 1000: insights.append("⭐ Popular repository") 
    if forks > 500: insights.append("🍴 Highly forked project") 
    if contributors_count > 10: insights.append("👨‍💻 Active contributor community") 
    if issues > 100: insights.append("🐛 Large number of open issues") 
    if not insights: insights.append("📊 Repository has moderate activity") 
    return insights