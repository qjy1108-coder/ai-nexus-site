// script.js - 核心交互逻辑 (完整修复版)

// ==================================================
// 1. 全局搜索函数 (必须放在最外层，供 HTML 调用)
// ==================================================

// --- 首页搜索 (Tools) ---
function searchTools() {
    const input = document.getElementById("toolSearchInput");
    if (!input) return; 
    
    const filter = input.value.toLowerCase();
    const cards = document.getElementsByClassName("tool-card");

    for (let i = 0; i < cards.length; i++) {
        const cardContent = cards[i].textContent || cards[i].innerText;
        if (cardContent.toLowerCase().indexOf(filter) > -1) {
            cards[i].style.display = "";
        } else {
            cards[i].style.display = "none";
        }
    }
}

// --- 指令库搜索 (Prompts) ---
function searchPrompts() {
    const input = document.getElementById("promptSearchInput");
    if (!input) return; 
    
    const filter = input.value.toLowerCase();
    // 兼容 .card 和 .tool-card 两种类名
    const cards = document.querySelectorAll(".grid-container .card, .tool-card");

    cards.forEach(card => {
        const cardContent = card.textContent || card.innerText;
        if (cardContent.toLowerCase().indexOf(filter) > -1) {
            card.style.display = "";
        } else {
            card.style.display = "none";
        }
    });
}


// ==================================================
// 2. 排行榜数据与逻辑
// ==================================================

// --- A. 数据源 ---
const rankingData = {
    "all": [
        { name: "ChatGPT", logo: "assets/chatgpt.png", score: "9.9" },
        { name: "DeepSeek", logo: "assets/deepseek.png", score: "9.8" },
        { name: "Midjourney", logo: "assets/midjourney.png", score: "9.7" },
        { name: "Kimi 助手", logo: "assets/kimi.png", score: "9.5" },
        { name: "Stable Diffusion", logo: "assets/sd.png", score: "9.4" },
        { name: "Runway Gen-2", logo: "assets/runway.png", score: "9.2" },
        { name: "Notion AI", logo: "assets/notion.png", score: "9.0" },
        { name: "Adobe Firefly", logo: "assets/adobe.png", score: "8.9" },
        { name: "Leonardo.Ai", logo: "assets/leo.png", score: "8.8" },
        { name: "Sora", logo: "assets/openai.png", score: "8.7" }
    ],
    "drawing": [
        { name: "Midjourney", logo: "assets/midjourney.png", score: "9.9" },
        { name: "Stable Diffusion", logo: "assets/sd.png", score: "9.7" },
        { name: "LiblibAI", logo: "assets/liblib.png", score: "9.5" },
        { name: "Adobe Firefly", logo: "assets/adobe.png", score: "9.3" },
        { name: "Leonardo.Ai", logo: "assets/leo.png", score: "9.0" }
    ],
    "writing": [
        { name: "ChatGPT", logo: "assets/chatgpt.png", score: "9.9" },
        { name: "Kimi 助手", logo: "assets/kimi.png", score: "9.8" },
        { name: "Claude 3", logo: "assets/claude.png", score: "9.7" },
        { name: "豆包", logo: "assets/doubao.png", score: "9.5" },
        { name: "Jasper", logo: "assets/jasper.png", score: "9.2" }
    ],
    "video": [
        { name: "Sora", logo: "assets/openai.png", score: "9.9" },
        { name: "Runway Gen-2", logo: "assets/runway.png", score: "9.7" },
        { name: "Pika Labs", logo: "assets/pika.png", score: "9.5" },
        { name: "HeyGen", logo: "assets/heygen.png", score: "9.3" },
        { name: "剪映 (CapCut)", logo: "assets/capcut.png", score: "9.0" }
    ],
    "coding": [
        { name: "DeepSeek", logo: "assets/deepseek.png", score: "9.9" },
        { name: "GitHub Copilot", logo: "assets/github.png", score: "9.7" },
        { name: "Cursor", logo: "assets/cursor.png", score: "9.6" },
        { name: "CodeGeeX", logo: "assets/codegeex.png", score: "9.4" },
        { name: "Tongyi Lingma", logo: "assets/tongyi.png", score: "9.2" }
    ]
};

// --- B. 渲染函数 (列表模式) ---
function renderRanking(category) {
    const container = document.getElementById("ranking-display-area");
    if (!container) return; // 只有在排行榜页面才执行

    const data = rankingData[category];
    if (!data) return;

    let listItemsHTML = "";
    
    // 生成纯列表 HTML
    for (let i = 0; i < data.length; i++) {
        // 设置前三名样式
        let rankPrefix = "";
        let rankClass = "rank-num hud-num"; 

        if (i === 0) {
            rankPrefix = "🥇 "; rankClass += " top-1"; 
        } else if (i === 1) {
            rankPrefix = "🥈 "; rankClass += " top-2";
        } else if (i === 2) {
            rankPrefix = "🥉 "; rankClass += " top-3";
        }

        // 补零
        let rankNumber = (i + 1 < 10 ? "0" : "") + (i + 1);
        let rankDisplay = rankPrefix + rankNumber;

        // 生成单行 HTML (图片失败时显示占位图)
        listItemsHTML += `
            <div class="ranking-item hud-item">
                <div class="${rankClass}">${rankDisplay}</div>
                <div class="rank-tool-info">
                    <img src="${data[i].logo}" alt="${data[i].name}" class="rank-logo-sm" onerror="this.src='https://via.placeholder.com/32'">
                    <h4>${data[i].name}</h4>
                </div>
                <div class="rank-score hud-score">🔥 ${data[i].score}</div>
            </div>
        `;
    }

    // 注入页面 (注意：这里没有 podiumHTML 了)
    container.innerHTML = `
        <div class="ranking-list-block hud-style">
            <div class="styled-ranking-list">
                ${listItemsHTML}
            </div>
        </div>
    `;
}


// ==================================================
// 3. 页面加载初始化 (汉堡菜单、弹窗、排行榜启动)
// ==================================================
document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. 汉堡菜单逻辑 ---
    const hamburger = document.querySelector(".hamburger");
    const navMenu = document.querySelector(".nav-menu");
    const navLinks = document.querySelectorAll(".nav-menu a");

    if (hamburger && navMenu) {
        hamburger.addEventListener("click", () => {
            hamburger.classList.toggle("active");
            navMenu.classList.toggle("active");
        });

        navLinks.forEach(link => {
            link.addEventListener("click", () => {
                hamburger.classList.remove("active");
                navMenu.classList.remove("active");
            });
        });
    }

    // --- 2. 上传弹窗逻辑 ---
    const openBtns = document.querySelectorAll(".js-open-modal"); // 支持多个按钮
    const modal = document.getElementById("uploadModal");
    const closeBtn = document.querySelector(".close-modal");
    const form = document.getElementById("uploadForm");

    if (modal) {
        // 绑定所有触发按钮
        openBtns.forEach(btn => {
            btn.addEventListener("click", (e) => {
                e.preventDefault();
                modal.classList.add("show");
            });
        });

        // 关闭按钮
        if (closeBtn) {
            closeBtn.addEventListener("click", () => {
                modal.classList.remove("show");
            });
        }

        // 点击背景关闭
        window.addEventListener("click", (e) => {
            if (e.target === modal) {
                modal.classList.remove("show");
            }
        });
        
        // 表单提交模拟
        if (form) {
            form.addEventListener("submit", (e) => {
                e.preventDefault();
                const submitBtn = form.querySelector("button");
                const originalText = submitBtn.innerText;
                submitBtn.innerText = "提交中...";
                
                setTimeout(() => {
                    alert("🎉 提交成功！审核通过后将展示在首页。");
                    modal.classList.remove("show");
                    form.reset();
                    submitBtn.innerText = originalText;
                }, 1500);
            });
        }
    }

    // --- 3. 排行榜初始化 ---
    const rankingArea = document.getElementById("ranking-display-area");
    if (rankingArea) {
        // 默认加载 "all" (总榜)
        renderRanking("all");

        // 绑定侧边栏点击事件
        const sidebarLinks = document.querySelectorAll('.sidebar-menu a');
        sidebarLinks.forEach(link => {
            link.addEventListener("click", (e) => {
                e.preventDefault();
                // 切换 active 样式
                sidebarLinks.forEach(l => l.classList.remove("active"));
                link.classList.add("active");
                
                // 刷新榜单
                const category = link.getAttribute("data-category");
                renderRanking(category);
            });
        });
    }
});


// ===========================
// 4. 指令库 - 一键复制功能 (适配嵌套结构版)
// ==================================================
function copyText(button) {
    // 【关键修改】
    // 1. 先找到按钮的“爷爷”容器 (.card-body)
    // 2. 然后在“爷爷”肚子里找那个 p 标签 (.prompt-text)
    const cardBody = button.closest('.card-body');
    const promptTextElement = cardBody.querySelector('.prompt-text');
    
    // 获取文字内容
    const textToCopy = promptTextElement.innerText;
    
    // 执行复制
    navigator.clipboard.writeText(textToCopy).then(() => {
        const originalText = button.innerText;
        button.innerText = "✅ 已复制";
        // 如果你的 CSS 定义了特定样式，可以在这里加，或者保持原样
        button.style.background = "#66FCF1";
        button.style.color = "#000";
        
        setTimeout(() => {
            button.innerText = originalText;
            button.style.background = ""; 
            button.style.color = "";
        }, 2000);
    }).catch(err => {
        console.error('复制失败:', err);
    });
}