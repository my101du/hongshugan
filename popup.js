document.addEventListener('DOMContentLoaded', () => {
    const status = document.getElementById('status');
    const layoutToggle = document.getElementById('layout-toggle');
    const noImageToggle = document.getElementById('no-image-toggle');
    const refreshButton = document.getElementById('refresh-button');
    const resetButton = document.getElementById('reset-button');

    const sendMessage = (action, value) => {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0] && tabs[0].url.includes('xiaohongshu.com')) {
                chrome.tabs.sendMessage(tabs[0].id, { action, value });
            }
        });
    };

    const saveSettings = () => {
        const settings = {
            layoutEnabled: layoutToggle.checked,
            noImageMode: noImageToggle.checked
        };
        chrome.storage.sync.set({ settings });
    };

    const loadSettings = () => {
        chrome.storage.sync.get('settings', (data) => {
            if (data.settings) {
                layoutToggle.checked = data.settings.layoutEnabled;
                noImageToggle.checked = data.settings.noImageMode;
            }
        });
    };

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0] && tabs[0].url.includes('xiaohongshu.com')) {
            status.textContent = '✅  已在小红书页面';
            status.className = 'status active';
        } else {
            status.textContent = '❌  请在小红书页面使用';
            status.className = 'status inactive';
        }
    });

    layoutToggle.addEventListener('change', () => {
        sendMessage('toggleLayout', layoutToggle.checked);
        saveSettings();
    });

    noImageToggle.addEventListener('change', () => {
        sendMessage('toggleImages', noImageToggle.checked);
        saveSettings();
    });

    refreshButton.addEventListener('click', () => {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            chrome.tabs.reload(tabs[0].id);
            window.close();
        });
    });

    resetButton.addEventListener('click', () => {
        layoutToggle.checked = true;
        noImageToggle.checked = false;
        sendMessage('toggleLayout', true);
        sendMessage('toggleImages', false);
        saveSettings();
    });

    loadSettings();
});