// Initialize data in localStorage
let candidates = JSON.parse(localStorage.getItem('scc_candidates')) || [];
let jobs = JSON.parse(localStorage.getItem('scc_jobs')) || [];
let notifications = JSON.parse(localStorage.getItem('scc_notifications')) || [];

// Sample default jobs if empty
if (jobs.length === 0) {
    jobs = [
        {
            id: 1,
            title: "Data Analyst",
            company: "Tech Solutions Inc.",
            skills: ["Python", "SQL", "Excel", "Power BI"],
            location: "Bangalore",
            experience: "Fresher"
        },
        {
            id: 2,
            title: "Business Analyst",
            company: "Global Corp",
            skills: ["Excel", "SQL", "Tableau"],
            location: "Mumbai",
            experience: "Beginner"
        },
        {
            id: 3,
            title: "Data Scientist",
            company: "AI Innovations",
            skills: ["Python", "Machine Learning", "SQL", "Statistics"],
            location: "Remote",
            experience: "Intermediate"
        },
        {
            id: 4,
            title: "Reporting Analyst",
            company: "Finance Hub",
            skills: ["Excel", "Power BI", "SQL"],
            location: "Delhi",
            experience: "Fresher"
        }
    ];
    localStorage.setItem('scc_jobs', JSON.stringify(jobs));
}

// Helper Functions
function saveData() {
    localStorage.setItem('scc_candidates', JSON.stringify(candidates));
    localStorage.setItem('scc_jobs', JSON.stringify(jobs));
    localStorage.setItem('scc_notifications', JSON.stringify(notifications));
}

function addNotification(message, candidateId, jobTitle) {
    const notification = {
        id: Date.now(),
        message: message,
        candidateId: candidateId,
        jobTitle: jobTitle,
        timestamp: new Date().toLocaleString(),
        read: false
    };
    notifications.unshift(notification);
    if (notifications.length > 20) notifications.pop();
    saveData();
    renderNotifications();
}

// Calculate match score between candidate and job
function calculateMatchScore(candidate, job) {
    let score = 0;
    let matchedSkills = [];
    
    const candidateSkills = candidate.skills.map(s => s.toLowerCase());
    const jobSkills = job.skills.map(s => s.toLowerCase());
    
    jobSkills.forEach(jobSkill => {
        if (candidateSkills.some(cs => cs.includes(jobSkill) || jobSkill.includes(cs))) {
            matchedSkills.push(jobSkill);
            score += 20;
        }
    });
    
    score = Math.min(score, 100);
    
    if (candidate.location.toLowerCase() === job.location.toLowerCase() && job.location !== "Remote") {
        score += 10;
    }
    
    if (candidate.experience === job.experience) {
        score += 15;
    } else if (candidate.experience === "Fresher" && job.experience === "Beginner") {
        score += 5;
    }
    
    return { score: Math.min(score, 100), matchedSkills };
}

// Get match results for a candidate
function getMatchesForCandidate(candidateId) {
    const candidate = candidates.find(c => c.id == candidateId);
    if (!candidate) return [];
    
    const matches = jobs.map(job => {
        const { score, matchedSkills } = calculateMatchScore(candidate, job);
        return { job, score, matchedSkills };
    }).filter(m => m.score > 0).sort((a, b) => b.score - a.score);
    
    return matches;
}

// Render functions
function renderDashboard() {
    document.getElementById('totalCandidates').textContent = candidates.length;
    document.getElementById('totalJobs').textContent = jobs.length;
    
    let totalScore = 0;
    let matchCount = 0;
    candidates.forEach(candidate => {
        const matches = getMatchesForCandidate(candidate.id);
        if (matches.length > 0) {
            totalScore += matches[0].score;
            matchCount++;
        }
    });
    const avgMatch = matchCount > 0 ? Math.round(totalScore / matchCount) : 0;
    document.getElementById('avgMatch').textContent = avgMatch + '%';
    document.getElementById('totalAlerts').textContent = notifications.length;
    
    // Update candidate select dropdown
    const select = document.getElementById('matchCandidateSelect');
    if (select) {
        select.innerHTML = '<option value="">-- Select a candidate --</option>' +
            candidates.map(c => `<option value="${c.id}">${c.fullName} (${c.skills.slice(0, 3).join(', ')})</option>`).join('');
    }
}

function renderSkillAnalysis() {
    const container = document.getElementById('skillAnalysis');
    if (candidates.length === 0) {
        container.innerHTML = '<p>No candidates registered yet.</p>';
        return;
    }
    
    const allSkills = {};
    candidates.forEach(c => {
        c.skills.forEach(skill => {
            allSkills[skill] = (allSkills[skill] || 0) + 1;
        });
    });
    
    const topSkills = Object.entries(allSkills).sort((a, b) => b[1] - a[1]).slice(0, 6);
    
    container.innerHTML = `
        <div class="skill-stats">
            <p><strong>Most In-Demand Skills:</strong></p>
            <div>
                ${topSkills.map(([skill, count]) => `<span class="skill-tag">${skill} (${count} candidates)</span>`).join('')}
            </div>
        </div>
    `;
}

function renderApplicationTracking() {
    const container = document.getElementById('applicationTracking');
    if (candidates.length === 0) {
        container.innerHTML = '<p>No applications yet. Register candidates to see tracking.</p>';
        return;
    }
    
    let html = '<div class="candidate-list">';
    candidates.forEach(candidate => {
        const matches = getMatchesForCandidate(candidate.id);
        const topMatches = matches.slice(0, 3);
        html += `
            <div class="candidate-track-item">
                <strong>${candidate.fullName}</strong> - ${candidate.location}
                <div style="font-size: 0.85rem; color: #666;">Top Matches: 
                    ${topMatches.map(m => `${m.job.title} (${m.score}%)`).join(', ') || 'No matches yet'}
                </div>
            </div>
            <hr>
        `;
    });
    html += '</div>';
    container.innerHTML = html;
}

function renderMatchResults() {
    const select = document.getElementById('matchCandidateSelect');
    const candidateId = select.value;
    const container = document.getElementById('matchResults');
    
    if (!candidateId) {
        container.innerHTML = '<p>Please select a candidate to see job matches.</p>';
        return;
    }
    
    const matches = getMatchesForCandidate(candidateId);
    const candidate = candidates.find(c => c.id == candidateId);
    
    if (matches.length === 0) {
        container.innerHTML = '<p>No matching jobs found for this candidate.</p>';
        return;
    }
    
    container.innerHTML = `
        <h3>Job Matches for ${candidate.fullName}</h3>
        ${matches.map(m => `
            <div class="match-card">
                <h4>${m.job.title} at ${m.job.company}</h4>
                <p><strong>Location:</strong> ${m.job.location} | <strong>Experience:</strong> ${m.job.experience}</p>
                <p><strong>Required Skills:</strong> ${m.job.skills.join(', ')}</p>
                <p><strong>Matched Skills:</strong> ${m.matchedSkills.join(', ') || 'None'}</p>
                <div class="match-score">Match Score: ${m.score}%</div>
                <button class="btn-primary" style="margin-top: 10px; padding: 8px 20px; width: auto;" onclick="sendTestNotification(${candidate.id}, '${m.job.title}')">
                    <i class="fas fa-bell"></i> Send Alert
                </button>
            </div>
        `).join('')}
    `;
}

function sendTestNotification(candidateId, jobTitle) {
    const candidate = candidates.find(c => c.id == candidateId);
    if (candidate) {
        addNotification(`📢 New Job Opportunity: ${jobTitle} - Your profile matches ${Math.floor(Math.random() * 30 + 70)}%!`, candidateId, jobTitle);
        alert(`Notification sent to ${candidate.fullName} about ${jobTitle} position!`);
    }
}

function renderNotifications() {
    const container = document.getElementById('notificationsList');
    if (!container) return;
    
    if (notifications.length === 0) {
        container.innerHTML = '<p>No notifications sent yet.</p>';
        return;
    }
    
    container.innerHTML = notifications.slice(0, 10).map(n => `
        <div class="notification-item">
            <strong>${n.message}</strong><br>
            <small>${n.timestamp}</small>
        </div>
    `).join('');
}

function renderSearchResults() {
    const skillQuery = document.getElementById('searchSkills')?.value.toLowerCase() || '';
    const locationQuery = document.getElementById('searchLocation')?.value.toLowerCase() || '';
    const expQuery = document.getElementById('searchExperience')?.value || '';
    
    let filtered = [...candidates];
    
    if (skillQuery) {
        filtered = filtered.filter(c => c.skills.some(s => s.toLowerCase().includes(skillQuery)));
    }
    if (locationQuery) {
        filtered = filtered.filter(c => c.location.toLowerCase().includes(locationQuery));
    }
    if (expQuery) {
        filtered = filtered.filter(c => c.experience === expQuery);
    }
    
    const container = document.getElementById('searchResults');
    if (filtered.length === 0) {
        container.innerHTML = '<p>No candidates found matching the criteria.</p>';
        return;
    }
    
    container.innerHTML = filtered.map(c => `
        <div class="search-result-card">
            <strong>${c.fullName}</strong> - ${c.location}<br>
            <strong>Skills:</strong> ${c.skills.join(', ')}<br>
            <strong>Experience:</strong> ${c.experience}<br>
            <strong>Degree:</strong> ${c.ugDegree}<br>
            <button class="btn-primary" style="margin-top: 8px; padding: 6px 15px; width: auto;" onclick="alert('Contact info: ${c.email} | ${c.mobile}')">
                <i class="fas fa-envelope"></i> Contact Candidate
            </button>
        </div>
    `).join('');
}

// Event Listeners
document.getElementById('registrationForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const skills = document.getElementById('skills').value.split(',').map(s => s.trim()).filter(s => s);
    
    const newCandidate = {
        id: Date.now(),
        fullName: document.getElementById('fullName').value,
        mobile: document.getElementById('mobile').value,
        email: document.getElementById('email').value,
        location: document.getElementById('location').value,
        ugDegree: document.getElementById('ugDegree').value,
        pgDegree: document.getElementById('pgDegree').value,
        college: document.getElementById('college').value,
        gradYear: document.getElementById('gradYear').value,
        skills: skills,
        prefRoles: document.getElementById('prefRoles').value.split(',').map(r => r.trim()),
        prefLocations: document.getElementById('prefLocations').value.split(',').map(l => l.trim()),
        experience: document.getElementById('experience').value
    };
    
    candidates.push(newCandidate);
    saveData();
    
    alert(`✅ Candidate ${newCandidate.fullName} registered successfully!\n\nWe found ${getMatchesForCandidate(newCandidate.id).length} matching jobs for you.`);
    
    e.target.reset();
    renderDashboard();
    renderSkillAnalysis();
    renderApplicationTracking();
    renderMatchResults();
});

document.getElementById('jobPostForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const jobSkills = document.getElementById('jobSkills').value.split(',').map(s => s.trim()).filter(s => s);
    
    const newJob = {
        id: Date.now(),
        title: document.getElementById('jobTitle').value,
        company: document.getElementById('company').value,
        skills: jobSkills,
        location: document.getElementById('jobLocation').value,
        experience: document.getElementById('jobExp').value
    };
    
    jobs.push(newJob);
    saveData();
    
    // Notify matching candidates
    candidates.forEach(candidate => {
        const { score } = calculateMatchScore(candidate, newJob);
        if (score >= 50) {
            addNotification(`🎯 New Job Match: ${newJob.title} at ${newJob.company} (${score}% match)`, candidate.id, newJob.title);
        }
    });
    
    alert(`✅ Job posted: ${newJob.title} at ${newJob.company}\n\n${candidates.filter(c => calculateMatchScore(c, newJob).score >= 50).length} candidates notified!`);
    
    e.target.reset();
    renderDashboard();
    renderMatchResults();
});

document.getElementById('searchBtn')?.addEventListener('click', renderSearchResults);

// Tab switching
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
        
        btn.classList.add('active');
        const tabId = btn.getAttribute('data-tab');
        document.getElementById(tabId).classList.add('active');
        
        if (tabId === 'dashboard') {
            renderDashboard();
            renderSkillAnalysis();
            renderApplicationTracking();
        } else if (tabId === 'recruiter') {
            renderNotifications();
        } else if (tabId === 'jobs') {
            renderMatchResults();
        }
    });
});

// Initial render
renderDashboard();
renderSkillAnalysis();
renderApplicationTracking();
renderNotifications();

// Auto-refresh match results when candidate selected
document.getElementById('matchCandidateSelect')?.addEventListener('change', renderMatchResults);

// Make functions global for HTML buttons
window.sendTestNotification = sendTestNotification;