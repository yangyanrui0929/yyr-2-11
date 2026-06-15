// ??????????????????????????????
const GameData = {
    programTypes: [
        { id: 'music', name: '🎵 音乐节目', effects: { morale: 5, noise: 3, fatigue: -2 }, power: 5, desc: '播放轻松音乐' },
        { id: 'news', name: '📰 新闻播报', effects: { morale: 3, rumor: -5, trust: 5 }, power: 8, desc: '播报真实新闻' },
        { id: 'story', name: '📖 故事时间', effects: { morale: 8, fatigue: -5 }, power: 4, desc: '讲述精彩故事' },
        { id: 'education', name: '📚 知识讲座', effects: { morale: 4, trust: 8 }, power: 6, desc: '科普生存知识' },
        { id: 'interview', name: '🎙️ 幸存者访谈', effects: { morale: 6, trust: 10, rumor: -8 }, power: 10, desc: '采访幸存者' },
        { id: 'weather', name: '🌤️ 天气预报', effects: { morale: 2, trust: 3 }, power: 3, desc: '播报天气情况' },
        { id: 'silent', name: '🔇 静默时段', effects: { fatigue: -10, noise: -10 }, power: 1, desc: '关闭广播休息' },
        { id: 'emergency', name: '🚨 紧急广播', effects: { morale: -5, rumor: -15, trust: 15 }, power: 15, desc: '发布紧急通知' }
    ],

    questionBank: [
        {
            question: '听众问："外面的辐射情况怎么样了？我想出去寻找物资。"',
            options: [
                { text: '目前辐射较高，建议等待几日再行动', correct: true, effects: { trust: 5, morale: -2 } },
                { text: '辐射已经很安全了，随时可以出去', correct: false, effects: { trust: -10, rumor: 10 } },
                { text: '不清楚，你们自己看着办吧', correct: false, effects: { trust: -5, morale: -3 } }
            ]
        },
        {
            question: '听众问："听说东边的避难所有充足的食物，这是真的吗？"',
            options: [
                { text: '我们正在核实，请勿轻信谣言', correct: true, effects: { trust: 5, rumor: -5 } },
                { text: '没错，大家赶紧往东边去！', correct: false, effects: { trust: -15, rumor: 15, morale: -10 } },
                { text: '那边是陷阱，千万别去！', correct: false, effects: { trust: -8, rumor: 5 } }
            ]
        },
        {
            question: '听众问："饮用水应该怎么处理才安全？"',
            options: [
                { text: '建议煮沸后再饮用，或使用净水片', correct: true, effects: { trust: 8, morale: 3 } },
                { text: '看起来干净的水可以直接喝', correct: false, effects: { trust: -10, morale: -5 } },
                { text: '我不是专家，不知道', correct: false, effects: { trust: -3 } }
            ]
        },
        {
            question: '听众问："我的家人还在外面，我应该去找他们吗？"',
            options: [
                { text: '请先保持冷静，我们可以帮你广播寻人', correct: true, effects: { morale: 5, trust: 10 } },
                { text: '别去找了，他们肯定已经...', correct: false, effects: { morale: -15, trust: -10 } },
                { text: '赶紧去，晚了就来不及了！', correct: false, effects: { morale: -5, rumor: 5 } }
            ]
        },
        {
            question: '听众问："晚上总是听到奇怪的声音，是怪物吗？"',
            options: [
                { text: '可能是风声或建筑晃动，保持警惕但不必恐慌', correct: true, effects: { morale: 3, rumor: -8 } },
                { text: '是的！很危险，大家要小心！', correct: false, effects: { rumor: 15, morale: -10 } },
                { text: '我也听到了，太可怕了...', correct: false, effects: { rumor: 10, morale: -8 } }
            ]
        },
        {
            question: '听众问："什么时候才能恢复正常生活？"',
            options: [
                { text: '我们正在努力，保持希望，互相帮助', correct: true, effects: { morale: 10, trust: 5 } },
                { text: '永远不可能了，接受现实吧', correct: false, effects: { morale: -20, trust: -15 } },
                { text: '再过一个月就好了，我保证', correct: false, effects: { trust: -10, rumor: 5 } }
            ]
        },
        {
            question: '听众问："电池快用完了，有什么省电的方法吗？"',
            options: [
                { text: '关闭不必要的设备，改用手动照明', correct: true, effects: { trust: 8, morale: 2 } },
                { text: '尽情用吧，没电了再说', correct: false, effects: { trust: -5 } },
                { text: '可以用人力发电机，锻炼身体', correct: true, effects: { trust: 6, morale: 3 } }
            ]
        },
        {
            question: '听众问："有人说政府已经抛弃我们了，是真的吗？"',
            options: [
                { text: '目前没有官方消息，请不要传播未经证实的信息', correct: true, effects: { rumor: -10, trust: 8 } },
                { text: '是的，我们只能靠自己了', correct: false, effects: { rumor: 10, morale: -15 } },
                { text: '政府很快会来救我们的，耐心等待', correct: false, effects: { trust: -8, rumor: 5 } }
            ]
        },
        {
            question: '听众问："孩子一直哭，我该怎么安抚他？"',
            options: [
                { text: '抱着他轻声说话，给他讲故事', correct: true, effects: { morale: 8, trust: 5 } },
                { text: '让他哭，哭累了就好了', correct: false, effects: { morale: -5, trust: -3 } },
                { text: '给他点吃的，转移注意力', correct: true, effects: { morale: 5, trust: 3 } }
            ]
        },
        {
            question: '听众问："我发烧了，是不是被感染了？"',
            options: [
                { text: '先隔离观察，多喝水，如有其他症状及时告知', correct: true, effects: { trust: 10, rumor: -5 } },
                { text: '完了，你肯定被感染了！', correct: false, effects: { rumor: 15, morale: -10 } },
                { text: '别担心，只是普通感冒', correct: false, effects: { trust: -5, rumor: 8 } }
            ]
        }
    ],

    broadcastMessages: [
        { id: 'safe_zone', title: '📍 安全区通知', content: '城西区已确认安全，幸存者可前往临时避难所。', effects: { morale: 8, trust: 10, rumor: -5 }, power: 10 },
        { id: 'food_depot', title: '🍞 物资发放', content: '今日下午三点在中心广场发放应急物资，请携带身份证明。', effects: { morale: 12, trust: 8 }, power: 8 },
        { id: 'danger_warning', title: '⚠️ 危险警告', content: '工业区发现不明泄漏，请所有居民远离该区域。', effects: { morale: -3, trust: 15, rumor: -10 }, power: 12 },
        { id: 'rescue_team', title: '🚑 救援队消息', content: '搜救队已救出12名被困幸存者，正在送往医疗点。', effects: { morale: 15, trust: 12 }, power: 8 },
        { id: 'water_supply', title: '💧 供水恢复', content: '城东片区供水已恢复，请节约用水。', effects: { morale: 10, trust: 8 }, power: 6 },
        { id: 'curfew', title: '🌙 宵禁通知', content: '今晚十点至明日六点实行宵禁，请勿外出。', effects: { morale: -5, trust: 5, rumor: 5 }, power: 5 },
        { id: 'missing_person', title: '🔍 寻人启事', content: '寻找5岁女童小雨，穿红色外套，知情者请联系广播站。', effects: { morale: 3, trust: 10 }, power: 7 },
        { id: 'weather_alert', title: '🌪️ 天气预警', content: '预计明日有强暴雨，请做好防护准备。', effects: { morale: -2, trust: 12 }, power: 6 },
        { id: 'medical_help', title: '🏥 医疗援助', content: '临时医疗点24小时开放，有需要的居民可前往就诊。', effects: { morale: 8, trust: 10 }, power: 7 },
        { id: 'power_restore', title: '⚡ 电力恢复', content: '城南片区今晚八点恢复供电。', effects: { morale: 12, trust: 10 }, power: 5 }
    ],

    equipmentList: [
        { id: 'transmitter', name: '📡 主发射器', condition: 85, maxCondition: 100, repairCost: 3, repairTime: 2, effect: '广播范围' },
        { id: 'antenna', name: '📶 信号天线', condition: 70, maxCondition: 100, repairCost: 2, repairTime: 1, effect: '信号强度' },
        { id: 'generator', name: '🔋 备用发电机', condition: 90, maxCondition: 100, repairCost: 4, repairTime: 2, effect: '电力供应' },
        { id: 'mixer', name: '🎚️ 音频控制台', condition: 75, maxCondition: 100, repairCost: 2, repairTime: 1, effect: '音质效果' },
        { id: 'ups', name: '🔌 UPS电源', condition: 65, maxCondition: 100, repairCost: 3, repairTime: 1, effect: '电力稳定' }
    ],

    districts: [
        { id: 'east', name: '城东', trust: 60 },
        { id: 'west', name: '城西', trust: 50 },
        { id: 'south', name: '城南', trust: 55 },
        { id: 'north', name: '城北', trust: 45 },
        { id: 'center', name: '市中心', trust: 70 }
    ],

    survivorNames: ['李明', '王芳', '张伟', '刘洋', '陈静', '杨帆', '赵磊', '周婷', '吴强', '郑雪'],
    survivorSkills: ['维修', '医疗', '电力', '通讯', '搜索'],

    voiceStyles: [
        { id: 'deep', name: '沉稳低沉', desc: '声音厚实，给人安全感', trustBonus: 5, moraleBonus: 2, specialty: 'news' },
        { id: 'bright', name: '清亮温暖', desc: '声线清亮，令人安心', trustBonus: 3, moraleBonus: 5, specialty: 'music' },
        { id: 'husky', name: '沙哑沧桑', desc: '带着阅历感，有说服力', trustBonus: 4, moraleBonus: 1, specialty: 'story' },
        { id: 'sweet', name: '甜美柔和', desc: '温柔亲切，抚慰人心', trustBonus: 2, moraleBonus: 6, specialty: 'story' },
        { id: 'powerful', name: '激昂有力', desc: '铿锵有力，鼓舞士气', trustBonus: 1, moraleBonus: 7, specialty: 'emergency' },
        { id: 'calm', name: '冷静理性', desc: '条理清晰，值得信赖', trustBonus: 6, moraleBonus: 1, specialty: 'education' },
        { id: 'humorous', name: '幽默风趣', desc: '轻松诙谐，缓解紧张', trustBonus: 2, moraleBonus: 8, specialty: 'interview' }
    ],

    hostSpecialties: [
        { id: 'news', name: '新闻播报', desc: '新闻类节目效果+20%', programBonus: 'news' },
        { id: 'music', name: '音乐主持', desc: '音乐节目效果+20%', programBonus: 'music' },
        { id: 'story', name: '故事讲述', desc: '故事类节目效果+20%', programBonus: 'story' },
        { id: 'education', name: '知识科普', desc: '教育类节目效果+20%', programBonus: 'education' },
        { id: 'interview', name: '访谈主持', desc: '访谈类节目效果+20%', programBonus: 'interview' },
        { id: 'emergency', name: '紧急播报', desc: '紧急广播效果+25%', programBonus: 'emergency' }
    ],

    hostAchievements: [
        { id: 'first_broadcast', name: '初次登台', desc: '完成第一次主持', icon: '🎤', condition: 'hostExperience >= 1', reward: { reputation: 5 } },
        { id: 'week_warrior', name: '一周战士', desc: '累计主持7天', icon: '📅', condition: 'totalDaysHosted >= 7', reward: { reputation: 10 } },
        { id: 'veteran', name: '资深主播', desc: '累计主持30天', icon: '🏆', condition: 'totalDaysHosted >= 30', reward: { reputation: 20, credibility: 5 } },
        { id: 'reputation_master', name: '口碑之王', desc: '声誉达到80', icon: '⭐', condition: 'reputation >= 80', reward: { moraleBonus: 5 } },
        { id: 'trustworthy', name: '值得信赖', desc: '可信度达到90', icon: '🤝', condition: 'credibility >= 90', reward: { trustBonus: 10 } },
        { id: 'iron_will', name: '钢铁意志', desc: '抗压能力达到90', icon: '💪', condition: 'stressResistance >= 90', reward: { stressResistance: 5 } },
        { id: 'flawless', name: '零失误', desc: '连续10天无口误', icon: '✨', condition: 'perfectStreak >= 10', reward: { reputation: 15 } },
        { id: 'fan_favorite', name: '听众宠儿', desc: '粉丝数达到500', icon: '❤️', condition: 'fans >= 500', reward: { reputation: 25 } },
        { id: 'legendary', name: '传奇主播', desc: '声誉达到100', icon: '👑', condition: 'reputation >= 100', reward: { reputation: 0 } },
        { id: 'survivor_voice', name: '幸存者之声', desc: '成功主持紧急广播5次', icon: '🚨', condition: 'emergencyCount >= 5', reward: { credibility: 10 } }
    ],

    audienceCommentPool: {
        good: [
            '"{name}的声音太好听了，每天最期待的就是听广播！"',
            '"有{name}在，我就觉得安心多了。"',
            '"{name}今天的播报很专业，让我们了解了很多信息。"',
            '"这个声音真的很适合广播，听起来特别舒服。"',
            '"{name}说得太好了，给了我很大的信心。"',
            '"感谢{name}的陪伴，在黑暗中带来了光亮。"',
            '"听完{name}的节目，心里踏实了不少。"',
            '"{name}是我最信任的主播！"'
        ],
        neutral: [
            '"今天的节目还行吧，中规中矩。"',
            '"播音效果一般，希望能更有感染力。"',
            '"信息倒是挺全的，就是听着没什么感觉。"',
            '"还可以吧，不算出彩也不算差。"',
            '"希望能更有激情一点。"'
        ],
        bad: [
            '"{name}今天怎么老是说错话？听着好尴尬。"',
            '"这个播报让人更焦虑了...声音都在发抖。"',
            '"换人吧，听着太难受了。"',
            '"感觉{name}自己都快崩溃了，还怎么安慰我们？"',
            '"口误也太多了，可信度大打折扣。"',
            '"听着像是在应付差事，一点诚意都没有。"',
            '"这种状态还是别播了吧，越听越心慌。"'
        ],
        mistake: [
            '"刚才是不是说错了？我好像听到了口误。"',
            '"播到一半卡壳了，气氛有点尴尬..."',
            '"这段话前言不搭后语的，到底怎么回事？"',
            '"主播似乎状态不太好，话都说不太清楚了。"'
        ],
        breakdown: [
            '"天哪，{name}在广播里哭出来了！大家别慌！"',
            '"主播情绪失控了...这还是第一次听到。"',
            '"广播突然中断了，{name}好像崩溃了..."',
            '"{name}的声音里充满了绝望，听得我心里也发凉。"'
        ]
    },

    hostMistakeEvents: [
        { text: '{name}播报时出现了口误，把"安全"说成了"危险"', type: 'slip', moraleChange: -3, trustChange: -2, rumorChange: 2 },
        { text: '{name}读稿时漏了一段重要信息', type: 'slip', moraleChange: -2, trustChange: -3, rumorChange: 3 },
        { text: '{name}说话结巴了好几次，听众有些困惑', type: 'slip', moraleChange: -2, trustChange: -1, rumorChange: 1 },
        { text: '{name}在广播中情绪激动，声音颤抖', type: 'emotional', moraleChange: -5, trustChange: -2, rumorChange: 5 },
        { text: '{name}突然在广播中沉默了很久', type: 'emotional', moraleChange: -4, trustChange: -3, rumorChange: 4 },
        { text: '{name}在节目里崩溃大哭，无法继续播报', type: 'breakdown', moraleChange: -10, trustChange: -8, rumorChange: 10 },
        { text: '{name}声音沙哑到几乎听不清，节目被迫中断', type: 'breakdown', moraleChange: -8, trustChange: -5, rumorChange: 8 }
    ],

    fanGrowthFactors: {
        baseDailyGrowth: 5,
        reputationMultiplier: 0.5,
        moraleMultiplier: 0.3,
        goodCommentBonus: 10,
        badCommentPenalty: 5,
        breakdownPenalty: 20
    },

    reputationLevelInfo: [
        { level: 0, name: '默默无闻', minRep: 0, maxRep: 19, fanBase: 10, effectDesc: '刚开始主持，还没什么人认识' },
        { level: 1, name: '初露头角', minRep: 20, maxRep: 39, fanBase: 50, effectDesc: '开始有一些固定听众了' },
        { level: 2, name: '小有名气', minRep: 40, maxRep: 59, fanBase: 150, effectDesc: '在部分城区有了知名度' },
        { level: 3, name: '有声望', minRep: 60, maxRep: 79, fanBase: 300, effectDesc: '听众信任度显著提升' },
        { level: 4, name: '知名主播', minRep: 80, maxRep: 94, fanBase: 500, effectDesc: '全城知名，节目效果大幅提升' },
        { level: 5, name: '传奇主播', minRep: 95, maxRep: 100, fanBase: 800, effectDesc: '声音就是希望，极大鼓舞民心' }
    ],

    hostPersonalityTraits: [
        { id: 'optimistic', name: '乐观开朗', desc: '民心效果+10%，但抗压能力-5%' },
        { id: 'serious', name: '严肃认真', desc: '可信度+10%，但民心效果-5%' },
        { id: 'sensitive', name: '感性细腻', desc: '故事类节目+15%，但更容易情绪崩溃' },
        { id: 'resilient', name: '坚韧不拔', desc: '疲劳恢复+20%，但失误率+5%' },
        { id: 'charismatic', name: '魅力四射', desc: '粉丝增长+30%，但可信度-5%' }
    ]
};
