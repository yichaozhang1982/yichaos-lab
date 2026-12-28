(function () {
  "use strict";

  const members = {
  "zhang-yichao": {
    "slug": "zhang-yichao",
    "zh": "张毅超",
    "en": "Yichao Zhang",
    "role_en": "Associate Professor · Ph.D. Supervisor · Deputy Director, Department of Data Science and Artificial Intelligence",
    "photo": "../assets/img/team/zhang-yichao.jpg",
    "profile": "https://admis-tongji.github.io/members/02yichao-zhang.html",
    "card_topic": "Multi-agent systems · Multimodal data fusion · Social network modeling",
    "bio": "Associate Professor and Ph.D. supervisor at the College of Computer Science and Technology, Tongji University, and Deputy Director of the Department of Data Science and Artificial Intelligence. He received a B.S. in Materials Physics in 2004 and an M.S. in Materials Physics and Chemistry in 2008, and earned his Ph.D. in Computer Science from Tongji University in 2012; he has also undertaken joint doctoral research at University College London. He is a member of the China Computer Federation (CCF), IEEE, and ACM. He has led projects funded by the National Natural Science Foundation of China and the Shanghai Natural Science Foundation, and has published more than 70 papers, including in IEEE TC, TKDE, TSMC: Systems, TNSE, AAAI, CVPR, and ICDE; he has authored a monograph and holds 7 granted patents and 1 registered software copyright. He is a lifetime member of the China Society for Industrial and Applied Mathematics (CSIAM), a member of its Complex Networks and Complex Systems Committee, a member of the CCF Technical Committee on Databases and a corresponding member of the CCF Technical Committee on Bioinformatics, and a program committee member for WWW, KDD, and AAAI.",
    "interests": [
      "Multi-agent systems",
      "Multimodal data fusion",
      "Social network modeling",
      "Complex network modeling and dynamics",
      "Large language models",
      "Link and link-weight prediction",
      "Network games",
      "Financial data analysis",
      "Urban disaster prevention"
    ]
  },
  "ma-gengchen": {
    "slug": "ma-gengchen",
    "zh": "马庚辰",
    "en": "Gengchen Ma",
    "role_en": "Ph.D. Student · 2026",
    "photo": "../assets/img/team/ma-gengchen.jpg",
    "profile": "https://admis-tongji.github.io/members/2026gengchen-ma.html",
    "card_topic": "Underwater acoustic signals · Multimodal ocean data",
    "bio": "B.S. in Software Engineering, Changzhou University (2022); M.S. in Control Science and Engineering, Shanghai University of Engineering Science (2026). Currently a Ph.D. student in Computer Science and Technology at Tongji University, expected to graduate in 2030.",
    "interests": [
      "Distributed acoustic sensing (DAS)",
      "Underwater acoustic signal processing",
      "Multimodal ocean data analysis"
    ]
  },
  "jin-guodong": {
    "slug": "jin-guodong",
    "zh": "金国栋",
    "en": "Guodong Jin",
    "role_en": "Master's Student · 2026",
    "photo": "../assets/img/team/jin-guodong.jpg",
    "profile": "https://admis-tongji.github.io/members/2026guodong-jin.html",
    "card_topic": "AI for Science · Molecular generation",
    "bio": "B.S. in Computer Science and Technology, Tongji University (2026). Currently a master's student at the College of Computer Science and Technology, Tongji University, expected to graduate in 2029.",
    "interests": [
      "AI for Science",
      "Molecular generation"
    ]
  },
  "li-jie": {
    "slug": "li-jie",
    "zh": "李杰",
    "en": "Jie Li",
    "role_en": "Master's Student · 2026",
    "photo": "../assets/img/team/li-jie.jpg",
    "profile": "https://admis-tongji.github.io/members/2026jie-li.html",
    "card_topic": "Quantum multi-agent systems · Molecular property prediction",
    "bio": "B.S. in Surveying and Mapping Engineering, Wuhan University (2024). Currently a master's student in Computer Technology at Tongji University, expected to graduate in 2029.",
    "interests": [
      "Quantum multi-agent systems",
      "Molecular property prediction"
    ]
  },
  "huang-ruiqi": {
    "slug": "huang-ruiqi",
    "zh": "黄瑞祺",
    "en": "Ruiqi Huang",
    "role_en": "Master's Student · 2026",
    "photo": "../assets/img/team/huang-ruiqi.jpg",
    "profile": "https://admis-tongji.github.io/members/2026ruiqi-huang.html",
    "card_topic": "Cascade propagation · Cold-start prediction",
    "bio": "Began studying Computer Science and Technology at Chongqing University in 2022 and graduated in 2026. Currently a master's student in Computer Science and Technology at Tongji University, expected to graduate in 2029.",
    "interests": [
      "Cascade propagation prediction",
      "Cold-start learning",
      "Label-scarce learning"
    ]
  },
  "yang-haoqin": {
    "slug": "yang-haoqin",
    "zh": "杨皓钦",
    "en": "Haoqin Yang",
    "role_en": "Ph.D. Student · 2025",
    "photo": "../assets/img/team/yang-haoqin.jpg",
    "profile": "https://admis-tongji.github.io/members/2025haoqin-yang.html",
    "card_topic": "Underwater acoustic signals · Ocean interdisciplinary research",
    "bio": "Began a Ph.D. in the Department of Computer Science and Technology at Tongji University in 2025, expected to graduate in 2029.",
    "interests": [
      "Underwater acoustic signal analysis",
      "Ocean interdisciplinary research"
    ]
  },
  "cheng-ruizhen": {
    "slug": "cheng-ruizhen",
    "zh": "程瑞真",
    "en": "Ruizhen Cheng",
    "role_en": "Master's Student · 2025",
    "photo": "../assets/img/team/cheng-ruizhen.jpg",
    "profile": "https://admis-tongji.github.io/members/2025ruizhen-cheng.html",
    "card_topic": "Molecular design · GFlowNet",
    "bio": "Began studying Data Science and Big Data Technology at Tongji University in 2021 and graduated in 2025. Currently a master's student in Computer Science and Technology at Tongji University, expected to graduate in 2028.",
    "interests": [
      "Reinforcement learning",
      "GFlowNet",
      "De novo molecular design"
    ]
  },
  "peng-junxi": {
    "slug": "peng-junxi",
    "zh": "彭俊熙",
    "en": "Junxi Peng",
    "role_en": "Master's Student · 2025",
    "photo": "../assets/img/team/peng-junxi.jpg",
    "profile": "https://admis-tongji.github.io/members/2025junxi-peng.html",
    "card_topic": "Cascade propagation · Graph representation learning",
    "bio": "Began studying Computer Science at Tongji University in 2021 and graduated in 2025. Currently a master's student in Computer Science and Technology at Tongji University, expected to graduate in 2028.",
    "interests": [
      "Cascade propagation in social networks",
      "Representation learning",
      "Reinforcement learning",
      "Applications of large language models"
    ]
  },
  "zeng-yunchi": {
    "slug": "zeng-yunchi",
    "zh": "曾云驰",
    "en": "Yunchi Zeng",
    "role_en": "Master's Student · 2024",
    "photo": "../assets/img/team/zeng-yunchi.jpg",
    "profile": "https://admis-tongji.github.io/members/2024yunchi-zeng.html",
    "card_topic": "User identity linkage · Graph neural networks",
    "bio": "B.S. in Computer Science and Technology, Tongji University (2024). Currently a master's student in the Department of Computer Science and Technology at Tongji University, expected to graduate in 2027.",
    "interests": [
      "User identity linkage",
      "Graph neural networks",
      "Multimodal learning"
    ]
  },
  "yi-fengfeng": {
    "slug": "yi-fengfeng",
    "zh": "宜锋锋",
    "en": "Fengfeng Yi",
    "role_en": "Master's Student · 2024",
    "photo": "../assets/img/team/yi-fengfeng.jpg",
    "profile": "https://admis-tongji.github.io/members/2024fengfeng-yi.html",
    "card_topic": "Multimodal knowledge graphs · Entity alignment",
    "bio": "B.S. in Computer Science and Technology, Hainan University (2024). Currently a master's student in the Department of Computer Science and Technology at Tongji University, expected to graduate in 2027.",
    "interests": [
      "Multimodal knowledge graphs",
      "Entity alignment"
    ]
  },
  "yi-shern-poh": {
    "slug": "yi-shern-poh",
    "zh": "俞舜宝",
    "en": "Yii Shern Poh",
    "role_en": "Master's Student · 2024",
    "photo": "../assets/img/team/yi-shern-poh.jpg",
    "profile": "https://admis-tongji.github.io/members/2024shernpoh-yii.html",
    "card_topic": "Medical imaging · Cross-domain recommendation",
    "bio": "B.S. in Computer Science and Technology, Jinan University (2021). Currently a master's student in the Department of Computer Science and Technology at Tongji University, expected to graduate in 2026.",
    "interests": [
      "Video game development",
      "Medical image registration",
      "Cross-domain recommender systems"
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
    modalPhoto.alt = `Portrait of ${member.en}`;
    modalName.textContent = member.en;
    modalEn.textContent = member.zh;
    modalRole.textContent = member.role_en;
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
