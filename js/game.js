// ?????????????????????????
class UndergroundRadioGame {
    constructor() {
        this.gameState = null;
        this.selectedHostId = null;
        this.commentFilterHost = 'all';
        this.commentFilterType = 'all';
        this.init();
    }

    init() {
        this.loadGame();
        this.setupEventListeners();
        this.renderAll();
    }

    getDefaultState() {
        return {
            day: 1,
            status: {
                power: 100,
                noise: 0,
                rumor: 0,
                fatigue: 0,
                morale: 50
            },
            thresholds: {
                power: 20,
                noise: 70,
                rumor: 70,
                fatigue: 70,
                morale: 30
            },
            resources: {
                food: 20,
                battery: 10,
                parts: 5,
                medicine: 3
            },
            survivors: this.generateSurvivors(),
            equipment: JSON.parse(JSON.stringify(GameData.equipmentList)),
            districts: JSON.parse(JSON.stringify(GameData.districts)),
            schedule: {
                morning: null,
                afternoon: null,
                evening: null
            },
            scheduleHosts: {
                morning: null,
                afternoon: null,
                evening: null
            },
            selectedBroadcast: null,
            currentQuestion: null,
            answeredQuestions: [],
            rumors: [],
            settlementHistory: [],
            audienceComments: [],
            todayActions: {
                broadcastDone: false,
                qaDone: 0,
                repairDone: [],
                rumorSuppressDone: [],
                hostRestDone: false
            },
            gameOver: false
        };
    }

    generateSurvivors() {
        const survivors = [];
        const count = 4 + Math.floor(Math.random() * 3);
        const shuffledNames = [...GameData.survivorNames].sort(() => Math.random() - 0.5);
        const shuffledTraits = [...GameData.hostPersonalityTraits].sort(() => Math.random() - 0.5);
        
        for (let i = 0; i < count; i++) {
            const voiceStyle = GameData.voiceStyles[Math.floor(Math.random() * GameData.voiceStyles.length)];
            const trait = shuffledTraits[i % shuffledTraits.length];
            survivors.push({
                id: 'survivor_' + i,
                name: shuffledNames[i],
                skill: GameData.survivorSkills[Math.floor(Math.random() * GameData.survivorSkills.length)],
                fatigue: Math.floor(Math.random() * 20),
                health: 80 + Math.floor(Math.random() * 20),
                task: null,
                voiceStyle: voiceStyle,
                credibility: 30 + Math.floor(Math.random() * 40),
                stressResistance: 30 + Math.floor(Math.random() * 40),
                mistakeRate: 5 + Math.floor(Math.random() * 15),
                reputation: 0,
                hostExperience: 0,
                totalDaysHosted: 0,
                fans: 10,
                perfectStreak: 0,
                emergencyCount: 0,
                achievements: [],
                personality: trait,
                totalGoodShows: 0,
                totalBadShows: 0,
                bestReputation: 0
            });
        }
        return survivors;
    }

    generateRumor() {
        const rumorTemplates = [
            { title: '水源污染谣言', desc: '有人说自来水厂被污染了，不能喝水。', severity: 15 },
            { title: '怪物出没传闻', desc: '传言夜间有怪物在街道游荡。', severity: 20 },
            { title: '食物短缺恐慌', desc: '据说储备物资只够维持一周了。', severity: 18 },
            { title: '政府阴谋论', desc: '有人说这一切都是政府的阴谋。', severity: 12 },
            { title: '传染病扩散', desc: '听说新的传染病正在蔓延。', severity: 22 },
            { title: '救援队骗局', desc: '传言救援队根本不存在。', severity: 15 },
            { title: '核泄漏消息', desc: '据说远处的核电站发生了泄漏。', severity: 25 },
            { title: '暴动计划', desc: '有人在策划抢夺物资的暴动。', severity: 20 }
        ];
        
        const template = rumorTemplates[Math.floor(Math.random() * rumorTemplates.length)];
        return {
            id: 'rumor_' + Date.now() + '_' + Math.random(),
            ...template,
            dayStarted: this.gameState.day
        };
    }

    saveGame() {
        localStorage.setItem('undergroundRadioSave', JSON.stringify(this.gameState));
        this.showEvent('游戏已保存', '你的游戏进度已保存到本地存储。', []);
    }

    loadGame() {
        const saved = localStorage.getItem('undergroundRadioSave');
        if (saved) {
            try {
                this.gameState = JSON.parse(saved);
                if (!this.gameState.todayActions.hostRestDone) {
                    this.gameState.todayActions.hostRestDone = false;
                }
                this.gameState.survivors.forEach(s => {
                    if (!s.voiceStyle) {
                        s.voiceStyle = GameData.voiceStyles[Math.floor(Math.random() * GameData.voiceStyles.length)];
                    }
                    if (s.credibility === undefined) s.credibility = 30 + Math.floor(Math.random() * 40);
                    if (s.stressResistance === undefined) s.stressResistance = 30 + Math.floor(Math.random() * 40);
                    if (s.mistakeRate === undefined) s.mistakeRate = 5 + Math.floor(Math.random() * 15);
                    if (s.reputation === undefined) s.reputation = 0;
                    if (s.hostExperience === undefined) s.hostExperience = 0;
                    if (s.totalDaysHosted === undefined) s.totalDaysHosted = 0;
                    if (s.fans === undefined) s.fans = 10;
                    if (s.perfectStreak === undefined) s.perfectStreak = 0;
                    if (s.emergencyCount === undefined) s.emergencyCount = 0;
                    if (!s.achievements) s.achievements = [];
                    if (!s.personality) {
                        s.personality = GameData.hostPersonalityTraits[Math.floor(Math.random() * GameData.hostPersonalityTraits.length)];
                    }
                    if (s.totalGoodShows === undefined) s.totalGoodShows = 0;
                    if (s.totalBadShows === undefined) s.totalBadShows = 0;
                    if (s.bestReputation === undefined) s.bestReputation = 0;
                });
                if (!this.gameState.audienceComments) this.gameState.audienceComments = [];
            } catch (e) {
                this.gameState = this.getDefaultState();
                this.generateDailyRumors();
            }
        } else {
            this.gameState = this.getDefaultState();
            this.generateDailyRumors();
        }
    }

    resetGame() {
        if (confirm('确定要重新开始吗？所有进度将会丢失。')) {
            localStorage.removeItem('undergroundRadioSave');
            this.gameState = this.getDefaultState();
            this.generateDailyRumors();
            this.renderAll();
            this.showEvent('新游戏开始', '欢迎来到地下广播站！你的任务是维持广播运营，安抚民心，管理物资和幸存者。', []);
        }
    }

    setupEventListeners() {
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
        });

        document.getElementById('endDayBtn').addEventListener('click', () => this.endDay());
        document.getElementById('saveBtn').addEventListener('click', () => this.saveGame());
        document.getElementById('loadBtn').addEventListener('click', () => { this.loadGame(); this.renderAll(); });
        document.getElementById('resetBtn').addEventListener('click', () => this.resetGame());

        document.getElementById('doBroadcastBtn').addEventListener('click', () => this.doBroadcast());
        document.getElementById('doRepairBtn').addEventListener('click', () => this.doRepair());
        document.getElementById('suppressRumorBtn').addEventListener('click', () => this.suppressRumor());

        ['morning', 'afternoon', 'evening'].forEach(slot => {
            const hostSelect = document.getElementById(slot + 'Host');
            if (hostSelect) {
                hostSelect.addEventListener('change', (e) => this.selectHost(slot, e.target.value));
            }

            const quickSelect = document.getElementById('quickAssign' + slot.charAt(0).toUpperCase() + slot.slice(1));
            if (quickSelect) {
                quickSelect.addEventListener('change', (e) => {
                    this.selectHost(slot, e.target.value);
                    this.renderHostManagement();
                });
            }
        });

        const commentFilter = document.getElementById('commentFilter');
        const commentTypeFilter = document.getElementById('commentTypeFilter');
        if (commentFilter) {
            commentFilter.addEventListener('change', (e) => {
                this.commentFilterHost = e.target.value;
                this.renderAudienceComments();
            });
        }
        if (commentTypeFilter) {
            commentTypeFilter.addEventListener('change', (e) => {
                this.commentFilterType = e.target.value;
                this.renderAudienceComments();
            });
        }

        ['power', 'noise', 'rumor', 'fatigue', 'morale'].forEach(stat => {
            const slider = document.getElementById(stat + 'ThresholdSlider');
            const valSpan = document.getElementById(stat + 'ThresholdVal');
            slider.addEventListener('input', (e) => {
                this.gameState.thresholds[stat] = parseInt(e.target.value);
                valSpan.textContent = e.target.value;
                this.renderStatus();
            });
        });

        document.getElementById('modalCloseBtn').addEventListener('click', () => this.closeModal());
    }

    switchTab(tabName) {
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-pane').forEach(pane => pane.classList.remove('active'));
        
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        document.getElementById(tabName).classList.add('active');

        if (tabName === 'qa' && !this.gameState.currentQuestion) {
            this.generateQuestion();
        }
    }

    renderAll() {
        this.renderStatus();
        this.renderResources();
        this.renderSurvivors();
        this.renderDistrictTrust();
        this.renderSchedule();
        this.renderBroadcasts();
        this.renderEquipment();
        this.renderRumors();
        this.renderSettlements();
        this.renderThresholds();
        this.renderHostManagement();
    }

    renderStatus() {
        const { status, thresholds } = this.gameState;
        
        ['power', 'noise', 'rumor', 'fatigue', 'morale'].forEach(stat => {
            const value = Math.max(0, Math.min(100, status[stat]));
            const fill = document.getElementById(stat + 'Fill');
            const val = document.getElementById(stat + 'Value');
            const thresholdDisplay = document.getElementById(stat + 'Threshold');
            
            fill.style.width = value + '%';
            val.textContent = Math.round(value);
            
            const isWarning = (stat === 'power' || stat === 'morale') 
                ? value <= thresholds[stat] 
                : value >= thresholds[stat];
            
            fill.classList.toggle('warning', isWarning);
            thresholdDisplay.textContent = thresholds[stat];
            
            const slider = document.getElementById(stat + 'ThresholdSlider');
            const valSpan = document.getElementById(stat + 'ThresholdVal');
            if (slider) slider.value = thresholds[stat];
            if (valSpan) valSpan.textContent = thresholds[stat];
        });

        document.getElementById('dayCount').textContent = this.gameState.day;
    }

    renderThresholds() {
        Object.keys(this.gameState.thresholds).forEach(stat => {
            document.getElementById(stat + 'Threshold').textContent = this.gameState.thresholds[stat];
        });
    }

    renderResources() {
        const { resources } = this.gameState;
        document.getElementById('foodCount').textContent = resources.food;
        document.getElementById('batteryCount').textContent = resources.battery;
        document.getElementById('partsCount').textContent = resources.parts;
        document.getElementById('medicineCount').textContent = resources.medicine;
    }

    renderSurvivors() {
        const container = document.getElementById('survivorList');
        const repairSelect = document.getElementById('repairSurvivor');
        
        container.innerHTML = '';
        repairSelect.innerHTML = '';

        this.gameState.survivors.forEach(survivor => {
            const card = document.createElement('div');
            card.className = 'survivor-card';
            if (survivor.fatigue >= 70) card.classList.add('exhausted');
            else if (survivor.fatigue >= 40) card.classList.add('tired');

            const repLevel = this.getReputationLevel(survivor.reputation);
            const isHosting = Object.values(this.gameState.scheduleHosts).includes(survivor.id);

            card.innerHTML = `
                <div class="survivor-name">${survivor.name} <small style="color:#888">[${survivor.skill}]</small></div>
                <div class="survivor-host-info">
                    <span class="voice-tag">🎙️ ${survivor.voiceStyle.name}</span>
                    ${isHosting ? '<span class="hosting-badge">📢 主持中</span>' : ''}
                </div>
                <div class="survivor-stats">
                    <span>❤️ ${survivor.health}%</span>
                    <span>😴 ${survivor.fatigue}%</span>
                    <span>🤝 ${survivor.credibility}</span>
                    <span>💪 ${survivor.stressResistance}</span>
                </div>
                <div class="survivor-reputation">
                    <span class="rep-label">声誉</span>
                    <div class="rep-bar"><div class="rep-fill" style="width:${Math.min(100, survivor.reputation)}%"></div></div>
                    <span class="rep-value ${repLevel.cls}">${repLevel.name}</span>
                </div>
                <div class="survivor-fans">
                    <span class="fans-label">粉丝</span>
                    <span class="fans-count">❤️ ${survivor.fans}</span>
                    <span class="streak-count">✨ ${survivor.perfectStreak}连胜</span>
                </div>
                ${survivor.task ? `<div class="survivor-task">${survivor.task}</div>` : ''}
            `;
            container.appendChild(card);

            if (!survivor.task) {
                const option = document.createElement('option');
                option.value = survivor.id;
                option.textContent = `${survivor.name} (${survivor.skill})`;
                repairSelect.appendChild(option);
            }
        });
    }

    renderDistrictTrust() {
        const container = document.getElementById('districtTrust');
        container.innerHTML = '';

        this.gameState.districts.forEach(district => {
            const item = document.createElement('div');
            item.className = 'district-item';
            item.innerHTML = `
                <div class="district-name">
                    <span>${district.name}</span>
                    <span style="color:#3498db">${district.trust}%</span>
                </div>
                <div class="district-bar">
                    <div class="district-bar-fill" style="width:${district.trust}%"></div>
                </div>
            `;
            container.appendChild(item);
        });
    }

    renderSchedule() {
        ['morning', 'afternoon', 'evening'].forEach(slot => {
            const optionsContainer = document.getElementById(slot + 'Options');
            const slotDisplay = document.getElementById('slot' + slot.charAt(0).toUpperCase() + slot.slice(1));
            const hostSelect = document.getElementById(slot + 'Host');
            
            optionsContainer.innerHTML = '';
            
            const hostId = this.gameState.scheduleHosts[slot];
            const host = this.gameState.survivors.find(s => s.id === hostId);

            GameData.programTypes.forEach(program => {
                const btn = document.createElement('button');
                btn.className = 'program-btn';
                if (this.gameState.schedule[slot] === program.id) {
                    btn.classList.add('selected');
                }

                const influence = this.calculateHostInfluence(host, program.id);
                
                let effectsText = Object.entries(program.effects)
                    .map(([k, v]) => {
                        let displayVal = v;
                        if (host && k === 'morale') displayVal = Math.round(v * influence.moraleMod);
                        else if (host && k === 'trust') displayVal = Math.round(v * influence.trustMod);
                        return `${this.getStatName(k)} ${displayVal > 0 ? '+' : ''}${displayVal}`;
                    })
                    .join(', ');
                
                btn.innerHTML = `
                    <div>${program.name}</div>
                    <div class="program-effects">${effectsText} | ⚡${program.power}</div>
                `;
                
                btn.addEventListener('click', () => this.selectProgram(slot, program.id));
                optionsContainer.appendChild(btn);
            });

            if (hostSelect) {
                const currentHostId = this.gameState.scheduleHosts[slot];
                hostSelect.innerHTML = '<option value="">-- 不指定主播 --</option>';
                this.gameState.survivors.forEach(s => {
                    const option = document.createElement('option');
                    option.value = s.id;
                    const fatigueWarning = s.fatigue >= 70 ? ' [疲劳!]' : s.fatigue >= 40 ? ' [疲倦]' : '';
                    const repLevel = this.getReputationLevel(s.reputation);
                    option.textContent = `${s.name} 🎙️${s.voiceStyle.name} ${repLevel.name}${fatigueWarning}`;
                    if (s.id === currentHostId) option.selected = true;
                    hostSelect.appendChild(option);
                });
            }

            const current = this.gameState.schedule[slot];
            if (current) {
                const program = GameData.programTypes.find(p => p.id === current);
                const hostLabel = host ? ` | 🎙️ ${host.name}` : '';
                slotDisplay.textContent = program ? program.name + hostLabel : '未安排';
            } else {
                slotDisplay.textContent = '未安排';
            }
        });
    }

    renderBroadcasts() {
        const container = document.getElementById('broadcastList');
        container.innerHTML = '';

        GameData.broadcastMessages.forEach(msg => {
            const item = document.createElement('div');
            item.className = 'broadcast-item';
            if (this.gameState.selectedBroadcast === msg.id) {
                item.classList.add('selected');
            }
            
            item.innerHTML = `
                <div class="broadcast-title">${msg.title}</div>
                <div class="broadcast-desc">${msg.content}</div>
            `;
            
            item.addEventListener('click', () => this.selectBroadcast(msg.id));
            container.appendChild(item);
        });

        document.getElementById('doBroadcastBtn').disabled = 
            !this.gameState.selectedBroadcast || this.gameState.todayActions.broadcastDone;
    }

    renderEquipment() {
        const container = document.getElementById('equipmentList');
        const select = document.getElementById('repairEquipment');
        
        container.innerHTML = '';
        select.innerHTML = '';

        this.gameState.equipment.forEach(eq => {
            const item = document.createElement('div');
            item.className = 'equipment-item';
            
            let conditionClass = 'condition-good';
            if (eq.condition <= 30) conditionClass = 'condition-bad';
            else if (eq.condition <= 60) conditionClass = 'condition-warn';

            let barColor = '#2ecc71';
            if (eq.condition <= 30) barColor = '#e74c3c';
            else if (eq.condition <= 60) barColor = '#f39c12';

            item.innerHTML = `
                <div class="equipment-header">
                    <span class="equipment-name">${eq.name}</span>
                    <span class="equipment-condition ${conditionClass}">${eq.condition}%</span>
                </div>
                <div class="equipment-bar">
                    <div class="equipment-bar-fill" style="width:${eq.condition}%; background:${barColor}"></div>
                </div>
                <div style="font-size:11px; color:#888; margin-top:5px">
                    影响: ${eq.effect} | 维修: 🔧${eq.repairCost}零件 | 修复: +${25}%
                </div>
            `;
            container.appendChild(item);

            if (eq.condition < 100 && !this.gameState.todayActions.repairDone.includes(eq.id)) {
                const option = document.createElement('option');
                option.value = eq.id;
                option.textContent = `${eq.name} (${eq.condition}%)`;
                select.appendChild(option);
            }
        });
    }

    renderRumors() {
        const container = document.getElementById('rumorList');
        const select = document.getElementById('rumorToSuppress');
        
        container.innerHTML = '';
        select.innerHTML = '';

        if (this.gameState.rumors.length === 0) {
            container.innerHTML = '<p style="color:#888; text-align:center; padding:20px">暂无活跃谣言</p>';
            return;
        }

        this.gameState.rumors.forEach(rumor => {
            const item = document.createElement('div');
            item.className = 'rumor-item';
            item.innerHTML = `
                <div class="rumor-title">${rumor.title}</div>
                <div class="rumor-desc">${rumor.desc}</div>
                <div class="rumor-severity">
                    <span>严重程度</span>
                    <div class="rumor-severity-bar">
                        <div class="rumor-severity-fill" style="width:${rumor.severity}%"></div>
                    </div>
                    <span>${rumor.severity}%</span>
                </div>
            `;
            container.appendChild(item);

            if (!this.gameState.todayActions.rumorSuppressDone.includes(rumor.id)) {
                const option = document.createElement('option');
                option.value = rumor.id;
                option.textContent = `${rumor.title} (${rumor.severity}%)`;
                select.appendChild(option);
            }
        });

        document.getElementById('suppressRumorBtn').disabled = select.options.length === 0;
    }

    renderSettlements() {
        const container = document.getElementById('settlementList');
        container.innerHTML = '';

        if (this.gameState.settlementHistory.length === 0) {
            container.innerHTML = '<p style="color:#888; text-align:center; padding:40px">暂无结算记录</p>';
            return;
        }

        this.gameState.settlementHistory.slice().reverse().forEach(settlement => {
            const item = document.createElement('div');
            item.className = 'settlement-item';
            
            let statsHtml = '';
            Object.entries(settlement.effects).forEach(([stat, value]) => {
                if (value !== 0) {
                    const className = value > 0 ? 'positive' : 'negative';
                    const sign = value > 0 ? '+' : '';
                    statsHtml += `<div class="settlement-stat ${className}"><span>${this.getStatName(stat)}</span><span>${sign}${value}</span></div>`;
                }
            });

            item.innerHTML = `
                <div class="settlement-header">
                    <span>第 ${settlement.day} 天结算</span>
                    <span style="font-size:12px; color:#888">${settlement.summary}</span>
                </div>
                <div class="settlement-stats">${statsHtml}</div>
            `;
            container.appendChild(item);
        });
    }

    renderQuestion() {
        const question = this.gameState.currentQuestion;
        const questionText = document.getElementById('questionText');
        const optionsContainer = document.getElementById('answerOptions');
        const historyContainer = document.getElementById('historyList');

        if (!question) {
            questionText.textContent = '今日问答次数已用完，请明日再来。';
            optionsContainer.innerHTML = '';
        } else {
            questionText.textContent = question.question;
            optionsContainer.innerHTML = '';

            question.options.forEach((option, index) => {
                const btn = document.createElement('button');
                btn.className = 'option-btn';
                btn.textContent = option.text;
                btn.addEventListener('click', () => this.answerQuestion(index));
                optionsContainer.appendChild(btn);
            });
        }

        historyContainer.innerHTML = '';
        this.gameState.answeredQuestions.slice().reverse().forEach(item => {
            const div = document.createElement('div');
            div.className = 'history-item ' + (item.correct ? 'correct' : 'wrong');
            div.innerHTML = `<strong>${item.question}</strong><br><small>${item.correct ? '✓ 回答正确' : '✗ 回答错误'}: ${item.answer}</small>`;
            historyContainer.appendChild(div);
        });
    }

    getStatName(stat) {
        const names = {
            power: '⚡电量',
            noise: '🔊噪声',
            rumor: '🗣️谣言',
            fatigue: '😴疲劳',
            morale: '❤️民心',
            trust: '🤝信任',
            food: '🍞食物',
            battery: '🔋电池',
            parts: '🔧零件'
        };
        return names[stat] || stat;
    }

    selectHost(slot, survivorId) {
        this.gameState.scheduleHosts[slot] = survivorId || null;
        this.renderSchedule();
        this.renderSurvivors();
    }

    getReputationLevel(reputation) {
        if (reputation >= 95) return { name: '传奇主播', cls: 'rep-legendary' };
        if (reputation >= 80) return { name: '知名主播', cls: 'rep-famous' };
        if (reputation >= 60) return { name: '有声望', cls: 'rep-respected' };
        if (reputation >= 40) return { name: '小有名气', cls: 'rep-known' };
        if (reputation >= 20) return { name: '初露头角', cls: 'rep-emerging' };
        return { name: '默默无闻', cls: 'rep-unknown' };
    }

    getReputationLevelInfo(reputation) {
        const levels = GameData.reputationLevelInfo;
        for (let i = levels.length - 1; i >= 0; i--) {
            if (reputation >= levels[i].minRep) {
                return levels[i];
            }
        }
        return levels[0];
    }

    calculateFanGrowth(survivor, hadMistake, commentType) {
        const factors = GameData.fanGrowthFactors;
        let growth = factors.baseDailyGrowth;
        growth += Math.floor(survivor.reputation * factors.reputationMultiplier);
        growth += Math.floor(this.gameState.status.morale * factors.moraleMultiplier);

        if (survivor.personality && survivor.personality.id === 'charismatic') {
            growth = Math.floor(growth * 1.3);
        }

        if (commentType === 'good') {
            growth += factors.goodCommentBonus;
        } else if (commentType === 'bad') {
            growth -= factors.badCommentPenalty;
        } else if (commentType === 'breakdown') {
            growth -= factors.breakdownPenalty;
        }

        const repLevel = this.getReputationLevelInfo(survivor.reputation);
        const maxFans = repLevel.fanBase * 3;
        const currentFans = survivor.fans;
        const growthCap = Math.max(5, Math.floor((maxFans - currentFans) / 10));
        growth = Math.min(growth, growthCap);

        if (hadMistake) {
            growth = Math.floor(growth * 0.5);
        }

        return Math.max(-20, growth);
    }

    checkAchievements(survivor) {
        const newAchievements = [];
        
        GameData.hostAchievements.forEach(achievement => {
            if (survivor.achievements.includes(achievement.id)) return;

            let unlocked = false;
            switch (achievement.condition.split(' ')[0]) {
                case 'hostExperience':
                    unlocked = survivor.hostExperience >= parseInt(achievement.condition.split('>= ')[1]);
                    break;
                case 'totalDaysHosted':
                    unlocked = survivor.totalDaysHosted >= parseInt(achievement.condition.split('>= ')[1]);
                    break;
                case 'reputation':
                    unlocked = survivor.reputation >= parseInt(achievement.condition.split('>= ')[1]);
                    break;
                case 'credibility':
                    unlocked = survivor.credibility >= parseInt(achievement.condition.split('>= ')[1]);
                    break;
                case 'stressResistance':
                    unlocked = survivor.stressResistance >= parseInt(achievement.condition.split('>= ')[1]);
                    break;
                case 'perfectStreak':
                    unlocked = survivor.perfectStreak >= parseInt(achievement.condition.split('>= ')[1]);
                    break;
                case 'fans':
                    unlocked = survivor.fans >= parseInt(achievement.condition.split('>= ')[1]);
                    break;
                case 'emergencyCount':
                    unlocked = survivor.emergencyCount >= parseInt(achievement.condition.split('>= ')[1]);
                    break;
            }

            if (unlocked) {
                survivor.achievements.push(achievement.id);
                newAchievements.push(achievement);
                if (achievement.reward) {
                    if (achievement.reward.reputation) {
                        survivor.reputation = Math.min(100, survivor.reputation + achievement.reward.reputation);
                    }
                    if (achievement.reward.credibility) {
                        survivor.credibility = Math.min(100, survivor.credibility + achievement.reward.credibility);
                    }
                    if (achievement.reward.stressResistance) {
                        survivor.stressResistance = Math.min(100, survivor.stressResistance + achievement.reward.stressResistance);
                    }
                }
            }
        });

        return newAchievements;
    }

    calculateHostInfluence(survivor, programId) {
        if (!survivor) return { moraleMod: 1, trustMod: 1, mistakeChance: 0, fatigueAdded: 0 };

        const fatiguePenalty = Math.max(0, (survivor.fatigue - 30) / 70);
        let effectiveStress = survivor.stressResistance / 100;
        let effectiveCredibility = survivor.credibility / 100;

        const reputationBonus = survivor.reputation / 200;

        let moraleMod = 1 + (effectiveCredibility * 0.3) + (survivor.voiceStyle.moraleBonus / 100) - (fatiguePenalty * 0.5) + reputationBonus;
        let trustMod = 1 + (effectiveCredibility * 0.4) + (survivor.voiceStyle.trustBonus / 100) - (fatiguePenalty * 0.3) + reputationBonus * 0.8;

        if (survivor.personality) {
            switch (survivor.personality.id) {
                case 'optimistic':
                    moraleMod += 0.1;
                    effectiveStress -= 0.05;
                    break;
                case 'serious':
                    trustMod += 0.1;
                    moraleMod -= 0.05;
                    break;
                case 'sensitive':
                    if (programId === 'story') moraleMod += 0.15;
                    break;
                case 'resilient':
                    break;
                case 'charismatic':
                    break;
            }
        }

        if (programId && survivor.voiceStyle.specialty) {
            const specialty = GameData.hostSpecialties.find(s => s.id === survivor.voiceStyle.specialty);
            if (specialty && specialty.programBonus === programId) {
                moraleMod += 0.2;
                trustMod += 0.15;
            }
        }

        const fatigueFactor = fatiguePenalty * (1 - effectiveStress);
        let mistakeChance = Math.min(0.8, survivor.mistakeRate / 100 + fatigueFactor * 0.6);

        const expBonus = Math.min(0.2, survivor.hostExperience / 500);
        mistakeChance = Math.max(0.01, mistakeChance - expBonus);

        let fatigueAdded = 15 + Math.floor(fatiguePenalty * 10);
        if (survivor.personality && survivor.personality.id === 'resilient') {
            fatigueAdded = Math.floor(fatigueAdded * 0.8);
        }

        return { 
            moraleMod: Math.max(0.3, moraleMod), 
            trustMod: Math.max(0.3, trustMod), 
            mistakeChance: Math.max(0, mistakeChance), 
            fatigueAdded 
        };
    }

    processHostMistake(survivor) {
        const fatiguePenalty = Math.max(0, (survivor.fatigue - 30) / 70);
        const effectiveStress = survivor.stressResistance / 100;
        const mistakeChance = Math.min(0.8, survivor.mistakeRate / 100 + fatiguePenalty * (1 - effectiveStress) * 0.6);

        if (Math.random() > mistakeChance) return null;

        let pool;
        if (fatiguePenalty > 0.7 && Math.random() < 0.4) {
            pool = GameData.hostMistakeEvents.filter(e => e.type === 'breakdown');
        } else if (fatiguePenalty > 0.4 && Math.random() < 0.3) {
            pool = GameData.hostMistakeEvents.filter(e => e.type === 'emotional');
        } else {
            pool = GameData.hostMistakeEvents.filter(e => e.type === 'slip');
        }

        const event = pool[Math.floor(Math.random() * pool.length)];
        return {
            ...event,
            text: event.text.replace('{name}', survivor.name)
        };
    }

    generateAudienceComments() {
        const comments = [];
        const hostCommentTypes = {};
        const slots = ['morning', 'afternoon', 'evening'];

        slots.forEach(slot => {
            const hostId = this.gameState.scheduleHosts[slot];
            const programId = this.gameState.schedule[slot];
            if (!hostId || !programId) return;

            const host = this.gameState.survivors.find(s => s.id === hostId);
            if (!host) return;

            const fatiguePenalty = Math.max(0, (host.fatigue - 30) / 70);
            const repLevel = this.getReputationLevel(host.reputation);

            let comment;
            let commentType;

            if (fatiguePenalty > 0.7 && Math.random() < 0.5) {
                const pool = GameData.audienceCommentPool.breakdown;
                comment = pool[Math.floor(Math.random() * pool.length)];
                commentType = 'breakdown';
            } else if (fatiguePenalty > 0.4 && Math.random() < 0.4) {
                const pool = GameData.audienceCommentPool.bad;
                comment = pool[Math.floor(Math.random() * pool.length)];
                commentType = 'bad';
            } else if (fatiguePenalty > 0.3 && Math.random() < 0.25) {
                const pool = GameData.audienceCommentPool.mistake;
                comment = pool[Math.floor(Math.random() * pool.length)];
                commentType = 'mistake';
            } else if (host.reputation >= 40 && host.credibility >= 50) {
                const pool = GameData.audienceCommentPool.good;
                comment = pool[Math.floor(Math.random() * pool.length)];
                commentType = 'good';
            } else if (host.credibility >= 35) {
                const pool = GameData.audienceCommentPool.neutral;
                comment = pool[Math.floor(Math.random() * pool.length)];
                commentType = 'neutral';
            } else {
                const pool = GameData.audienceCommentPool.neutral;
                comment = pool[Math.floor(Math.random() * pool.length)];
                commentType = 'neutral';
            }

            comments.push({
                day: this.gameState.day,
                slot: slot,
                hostName: host.name,
                hostId: host.id,
                hostRep: repLevel.name,
                comment: comment.replace('{name}', host.name),
                type: commentType
            });

            if (!hostCommentTypes[host.id]) {
                hostCommentTypes[host.id] = commentType;
            } else {
                const priority = ['breakdown', 'bad', 'mistake', 'neutral', 'good'];
                if (priority.indexOf(commentType) < priority.indexOf(hostCommentTypes[host.id])) {
                    hostCommentTypes[host.id] = commentType;
                }
            }
        });

        this.gameState.audienceComments = comments.concat(this.gameState.audienceComments).slice(0, 50);
        return hostCommentTypes;
    }

    renderHostManagement() {
        const container = document.getElementById('hostManagement');
        if (!container) return;

        this.renderHostQuickAssign();
        this.renderHostRoster();
        this.renderHostDetail();
        this.renderAudienceComments();
    }

    renderHostQuickAssign() {
        ['morning', 'afternoon', 'evening'].forEach(slot => {
            const selectId = 'quickAssign' + slot.charAt(0).toUpperCase() + slot.slice(1);
            const select = document.getElementById(selectId);
            const preview = document.getElementById(slot + 'Preview');
            if (!select || !preview) return;

            const currentHostId = this.gameState.scheduleHosts[slot];
            select.innerHTML = '<option value="">-- 不指定 --</option>';
            this.gameState.survivors.forEach(s => {
                const option = document.createElement('option');
                option.value = s.id;
                const fatigueWarning = s.fatigue >= 70 ? ' ⚠️疲劳' : s.fatigue >= 40 ? ' 😐疲倦' : '';
                const repLevel = this.getReputationLevel(s.reputation);
                option.textContent = `${s.name} 🎙️${s.voiceStyle.name} ${repLevel.name}${fatigueWarning}`;
                if (s.id === currentHostId) option.selected = true;
                select.appendChild(option);
            });

            if (currentHostId) {
                const host = this.gameState.survivors.find(s => s.id === currentHostId);
                if (host) {
                    const influence = this.calculateHostInfluence(host);
                    const moraleText = influence.moraleMod >= 1 ? `❤️+${Math.round((influence.moraleMod - 1) * 100)}%` : `❤️${Math.round((influence.moraleMod - 1) * 100)}%`;
                    const trustText = influence.trustMod >= 1 ? `🤝+${Math.round((influence.trustMod - 1) * 100)}%` : `🤝${Math.round((influence.trustMod - 1) * 100)}%`;
                    const riskText = influence.mistakeChance > 0.3 ? `⚠️失误${Math.round(influence.mistakeChance * 100)}%` : '';
                    const fatigueText = `😴+${influence.fatigueAdded}`;
                    preview.innerHTML = `<span class="preview-effect ${influence.moraleMod >= 1 ? 'positive' : 'negative'}">${moraleText}</span> <span class="preview-effect ${influence.trustMod >= 1 ? 'positive' : 'negative'}">${trustText}</span> <span class="preview-effect info">${fatigueText}</span>${riskText ? ` <span class="preview-effect negative">${riskText}</span>` : ''}`;
                } else {
                    preview.innerHTML = '';
                }
            } else {
                preview.innerHTML = '<span style="color:#888;font-size:11px">未指定主播</span>';
            }
        });
    }

    renderHostRoster() {
        const container = document.querySelector('.host-roster');
        if (!container) return;

        container.innerHTML = '';
        this.gameState.survivors.forEach(s => {
            const repLevel = this.getReputationLevel(s.reputation);
            const effectiveMistake = Math.min(80, s.mistakeRate + Math.max(0, (s.fatigue - 30) / 70 * (1 - s.stressResistance / 100) * 60));
            const isHosting = Object.values(this.gameState.scheduleHosts).includes(s.id);
            const slotsHosting = Object.entries(this.gameState.scheduleHosts)
                .filter(([_, id]) => id === s.id)
                .map(([slot]) => {
                    const names = { morning: '早间', afternoon: '午间', evening: '晚间' };
                    return names[slot];
                });

            const isSelected = this.selectedHostId === s.id;

            const card = document.createElement('div');
            card.className = 'host-detail-card' + (s.fatigue >= 70 ? ' host-critical' : s.fatigue >= 40 ? ' host-tired' : '') + (isSelected ? ' host-selected' : '');
            card.innerHTML = `
                <div class="host-detail-header">
                    <span class="host-detail-name">${s.name}</span>
                    <span class="rep-badge ${repLevel.cls}">${repLevel.name}</span>
                </div>
                <div class="host-detail-voice">🎙️ ${s.voiceStyle.name} - ${s.voiceStyle.desc}</div>
                <div class="host-personality">🧩 ${s.personality.name} - ${s.personality.desc}</div>
                <div class="host-quick-stats">
                    <span class="qs-item ${s.credibility >= 60 ? 'good' : s.credibility >= 35 ? 'warn' : 'bad'}" title="可信度">🤝${s.credibility}</span>
                    <span class="qs-item ${s.stressResistance >= 60 ? 'good' : s.stressResistance >= 35 ? 'warn' : 'bad'}" title="抗压能力">💪${s.stressResistance}</span>
                    <span class="qs-item ${s.fatigue >= 70 ? 'bad' : s.fatigue >= 40 ? 'warn' : 'good'}" title="疲劳">😴${s.fatigue}%</span>
                    <span class="qs-item ${effectiveMistake <= 15 ? 'good' : effectiveMistake <= 35 ? 'warn' : 'bad'}" title="失误率">⚠️${Math.round(effectiveMistake)}%</span>
                    <span class="qs-item" title="声誉">⭐${s.reputation}</span>
                    <span class="qs-item info" title="粉丝数">❤️${s.fans}</span>
                </div>
                <div class="host-achievements-mini">
                    ${s.achievements.slice(0, 5).map(achId => {
                        const ach = GameData.hostAchievements.find(a => a.id === achId);
                        return ach ? `<span class="mini-achievement" title="${ach.name}: ${ach.desc}">${ach.icon}</span>` : '';
                    }).join('')}
                    ${s.achievements.length > 5 ? `<span class="mini-achievement more">+${s.achievements.length - 5}</span>` : ''}
                </div>
                ${isHosting ? `<div class="hosting-indicator-inline">📢 主持: ${slotsHosting.join(', ')}</div>` : ''}
                ${s.fatigue >= 70 ? '<div class="fatigue-warning">⚠️ 疲劳过高！极易口误或崩溃</div>' : s.fatigue >= 40 ? '<div class="fatigue-warning mild">😐 疲劳偏高，注意休息</div>' : ''}
            `;
            card.addEventListener('click', () => {
                this.selectedHostId = this.selectedHostId === s.id ? null : s.id;
                this.renderHostManagement();
            });
            container.appendChild(card);
        });
    }

    renderHostDetail() {
        const section = document.getElementById('hostDetailSection');
        const content = document.getElementById('hostDetailContent');
        if (!section || !content) return;

        if (!this.selectedHostId) {
            section.style.display = 'none';
            return;
        }

        const s = this.gameState.survivors.find(sv => sv.id === this.selectedHostId);
        if (!s) {
            section.style.display = 'none';
            return;
        }

        section.style.display = '';

        const repLevel = this.getReputationLevel(s.reputation);
        const influence = this.calculateHostInfluence(s);
        const effectiveMistake = Math.min(80, s.mistakeRate + Math.max(0, (s.fatigue - 30) / 70 * (1 - s.stressResistance / 100) * 60));
        const isHosting = Object.values(this.gameState.scheduleHosts).includes(s.id);

        const hostComments = this.gameState.audienceComments.filter(c => c.hostName === s.name).slice(0, 8);
        let commentsHtml = '';
        if (hostComments.length === 0) {
            commentsHtml = '<p class="no-comments">暂无关于该主播的评价。</p>';
        } else {
            hostComments.forEach(c => {
                const slotNames = { morning: '🌅 早间', afternoon: '☀️ 午间', evening: '🌙 晚间' };
                commentsHtml += `<div class="audience-comment ${c.type}">
                    <div class="comment-header">
                        <span class="comment-day">第${c.day}天 ${slotNames[c.slot] || ''}</span>
                    </div>
                    <div class="comment-text">${c.comment}</div>
                </div>`;
            });
        }

        const canRest = !isHosting && s.fatigue > 0 && !this.gameState.todayActions.hostRestDone;

        content.innerHTML = `
            <div class="detail-top">
                <div class="detail-identity">
                    <div class="detail-name">${s.name} <span class="rep-badge ${repLevel.cls}">${repLevel.name}</span></div>
                    <div class="detail-voice-full">🎙️ ${s.voiceStyle.name} — ${s.voiceStyle.desc}</div>
                    <div class="detail-voice-effect">声音加成: 🤝信任+${s.voiceStyle.trustBonus}% | ❤️民心+${s.voiceStyle.moraleBonus}%</div>
                    <div class="detail-specialty">🎯 专精: ${GameData.hostSpecialties.find(sp => sp.id === s.voiceStyle.specialty)?.name || '无'} - ${GameData.hostSpecialties.find(sp => sp.id === s.voiceStyle.specialty)?.desc || ''}</div>
                    <div class="detail-rep-desc">📈 当前等级: ${this.getReputationLevelInfo(s.reputation).effectDesc}</div>
                </div>
                ${canRest ? `<button class="btn btn-rest" data-survivor="${s.id}">😴 安排休息</button>` : ''}
                ${isHosting ? '<span class="hosting-indicator">📢 正在主持</span>' : ''}
            </div>
            <div class="detail-bars">
                <div class="detail-bar-row">
                    <span class="db-label">🤝 可信度</span>
                    <div class="db-bar"><div class="db-fill credibility" style="width:${s.credibility}%"></div></div>
                    <span class="db-val">${s.credibility}</span>
                </div>
                <div class="detail-bar-row">
                    <span class="db-label">💪 抗压能力</span>
                    <div class="db-bar"><div class="db-fill stress" style="width:${s.stressResistance}%"></div></div>
                    <span class="db-val">${s.stressResistance}</span>
                </div>
                <div class="detail-bar-row">
                    <span class="db-label">😴 疲劳</span>
                    <div class="db-bar"><div class="db-fill fatigue" style="width:${s.fatigue}%"></div></div>
                    <span class="db-val ${s.fatigue >= 70 ? 'val-danger' : ''}">${s.fatigue}%</span>
                </div>
                <div class="detail-bar-row">
                    <span class="db-label">⚠️ 失误率</span>
                    <div class="db-bar"><div class="db-fill mistake" style="width:${Math.round(effectiveMistake)}%"></div></div>
                    <span class="db-val ${effectiveMistake >= 40 ? 'val-danger' : ''}">${Math.round(effectiveMistake)}%</span>
                </div>
                <div class="detail-bar-row">
                    <span class="db-label">⭐ 声誉</span>
                    <div class="db-bar"><div class="db-fill reputation" style="width:${Math.min(100, s.reputation)}%"></div></div>
                    <span class="db-val">${s.reputation}</span>
                </div>
            </div>
            <div class="detail-influence">
                <div class="influence-title">📊 主持效果预览</div>
                <div class="influence-grid">
                    <div class="inf-item ${influence.moraleMod >= 1 ? 'inf-positive' : 'inf-negative'}">
                        <span>❤️ 民心效果</span>
                        <span>${influence.moraleMod >= 1 ? '+' : ''}${Math.round((influence.moraleMod - 1) * 100)}%</span>
                    </div>
                    <div class="inf-item ${influence.trustMod >= 1 ? 'inf-positive' : 'inf-negative'}">
                        <span>🤝 信任效果</span>
                        <span>${influence.trustMod >= 1 ? '+' : ''}${Math.round((influence.trustMod - 1) * 100)}%</span>
                    </div>
                    <div class="inf-item ${influence.mistakeChance > 0.3 ? 'inf-negative' : 'inf-positive'}">
                        <span>⚠️ 失误风险</span>
                        <span>${Math.round(influence.mistakeChance * 100)}%</span>
                    </div>
                    <div class="inf-item inf-info">
                        <span>😴 疲劳增量</span>
                        <span>+${influence.fatigueAdded}</span>
                    </div>
                </div>
                ${s.fatigue >= 70 ? '<div class="influence-warning">🔴 疲劳过高！可能发生口误甚至情绪崩溃，严重损害节目效果和声誉</div>' : s.fatigue >= 50 ? '<div class="influence-warning mild">🟡 疲劳较高，失误风险上升，建议安排休息</div>' : '<div class="influence-ok">🟢 状态良好，可以放心安排主持</div>'}
            </div>
            <div class="detail-trait-section">
                <div class="trait-title">🧩 性格特质: <span class="trait-name">${s.personality.name}</span></div>
                <div class="trait-desc">${s.personality.desc}</div>
            </div>
            <div class="detail-stats-grid">
                <div class="stat-card">
                    <div class="stat-card-value">${s.fans}</div>
                    <div class="stat-card-label">❤️ 粉丝数</div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-value">${s.perfectStreak}</div>
                    <div class="stat-card-label">✨ 完美连胜</div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-value">${s.totalGoodShows}</div>
                    <div class="stat-card-label">✅ 成功节目</div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-value">${s.bestReputation}</div>
                    <div class="stat-card-label">🏆 最高声誉</div>
                </div>
            </div>
            <div class="detail-meta">
                <span>📋 主持经验: ${s.hostExperience}次</span>
                <span>📅 累计天数: ${s.totalDaysHosted}天</span>
                <span>🛡️ 基础失误率: ${s.mistakeRate}%</span>
                <span>🚨 紧急播报: ${s.emergencyCount}次</span>
            </div>
            <div class="detail-achievements">
                <div class="ach-section-title">🏅 已获成就 (${s.achievements.length}/${GameData.hostAchievements.length})</div>
                <div class="achievement-list">
                    ${GameData.hostAchievements.map(ach => {
                        const unlocked = s.achievements.includes(ach.id);
                        return `<div class="achievement-item ${unlocked ? 'unlocked' : 'locked'}" title="${ach.desc}">
                            <span class="ach-icon">${unlocked ? ach.icon : '🔒'}</span>
                            <span class="ach-name">${ach.name}</span>
                        </div>`;
                    }).join('')}
                </div>
            </div>
            <div class="detail-host-comments">
                <div class="dhc-title">💬 关于${s.name}的听众评价</div>
                ${commentsHtml}
            </div>
        `;

        const restBtn = content.querySelector('.btn-rest');
        if (restBtn) {
            restBtn.addEventListener('click', () => this.restHost(restBtn.dataset.survivor));
        }
    }

    renderAudienceComments() {
        const commentsContainer = document.querySelector('.audience-comments-list');
        const filterSelect = document.getElementById('commentFilter');
        if (!commentsContainer) return;

        if (filterSelect) {
            const currentVal = filterSelect.value;
            filterSelect.innerHTML = '<option value="all">全部主播</option>';
            const hostNames = [...new Set(this.gameState.audienceComments.map(c => c.hostName))];
            hostNames.forEach(name => {
                const opt = document.createElement('option');
                opt.value = name;
                opt.textContent = name;
                if (name === currentVal) opt.selected = true;
                filterSelect.appendChild(opt);
            });
            this.commentFilterHost = filterSelect.value;
        }

        let comments = [...this.gameState.audienceComments];

        if (this.commentFilterHost && this.commentFilterHost !== 'all') {
            comments = comments.filter(c => c.hostName === this.commentFilterHost);
        }
        if (this.commentFilterType && this.commentFilterType !== 'all') {
            comments = comments.filter(c => c.type === this.commentFilterType);
        }

        commentsContainer.innerHTML = '';
        if (comments.length === 0) {
            commentsContainer.innerHTML = '<p class="no-comments">暂无听众评价，安排主播主持节目后将会出现评价。</p>';
        } else {
            comments.slice(0, 20).forEach(c => {
                const div = document.createElement('div');
                div.className = 'audience-comment ' + c.type;
                const slotNames = { morning: '🌅 早间', afternoon: '☀️ 午间', evening: '🌙 晚间' };
                div.innerHTML = `
                    <div class="comment-header">
                        <span class="comment-day">第${c.day}天 ${slotNames[c.slot] || ''}</span>
                        <span class="comment-host">${c.hostName} <small>${c.hostRep}</small></span>
                    </div>
                    <div class="comment-text">${c.comment}</div>
                `;
                commentsContainer.appendChild(div);
            });
        }
    }

    restHost(survivorId) {
        const survivor = this.gameState.survivors.find(s => s.id === survivorId);
        if (!survivor) return;

        const isHosting = Object.values(this.gameState.scheduleHosts).includes(survivor.id);
        if (isHosting) {
            this.showEvent('无法休息', `${survivor.name} 正在主持节目，无法安排休息！`, []);
            return;
        }

        if (this.gameState.todayActions.hostRestDone) {
            this.showEvent('无法休息', '今日已安排过主播休息，明日再来。', []);
            return;
        }

        const fatigueReduced = Math.min(survivor.fatigue, 25 + Math.floor(Math.random() * 10));
        survivor.fatigue = Math.max(0, survivor.fatigue - fatigueReduced);
        this.gameState.todayActions.hostRestDone = true;

        if (this.gameState.resources.medicine > 0 && survivor.fatigue > 30) {
            this.gameState.resources.medicine -= 1;
            survivor.fatigue = Math.max(0, survivor.fatigue - 15);
            this.showEvent('休息完成', `${survivor.name} 进行了休息并使用了药品，疲劳降低了 ${fatigueReduced + 15} 点。`, [
                { text: `😴 疲劳 -${fatigueReduced + 15}`, type: 'positive' },
                { text: '💊 药品 -1', type: 'negative' }
            ]);
        } else {
            this.showEvent('休息完成', `${survivor.name} 进行了休息，疲劳降低了 ${fatigueReduced} 点。`, [
                { text: `😴 疲劳 -${fatigueReduced}`, type: 'positive' }
            ]);
        }

        this.renderAll();
    }

    selectProgram(slot, programId) {
        this.gameState.schedule[slot] = programId;
        this.renderSchedule();
    }

    selectBroadcast(broadcastId) {
        this.gameState.selectedBroadcast = broadcastId;
        
        const msg = GameData.broadcastMessages.find(m => m.id === broadcastId);
        const preview = document.getElementById('broadcastPreview');
        
        const effectsText = Object.entries(msg.effects)
            .map(([k, v]) => `${this.getStatName(k)} ${v > 0 ? '+' : ''}${v}`)
            .join(' | ');
        
        preview.innerHTML = `
            <h4 style="color:#e94560; margin-bottom:10px">${msg.title}</h4>
            <p>${msg.content}</p>
            <p style="color:#888; font-size:12px; margin-top:10px">效果: ${effectsText} | 耗电: ⚡${msg.power}</p>
        `;
        
        this.renderBroadcasts();
    }

    doBroadcast() {
        const msg = GameData.broadcastMessages.find(m => m.id === this.gameState.selectedBroadcast);
        if (!msg || this.gameState.todayActions.broadcastDone) return;

        if (this.gameState.status.power < msg.power) {
            this.showEvent('电力不足', '电量不足，无法进行播报！', [{ text: '⚡电量不足', type: 'negative' }]);
            return;
        }

        this.applyEffects(msg.effects);
        this.gameState.status.power -= msg.power;
        this.gameState.todayActions.broadcastDone = true;

        const effectTags = Object.entries(msg.effects)
            .filter(([_, v]) => v !== 0)
            .map(([k, v]) => ({
                text: `${this.getStatName(k)} ${v > 0 ? '+' : ''}${v}`,
                type: v > 0 ? 'positive' : 'negative'
            }));

        this.showEvent('播报完成', `已播报：${msg.title}`, effectTags);
        this.renderAll();
    }

    generateQuestion() {
        if (this.gameState.todayActions.qaDone >= 3) {
            this.gameState.currentQuestion = null;
        } else {
            const available = GameData.questionBank.filter(q => 
                !this.gameState.answeredQuestions.some(a => a.question === q.question)
            );
            
            if (available.length > 0) {
                this.gameState.currentQuestion = available[Math.floor(Math.random() * available.length)];
            } else {
                this.gameState.currentQuestion = GameData.questionBank[Math.floor(Math.random() * GameData.questionBank.length)];
            }
        }
        this.renderQuestion();
    }

    answerQuestion(optionIndex) {
        const question = this.gameState.currentQuestion;
        if (!question) return;

        const option = question.options[optionIndex];
        this.applyEffects(option.effects);
        this.gameState.todayActions.qaDone++;

        this.gameState.answeredQuestions.push({
            question: question.question,
            answer: option.text,
            correct: option.correct,
            day: this.gameState.day
        });

        const effectTags = Object.entries(option.effects)
            .filter(([_, v]) => v !== 0)
            .map(([k, v]) => ({
                text: `${this.getStatName(k)} ${v > 0 ? '+' : ''}${v}`,
                type: v > 0 ? 'positive' : 'negative'
            }));

        const title = option.correct ? '回答正确！' : '回答不佳...';
        this.showEvent(title, option.text, effectTags);

        this.generateQuestion();
        this.renderStatus();
    }

    doRepair() {
        const eqId = document.getElementById('repairEquipment').value;
        const survivorId = document.getElementById('repairSurvivor').value;
        
        if (!eqId || !survivorId) return;

        const equipment = this.gameState.equipment.find(e => e.id === eqId);
        const survivor = this.gameState.survivors.find(s => s.id === survivorId);
        
        if (!equipment || !survivor) return;

        if (this.gameState.resources.parts < equipment.repairCost) {
            this.showEvent('零件不足', '没有足够的零件进行维修！', [{ text: '🔧零件不足', type: 'negative' }]);
            return;
        }

        this.gameState.resources.parts -= equipment.repairCost;
        
        const repairBonus = survivor.skill === '维修' ? 15 : 0;
        const repairAmount = 25 + repairBonus;
        equipment.condition = Math.min(100, equipment.condition + repairAmount);
        
        survivor.fatigue += 20;
        survivor.task = `维修 ${equipment.name}`;
        
        this.gameState.todayActions.repairDone.push(eqId);

        this.showEvent('维修完成', `${survivor.name} 完成了 ${equipment.name} 的维修工作！`, [
            { text: `🔧 ${equipment.name} +${repairAmount}%`, type: 'positive' },
            { text: `😴 ${survivor.name} 疲劳 +20`, type: 'negative' }
        ]);

        this.renderAll();
    }

    suppressRumor() {
        const rumorId = document.getElementById('rumorToSuppress').value;
        if (!rumorId) return;

        const rumor = this.gameState.rumors.find(r => r.id === rumorId);
        if (!rumor) return;

        if (this.gameState.status.power < 8) {
            this.showEvent('电力不足', '电量不足，无法发布澄清广播！', [{ text: '⚡电量不足', type: 'negative' }]);
            return;
        }

        this.gameState.status.power -= 8;
        rumor.severity -= 40;
        this.gameState.status.rumor -= 15;
        this.gameState.status.fatigue += 10;
        this.gameState.todayActions.rumorSuppressDone.push(rumorId);

        let effectTags = [
            { text: `🗣️ 谣言 -40%`, type: 'positive' },
            { text: `😴 疲劳 +10`, type: 'negative' }
        ];

        if (rumor.severity <= 0) {
            this.gameState.rumors = this.gameState.rumors.filter(r => r.id !== rumorId);
            this.gameState.status.morale += 10;
            effectTags.push({ text: '✅ 谣言已平息', type: 'positive' });
            effectTags.push({ text: '❤️ 民心 +10', type: 'positive' });
        }

        this.showEvent('发布澄清', `针对"${rumor.title}"发布了官方澄清消息。`, effectTags);
        this.renderAll();
    }

    applyEffects(effects) {
        Object.entries(effects).forEach(([key, value]) => {
            if (key === 'trust') {
                this.gameState.districts.forEach(d => {
                    d.trust = Math.max(0, Math.min(100, d.trust + value));
                });
            } else if (this.gameState.status[key] !== undefined) {
                this.gameState.status[key] = Math.max(0, Math.min(100, this.gameState.status[key] + value));
            } else if (this.gameState.resources[key] !== undefined) {
                this.gameState.resources[key] = Math.max(0, this.gameState.resources[key] + value);
            }
        });
    }

    generateDailyRumors() {
        if (Math.random() < 0.6) {
            this.gameState.rumors.push(this.generateRumor());
        }
        if (this.gameState.day > 3 && Math.random() < 0.4) {
            this.gameState.rumors.push(this.generateRumor());
        }
    }

    endDay() {
        const dayEffects = {
            power: 0,
            noise: 0,
            rumor: 0,
            fatigue: 0,
            morale: 0,
            food: 0
        };

        let totalPowerUsed = 0;
        const hostMistakes = [];

        ['morning', 'afternoon', 'evening'].forEach(slot => {
            const programId = this.gameState.schedule[slot];
            if (programId) {
                const program = GameData.programTypes.find(p => p.id === programId);
                if (program) {
                    totalPowerUsed += program.power;

                    const hostId = this.gameState.scheduleHosts[slot];
                    const host = this.gameState.survivors.find(s => s.id === hostId);
                    const influence = this.calculateHostInfluence(host, programId);

                    Object.entries(program.effects).forEach(([k, v]) => {
                        if (dayEffects[k] !== undefined) {
                            let modValue = v;
                            if (k === 'morale') modValue = Math.round(v * influence.moraleMod);
                            else if (k === 'trust') modValue = Math.round(v * influence.trustMod);
                            dayEffects[k] += modValue;
                        }
                    });

                    if (host) {
                        host.fatigue = Math.min(100, host.fatigue + influence.fatigueAdded);
                        host.hostExperience += 1;
                        host.totalDaysHosted += 1;

                        if (programId === 'emergency') {
                            host.emergencyCount += 1;
                        }

                        const mistake = this.processHostMistake(host);
                        if (mistake) {
                            hostMistakes.push({ ...mistake, hostName: host.name, slot: slot });
                            dayEffects.morale += mistake.moraleChange;
                            dayEffects.rumor += mistake.rumorChange;
                            this.gameState.districts.forEach(d => {
                                d.trust = Math.max(0, d.trust + mistake.trustChange);
                            });

                            host.perfectStreak = 0;
                            host.totalBadShows += 1;

                            if (mistake.type === 'breakdown') {
                                host.reputation = Math.max(0, host.reputation - 10);
                                host.credibility = Math.max(10, host.credibility - 5);
                            } else if (mistake.type === 'emotional') {
                                host.reputation = Math.max(0, host.reputation - 5);
                            } else {
                                host.reputation = Math.max(0, host.reputation - 2);
                            }
                        } else {
                            host.perfectStreak += 1;
                            host.totalGoodShows += 1;
                            host.credibility = Math.min(100, host.credibility + 1);

                            const repGain = Math.max(1, Math.round(
                                (host.credibility / 50) * 3 +
                                (host.stressResistance / 80) * 2 +
                                (host.perfectStreak > 5 ? 2 : 0) -
                                Math.max(0, (host.fatigue - 50) / 20)
                            ));
                            host.reputation = Math.min(100, host.reputation + Math.max(1, repGain));
                        }

                        if (host.reputation > host.bestReputation) {
                            host.bestReputation = host.reputation;
                        }
                    }
                }
            }
        });

        dayEffects.power -= totalPowerUsed;

        const survivorCount = this.gameState.survivors.length;
        dayEffects.food -= survivorCount;
        this.gameState.resources.food += dayEffects.food;

        this.gameState.survivors.forEach(s => {
            if (s.fatigue > 0) {
                s.fatigue = Math.max(0, s.fatigue - 30);
            }
            if (s.task) {
                s.task = null;
            }
            if (!Object.values(this.gameState.scheduleHosts).includes(s.id)) {
                s.reputation = Math.max(0, s.reputation - 1);
            }
        });

        this.gameState.rumors.forEach(rumor => {
            rumor.severity += 10;
            dayEffects.rumor += 5;
        });

        this.gameState.rumors = this.gameState.rumors.filter(r => r.severity <= 100);
        this.gameState.rumors.forEach(r => {
            if (r.severity >= 80) {
                dayEffects.morale -= 8;
            }
        });

        if (this.gameState.status.power <= this.gameState.thresholds.power) {
            dayEffects.morale -= 10;
        }
        if (this.gameState.status.noise >= this.gameState.thresholds.noise) {
            dayEffects.morale -= 5;
            dayEffects.fatigue += 10;
        }
        if (this.gameState.status.rumor >= this.gameState.thresholds.rumor) {
            dayEffects.morale -= 15;
        }
        if (this.gameState.status.fatigue >= this.gameState.thresholds.fatigue) {
            dayEffects.morale -= 5;
        }
        if (this.gameState.status.morale <= this.gameState.thresholds.morale) {
            this.gameState.districts.forEach(d => {
                d.trust = Math.max(0, d.trust - 5);
            });
        }

        if (this.gameState.resources.food < 0) {
            dayEffects.morale -= 20;
            this.gameState.resources.food = 0;
            this.gameState.survivors.forEach(s => {
                s.health -= 10;
            });
        }

        Object.entries(dayEffects).forEach(([k, v]) => {
            if (k !== 'food' && this.gameState.status[k] !== undefined) {
                this.gameState.status[k] = Math.max(0, Math.min(100, this.gameState.status[k] + v));
            }
        });

        const hostCommentTypes = this.generateAudienceComments();

        const allNewAchievements = [];
        const fanGrowthSummary = [];
        this.gameState.survivors.forEach(survivor => {
            const isHosting = Object.values(this.gameState.scheduleHosts).includes(survivor.id);
            if (isHosting) {
                const hadMistake = hostMistakes.some(m => m.hostName === survivor.name);
                const commentType = hostCommentTypes[survivor.id] || 'neutral';
                const fanGrowth = this.calculateFanGrowth(survivor, hadMistake, commentType);
                survivor.fans = Math.max(0, survivor.fans + fanGrowth);
                if (fanGrowth !== 0) {
                    fanGrowthSummary.push({ name: survivor.name, growth: fanGrowth });
                }
            }
            
            const newAchievements = this.checkAchievements(survivor);
            if (newAchievements.length > 0) {
                allNewAchievements.push({ survivor: survivor.name, achievements: newAchievements });
            }
        });

        let summary = '正常';
        if (this.gameState.status.morale <= 20) summary = '危急';
        else if (this.gameState.status.morale <= 40) summary = '堪忧';
        else if (this.gameState.status.morale >= 80) summary = '良好';

        this.gameState.settlementHistory.push({
            day: this.gameState.day,
            effects: dayEffects,
            summary: summary,
            hostMistakes: hostMistakes,
            newAchievements: allNewAchievements,
            fanGrowth: fanGrowthSummary
        });

        this.showSettlementModal(dayEffects, summary, hostMistakes, allNewAchievements, fanGrowthSummary);

        this.gameState.day++;
        this.gameState.schedule = { morning: null, afternoon: null, evening: null };
        this.gameState.scheduleHosts = { morning: null, afternoon: null, evening: null };
        this.gameState.selectedBroadcast = null;
        this.gameState.currentQuestion = null;
        this.gameState.todayActions = {
            broadcastDone: false,
            qaDone: 0,
            repairDone: [],
            rumorSuppressDone: [],
            hostRestDone: false
        };

        this.generateDailyRumors();

        this.gameState.equipment.forEach(eq => {
            eq.condition = Math.max(0, eq.condition - 3);
        });

        if (Math.random() < 0.3) {
            this.gameState.resources.parts += Math.floor(Math.random() * 3) + 1;
        }
        if (Math.random() < 0.3) {
            this.gameState.resources.battery += Math.floor(Math.random() * 2) + 1;
        }
        if (Math.random() < 0.2) {
            this.gameState.resources.food += Math.floor(Math.random() * 5) + 2;
        }

        if (this.gameState.status.morale <= 0) {
            this.gameOver('民心崩溃', '广播站失去了所有听众的信任，人们不再相信你了...');
            return;
        }
        if (this.gameState.status.power <= 0 && this.gameState.resources.battery <= 0) {
            this.gameOver('电力耗尽', '所有电力来源都已耗尽，广播站陷入了黑暗...');
            return;
        }

        this.renderAll();
    }

    showSettlementModal(effects, summary, hostMistakes, newAchievements, fanGrowth) {
        let effectsHtml = '';
        Object.entries(effects).forEach(([stat, value]) => {
            if (value !== 0) {
                const className = value > 0 ? 'positive' : 'negative';
                const sign = value > 0 ? '+' : '';
                effectsHtml += `<span class="effect-tag ${className}">${this.getStatName(stat)} ${sign}${value}</span>`;
            }
        });

        if (hostMistakes && hostMistakes.length > 0) {
            effectsHtml += '<div class="mistake-section">';
            hostMistakes.forEach(m => {
                const cls = m.type === 'breakdown' ? 'negative' : m.type === 'emotional' ? 'negative' : 'negative';
                effectsHtml += `<span class="effect-tag ${cls}">⚠️ ${m.text}</span>`;
            });
            effectsHtml += '</div>';
        }

        if (fanGrowth && fanGrowth.length > 0) {
            effectsHtml += '<div class="fan-growth-section">';
            effectsHtml += '<div class="section-title">🎵 粉丝变化</div>';
            fanGrowth.forEach(fg => {
                const cls = fg.growth > 0 ? 'positive' : 'negative';
                const sign = fg.growth > 0 ? '+' : '';
                effectsHtml += `<span class="effect-tag ${cls}">${fg.name} 粉丝 ${sign}${fg.growth}</span>`;
            });
            effectsHtml += '</div>';
        }

        if (newAchievements && newAchievements.length > 0) {
            effectsHtml += '<div class="achievement-section">';
            effectsHtml += '<div class="section-title">🏆 成就解锁！</div>';
            newAchievements.forEach(item => {
                item.achievements.forEach(ach => {
                    effectsHtml += `<span class="effect-tag achievement">${ach.icon} ${item.survivor}: ${ach.name}</span>`;
                });
            });
            effectsHtml += '</div>';
        }

        document.getElementById('modalTitle').textContent = `第 ${this.gameState.day} 天结算 - ${summary}`;
        document.getElementById('modalText').textContent = '今日运营已结束，以下是今日总结：';
        document.getElementById('modalEffects').innerHTML = effectsHtml;
        document.getElementById('eventModal').classList.add('active');
    }

    showEvent(title, text, effects) {
        let effectsHtml = '';
        effects.forEach(e => {
            effectsHtml += `<span class="effect-tag ${e.type}">${e.text}</span>`;
        });

        document.getElementById('modalTitle').textContent = title;
        document.getElementById('modalText').textContent = text;
        document.getElementById('modalEffects').innerHTML = effectsHtml;
        document.getElementById('eventModal').classList.add('active');
    }

    closeModal() {
        document.getElementById('eventModal').classList.remove('active');
    }

    gameOver(title, message) {
        this.gameState.gameOver = true;
        this.showEvent(`游戏结束 - ${title}`, message + `\n你坚持了 ${this.gameState.day} 天。`, []);
        document.getElementById('endDayBtn').disabled = true;
    }
}
