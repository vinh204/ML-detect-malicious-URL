// Danh sách các URL người dùng đã chọn "Vẫn tiếp tục"
const whitelist = new Set();

// Lưu trữ URL cuối cùng đã kiểm tra cho mỗi tab để tránh gọi API lặp lại
const lastCheckedUrls = new Map();

// Theo dõi sự thay đổi URL của các tab
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    // Chúng ta lấy URL từ tab vì changeInfo.url có thể không xuất hiện trong mọi event
    const targetUrl = tab.url;

    // Chỉ kiểm tra khi URL bắt đầu bằng http và không phải trang cảnh báo hay whitelist
    if (targetUrl && targetUrl.startsWith('http')) {
        
        // Tránh kiểm tra lại cùng một URL trên cùng một tab (trừ khi trang reload)
        if (lastCheckedUrls.get(tabId) === targetUrl && changeInfo.status !== 'loading') {
            return;
        }

        // Nếu là trang blocked.html hoặc whitelist thì bỏ qua
        if (targetUrl.includes(chrome.runtime.getURL('blocked.html')) || whitelist.has(targetUrl)) {
            return;
        }

        lastCheckedUrls.set(tabId, targetUrl);

        fetch('http://127.0.0.1:3000/api/predict', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: targetUrl })
        })
        .then(response => response.json())
        .then(data => {
            
            // Cập nhật thống kê số lần quét
            chrome.storage.local.get(['scannedCount'], (res) => {
                chrome.storage.local.set({ scannedCount: (res.scannedCount || 0) + 1 });
            });

            const prediction = (data.prediction || '').toString().toLowerCase();
            if (prediction && prediction !== "benign") {
                
                // Cập nhật thống kê số lần chặn
                chrome.storage.local.get(['blockedCount'], (res) => {
                    chrome.storage.local.set({ blockedCount: (res.blockedCount || 0) + 1 });
                });

                const blockPageUrl = chrome.runtime.getURL('blocked.html') + 
                    `?url=${encodeURIComponent(targetUrl)}&type=${encodeURIComponent(prediction)}`;
                
                chrome.tabs.update(tabId, { url: blockPageUrl });
            }
        })
        .catch(error => {
            console.error('[ML Detector] API Error:', error);
            // Nếu API lỗi (có thể Flask chưa chạy), chúng ta không chặn để tránh làm hỏng trình duyệt
        });
    }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "allowUrl") {
        whitelist.add(request.url);
        sendResponse({ status: "ok" });
    } else if (request.action === "closeCurrentTab") {
        if (sender.tab && sender.tab.id) {
            chrome.tabs.remove(sender.tab.id);
        }
    }
    return true;
});
