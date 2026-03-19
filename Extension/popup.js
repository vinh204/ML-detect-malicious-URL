document.addEventListener('DOMContentLoaded', async () => {
    const urlDisplay = document.getElementById('current-url');
    const quickCheckResult = document.getElementById('quick-check-result');
    const manualInput = document.getElementById('manual-url-input');
    const manualBtn = document.getElementById('manual-check-btn');
    const blockedCountDisplay = document.getElementById('blocked-count');
    const scannedCountDisplay = document.getElementById('scanned-count');

    // 1. Lấy thông tin tab hiện tại
    let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const currentUrl = tab?.url || "";

    if (currentUrl) {
        urlDisplay.textContent = currentUrl;
        
        // Kiểm tra xem có phải trang nội bộ không (chrome://, about:, extension URL)
        const isInternal = currentUrl.startsWith('chrome://') || 
                           currentUrl.startsWith('about:') || 
                           currentUrl.startsWith('edge://') ||
                           currentUrl.includes(chrome.runtime.getURL(''));

        if (isInternal) {
            urlDisplay.textContent = currentUrl.startsWith('chrome') ? "Trang nội bộ trình duyệt" : "Hệ thống bảo vệ URL Guard AI";
            quickCheckResult.textContent = "Vùng an toàn";
            quickCheckResult.className = "status-indicator safe";
        } else {
            performQuickCheck(currentUrl);
        }
    }

    // 2. Load thống kê từ bộ nhớ
    chrome.storage.local.get(['blockedCount', 'scannedCount'], (data) => {
        blockedCountDisplay.textContent = data.blockedCount || 0;
        scannedCountDisplay.textContent = data.scannedCount || 0;
    });

    const manualResultContainer = document.getElementById('manual-result-container');
    const manualResultStatus = document.getElementById('manual-result-status');
    const manualResultUrl = document.getElementById('manual-result-url');

    // 3. Xử lý quét tab hiện tại
    async function performQuickCheck(url) {
        try {
            const response = await fetch('http://127.0.0.1:3000/api/predict', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url: url })
            });
            const data = await response.json();
            
            const pred = (data.prediction || '').toString().toLowerCase();
            if (pred === "benign") {
                quickCheckResult.textContent = "Trang web an toàn";
                quickCheckResult.className = "status-indicator safe";
            } else {
                quickCheckResult.textContent = `Cảnh báo: ${pred}`;
                quickCheckResult.className = "status-indicator danger";
            }
            
            // Increment scanned count
            chrome.storage.local.get(['scannedCount'], (res) => {
                const newCount = (res.scannedCount || 0) + 1;
                chrome.storage.local.set({ scannedCount: newCount });
                scannedCountDisplay.textContent = newCount;
            });

        } catch (error) {
            quickCheckResult.textContent = "Không thể kết nối server";
        }
    }

    manualBtn.addEventListener('click', async () => {
        const urlToScan = manualInput.value.trim();
        if (!urlToScan) return;
        
        manualBtn.disabled = true;
        manualBtn.innerHTML = '<span class="loading-spinner"></span>';
        
        // Reset and show container
        manualResultContainer.classList.remove('hidden');
        manualResultContainer.className = 'manual-result-container glass-card loading';
        manualResultStatus.textContent = "Đang phân tích...";
        manualResultStatus.className = "status-indicator";
        manualResultUrl.textContent = urlToScan;
        
        try {
            const response = await fetch('http://127.0.0.1:3000/api/predict', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url: urlToScan })
            });
            const data = await response.json();
            
            if (data.prediction === "BENIGN") {
                manualResultStatus.textContent = "URL AN TOÀN";
                manualResultContainer.className = 'manual-result-container glass-card safe-result';
                manualResultStatus.className = "status-indicator safe";
            } else {
                manualResultStatus.textContent = `Cảnh báo: ${data.prediction}`;
                manualResultContainer.className = 'manual-result-container glass-card danger-result';
                manualResultStatus.className = "status-indicator danger";
            }
            
            // Increment scanned count
            chrome.storage.local.get(['scannedCount'], (res) => {
                const newCount = (res.scannedCount || 0) + 1;
                chrome.storage.local.set({ scannedCount: newCount });
                scannedCountDisplay.textContent = newCount;
            });
        } catch (error) {
            manualResultStatus.textContent = "Lỗi kết nối server";
            manualResultContainer.className = 'manual-result-container glass-card error-result';
        } finally {
            manualBtn.disabled = false;
            manualBtn.textContent = "Quét";
        }
    });
});
