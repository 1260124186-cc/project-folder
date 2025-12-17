import './styles.css';
import { Chart } from 'chart.js/auto';

class ScoreboardGenerator {
  constructor() {
    this.teams = [];
    this.matches = {};
    this.pointsConfig = { win: 3, draw: 1, loss: 0 };
    this.teamStats = {};
    this.searchKeyword = '';
    this.editingIndex = null;
    this.pendingDeleteIndex = null;
    this.handleResize = this.syncPanelHeight.bind(this);
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.seedDefaultTeams();
    window.addEventListener('resize', this.handleResize);
  }

  setupEventListeners() {
    const addTeamBtn = document.getElementById('add-team-btn');
    const calculateBtn = document.getElementById('calculate-btn');
    const openAddTeamModalBtn = document.getElementById('open-add-team-modal');
    const cancelAddTeamBtn = document.getElementById('cancel-add-team-btn');
    const addTeamModal = document.getElementById('add-team-modal');
    const teamNameInput = document.getElementById('team-name');
    const teamSearchInput = document.getElementById('team-search');

    const editTeamModal = document.getElementById('edit-team-modal');
    const editTeamNameInput = document.getElementById('edit-team-name');
    const cancelEditTeamBtn = document.getElementById('cancel-edit-team-btn');
    const editTeamBtn = document.getElementById('edit-team-btn');

    const deleteTeamModal = document.getElementById('delete-team-modal');
    const cancelDeleteTeamBtn = document.getElementById('cancel-delete-team-btn');
    const confirmDeleteTeamBtn = document.getElementById('confirm-delete-team-btn');

    const userAvatar = document.querySelector('.user-avatar');
    const closeAddTeamIconBtn = document.getElementById('close-add-team-modal');
    const closeEditTeamIconBtn = document.getElementById('close-edit-team-modal');
    const closeDeleteTeamIconBtn = document.getElementById('close-delete-team-modal');

    const openModal = () => {
      if (addTeamModal) {
        addTeamModal.classList.add('open');
        addTeamModal.setAttribute('aria-hidden', 'false');
      }
      if (teamNameInput) {
        teamNameInput.value = '';
        teamNameInput.focus();
      }
    };

    const closeModal = () => {
      if (addTeamModal) {
        addTeamModal.classList.remove('open');
        addTeamModal.setAttribute('aria-hidden', 'true');
      }
      // 关闭时清空添加球队表单校验
      this.setInputError('team-name', 'team-name-error', '');
    };

    if (openAddTeamModalBtn) {
      openAddTeamModalBtn.addEventListener('click', () => openModal());
    }

    if (cancelAddTeamBtn) {
      cancelAddTeamBtn.addEventListener('click', () => closeModal());
    }

    if (closeAddTeamIconBtn) {
      closeAddTeamIconBtn.addEventListener('click', () => closeModal());
    }

    if (addTeamModal) {
      addTeamModal.addEventListener('click', (event) => {
        if (event.target === addTeamModal) {
          closeModal();
        }
      });
    }

    if (teamNameInput) {
      teamNameInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          const added = this.addTeam();
          if (added) {
            closeModal();
          }
        }
      });
    }

    if (addTeamBtn) {
      addTeamBtn.addEventListener('click', () => {
        const added = this.addTeam();
        if (added) {
          closeModal();
        }
      });
    }

    if (calculateBtn) {
      calculateBtn.addEventListener('click', () => this.calculateScores());
    }

    if (teamSearchInput) {
      teamSearchInput.addEventListener('input', () => {
        this.searchKeyword = teamSearchInput.value.trim().toLowerCase();
        this.renderTeams();
      });
    }

    if (cancelEditTeamBtn) {
      cancelEditTeamBtn.addEventListener('click', () => this.closeEditModal());
    }

    if (closeEditTeamIconBtn) {
      closeEditTeamIconBtn.addEventListener('click', () => this.closeEditModal());
    }

    if (editTeamModal) {
      editTeamModal.addEventListener('click', (event) => {
        if (event.target === editTeamModal) {
          this.closeEditModal();
        }
      });
    }

    if (editTeamNameInput) {
      editTeamNameInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          this.saveEditedTeam();
        }
      });
    }

    if (editTeamBtn) {
      editTeamBtn.addEventListener('click', () => this.saveEditedTeam());
    }

    if (cancelDeleteTeamBtn) {
      cancelDeleteTeamBtn.addEventListener('click', () => this.closeDeleteModal());
    }

    if (closeDeleteTeamIconBtn) {
      closeDeleteTeamIconBtn.addEventListener('click', () => this.closeDeleteModal());
    }

    if (confirmDeleteTeamBtn) {
      confirmDeleteTeamBtn.addEventListener('click', () => this.performDeleteTeam());
    }

    if (deleteTeamModal) {
      deleteTeamModal.addEventListener('click', (event) => {
        if (event.target === deleteTeamModal) {
          this.closeDeleteModal();
        }
      });
    }

    if (userAvatar) {
      userAvatar.addEventListener('click', () => {
        this.showMessage('功能正在开发中');
      });
    }
  }

  showMessage(message, type = 'info') {
    const container = document.getElementById('message-container');
    if (!container) return;

    const msg = document.createElement('div');
    msg.className = 'message';
    msg.textContent = message;
    container.appendChild(msg);

    // 触发过渡
    requestAnimationFrame(() => {
      msg.classList.add('show');
    });

    setTimeout(() => {
      msg.classList.add('leaving');
      setTimeout(() => {
        if (msg.parentElement === container) {
          container.removeChild(msg);
        }
      }, 200);
    }, 1800);
  }

  seedDefaultTeams() {
    const defaults = [
      { name: '红狮队', wins: 4, draws: 1, losses: 0, goalsFor: 11, goalsAgainst: 3 },
      { name: '蓝鹰队', wins: 3, draws: 1, losses: 1, goalsFor: 9, goalsAgainst: 5 },
      { name: '黑马联队', wins: 2, draws: 2, losses: 1, goalsFor: 7, goalsAgainst: 6 },
      { name: '白鹭队', wins: 2, draws: 1, losses: 2, goalsFor: 6, goalsAgainst: 5 },
      { name: '雷霆队', wins: 1, draws: 2, losses: 2, goalsFor: 5, goalsAgainst: 7 },
    ];

    this.teams = defaults.map((item) => item.name);
    defaults.forEach((item) => {
      this.teamStats[item.name] = {
        wins: item.wins,
        draws: item.draws,
        losses: item.losses,
        goalsFor: item.goalsFor,
        goalsAgainst: item.goalsAgainst
      };
    });

    this.renderTeams();
  }

  setInputError(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(errorId);
    if (input) {
      if (message) {
        input.classList.add('is-error');
      } else {
        input.classList.remove('is-error');
      }
    }
    if (errorEl) {
      errorEl.textContent = message || '';
    }
  }

  validateTeamName(name, ignoreIndex = null) {
    if (!name) {
      return '请输入球队名称';
    }

    if (name.length > 5) {
      return '球队名称长度应不超过 5 个字符';
    }

    const pattern = /^[\u4e00-\u9fa5A-Za-z0-9\s]+$/;
    if (!pattern.test(name)) {
      return '球队名称仅支持中英文、数字和空格';
    }

    const duplicateIndex = this.teams.findIndex((t) => t === name);
    if (duplicateIndex !== -1 && duplicateIndex !== ignoreIndex) {
      return '该球队已存在';
    }

    return '';
  }

  addTeam() {
    const teamNameInput = document.getElementById('team-name');
    const teamName = teamNameInput ? teamNameInput.value.trim() : '';

    const error = this.validateTeamName(teamName);
    this.setInputError('team-name', 'team-name-error', error);
    if (error) {
      return false;
    }

    this.teams.push(teamName);
    this.teamStats[teamName] = {
      wins: 0,
      draws: 0,
      losses: 0,
      goalsFor: 0,
      goalsAgainst: 0
    };
    this.renderTeams();
    if (teamNameInput) {
      teamNameInput.value = '';
    }
    return true;
  }

  renderTeams() {
    const teamsContainer = document.getElementById('teams-container');

    if (!teamsContainer) return;

    teamsContainer.innerHTML = '';

    const keyword = this.searchKeyword || '';

    this.teams.forEach((team, index) => {
      if (keyword && !team.toLowerCase().includes(keyword)) {
        return;
      }

      const teamSection = document.createElement('div');
      teamSection.className = 'team-section';

      // 头部：球队名称 + 删除按钮（使用 textContent，避免 XSS）
      const header = document.createElement('div');
      header.style.display = 'flex';
      header.style.justifyContent = 'space-between';
      header.style.alignItems = 'center';
      header.style.marginBottom = '15px';

      const title = document.createElement('h3');
      title.textContent = team;

      const actions = document.createElement('div');
      actions.className = 'team-actions';

      const editBtn = document.createElement('button');
      editBtn.className = 'text-btn edit-btn';
      editBtn.textContent = '编辑';
      editBtn.setAttribute('data-team', team);
      editBtn.addEventListener('click', () => this.openEditModal(index));

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'text-btn delete-btn';
      deleteBtn.textContent = '删除';
      deleteBtn.setAttribute('data-index', String(index));
      deleteBtn.setAttribute('data-team', team);
      deleteBtn.addEventListener('click', (e) => {
        const target = e.currentTarget;
        const idx = parseInt(target.getAttribute('data-index') || '0', 10);
        if (Number.isNaN(idx)) return;
        this.openDeleteModal(idx);
      });

      actions.appendChild(editBtn);
      actions.appendChild(deleteBtn);

      header.appendChild(title);
      header.appendChild(actions);
      teamSection.appendChild(header);

      const stats = this.teamStats[team] || {
        wins: 0,
        draws: 0,
        losses: 0,
        goalsFor: 0,
        goalsAgainst: 0
      };

      const wins = Math.max(0, parseInt(stats.wins ?? 0, 10) || 0);
      const draws = Math.max(0, parseInt(stats.draws ?? 0, 10) || 0);
      const losses = Math.max(0, parseInt(stats.losses ?? 0, 10) || 0);
      const goalsFor = Math.max(0, parseInt(stats.goalsFor ?? 0, 10) || 0);
      const goalsAgainst = Math.max(0, parseInt(stats.goalsAgainst ?? 0, 10) || 0);
      const matchesPlayed = wins + draws + losses;
      const goalDifference = goalsFor - goalsAgainst;
      const points = (wins * this.pointsConfig.win) + (draws * this.pointsConfig.draw) + (losses * this.pointsConfig.loss);

      const meta = document.createElement('div');
      meta.className = 'team-meta';

      const row1 = document.createElement('div');
      row1.className = 'team-meta-row';

      const row2 = document.createElement('div');
      row2.className = 'team-meta-row';

      const createBadge = (label, value) => {
        const span = document.createElement('span');
        span.className = 'team-stat-badge';
        span.textContent = `${label}${value}`;
        return span;
      };

      row1.appendChild(createBadge('赛 ', matchesPlayed));
      row1.appendChild(createBadge('胜 ', wins));
      row1.appendChild(createBadge('平 ', draws));
      row1.appendChild(createBadge('负 ', losses));
      row1.appendChild(createBadge('积分 ', points));

      row2.appendChild(createBadge('进球 ', goalsFor));
      row2.appendChild(createBadge('失球 ', goalsAgainst));
      row2.appendChild(createBadge('净胜球 ', goalDifference));

      meta.appendChild(row1);
      meta.appendChild(row2);
      teamSection.appendChild(meta);

      teamsContainer.appendChild(teamSection);
    });

    this.syncPanelHeight();
  }

  calculateScores() {
    if (this.teams.length === 0) {
      alert('请先添加至少一支球队');
      return;
    }

    const results = [];

    this.teams.forEach(team => {
      const stats = this.teamStats[team] || {};
      const wins = Math.max(0, parseInt(stats.wins ?? 0, 10) || 0);
      const draws = Math.max(0, parseInt(stats.draws ?? 0, 10) || 0);
      const losses = Math.max(0, parseInt(stats.losses ?? 0, 10) || 0);
      const goalsFor = Math.max(0, parseInt(stats.goalsFor ?? 0, 10) || 0);
      const goalsAgainst = Math.max(0, parseInt(stats.goalsAgainst ?? 0, 10) || 0);

      // 比赛场数 = 胜 + 平 + 负，避免依赖用户输入不一致的数据
      const matchesPlayed = wins + draws + losses;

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

    const table = document.createElement('table');

    const thead = document.createElement('thead');
    const headerRow = document.createElement('tr');
    const headers = ['排名', '球队', '场次', '胜', '平', '负', '进球', '失球', '净胜球', '积分'];

    headers.forEach((text) => {
      const th = document.createElement('th');
      th.textContent = text;
      headerRow.appendChild(th);
    });
    thead.appendChild(headerRow);
    table.appendChild(thead);

    const tbody = document.createElement('tbody');

    results.forEach((result, index) => {
      const row = document.createElement('tr');
      const cells = [
        index + 1,
        result.team,
        result.matches,
        result.wins,
        result.draws,
        result.losses,
        result.goalsFor,
        result.goalsAgainst,
        result.goalDifference,
        result.points
      ];

      cells.forEach((value) => {
        const td = document.createElement('td');
        td.textContent = String(value);
        row.appendChild(td);
      });

      tbody.appendChild(row);
    });

    table.appendChild(tbody);

    scoreboardContainer.innerHTML = '';
    scoreboardContainer.appendChild(table);
  }

  renderChart(results) {
    const chartCanvas = document.getElementById('score-chart');

    if (!chartCanvas) return;

    const placeholder = document.getElementById('chart-placeholder');

    if (!results || !results.length) {
      if (placeholder) {
        placeholder.style.display = 'flex';
      }
      const existingChart = Chart.getChart(chartCanvas);
      if (existingChart) {
        existingChart.destroy();
      }
      return;
    }

    if (placeholder) {
      placeholder.style.display = 'none';
    }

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
          borderWidth: 1,
          barThickness: 32,
          maxBarThickness: 32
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

  syncPanelHeight() {
    const leftPanel = document.querySelector('.left-panel');
    const chartContainer = document.querySelector('.right-panel');
    if (!leftPanel || !chartContainer) return;

    const chartHeight = chartContainer.getBoundingClientRect().height;
    if (!chartHeight) return;

    leftPanel.style.minHeight = `${chartHeight}px`;
    leftPanel.style.maxHeight = `${chartHeight}px`;
  }

  openEditModal(index) {
    const editTeamModal = document.getElementById('edit-team-modal');
    const editTeamNameInput = document.getElementById('edit-team-name');
    const winsInput = document.getElementById('edit-wins');
    const drawsInput = document.getElementById('edit-draws');
    const lossesInput = document.getElementById('edit-losses');
    const goalsForInput = document.getElementById('edit-goals-for');
    const goalsAgainstInput = document.getElementById('edit-goals-against');

    if (!editTeamModal || !editTeamNameInput || !winsInput || !drawsInput || !lossesInput || !goalsForInput || !goalsAgainstInput) return;

    this.editingIndex = index;
    const teamName = this.teams[index] || '';
    editTeamNameInput.value = teamName;

    const stats = this.teamStats[teamName] || {
      wins: 0,
      draws: 0,
      losses: 0,
      goalsFor: 0,
      goalsAgainst: 0
    };

    winsInput.value = stats.wins ?? 0;
    drawsInput.value = stats.draws ?? 0;
    lossesInput.value = stats.losses ?? 0;
    goalsForInput.value = stats.goalsFor ?? 0;
    goalsAgainstInput.value = stats.goalsAgainst ?? 0;
    this.setInputError('edit-team-name', 'edit-team-name-error', '');

    editTeamModal.classList.add('open');
    editTeamModal.setAttribute('aria-hidden', 'false');
    editTeamNameInput.focus();
  }

  closeEditModal() {
    const editTeamModal = document.getElementById('edit-team-modal');
    if (!editTeamModal) return;
    editTeamModal.classList.remove('open');
    editTeamModal.setAttribute('aria-hidden', 'true');
    // 关闭时清空编辑球队表单校验
    this.setInputError('edit-team-name', 'edit-team-name-error', '');
    this.editingIndex = null;
  }

  saveEditedTeam() {
    if (this.editingIndex === null || this.editingIndex === undefined) return false;

    const editTeamNameInput = document.getElementById('edit-team-name');
    const winsInput = document.getElementById('edit-wins');
    const drawsInput = document.getElementById('edit-draws');
    const lossesInput = document.getElementById('edit-losses');
    const goalsForInput = document.getElementById('edit-goals-for');
    const goalsAgainstInput = document.getElementById('edit-goals-against');

    const newName = editTeamNameInput ? editTeamNameInput.value.trim() : '';

    const error = this.validateTeamName(newName, this.editingIndex);
    this.setInputError('edit-team-name', 'edit-team-name-error', error);
    if (error) {
      return false;
    }

    const wins = winsInput ? Math.max(0, parseInt(winsInput.value || '0', 10) || 0) : 0;
    const draws = drawsInput ? Math.max(0, parseInt(drawsInput.value || '0', 10) || 0) : 0;
    const losses = lossesInput ? Math.max(0, parseInt(lossesInput.value || '0', 10) || 0) : 0;
    const goalsFor = goalsForInput ? Math.max(0, parseInt(goalsForInput.value || '0', 10) || 0) : 0;
    const goalsAgainst = goalsAgainstInput ? Math.max(0, parseInt(goalsAgainstInput.value || '0', 10) || 0) : 0;

    const oldName = this.teams[this.editingIndex];
    if (oldName && oldName !== newName) {
      delete this.teamStats[oldName];
    }

    this.teams[this.editingIndex] = newName;
    this.teamStats[newName] = {
      wins,
      draws,
      losses,
      goalsFor,
      goalsAgainst
    };
    this.renderTeams();
    this.closeEditModal();
    return true;
  }

  openDeleteModal(index) {
    const deleteTeamModal = document.getElementById('delete-team-modal');
    const deleteMessage = document.getElementById('delete-team-message');
    if (!deleteTeamModal || !deleteMessage) return;
    this.pendingDeleteIndex = index;
    const teamName = this.teams[index] || '';
    deleteMessage.textContent = `确认删除球队「${teamName}」吗？此操作不可撤销。`;
    deleteTeamModal.classList.add('open');
    deleteTeamModal.setAttribute('aria-hidden', 'false');
  }

  closeDeleteModal() {
    const deleteTeamModal = document.getElementById('delete-team-modal');
    if (!deleteTeamModal) return;
    deleteTeamModal.classList.remove('open');
    deleteTeamModal.setAttribute('aria-hidden', 'true');
    this.pendingDeleteIndex = null;
  }

  performDeleteTeam() {
    if (this.pendingDeleteIndex === null || this.pendingDeleteIndex === undefined) {
      this.closeDeleteModal();
      return;
    }
    const index = this.pendingDeleteIndex;
    const teamName = this.teams[index];
    this.teams.splice(index, 1);
    if (teamName && this.teamStats[teamName]) {
      delete this.teamStats[teamName];
    }
    this.pendingDeleteIndex = null;
    this.renderTeams();
    this.closeDeleteModal();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new ScoreboardGenerator();
});
