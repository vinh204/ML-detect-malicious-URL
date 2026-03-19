document.addEventListener('DOMContentLoaded', () => {
    // 1. Lấy thông tin từ URL thực địa
    const queryParams = new URLSearchParams(window.location.search);
    const url = queryParams.get('url');
    const type = queryParams.get('type');

    // 2. Hiển thị thông tin
    const urlDisplay = document.getElementById('target-url');
    const typeDisplay = document.getElementById('threat-type');

    if (urlDisplay) urlDisplay.textContent = url || 'Không xác định';

    if (typeDisplay) {
        const normalizedType = (type || '').toLowerCase();
        let displayMessage = type || 'Đe dọa không xác định';
        
        if (normalizedType === 'phishing') {
            displayMessage = 'PHISHING: Người dùng không nhập mật khẩu, số thẻ tín dụng.';
        } else if (normalizedType === 'malware') {
            displayMessage = 'MALWARE: Người dùng không tải bất kỳ file nào từ trang này về.';
        } else if (normalizedType === 'defacement') {
            displayMessage = 'DEFACEMENT: Cảnh báo trang web này có thể đã bị hacker chiếm quyền điều khiển, thông tin trên đó không còn đáng tin cậy.';
        } else if (normalizedType === 'benign') {
            displayMessage = 'BENIGN: Trang web được đánh giá an toàn.';
        }
        
        typeDisplay.textContent = displayMessage;
    }

    // 3. Xử lý nút "Trở về an toàn"
    const goBackBtn = document.getElementById('go-back');
    if (goBackBtn) {
        goBackBtn.addEventListener('click', () => {
            // Luôn ưu tiên đóng tab để an toàn tuyệt đối
            chrome.runtime.sendMessage({ action: "closeCurrentTab" });
            
            // Fallback: Nếu không đóng được (vốn rất hiếm khi dùng Chrome API), 
            // thì mới thử quay lại hoặc về Google
            setTimeout(() => {
                if (window.history.length > 1) {
                    window.history.back();
                } else {
                    window.location.href = 'https://www.google.com';
                }
            }, 100);
        });
    }

    // 4. Xử lý nút "Vẫn muốn truy cập"
    const proceedBtn = document.getElementById('proceed');
    if (proceedBtn) {
        proceedBtn.addEventListener('click', () => {
            if (confirm('CẢNH BÁO: Trang web này có dấu hiệu lừa đảo. Bạn vẫn muốn tiếp tục?')) {
                chrome.runtime.sendMessage({ action: "allowUrl", url: url }, () => {
                    window.location.href = url;
                });
            }
        });
    }
});
