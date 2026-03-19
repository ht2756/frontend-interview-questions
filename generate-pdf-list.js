/**
 * 扫描 assets/pdf 目录并生成 pdf-list.json 文件
 * 运行: node generate-pdf-list.js
 */

const fs = require('fs');
const path = require('path');

const PDF_DIR = path.join(__dirname, 'assets', 'pdf');
const OUTPUT_FILE = path.join(__dirname, 'assets', 'pdf-list.json');

function scanPdfFiles() {
    try {
        // 检查目录是否存在
        if (!fs.existsSync(PDF_DIR)) {
            console.log('PDF 目录不存在，创建目录...');
            fs.mkdirSync(PDF_DIR, { recursive: true });
            return [];
        }

        // 读取目录内容
        const files = fs.readdirSync(PDF_DIR);
        
        // 过滤 PDF 文件
        const pdfFiles = files
            .filter(file => file.toLowerCase().endsWith('.pdf'))
            .map(file => {
                // 移除 .pdf 后缀作为显示名称
                const name = file.replace(/\.pdf$/i, '');
                return {
                    name: name,
                    file: file
                };
            })
            .sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));

        return pdfFiles;
    } catch (error) {
        console.error('扫描 PDF 文件时出错:', error);
        return [];
    }
}

function generateList() {
    const pdfFiles = scanPdfFiles();
    
    const output = {
        lastUpdated: new Date().toISOString(),
        count: pdfFiles.length,
        files: pdfFiles
    };

    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(output, null, 2), 'utf8');
    
    console.log(`✅ 已生成 PDF 列表: ${OUTPUT_FILE}`);
    console.log(`📄 共找到 ${pdfFiles.length} 个 PDF 文件`);
    
    if (pdfFiles.length > 0) {
        console.log('\n文件列表:');
        pdfFiles.forEach((pdf, index) => {
            console.log(`  ${index + 1}. ${pdf.name}`);
        });
    }
}

// 执行生成
generateList();
