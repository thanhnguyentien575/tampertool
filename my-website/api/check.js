// my-website/api/check.js - Chạy dưới dạng Serverless Function trên Vercel

const fs = require('fs');
const path = require('path');

// =======================================================
// 🔑 KEY BÍ MẬT CỦA BẠN 
// =======================================================
const SECRET_KEY = '260902'; 

// =======================================================
// Xử lý Yêu cầu GET/POST
// =======================================================
module.exports = async (req, res) => {
    if (req.method !== 'GET') {
        res.status(405).send('Method Not Allowed. Chỉ hỗ trợ GET.');
        return;
    }

    const key = req.query.key;

    if (!key) {
        res.status(400).send('Thiếu tham số Key.');
        return;
    }

    if (key === SECRET_KEY) {
        // --- 1. KEY HỢP LỆ: Đọc và Xử lý file UserScript ---

        const templateFileName = 'olm_userscript_template.js';
        
        // **ĐƯỜNG DẪN ĐÃ SỬA LỖI:** Sử dụng __dirname để tìm file mẫu
        // __dirname là thư mục hiện tại của file check.js (/my-website/api)
        // '..' nhảy ra ngoài thư mục api, tới /my-website (nơi file template nằm)
        const templatePath = path.join(__dirname, '..', templateFileName);
        
        let templateContent;
        try {
            templateContent = fs.readFileSync(templatePath, 'utf8');
        } catch (error) {
            console.error('Lỗi đọc file template:', error);
            res.status(500).send(`Lỗi máy chủ: Không tìm thấy file ${templateFileName}. Vui lòng kiểm tra lại tên file và đường dẫn.`);
            return;
        }

        // Thay thế cờ kích hoạt trong code UserScript
        const activatedScript = templateContent.replace(
            'const IS_KEY_VALID_STATICALLY = false;', 
            'const IS_KEY_VALID_STATICALLY = true;' 
        );

        // --- 2. GỬI FILE USER SCRIPT ĐÃ KÍCH HOẠT VỀ TRÌNH DUYỆT ---
        
        // Sử dụng Content-Type này và Content-Disposition để Tampermonkey dễ nhận diện hơn
        res.setHeader('Content-Type', 'text/plain'); 
        res.setHeader('Content-Disposition', 'attachment; filename="olm_full_ans_activated.user.js"');
        
        res.status(200).send(activatedScript);

    } else {
        // --- 3. KEY KHÔNG HỢP LỆ ---
        res.status(401).send('Key không hợp lệ hoặc đã hết hạn.');
    }
};