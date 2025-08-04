// 红薯干 - 精简版
class XiaohongshuLayoutOptimizer {
    constructor() {
        console.log('[红薯干] 初始化开始');
        
        // 基本属性
        this.loadedPostIds = new Set();
        this.totalPostsCount = 0;
        this.isInitialized = false;
        
        // 立即初始化
        this.init();
    }

    init() {
        console.log('[红薯干] 开始设置布局');
        
        // 添加全局引用
        window.XHSLayoutOptimizer = this;
        
        // 添加调试方法
        window.debugHongshuganLayout = () => this.debugCurrentState();
        window.loadMorePosts = () => this.loadMorePosts();
        window.refreshPosts = () => this.refreshPostList();
        
        console.log('[小红书优化器] 调试方法已添加: debugXhsLayout(), loadMorePosts(), refreshPosts()');
        console.log('[红薯干] 调试方法已添加: debugHongshuganLayout(), loadMorePosts(), refreshPosts()');
        
        // 创建布局
        this.createLayout();
        
        // 延迟3秒开始监控帖子
        setTimeout(() => {
            this.startMonitoring();
        }, 3000);
    }

    createLayout() {
        console.log('[红薯干] 创建布局');

        // 移除现有布局
        const existing = document.querySelector('#xhs-layout-optimizer');
        if (existing) existing.remove();

        // 添加样式
        this.injectStyles();

        // 创建主容器
        const mainContainer = document.createElement('div');
        mainContainer.id = 'xhs-layout-optimizer';
        mainContainer.style.cssText = `
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            width: 100vw !important;
            height: 100vh !important;
            z-index: 10000 !important;
            background: #f3f2f1 !important;
            display: flex !important;
            gap: 8px !important;
            padding: 8px !important;
            box-sizing: border-box !important;
        `;

        // 左侧面板 (1/3)
        const leftPane = document.createElement('div');
        leftPane.id = 'xhs-left-pane';
        leftPane.style.cssText = `
            width: 33.333% !important;
            height: 100% !important;
            background: white !important;
            border-radius: 4px !important;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1) !important;
            overflow: hidden !important;
        `;

        // 右侧面板 (2/3)
        const rightPane = document.createElement('div');
        rightPane.id = 'xhs-right-pane';
        rightPane.style.cssText = `
            width: 66.666% !important;
            height: 100% !important;
            background: white !important;
            border-radius: 4px !important;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1) !important;
            overflow: hidden !important;
        `;

        // 左侧内容
        leftPane.innerHTML = `
            <div style="height: 44px; background: #0078d4; color: white; display: flex; align-items: center; justify-content: space-between; padding: 0 15px; font-weight: bold;">
                <span>📱 红薯干原版</span>
                <button onclick="window.location.reload()" style="background: rgba(255,255,255,0.2); color: white; border: none; padding: 4px 8px; border-radius: 3px; cursor: pointer;">刷新</button>
            </div>
            <div id="xhs-original-content" style="height: calc(100% - 44px); overflow: auto;">
                <iframe src="${window.location.href}" style="width: 100%; height: 100%; border: none;"></iframe>
            </div>
        `;

        // 右侧内容
        rightPane.innerHTML = `
            <div style="height: 44px; background: #0078d4; color: white; display: flex; align-items: center; justify-content: space-between; padding: 0 15px; font-weight: bold;">
                <span>📋 帖子列表 (${this.totalPostsCount})</span>
                <div>
                    <button id="xhs-toggle-left-btn" style="background: rgba(255,255,255,0.2); color: white; border: none; padding: 4px 8px; border-radius: 3px; cursor: pointer; margin-right: 5px;">隐藏原版</button>
                    <button id="xhs-load-more-btn" style="background: rgba(255,255,255,0.2); color: white; border: none; padding: 4px 8px; border-radius: 3px; cursor: pointer; margin-right: 5px;">加载更多</button>
                    <button onclick="window.XHSLayoutOptimizer.refreshPostList()" style="background: rgba(255,255,255,0.2); color: white; border: none; padding: 4px 8px; border-radius: 3px; cursor: pointer;">刷新</button>
                </div>
            </div>
            <div id="xhs-posts-list" style="height: calc(100% - 44px); overflow-y: auto; padding: 10px;">
                <div class="xhs-loading" style="text-align: center; padding: 40px 20px; color: #666;">
                    <div style="font-size: 16px; margin-bottom: 10px;">正在加载帖子...</div>
                    <div style="font-size: 14px; color: #999;">请等待内容加载完成</div>
                </div>
            </div>
        `;

        // 添加到页面
        mainContainer.appendChild(leftPane);
        mainContainer.appendChild(rightPane);
        document.body.prepend(mainContainer);

        // 绑定按钮事件
        this.bindEvents();

        this.isInitialized = true;
        console.log('[红薯干] 布局创建完成');
    }

    injectStyles() {
        if (document.getElementById('xhs-styles')) return;
        const style = document.createElement('style');
        style.id = 'xhs-styles';
        style.textContent = `
            .xhs-post-item {
                padding: 12px;
                border-bottom: 1px solid #eee;
                cursor: pointer;
                transition: background-color 0.2s;
            }
            .xhs-post-item:hover {
                background-color: #f9f9f9;
            }
            .xhs-post-item.selected {
                background-color: #e5f1fb !important;
                border-left: 3px solid #0078d4;
            }
            .xhs-post-title {
                font-weight: bold;
                margin-bottom: 5px;
                font-size: 14px;
                color: #333;
            }
            .xhs-post-meta {
                color: #666;
                font-size: 12px;
            }
        `;
        document.head.appendChild(style);
    }

    bindEvents() {
        // 绑定隐藏/显示左侧面板按钮
        const toggleBtn = document.getElementById('xhs-toggle-left-btn');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => {
                console.log('[小红书优化器] 切换左侧面板显示');
                this.toggleLeftPane();
            });
        }
        
        // 绑定加载更多按钮
        const loadMoreBtn = document.getElementById('xhs-load-more-btn');
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', () => {
                console.log('[小红书优化器] 手动加载更多');
                this.loadMorePosts();
            });
        }
    }

    startMonitoring() {
        console.log('[小红书优化器] 开始监控帖子');
        // 只在左侧iframe区域有动作时才提取帖子
        // 设置iframe加载完成后的DOM监控
        const iframe = document.querySelector('#xhs-original-content iframe');
        if (!iframe) {
            console.log('[小红书优化器] 未找到iframe，无法监控');
            return;
        }

        // 防抖函数，避免频繁触发提取
        this._debounceTimer = null;
        const debouncedExtract = () => {
            clearTimeout(this._debounceTimer);
            this._debounceTimer = setTimeout(() => {
                console.log('[小红书优化器] 触发延迟提取');
                this.extractPosts();
            }, 800);
        };

        // 处理iframe已加载的情况
        if (iframe.contentDocument && iframe.contentDocument.readyState === 'complete') {
            console.log('[小红书优化器] iframe已加载，直接设置监控');
            this.setupObserver(iframe, debouncedExtract);
        } else {
            // 处理iframe尚未加载的情况
            console.log('[小红书优化器] 等待iframe加载完成');
            iframe.addEventListener('load', () => this.setupObserver(iframe, debouncedExtract));
        }
    }

    /**
     * 监听iframe滚动并注入样式
     */
    setupObserver(iframe, debouncedExtract) {
        console.log('[小红书优化器] 仅监听iframe滚动事件');
        try {
            const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
            if (!iframeDoc || !iframeDoc.body) {
                console.log('[小红书优化器] 无法访问iframe内容');
                return;
            }
            // 注入样式和脚本：1. 替换封面图片为方框 2. 隐藏logo
            this.injectIframeMask(iframeDoc);
            // 首次加载后自动提取一次帖子
            this.extractPosts();
            // 只监听滚动事件
            iframeDoc.addEventListener('scroll', () => {
                debouncedExtract();
            });
            console.log('[小红书优化器] 滚动监听已启动');
        } catch (error) {
            console.log('[小红书优化器] 设置监控时出错:', error.message);
        }
    }

    extractPosts() {
        console.log('[小红书优化器] ========== 提取帖子数据 ==========');

        // 不再清空 loadedPostIds 和 totalPostsCount，改为增量追加新帖子

        const iframe = document.querySelector('#xhs-original-content iframe');
        if (!iframe) {
            console.log('[小红书优化器] 未找到iframe');
            return;
        }

        try {
            const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
            if (iframeDoc && iframeDoc.body) {
                console.log('[小红书优化器] 成功访问iframe内容');
                this.findPostsInDocument(iframeDoc);
            } else {
                console.log('[小红书优化器] 无法访问iframe内容 (CORS)');
                this.showNoPostsMessage();
            }
        } catch (error) {
            console.log('[小红书优化器] iframe访问失败:', error.message);
            this.showNoPostsMessage();
        }
    }

    findPostsInDocument(doc) {
        // 常见的帖子选择器
        const selectors = [
            '.note-item',
            '.feed-note-item',
            '[data-note-id]',
            '.note-card',
            '.explore-note',
            'article',
            '.feed-item',
            '.card-container',
            '[class*="feed"]',
            '[class*="note"]'
        ];
        
        let posts = [];
        let usedSelector = '';
        
        // 尝试每个选择器
        for (const selector of selectors) {
            const elements = doc.querySelectorAll(selector);
            if (elements.length > 0) {
                posts = Array.from(elements);
                usedSelector = selector;
                console.log(`[小红书优化器] 使用选择器 "${selector}" 找到 ${posts.length} 个帖子`);
                break;
            }
        }
        
        // 如果没找到，尝试宽松搜索
        if (posts.length === 0) {
            console.log('[小红书优化器] 尝试宽松搜索...');
            // 查找所有大型容器元素
            const allDivs = doc.querySelectorAll('div');
            posts = Array.from(allDivs).filter(div => {
                const text = div.textContent?.trim() || '';
                const hasImage = div.querySelector('img') !== null;
                const hasText = text.length > 20;
                const hasSize = div.offsetWidth > 100 && div.offsetHeight > 100;
                return (hasImage && hasText) || (hasText && hasSize);
            }).slice(0, 30);
            
            usedSelector = '宽松搜索';
            console.log(`[小红书优化器] 宽松搜索找到 ${posts.length} 个可能的帖子`);
        }
        
        if (posts.length > 0) {
            this.displayPosts(posts);
        } else {
            console.log('[小红书优化器] 未找到任何帖子');
            this.showNoPostsMessage();
        }
    }

    displayPosts(posts) {
        console.log(`[小红书优化器] 处理 ${posts.length} 个帖子`);

        const container = document.getElementById('xhs-posts-list');
        if (!container) return;

        // 使用更稳定的唯一标识符进行去重
        const uniquePosts = [];
        const seenKeys = new Set();

        for (const post of posts) {
            const uniqueKey = this.getPostUniqueKey(post);
            if (!seenKeys.has(uniqueKey)) {
                seenKeys.add(uniqueKey);
                uniquePosts.push(post);
            }
        }

        console.log(`[小红书优化器] 去重后帖子数量: ${uniquePosts.length}`);

        // 获取当前DOM中已存在的帖子唯一标识集合
        const existingKeys = new Set();
        container.querySelectorAll('.xhs-post-item').forEach(item => {
            const key = item.dataset.uniqueKey;
            if (key) existingKeys.add(key);
        });

        // 过滤新帖子 - 使用唯一标识符和DOM对比
        const newPosts = uniquePosts.filter(post => {
            const uniqueKey = this.getPostUniqueKey(post);
            return !this.loadedPostIds.has(uniqueKey) && !existingKeys.has(uniqueKey);
        });

        // 1. 打印 newPosts 详细信息
        console.log('[小红书优化器] newPosts:', newPosts.map(p => ({
            uniqueKey: this.getPostUniqueKey(p),
            title: this.getPostTitle(p),
            author: this.getPostAuthor(p),
            text: (p.textContent || '').trim().substring(0, 40)
        })));

        console.log(`[小红书优化器] 新帖子数量: ${newPosts.length}`);

        if (newPosts.length === 0) {
            if (this.totalPostsCount === 0) {
                this.showNoPostsMessage();
            }
            return;
        }

        // 3. 首次插入时清除 loading 区域
        if (container.querySelector('.xhs-loading')) {
            container.innerHTML = '';
        }

        // 2. 只插入真正新加载的数据
        newPosts.forEach(post => {
            const uniqueKey = this.getPostUniqueKey(post);
            const title = this.getPostTitle(post);
            const author = this.getPostAuthor(post);

            this.loadedPostIds.add(uniqueKey);
            this.totalPostsCount++;

            const postItem = document.createElement('div');
            postItem.className = 'xhs-post-item';
            postItem.dataset.uniqueKey = uniqueKey;
            postItem.dataset.postId = this.getPostId(post); // 保留原始ID用于兼容
            postItem.innerHTML = `
                <div class="xhs-post-title">${title}</div>
                <div class="xhs-post-meta">作者: ${author} | Key: ${uniqueKey.substring(0, 20)}...</div>
            `;

            // 绑定点击事件
            postItem.addEventListener('click', () => {
                // 清除其他选中状态
                container.querySelectorAll('.xhs-post-item').forEach(item => {
                    item.classList.remove('selected');
                });
                // 添加选中状态
                postItem.classList.add('selected');

                console.log(`[小红书优化器] 点击帖子: ${title}`);
                this.clickOriginalPost(post);
            });

            container.appendChild(postItem);

            console.log(`[小红书优化器] 添加帖子: "${title.substring(0, 30)}..." (Key: ${uniqueKey.substring(0, 20)})`);
        });

        // 4. 优化右侧列表样式，始终显示滚动条
        container.style.overflowY = 'auto';
        container.style.maxHeight = 'calc(100vh - 60px)';

        // 更新标题计数
        this.updateHeader();

        console.log(`[小红书优化器] 显示完成，总计 ${this.totalPostsCount} 个帖子`);
    }

    getPostId(post) {
        // 尝试获取真实ID
        const realId = post.getAttribute('data-note-id') || post.getAttribute('data-id');
        if (realId) return realId;
        
        // 尝试查找嵌套的元素带有ID
        const nestedId = post.querySelector('[data-note-id]')?.getAttribute('data-note-id') || 
                         post.querySelector('[data-id]')?.getAttribute('data-id');
        if (nestedId) return nestedId;
        
        // 使用简单但唯一的ID生成方法
        const text = post.textContent?.trim().substring(0, 50) || '';
        const timestamp = new Date().getTime();
        const random = Math.floor(Math.random() * 10000);
        return `post-${timestamp}-${random}`;
    }

    /**
     * 获取帖子的稳定唯一标识符
     * 基于标题+作者组合，避免时间戳导致的重复
     */
    getPostUniqueKey(post) {
        // 首先尝试获取真实的data-note-id
        const realId = post.getAttribute('data-note-id') || post.getAttribute('data-id');
        if (realId) return `real-${realId}`;
        
        // 尝试查找嵌套的元素带有ID
        const nestedId = post.querySelector('[data-note-id]')?.getAttribute('data-note-id') || 
                         post.querySelector('[data-id]')?.getAttribute('data-id');
        if (nestedId) return `nested-${nestedId}`;
        
        // 使用标题+作者+文本前缀作为稳定标识符
        const title = this.getPostTitle(post).trim();
        const author = this.getPostAuthor(post).trim();
        const textPrefix = (post.textContent?.trim() || '').substring(0, 100);
        
        // 创建稳定的hash-like标识符
        const combined = `${title}|${author}|${textPrefix}`;
        const hash = this.simpleHash(combined);
        
        return `content-${hash}`;
    }

    /**
     * 简单的字符串hash函数，用于生成稳定的标识符
     */
    simpleHash(str) {
        let hash = 0;
        if (str.length === 0) return hash.toString();
        
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // 转换为32位整数
        }
        
        return Math.abs(hash).toString(36); // 转换为36进制字符串
    }

    getPostTitle(post) {
        // 尝试多种方式获取标题
        const selectors = ['.title', '.note-title', 'h1', 'h2', 'h3', '[class*="title"]'];
        
        for (const selector of selectors) {
            const element = post.querySelector(selector);
            if (element && element.textContent.trim()) {
                return element.textContent.trim().substring(0, 50);
            }
        }
        
        // 使用文本内容的第一行
        const text = post.textContent?.trim() || '';
        if (text) {
            const firstLine = text.split('\n')[0].trim();
            return firstLine.substring(0, 50) || '无标题';
        }
        
        return '无标题';
    }

    getPostAuthor(post) {
        const selectors = ['.author', '.user-name', '.nickname', '[class*="author"]', '[class*="user"]'];
        
        for (const selector of selectors) {
            const element = post.querySelector(selector);
            if (element && element.textContent.trim()) {
                return element.textContent.trim().substring(0, 20);
            }
        }
        
        return '匿名用户';
    }

    clickOriginalPost(post) {
        console.log('[小红书优化器] 尝试点击原始帖子');
        
        try {
            // 查找可点击的元素 - 优先查找cover类元素
            const coverElements = post.querySelectorAll('[class*="cover"]');
            console.log(`[小红书优化器] 找到 ${coverElements.length} 个cover元素`);
            
            // 策略1：优先点击cover元素
            if (coverElements.length > 0) {
                const coverElement = coverElements[0];
                console.log('[小红书优化器] 点击cover元素:', coverElement.className);
                coverElement.click();
                return;
            }
            
            // 策略2：查找其他可点击元素
            const clickTargets = [
                post.querySelector('a[href]'),
                post.querySelector('img'),
                post
            ].filter(Boolean);
            
            for (const target of clickTargets) {
                if (target) {
                    console.log('[小红书优化器] 点击目标:', target.tagName, target.className || '');
                    target.click();
                    break;
                }
            }
        } catch (error) {
            console.log('[小红书优化器] 点击失败:', error.message);
        }
    }

    async loadMorePosts() {
        const btn = document.getElementById('xhs-load-more-btn');
        if (btn) {
            btn.textContent = '加载中...';
            btn.disabled = true;
        }
        
        console.log('[小红书优化器] 开始加载更多帖子');
        
        try {
            const iframe = document.querySelector('#xhs-original-content iframe');
            if (iframe) {
                const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
                if (iframeDoc) {
                    // 滚动到底部
                    const scrollElement = iframeDoc.documentElement || iframeDoc.body;
                    scrollElement.scrollTop = scrollElement.scrollHeight;
                    
                    // 等待内容加载
                    await this.sleep(2000);
                    
                    // 重新提取帖子
                    this.extractPosts();
                }
            }
        } catch (error) {
            console.log('[小红书优化器] 加载更多失败:', error.message);
        }
        
        // 恢复按钮
        if (btn) {
            setTimeout(() => {
                btn.textContent = '加载更多';
                btn.disabled = false;
            }, 1000);
        }
    }

    refreshPostList() {
        console.log('[小红书优化器] 刷新帖子列表');
        
        // 重置数据 - 使用新的唯一标识符系统
        this.loadedPostIds.clear();
        this.totalPostsCount = 0;
        
        // 清空容器
        const container = document.getElementById('xhs-posts-list');
        if (container) {
            container.innerHTML = `
                <div style="text-align: center; padding: 40px 20px; color: #666;">
                    <div style="font-size: 16px; margin-bottom: 10px;">正在重新加载...</div>
                </div>
            `;
        }
        
        // 重新提取
        setTimeout(() => {
            this.extractPosts();
        }, 1000);
    }

    showNoPostsMessage() {
        const container = document.getElementById('xhs-posts-list');
        if (!container) return;
        
        container.innerHTML = `
            <div style="text-align: center; padding: 40px 20px; color: #666;">
                <div style="font-size: 16px; margin-bottom: 10px;">未找到帖子</div>
                <div style="font-size: 14px; color: #999; margin-bottom: 15px;">可能是页面还在加载或存在跨域限制</div>
                <button onclick="window.XHSLayoutOptimizer.refreshPostList()" style="
                    background: #0078d4; 
                    color: white; 
                    border: none; 
                    padding: 8px 15px; 
                    border-radius: 3px; 
                    cursor: pointer;
                ">重试</button>
            </div>
        `;
    }

    updateHeader() {
        const header = document.querySelector('#xhs-right-pane div');
        if (header) {
            const span = header.querySelector('span');
            if (span) {
                span.textContent = `📋 帖子列表 (${this.totalPostsCount})`;
            }
        }
    }

    debugCurrentState() {
        console.log('[小红书优化器] ========== 当前状态 ==========');
        console.log('总帖子数:', this.totalPostsCount);
        console.log('已记录ID数:', this.loadedPostIds.size);
        console.log('已初始化:', this.isInitialized);
        
        const container = document.getElementById('xhs-posts-list');
        const domItems = container ? container.querySelectorAll('.xhs-post-item').length : 0;
        console.log('DOM中帖子数:', domItems);
        
        const iframe = document.querySelector('#xhs-original-content iframe');
        console.log('iframe存在:', !!iframe);
        
        if (iframe) {
            try {
                const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
                console.log('iframe可访问:', !!(iframeDoc && iframeDoc.body));
            } catch (error) {
                console.log('iframe访问失败 (CORS):', error.message);
            }
        }
        
        console.log('========== 状态检查完成 ==========');
        
        return {
            totalPosts: this.totalPostsCount,
            loadedIds: this.loadedPostIds.size,
            domItems: domItems,
            hasIframe: !!iframe
        };
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // 切换左侧面板的显示/隐藏
    toggleLeftPane() {
        const leftPane = document.getElementById('xhs-left-pane');
        const rightPane = document.getElementById('xhs-right-pane');
        const toggleBtn = document.getElementById('xhs-toggle-left-btn');
        const mainContainer = document.getElementById('xhs-layout-optimizer');
        
        if (!leftPane || !rightPane || !toggleBtn) {
            console.warn('[小红书优化器] 未找到必要的面板元素');
            return;
        }
        
        const isHidden = leftPane.style.display === 'none';
        
        if (isHidden) {
            // 显示左侧面板 - 恢复双栏布局
            console.log('[小红书优化器] 显示左侧面板');
            
            // 恢复flexbox布局
            mainContainer.style.display = 'flex';
            leftPane.style.display = 'block';
            leftPane.style.width = '33.333%';
            rightPane.style.width = '66.666%';
            
            toggleBtn.textContent = '隐藏原版';
        } else {
            // 隐藏左侧面板 - 右侧占满全屏
            console.log('[小红书优化器] 隐藏左侧面板');
            
            leftPane.style.display = 'none';
            rightPane.style.width = '100%';
            
            toggleBtn.textContent = '显示原版';
        }
        
        console.log('[小红书优化器] 左侧面板切换完成');
    }

    /**
     * 注入样式和脚本到iframe，替换封面图片和隐藏logo
     */
    injectIframeMask(iframeDoc) {
        // 1. 替换所有帖子封面图片为方框
        const style = iframeDoc.createElement('style');
        style.id = 'xhs-iframe-mask-style';
        style.textContent = `
            /* 封面图片替换为灰色方框 */
            img, .note-cover, .cover, [class*="cover"], [class*="img"], [class*="image"] {
                width: 142px !important;
                height: 164px !important;
                object-fit: cover !important;
                background: #e0e0e0 !important;
                border-radius: 8px !important;
                box-shadow: none !important;
                filter: none !important;
                opacity: 1 !important;
            }
            img, .note-cover, .cover, [class*="cover"], [class*="img"], [class*="image"] {
                content: '' !important;
            }
            img, .note-cover, .cover, [class*="cover"], [class*="img"], [class*="image"] {
                -webkit-mask-image: none !important;
                mask-image: none !important;
            }
            img[src], .note-cover img, .cover img, [class*="cover"] img, [class*="img"] img, [class*="image"] img {
                visibility: hidden !important;
            }
            /* 用 ::after 画灰色方框 */
            img::after, .note-cover::after, .cover::after, [class*="cover"]::after, [class*="img"]::after, [class*="image"]::after {
                content: '';
                display: block;
                width: 142px;
                height: 164px;
                background: #e0e0e0;
                border-radius: 8px;
            }
            /* 隐藏小红书logo */
            img[alt*="小红书"], [class*="logo"], [src*="logo"], [alt*="logo"], [data-v-][style*="logo"], [class*="xhs-logo"], [data-testid*="logo"], [aria-label*="logo"] {
                display: none !important;
                visibility: hidden !important;
                opacity: 0 !important;
            }
        `;
        if (!iframeDoc.getElementById('xhs-iframe-mask-style')) {
            iframeDoc.head.appendChild(style);
        }
        // 2. 主动遍历图片节点，替换为灰色方框（防止部分图片未被样式覆盖）
        const replaceImages = () => {
            const imgs = iframeDoc.querySelectorAll('img');
            imgs.forEach(img => {
                img.src = '';
                img.alt = '';
                img.style.background = '#e0e0e0';
                img.style.width = '142px';
                img.style.height = '164px';
                img.style.objectFit = 'cover';
                img.style.borderRadius = '8px';
                img.style.boxShadow = 'none';
                img.style.filter = 'none';
                img.style.opacity = '1';
            });
        };
        replaceImages();
        // 监听后续图片加载
        const mo = new iframeDoc.defaultView.MutationObserver(() => replaceImages());
        mo.observe(iframeDoc.body, { childList: true, subtree: true });
    }
}

// 立即初始化
console.log('[小红书优化器] 开始启动...');
const optimizer = new XiaohongshuLayoutOptimizer();
console.log('[小红书优化器] 启动完成');