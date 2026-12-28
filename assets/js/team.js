(function () {
  "use strict";

  const members = {
  "zhang-yichao": {
    "slug": "zhang-yichao",
    "zh": "张毅超",
    "en": "Yichao Zhang",
    "role_zh": "副教授 · 博士生导师",
    "role_en": "Associate Professor · PhD Supervisor",
    "photo": "assets/img/team/zhang-yichao.jpg",
    "profile": "https://admis-tongji.github.io/members/02yichao-zhang.html",
    "card_topic": "多智能体系统 · 多模态数据融合 · 社交网络建模",
    "bio": "同济大学计算机科学与技术学院副教授、博士生导师，数据科学与人工智能系副主任。2004 年获材料物理学士学位，2008 年获材料物理与化学硕士学位，2012 年获同济大学计算机科学博士学位，并曾在伦敦大学学院进行联合博士研究。中国计算机学会、IEEE、ACM 会员。主持国家自然科学基金面上、青年科学基金项目及上海市自然科学基金项目；发表论文 70 余篇，包括 IEEE TC、TKDE、TSMC: Systems、TNSE、AAAI、CVPR、ICDE 等；出版专著 1 本，获授权专利 7 项、软件著作权 1 项。担任中国工业与应用数学学会终身会员、复杂网络与复杂系统专业委员会委员，CCF 数据库专委会委员、生物信息学专委会通讯委员，以及 WWW、KDD、AAAI 等会议 PC。",
    "interests": [
      "多智能体系统",
      "多模态数据融合",
      "社交网络建模",
      "复杂网络建模与动力学",
      "大语言模型",
      "链路及其权重预测",
      "网络博弈",
      "金融数据分析",
      "城市防灾"
    ]
  },
  "ma-gengchen": {
    "slug": "ma-gengchen",
    "zh": "马庚辰",
    "en": "Gengchen Ma",
    "role_zh": "2026 级博士生",
    "role_en": "PhD Student · 2026",
    "photo": "assets/img/team/ma-gengchen.jpg",
    "profile": "https://admis-tongji.github.io/members/2026gengchen-ma.html",
    "card_topic": "水声信号 · 多模态海洋数据",
    "bio": "2022 年获常州大学软件工程学士学位，2026 年获上海工程技术大学控制科学与工程硕士学位。现于同济大学攻读计算机科学与技术博士，预计 2030 年毕业。",
    "interests": [
      "分布式声波传感（DAS）",
      "水声信号处理",
      "多模态海洋数据分析"
    ]
  },
  "jin-guodong": {
    "slug": "jin-guodong",
    "zh": "金国栋",
    "en": "Guodong Jin",
    "role_zh": "2026 级硕士生",
    "role_en": "Master's Student · 2026",
    "photo": "assets/img/team/jin-guodong.jpg",
    "profile": "https://admis-tongji.github.io/members/2026guodong-jin.html",
    "card_topic": "AI for Science · 分子生成",
    "bio": "2026 年获同济大学计算机科学与技术学士学位，现于同济大学计算机科学与技术学院攻读硕士，预计 2029 年毕业。",
    "interests": [
      "AI for Science",
      "分子生成"
    ]
  },
  "li-jie": {
    "slug": "li-jie",
    "zh": "李杰",
    "en": "Jie Li",
    "role_zh": "2026 级硕士生",
    "role_en": "Master's Student · 2026",
    "photo": "assets/img/team/li-jie.jpg",
    "profile": "https://admis-tongji.github.io/members/2026jie-li.html",
    "card_topic": "量子多智能体 · 分子性质预测",
    "bio": "2024 年获武汉大学测绘工程学士学位，现于同济大学攻读计算机技术硕士，预计 2029 年毕业。",
    "interests": [
      "量子多智能体系统",
      "分子性质预测"
    ]
  },
  "huang-ruiqi": {
    "slug": "huang-ruiqi",
    "zh": "黄瑞祺",
    "en": "Ruiqi Huang",
    "role_zh": "2026 级硕士生",
    "role_en": "Master's Student · 2026",
    "photo": "assets/img/team/huang-ruiqi.jpg",
    "profile": "https://admis-tongji.github.io/members/2026ruiqi-huang.html",
    "card_topic": "级联传播 · 冷启动预测",
    "bio": "2022 年进入重庆大学计算机科学与技术专业，2026 年毕业；现于同济大学攻读计算机科学与技术硕士，预计 2029 年毕业。",
    "interests": [
      "级联传播预测",
      "冷启动学习",
      "标签稀缺学习"
    ]
  },
  "yang-haoqin": {
    "slug": "yang-haoqin",
    "zh": "杨皓钦",
    "en": "Haoqin Yang",
    "role_zh": "2025 级博士生",
    "role_en": "PhD Student · 2025",
    "photo": "assets/img/team/yang-haoqin.jpg",
    "profile": "https://admis-tongji.github.io/members/2025haoqin-yang.html",
    "card_topic": "水声信号 · 海洋交叉",
    "bio": "2025 年起于同济大学计算机科学与技术系攻读博士，预计 2029 年毕业。",
    "interests": [
      "水声信号分析",
      "海洋交叉研究"
    ]
  },
  "cheng-ruizhen": {
    "slug": "cheng-ruizhen",
    "zh": "程瑞真",
    "en": "Ruizhen Cheng",
    "role_zh": "2025 级硕士生",
    "role_en": "Master's Student · 2025",
    "photo": "assets/img/team/cheng-ruizhen.jpg",
    "profile": "https://admis-tongji.github.io/members/2025ruizhen-cheng.html",
    "card_topic": "分子设计 · GFlowNet",
    "bio": "2021 年进入同济大学数据科学与大数据技术专业，2025 年毕业；现于同济大学攻读计算机科学与技术硕士，预计 2028 年毕业。",
    "interests": [
      "强化学习",
      "GFlowNet",
      "从头分子设计"
    ]
  },
  "peng-junxi": {
    "slug": "peng-junxi",
    "zh": "彭俊熙",
    "en": "Junxi Peng",
    "role_zh": "2025 级硕士生",
    "role_en": "Master's Student · 2025",
    "photo": "assets/img/team/peng-junxi.jpg",
    "profile": "https://admis-tongji.github.io/members/2025junxi-peng.html",
    "card_topic": "级联传播 · 图表示学习",
    "bio": "2021 年进入同济大学计算机科学专业，2025 年毕业；现于同济大学攻读计算机科学与技术硕士，预计 2028 年毕业。",
    "interests": [
      "社交网络级联传播",
      "表示学习",
      "强化学习",
      "大语言模型应用"
    ]
  },
  "zeng-yunchi": {
    "slug": "zeng-yunchi",
    "zh": "曾云驰",
    "en": "Yunchi Zeng",
    "role_zh": "2024 级硕士生",
    "role_en": "Master's Student · 2024",
    "photo": "assets/img/team/zeng-yunchi.jpg",
    "profile": "https://admis-tongji.github.io/members/2024yunchi-zeng.html",
    "card_topic": "用户身份关联 · 图神经网络",
    "bio": "2024 年获同济大学计算机科学与技术学士学位，现于同济大学计算机科学与技术系攻读硕士，预计 2027 年毕业。",
    "interests": [
      "用户身份关联",
      "图神经网络",
      "多模态学习"
    ]
  },
  "yi-fengfeng": {
    "slug": "yi-fengfeng",
    "zh": "宜锋锋",
    "en": "Fengfeng Yi",
    "role_zh": "2024 级硕士生",
    "role_en": "Master's Student · 2024",
    "photo": "assets/img/team/yi-fengfeng.jpg",
    "profile": "https://admis-tongji.github.io/members/2024fengfeng-yi.html",
    "card_topic": "多模态知识图谱 · 实体对齐",
    "bio": "2024 年获海南大学计算机科学与技术学士学位，现于同济大学计算机科学与技术系攻读硕士，预计 2027 年毕业。",
    "interests": [
      "多模态知识图谱",
      "实体对齐"
    ]
  },
  "yi-shern-poh": {
    "slug": "yi-shern-poh",
    "zh": "俞舜宝",
    "en": "Yii Shern Poh",
    "role_zh": "2024 级硕士生",
    "role_en": "Master's Student · 2024",
    "photo": "assets/img/team/yi-shern-poh.jpg",
    "profile": "https://admis-tongji.github.io/members/2024shernpoh-yii.html",
    "card_topic": "医学图像 · 跨域推荐",
    "bio": "2021 年获暨南大学计算机科学与技术学士学位，现于同济大学计算机科学与技术系攻读硕士，预计 2026 年毕业。",
    "interests": [
      "电子游戏开发",
      "医学图像配准",
      "跨域推荐系统"
    ]
  }
};

  const modal = document.getElementById("team-modal");
  if (!modal) return;

  const modalPhoto = modal.querySelector("[data-team-photo]");
  const modalName = modal.querySelector("[data-team-name]");
  const modalEn = modal.querySelector("[data-team-en]");
  const modalRole = modal.querySelector("[data-team-role]");
  const modalBio = modal.querySelector("[data-team-bio]");
  const modalInterests = modal.querySelector("[data-team-interests]");
  const modalLink = modal.querySelector("[data-team-link]");
  const closeButton = modal.querySelector(".team-modal-close");
  let lastFocus = null;

  function openMember(slug, opener) {
    const member = members[slug];
    if (!member) return;

    lastFocus = opener;
    modalPhoto.src = member.photo;
    modalPhoto.alt = `${member.zh}的照片`;
    modalName.textContent = member.zh;
    modalEn.textContent = member.en;
    modalRole.textContent = `${member.role_zh} · ${member.role_en}`;
    modalBio.textContent = member.bio;
    modalInterests.textContent = "";
    member.interests.forEach((interest) => {
      const chip = document.createElement("span");
      chip.textContent = interest;
      modalInterests.appendChild(chip);
    });
    modalLink.href = member.profile;

    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-locked");
    window.setTimeout(() => closeButton.focus(), 30);
  }

  function closeModal() {
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-locked");
    if (lastFocus) lastFocus.focus();
  }

  document.querySelectorAll("[data-member]").forEach((button) => {
    button.addEventListener("click", () => openMember(button.getAttribute("data-member"), button));
  });

  closeButton.addEventListener("click", closeModal);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });

  document.addEventListener("keydown", (event) => {
    if (modal.hidden) return;
    if (event.key === "Escape") {
      closeModal();
    } else if (event.key === "Tab") {
      const focusable = [closeButton, modalLink];
      const current = focusable.indexOf(document.activeElement);
      const next = (current + (event.shiftKey ? -1 : 1) + focusable.length) % focusable.length;
      event.preventDefault();
      focusable[next].focus();
    }
  });
})();
