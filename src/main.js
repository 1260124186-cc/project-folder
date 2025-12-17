import './styles.css';
import { Chart } from 'chart.js/auto';

class ScoreboardGenerator {
  constructor() {
    this.teams = [];
    this.matches = {};
    this.pointsConfig = { win: 3, draw: 1, loss: 0 };
    this.init();
  }

  init() {
    this.setupEventListeners();
  }

  setupEventListeners() {
    const addTeamBtn = document.getElementById('add-team-btn');
    const calculateBtn = document.getElementById('calculate-btn');
    
    if (addTeamBtn) {
      addTeamBtn.addEventListener('click', () => this.addTeam());
    }
    
    if (calculateBtn) {
      calculateBtn.addEventListener('click', () => this.calculateScores());
    }
  }

  addTeam() {
    const teamName = document.getElementById('team-name').value.trim();
    
    if (!teamName) {
      alert('请输入球队名称');
      return;
    }
    
    if (this.teams.includes(teamName)) {
      alert('该球队已存在');
      return;
    }
    
    this.teams.push(teamName);
    this.renderTeams();
    document.getElementById('team-name').value = '';
  }

  renderTeams() {
    const teamsContainer = document.getElementById('teams-container');
    
    if (!teamsContainer) return;
    
    teamsContainer.innerHTML = '';
    
    this.teams.forEach((team, index) => {
      const teamSection = document.createElement('div');
      teamSection.className = 'team-section';
      
      teamSection.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
          <h3>${team}</h3>
          <button class="delete-btn" data-index="${index}">删除</button>
        </div>
        <div class="form-group">
          <label>比赛场数</label>
          <input type="number" class="matches-played" data-team="${team}" min="0" value="0">
        </div>
        <div class="form-group">
          <label>胜场数</label>
          <input type="number" class="wins" data-team="${team}" min="0" value="0">
        </div>
        <div class="form-group">
          <label>平场数</label>
          <input type="number" class="draws" data-team="${team}" min="0" value="0">
        </div>
        <div class="form-group">
          <label>负场数</label>
          <input type="number" class="losses" data-team="${team}" min="0" value="0">
        </div>
        <div class="form-group">
          <label>进球数</label>
          <input type="number" class="goals-for" data-team="${team}" min="0" value="0">
        </div>
        <div class="form-group">
          <label>失球数</label>
          <input type="number" class="goals-against" data-team="${team}" min="0" value="0">
        </div>
      `;
      
      const deleteBtn = teamSection.querySelector('.delete-btn');
      if (deleteBtn) {
        deleteBtn.addEventListener('click', (e) => {
          const index = parseInt(e.target.getAttribute('data-index') || '0');
          this.teams.splice(index, 1);
          this.renderTeams();
        });
      }
      
      teamsContainer.appendChild(teamSection);
    });
  }

  calculateScores() {
    if (this.teams.length === 0) {
      alert('请先添加至少一支球队');
      return;
    }
    
    const results = [];
    
    this.teams.forEach(team => {
      const matchesPlayed = parseInt(document.querySelector(`.matches-played[data-team="${team}"]`).value || '0');
      const wins = parseInt(document.querySelector(`.wins[data-team="${team}"]`).value || '0');
      const draws = parseInt(document.querySelector(`.draws[data-team="${team}"]`).value || '0');
      const losses = parseInt(document.querySelector(`.losses[data-team="${team}"]`).value || '0');
      const goalsFor = parseInt(document.querySelector(`.goals-for[data-team="${team}"]`).value || '0');
      const goalsAgainst = parseInt(document.querySelector(`.goals-against[data-team="${team}"]`).value || '0');
      
      const goalDifference = goalsFor - goalsAgainst;
      const points = (wins * this.pointsConfig.win) + (draws * this.pointsConfig.draw) + (losses * this.pointsConfig.loss);
      
      results.push({
        team,
        matches: matchesPlayed,
        wins,
        draws,
        losses,
        goalsFor,
        goalsAgainst,
        goalDifference,
        points
      });
    });
    
    results.sort((a, b) => {
      if (b.points !== a.points) {
        return b.points - a.points;
      }
      return b.goalDifference - a.goalDifference;
    });
    
    this.renderScoreboard(results);
    this.renderChart(results);
  }

  renderScoreboard(results) {
    const scoreboardContainer = document.getElementById('scoreboard-container');
    
    if (!scoreboardContainer) return;
    
    let html = `
      <table>
        <thead>
          <tr>
            <th>排名</th>
            <th>球队</th>
            <th>场次</th>
            <th>胜</th>
            <th>平</th>
            <th>负</th>
            <th>进球</th>
            <th>失球</th>
            <th>净胜球</th>
            <th>积分</th>
          </tr>
        </thead>
        <tbody>
    `;
    
    results.forEach((result, index) => {
      html += `
        <tr>
          <td>${index + 1}</td>
          <td>${result.team}</td>
          <td>${result.matches}</td>
          <td>${result.wins}</td>
          <td>${result.draws}</td>
          <td>${result.losses}</td>
          <td>${result.goalsFor}</td>
          <td>${result.goalsAgainst}</td>
          <td>${result.goalDifference}</td>
          <td>${result.points}</td>
        </tr>
      `;
    });
    
    html += `
        </tbody>
      </table>
    `;
    
    scoreboardContainer.innerHTML = html;
  }

  renderChart(results) {
    const chartCanvas = document.getElementById('score-chart');
    
    if (!chartCanvas) return;
    
    const ctx = chartCanvas.getContext('2d');
    if (!ctx) return;
    
    const existingChart = Chart.getChart(chartCanvas);
    if (existingChart) {
      existingChart.destroy();
    }
    
    const teamNames = results.map(r => r.team);
    const points = results.map(r => r.points);
    
    const config = {
      type: 'bar',
      data: {
        labels: teamNames,
        datasets: [{
          label: '积分',
          data: points,
          backgroundColor: '#3498db',
          borderColor: '#2980b9',
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        scales: {
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: '积分'
            }
          },
          x: {
            title: {
              display: true,
              text: '球队'
            }
          }
        }
      }
    };
    
    new Chart(ctx, config);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new ScoreboardGenerator();
});
