let lastData = null;
let lastCompare = null;
let history = [];

/* ===================== SAFE FETCH ===================== */
async function safeFetch(url){
    try {
        const res = await fetch(url);

        if(!res.ok){
            throw new Error("Network error");
        }

        const data = await res.json();

        if(data.error){
            throw new Error(data.error);
        }

        return data;

    } catch (err){
        console.error("Fetch failed:", err);
        alert(err.message);
        return null;
    }
}

/* ===================== THEME TOGGLE ===================== */
document.getElementById("themeToggle").onclick = () => {
    document.body.classList.toggle("dark");
};

/* ===================== CLEAR INPUTS ===================== */
document.querySelectorAll(".clear").forEach(btn => {
    btn.onclick = () => {
        document.getElementById(btn.dataset.target).value = "";
    };
});

/* ===================== ANALYZE ===================== */
document.getElementById("searchBtn").onclick = async () => {

    const repo = document.getElementById("repoInput").value.trim();

    if(!repo.includes("/")) return alert("use owner/repo");

    dashboard.innerHTML = `<p class="cards">⚡ Loading...</p>`;

    const data = await safeFetch(`http://127.0.0.1:8000/repo/${repo}`);

    if(!data){
        dashboard.innerHTML = `<p class="cards">❌ Failed to load repo</p>`;
        return;
    }

    lastData = data;
    history.push({type:"analyze", data});

    renderAnalyze(data);
};

/* ===================== RENDER ANALYZE ===================== */
function renderAnalyze(data){

    const repoAge = Math.floor(
        (Date.now() - new Date(data.created_at)) / (1000 * 60 * 60 * 24 * 365)
    );

    dashboard.innerHTML = `
    <button class="back-btn" onclick="goBack()">← Back</button>

    <h2>${data.name}</h2>

    <div class="stats-grid">
     <div class="card">⭐<br><span>Stars</span><br><b>${data.stars ?? 0}</b>
     </div> <div class="card">🍴<br><span>Forks</span><br><b>${data.forks ?? 0}</b></div>
     <div class="card">👀<br><span>Watchers</span><br><b>${data.watchers ?? 0}</b></div> 
     <div class="card">🐛<br><span>Issues</span><br><b>${data.issues ?? 0}</b></div> 
     <div class="card">👨‍💻<br><span>Contributors</span><br><b>${data.contributors ?? 0}</b></div> 
     <div class="card">💪<br><span>Health</span><br><b>${data.health_score ?? 0}</b></div> 
     <div class="card"> 📅<br> <span>Repo Age</span><br> <b>${repoAge} Years</b> </div> 
     <div class="card"> <p><b>Owner:</b> ${data.owner}</p> <p><b>License:</b> ${data.license}</p> <p><b>Created:</b> ${new Date(data.created_at).toLocaleDateString()}</p> <p><b>Updated:</b> ${new Date(data.updated_at).toLocaleDateString()}</p></div> </div>
    <div class="charts-row">
        <div class="chart-box">
            <h3>Languages</h3>
            <div id="chart"></div>
        </div>

        <div class="chart-box">
            <h3>Commit Activity</h3>
            <div id="commitChart"></div>
        </div>
    </div>
    `;

    /* ===================== LANGUAGE CHART FIX ===================== */
    const lang = data.languages || {};
    const labels = Object.keys(lang);
    const values = Object.values(lang);

    if(labels.length > 0){
        Plotly.newPlot("chart", [{
            labels,
            values,
            type: "pie"
        }]);
    } else {
        document.getElementById("chart").innerHTML = "<p>No language data</p>";
    }

    /* ===================== COMMIT CHART FIX ===================== */
    const commits = data.commit_activity || [];

    if(commits.length > 0){
        Plotly.newPlot("commitChart", [{
            x: commits.map((_, i) => "W" + (i + 1)),
            y: commits.map(w => w.total),
            type: "bar"
        }]);
    } else {
        document.getElementById("commitChart").innerHTML = "<p>No commit data</p>";
    }

    /* ===================== CONTRIBUTORS FIX ===================== */
    dashboard.innerHTML += `
    <div class="card-contri card" style="width:70%;">
        <h2>Top Contributors</h2>
        <table>
            <tr>
                <th>User</th>
                <th>Contributions</th>
            </tr>
            ${(data.top_contributors || []).map(c => `
                <tr>
                    <td>${c.name}</td>
                    <td>${c.contributions}</td>
                </tr>
            `).join("")}
        </table>
    </div>
    `;
}

/* ===================== COMPARE ===================== */
document.getElementById("compareBtn").onclick = async () => {

    const r1 = document.getElementById("repo1").value.trim();
    const r2 = document.getElementById("repo2").value.trim();

    if(!r1 || !r2) return alert("enter both repos");

    dashboard.innerHTML = `<p class="cards">⚡ Comparing...</p>`;

    const [d1, d2] = await Promise.all([
        safeFetch(`http://127.0.0.1:8000/repo/${r1}`),
        safeFetch(`http://127.0.0.1:8000/repo/${r2}`)
    ]);

    if(!d1 || !d2){
        dashboard.innerHTML = `<p class="cards">❌ Compare failed</p>`;
        return;
    }

    history.push({type:"compare", d1, d2, r1, r2});

    renderCompare(d1, d2, r1, r2);
};

/* ===================== COMPARE UI ===================== */
function renderCompare(d1, d2, r1, r2){

    dashboard.innerHTML = `
    <button class="back-btn" onclick="goBack()">← Back</button>

    <div class="card-contri">
    <h2>Repo Comparison</h2>

    <table>
        <tr><th>Metric</th><th>${r1}</th><th>${r2}</th></tr>
        <tr><td>Stars</td><td>${d1.stars}</td><td>${d2.stars}</td></tr>
        <tr><td>Forks</td><td>${d1.forks}</td><td>${d2.forks}</td></tr>
        <tr><td>Watchers</td><td>${d1.watchers}</td><td>${d2.watchers}</td></tr>
        <tr><td>Issues</td><td>${d1.issues}</td><td>${d2.issues}</td></tr>
        <tr><td>Contributors</td><td>${d1.contributors}</td><td>${d2.contributors}</td></tr>
        <tr><td>Health</td><td>${d1.health_score ?? 0}</td><td>${d2.health_score ?? 0}</td></tr> 
        <tr> <td>Insights</td> <td>${(d1.insights || []).join("<br>")}</td> <td>${(d2.insights || []).join("<br>")}</td> </tr>
    </table>
    </div>
    `;
}

/* ===================== BACK ===================== */
function goBack(){
    history.pop();
    const prev = history[history.length - 1];

    if(!prev){
        dashboard.innerHTML = "";
        return;
    }

    if(prev.type === "analyze") renderAnalyze(prev.data);
    if(prev.type === "compare") renderCompare(prev.d1, prev.d2, prev.r1, prev.r2);
}