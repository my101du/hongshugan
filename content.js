// 红薯干 - 精简版
class XiaohongshuLayoutOptimizer {
    constructor() {
        console.log('[红薯干] 初始化开始');
        
        // 基本属性
        this.loadedPostIds = new Set();
        this.totalPostsCount = 0;
        this.isInitialized = false;
        this.postElementMap = new Map(); // 保存帖子元素引用
        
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
        mainContainer.style.cssText = [
            'position: fixed !important;',
            'top: 0 !important;',
            'left: 0 !important;',
            'width: 100vw !important;',
            'height: 100vh !important;',
            'z-index: 10000 !important;',
            'background: #f3f2f1 !important;',
            'display: flex !important;',
            'gap: 8px !important;',
            'padding: 8px !important;',
            'box-sizing: border-box !important;'
        ].join(' ');
        // 左侧面板 (原版视图)
        const leftPane = document.createElement('div');
        leftPane.id = 'xhs-left-pane';
        leftPane.style.cssText = 'width: 40%; height: 100%; background: white; border-radius: 4px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); overflow: hidden; position: relative;';
        // 右侧面板 (帖子列表)
        const rightPane = document.createElement('div');
        rightPane.id = 'xhs-right-pane';
        rightPane.style.cssText = 'width: 60%; height: 100%; background: white; border-radius: 4px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); overflow: hidden;';

        // 左侧内容 (原版视图)
        leftPane.innerHTML = `
            <div style="height: 44px; background: #0078d4; color: white; display: flex; align-items: center; justify-content: flex-start; padding: 0 15px; font-weight: bold;">
                <span>📄 原版</span>
            </div>
            <div id="xhs-original-content" style="height: calc(100% - 44px); overflow: auto; position: relative;">
                <iframe src="${window.location.href}" style="width: 100%; height: 100%; border: none;"></iframe>
            </div>
        `;
        // 右侧内容 (帖子列表)
        rightPane.innerHTML = `
            <div style="height: 44px; background: #0078d4; color: white; display: flex; align-items: center; justify-content: space-between; padding: 0 15px; font-weight: bold;">
                <span>� 帖子列表 (${this.totalPostsCount})</span>
                <div>
                    <button id="xhs-read-posts-btn" style="background: rgba(255,255,255,0.2); color: white; border: none; padding: 4px 8px; border-radius: 3px; cursor: pointer; margin-right: 5px;">读取帖子</button>
                    <button id="xhs-load-more-btn" style="background: rgba(255,255,255,0.2); color: white; border: none; padding: 4px 8px; border-radius: 3px; cursor: pointer;">加载更多</button>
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
        console.log('[红薯干] 布局创建完成');

        // 绑定读取帖子按钮事件
        setTimeout(() => {
            const readPostsBtn = document.getElementById('xhs-read-posts-btn');
            if (readPostsBtn) {
                readPostsBtn.addEventListener('click', () => {
                    console.log('[小红书优化器] 手动读取帖子');
                    // 清理原有数据和列表
                    this.loadedPostIds.clear();
                    this.totalPostsCount = 0;
                    this.postElementMap.clear();
                    const container = document.getElementById('xhs-posts-list');
                    if (container) {
                        container.innerHTML =
                            '<div class="xhs-loading" style="text-align: center; padding: 40px 20px; color: #666;">' +
                                '<div style="font-size: 16px; margin-bottom: 10px;">正在加载帖子...</div>' +
                                '<div style="font-size: 14px; color: #999;">请等待内容加载完成</div>' +
                            '</div>';
                    }
                    // 直接从右侧iframe当前内容提取帖子
                    const iframe = document.querySelector('#xhs-original-content iframe');
                    if (!iframe) return;
                    let iframeDoc;
                    try {
                        iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
                    } catch (error) {
                        iframeDoc = null;
                    }
                    if (iframeDoc && iframeDoc.body) {
                        this.findPostsInDocument(iframeDoc);
                    } else {
                        this.showNoPostsMessage('无法访问原始内容，可能存在跨域限制');
                    }
                });
            }
        }, 500);
    }

    /**
     * 在原版iframe中搜索关键词，并更新帖子列表
     */
    searchPostsInIframe(keyword) {
        const iframe = document.querySelector('#xhs-original-content iframe');
        if (!iframe) return;
        
        let iframeDoc;
        try {
            iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
        } catch (error) {
            iframeDoc = null;
        }
        
        if (!iframeDoc || !iframeDoc.body) {
            this.showNoPostsMessage('无法访问原始内容，可能存在跨域限制');
            return;
        }
        
        // 搜索所有帖子
        const selectors = [
            '.note-item', '.feed-note-item', '[data-note-id]', '.note-card', '.explore-note', 'article', '.feed-item', '.card-container', '[class*="feed"]', '[class*="note"]'
        ];
        let posts = [];
        for (const selector of selectors) {
            const elements = Array.from(iframeDoc.querySelectorAll(selector));
            if (elements.length > 0) {
                posts = posts.concat(elements);
            }
        }
        
        // 关键词过滤
        const lowerKeyword = keyword.toLowerCase();
        const filtered = posts.filter(post => {
            const text = (post.textContent || '').toLowerCase();
            return text.includes(lowerKeyword);
        });
        
        if (filtered.length > 0) {
            // 清空已加载数据，显示搜索结果
            this.loadedPostIds.clear();
            this.totalPostsCount = 0;
            this.postElementMap.clear();
            this.displayPosts(filtered);
        } else {
            this.showNoPostsMessage('未找到相关帖子');
        }
    }

    injectStyles() {
        if (document.getElementById('xhs-styles')) return;
        const style = document.createElement('style');
        style.id = 'xhs-styles';
        style.textContent = [
            '.xhs-post-item {',
            '  padding: 12px;',
            '  border-bottom: 1px solid #eee;',
            '  cursor: pointer;',
            '  transition: background-color 0.2s;',
            '}',
            '.xhs-post-item:hover {',
            '  background-color: #f9f9f9;',
            '}',
            '.xhs-post-item.selected {',
            '  background-color: #e5f1fb !important;',
            '  border-left: 3px solid #0078d4;',
            '}',
            '.xhs-post-title {',
            '  font-weight: bold;',
            '  margin-bottom: 5px;',
            '  font-size: 14px;',
            '  color: #333;',
            '}',
            '.xhs-post-meta {',
            '  color: #666;',
            '  font-size: 12px;',
            '}',
        ].join('\n');
        document.head.appendChild(style);
    }

    bindEvents() {
        // 绑定读取帖子和加载更多按钮
        const readPostsBtn = document.getElementById('xhs-read-posts-btn');
        if (readPostsBtn) {
            readPostsBtn.addEventListener('click', () => {
                console.log('[小红书优化器] 手动读取帖子');
                this.extractPosts();
            });
        }
        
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
        // 设置iframe加载完成后的初始化，但不自动提取帖子
        const iframe = document.querySelector('#xhs-original-content iframe');
        if (!iframe) {
            console.log('[小红书优化器] 未找到iframe，无法监控');
            return;
        }

        // 处理iframe已加载的情况
        if (iframe.contentDocument && iframe.contentDocument.readyState === 'complete') {
            console.log('[小红书优化器] iframe已加载，准备就绪');
            this.setupIframeOnly(iframe);
        } else {
            // 处理iframe尚未加载的情况
            console.log('[小红书优化器] 等待iframe加载完成');
            iframe.addEventListener('load', () => this.setupIframeOnly(iframe));
        }
    }

    /**
     * 仅设置iframe样式注入，不自动提取帖子
     */
    setupIframeOnly(iframe) {
        console.log('[小红书优化器] 仅初始化iframe');
        try {
            const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
            if (!iframeDoc || !iframeDoc.body) {
                console.log('[小红书优化器] 无法访问iframe内容');
                return;
            }
            // 注入样式：隐藏logo
            this.injectIframeMask(iframeDoc);
            console.log('[小红书优化器] iframe初始化完成，等待手动读取帖子');

            // 添加滚动监听，处理动态加载的内容
            const debouncedHandler = this.debounce(() => {
                console.log('[小红书优化器] Iframe scrolled, re-applying mask.');
                this.injectIframeMask(iframeDoc);
                // 移除这里的 updateOriginalHeader 调用，避免过于敏感的更新
            }, 500);

            const scrollTarget = iframe.contentWindow || iframeDoc.defaultView;
            if (scrollTarget) {
                scrollTarget.addEventListener('scroll', debouncedHandler, true);
            }
        } catch (error) {
            console.log('[小红书优化器] 设置iframe时出错:', error.message);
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

        let retryCount = 0;
        const maxRetry = 10;
        const tryExtract = () => {
            let iframeDoc;
            try {
                iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
            } catch (error) {
                iframeDoc = null;
            }
            if (iframeDoc && iframeDoc.body) {
                console.log('[小红书优化器] 成功访问iframe内容');
                this.findPostsInDocument(iframeDoc);
            } else if (retryCount < maxRetry) {
                retryCount++;
                console.log('[小红书优化器] iframe未就绪，重试第' + retryCount + '次...');
                setTimeout(tryExtract, 500);
            } else {
                // 判断是加载还是跨域
                if (!iframe.src || iframe.src === 'about:blank' || !iframe.contentWindow) {
                    this.showNoPostsMessage('页面还在加载，请稍候重试');
                } else {
                    this.showNoPostsMessage('无法访问原始内容，可能存在跨域限制');
                }
            }
        };
        tryExtract();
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
                console.log('[小红书优化器] 使用选择器 "' + selector + '" 找到 ' + posts.length + ' 个帖子');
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
            console.log('[小红书优化器] 宽松搜索找到 ' + posts.length + ' 个可能的帖子');
        }
        
        if (posts.length > 0) {
            this.displayPosts(posts);
        } else {
            console.log('[小红书优化器] 未找到任何帖子');
            this.showNoPostsMessage();
        }
    }

    displayPosts(posts) {
        console.log('[小红书优化器] 处理 ' + posts.length + ' 个帖子');
        const container = document.getElementById('xhs-posts-list');
        if (!container) return;
        // 只在方法存在时绑定 this，防止 undefined 报错
        const getPostUniqueKey = typeof this.getPostUniqueKey === 'function' ? this.getPostUniqueKey.bind(this) : (post => '');
        const getPostTitle = typeof this.getPostTitle === 'function' ? this.getPostTitle.bind(this) : (post => '');
        const getPostAuthor = typeof this.getPostAuthor === 'function' ? this.getPostAuthor.bind(this) : (post => '');
        const getPostId = typeof this.getPostId === 'function' ? this.getPostId.bind(this) : (post => '');
        // 使用更稳定的唯一标识符进行去重
        const uniquePosts = [];
        const seenKeys = new Set();
        for (const post of posts) {
            // 修复 iframe 传递的 post 不是同一个对象导致 hash 只剩 1 的问题
            let uniqueKey = getPostUniqueKey(post);
            const simpleHash = typeof this.simpleHash === 'function' ? this.simpleHash.bind(this) : (str => str);
            if (!uniqueKey || uniqueKey === 'content-0') {
                const html = post.outerHTML || '';
                uniqueKey = 'html-' + simpleHash(html);
            }
            if (!seenKeys.has(uniqueKey)) {
                seenKeys.add(uniqueKey);
                uniquePosts.push(post);
            }
        }

        // 存储帖子key和元素的映射
        for (const post of uniquePosts) {
            const uniqueKey = getPostUniqueKey(post);
            if (!this.postElementMap.has(uniqueKey)) {
                this.postElementMap.set(uniqueKey, {
                    element: post,
                    offsetTop: post.offsetTop
                });
            }
        }

        // 获取当前DOM中已存在的帖子唯一标识集合
        const existingKeys = new Set();
        container.querySelectorAll('.xhs-post-item').forEach(item => {
            const key = item.dataset.uniqueKey;
            if (key) existingKeys.add(key);
        });

        // 过滤新帖子 - 使用唯一标识符和DOM对比
        const newPosts = uniquePosts.filter(post => {
            const uniqueKey = getPostUniqueKey(post);
            return !this.loadedPostIds.has(uniqueKey) && !existingKeys.has(uniqueKey);
        });

        if (newPosts.length > 0) {
            const loadingElement = container.querySelector('.xhs-loading');
            if (loadingElement) {
                loadingElement.remove();
            }
        }

        // 1. 打印 newPosts 详细信息
        console.log('[小红书优化器] newPosts:', newPosts.map(p => ({
            uniqueKey: getPostUniqueKey(p),
            // ...existing code...
        })));

        // 2. 只插入真正新加载的数据
        let newCount = 0;
        newPosts.forEach(post => {
            const uniqueKey = getPostUniqueKey(post);
            // 修复：直接从 DOM 元素提取标题和作者
            let title = '';
            let author = '';
            if (post.querySelector('.title, .note-title, .card-title, .feed-title')) {
                title = post.querySelector('.title, .note-title, .card-title, .feed-title').textContent.trim();
            } else if (post.getAttribute('title')) {
                title = post.getAttribute('title').trim();
            } else if (post.querySelector('h1, h2, h3')) {
                title = post.querySelector('h1, h2, h3').textContent.trim();
            } else {
                title = (post.textContent || '').trim().substring(0, 40);
            }
            if (!title) title = '无标题';

            if (post.querySelector('.author, .note-author, .card-author, .feed-author')) {
                author = post.querySelector('.author, .note-author, .card-author, .feed-author').textContent.trim();
            } else if (post.getAttribute('data-author')) {
                author = post.getAttribute('data-author').trim();
            } else if (post.querySelector('.nickname, .user-name, .user-nickname')) {
                author = post.querySelector('.nickname, .user-name, .user-nickname').textContent.trim();
            } else {
                author = '匿名用户';
            }
            if (!author) author = '匿名用户';

            this.loadedPostIds.add(uniqueKey);
            this.totalPostsCount++;
            newCount++;

            const postItem = document.createElement('div');
            postItem.className = 'xhs-post-item';
            postItem.dataset.uniqueKey = uniqueKey;
            postItem.dataset.postId = getPostId(post);
            postItem.innerHTML =
                '<div class="xhs-post-title">' + (title || '无标题') + '</div>' +
                '<div class="xhs-post-meta">作者: ' + (author || '匿名用户') + ' | Key: ' + uniqueKey.substring(0, 20) + '...</div>';

            postItem.addEventListener('click', () => {
                container.querySelectorAll('.xhs-post-item').forEach(item => {
                    item.classList.remove('selected');
                });
                postItem.classList.add('selected');
                console.log('[小红书优化器] 点击帖子: ' + title);
                this.clickOriginalPost(uniqueKey);
            });

            container.appendChild(postItem);
            console.log('[小红书优化器] 添加帖子: "' + title.substring(0, 30) + '..." (Key: ' + uniqueKey.substring(0, 20) + ')');
        });

        // 4. 优化右侧列表样式，始终显示滚动条
        container.style.overflowY = 'auto';
        container.style.maxHeight = 'calc(100vh - 60px)';

        // 更新标题计数（右侧和左侧）
        this.updateListHeader();
        // 修复封面图替换矩形丢失问题：每次显示帖子后重新注入 iframe mask
        try {
            const iframe = document.querySelector('#xhs-original-content iframe');
            if (iframe) {
                const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
                if (iframeDoc && iframeDoc.body) {
                    this.injectIframeMask(iframeDoc);
                }
            }
        } catch (e) {}

        console.log('[小红书优化器] 显示完成，总计 ' + this.totalPostsCount + ' 个帖子');
    }

    updateListHeader() {
        // 右侧帖子列表计数
        const rightHeader = document.querySelector('#xhs-right-pane > div > span');
        if (rightHeader) {
            rightHeader.textContent = '📋 帖子列表 (' + this.totalPostsCount + ')';
        }
    }

    updateOriginalHeader() {
        // 左侧原版计数，改为统计当前 iframe 区域内帖子数
        const leftHeader = document.querySelector('#xhs-left-pane > div > span');
        if (!leftHeader) {
            console.log('[小红书优化器] 找不到左侧标题元素');
            return;
        }
        
        const count = this.getIframePostCount();
        leftHeader.textContent = '📄 原版 (' + count + ')';
        console.log('[小红书优化器] 左侧标题已更新为:', leftHeader.textContent);
    }

    getIframePostCount() {
        let count = 0;
        try {
            const iframe = document.querySelector('#xhs-original-content iframe');
            if (iframe) {
                const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
                if (iframeDoc && iframeDoc.body) {
                    // 使用与 findPostsInDocument 相同的选择器
                    const selectors = [
                        '.note-item', '.feed-note-item', '[data-note-id]', 
                        '.note-card', '.explore-note', 'article', 
                        '.feed-item', '.card-container'
                    ];
                    const postElements = iframeDoc.querySelectorAll(selectors.join(', '));
                    count = postElements.length;
                    console.log('[小红书优化器] 左侧原版区域统计到', count, '个帖子');
                } else {
                    console.log('[小红书优化器] 无法访问iframe文档');
                }
            } else {
                console.log('[小红书优化器] 找不到iframe元素');
            }
        } catch (e) { 
            console.error('[小红书优化器] 统计左侧帖子数出错:', e);
            count = 0;
        }
        return count;
    }

    async loadMorePosts() {
        const btn = document.getElementById('xhs-load-more-btn');
        if (btn) {
            btn.textContent = '加载中...';
            btn.disabled = true;
        }
        console.log('[小红书优化器] 开始加载更多帖子');
        
        // 记录加载前的帖子数量
        const beforeCount = this.getIframePostCount();
        console.log('[小红书优化器] 加载前左侧帖子数:', beforeCount);
        
        try {
            const iframe = document.querySelector('#xhs-original-content iframe');
            if (iframe) {
                const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
                if (iframeDoc) {
                    // 多次滚动到底部，触发懒加载
                    const scrollElement = iframeDoc.documentElement || iframeDoc.body;
                    for (let i = 0; i < 3; i++) {
                        scrollElement.scrollTop = scrollElement.scrollHeight;
                        await this.sleep(800);
                    }
                    
                    // 等待新内容渲染完成
                    await this.sleep(1500);
                    
                    // 检查是否有新内容加载
                    const afterCount = this.getIframePostCount();
                    console.log('[小红书优化器] 加载后左侧帖子数:', afterCount);
                    
                    if (afterCount > beforeCount) {
                        console.log('[小红书优化器] 检测到新内容，更新左侧计数');
                        this.updateOriginalHeader();
                    } else {
                        console.log('[小红书优化器] 未检测到新内容');
                    }
                    
                    // 重新提取帖子（会自动累加计数）
                    this.extractPosts();
                }
            }
        } catch (error) {
            console.log('[小红书优化器] 加载更多失败:', error.message);
        }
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
        this.postElementMap.clear(); // 清空帖子元素映射
        
        // 清空容器
        const container = document.getElementById('xhs-posts-list');
        if (container) {
            container.innerHTML = 
            '<div style="text-align: center; padding: 40px 20px; color: #666;">' +
                '<div style="font-size: 16px; margin-bottom: 10px;">正在重新加载...</div>' +
            '</div>';
        }
        
        // 重新提取
        setTimeout(() => {
            this.extractPosts();
        }, 1000);
    }

    showNoPostsMessage() {
        const container = document.getElementById('xhs-posts-list');
        if (!container) return;
        let msg = arguments[0] || '未找到帖子';
        let subMsg = '';
        if (msg === '页面还在加载，请稍候重试') {
            subMsg = '<div style="font-size: 14px; color: #999; margin-bottom: 15px;">页面还在加载，请稍候重试</div>';
        } else if (msg === '无法访问原始内容，可能存在跨域限制') {
            subMsg = '<div style="font-size: 14px; color: #999; margin-bottom: 15px;">无法访问原始内容，可能存在跨域限制</div>';
        } else {
            subMsg = '<div style="font-size: 14px; color: #999; margin-bottom: 15px;">可能是页面还在加载或存在跨域限制</div>';
        }
        container.innerHTML = 
            '<div style="text-align: center; padding: 40px 20px; color: #666;">' +
                '<div style="font-size: 16px; margin-bottom: 10px;">' + msg + '</div>' +
                subMsg +
                '<button onclick="window.XHSLayoutOptimizer.refreshPostList()" style="' +
                    'background: #0078d4; ' +
                    'color: white; ' +
                    'border: none; ' +
                    'padding: 8px 15px; ' +
                    'border-radius: 3px; ' +
                    'cursor: pointer;' +
                '">重试</button>' +
            '</div>';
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

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    /**
     * 注入样式和脚本到iframe，替换封面图片和隐藏logo
     */
    injectIframeMask(iframeDoc) {
        const styleId = 'xhs-iframe-mask-style';
        let style = iframeDoc.getElementById(styleId);
        if (!style) {
            style = iframeDoc.createElement('style');
            style.id = styleId;
            iframeDoc.head.appendChild(style);
        }

        // 纯 CSS 方案替换 JS DOM 操作，更稳定高效
        style.textContent = [
            // 隐藏 logo
            'img[alt*="小红书"], [class*="logo"], [src*="logo"], [alt*="logo"], [data-v-][style*="logo"], [class*="xhs-logo"], [data-testid*="logo"], [aria-label*="logo"] {',
            '  display: none !important;',
            '  visibility: hidden !important;',
            '  opacity: 0 !important;',
            '}',
            // 定位到图片的外层容器，并将其变为灰色背景
            '.note-item .cover, .feed-note-item .cover, .note-card .cover, .explore-note .cover,',
            '.note-item .img-container, .feed-note-item .img-container, .note-card .img-container, .explore-note .img-container {',
            '  background: #e0e0e0 !important;',
            '  border-radius: 8px !important;',
            '}',
            // 隐藏容器内的真实图片
            '.note-item .cover img, .feed-note-item .cover img, .note-card .cover img, .explore-note .cover img,',
            '.note-item .img-container img, .feed-note-item .img-container img, .note-card .img-container img, .explore-note .img-container img {',
            '  visibility: hidden !important;',
            '  opacity: 0 !important;',
            '}'
        ].join('\n');
    }
}

// 立即初始化（放在类外部）
console.log('[小红书优化器] 开始启动...');
const optimizer = new XiaohongshuLayoutOptimizer();
console.log('[小红书优化器] 启动完成');