const fs = require('fs');
const path = require('path');

const assetsDir = path.join(__dirname, '..', 'assets');

// 分类配置，映射到解压后的文件夹
const categories = [
    { dir: 'JavaScript', id: 'javascript', name: 'JavaScript', count: 323 },
    { dir: 'CSS   ', id: 'css', name: 'CSS', count: 61 },
    { dir: 'HTML', id: 'html', name: 'HTML', count: 57 },
    { dir: 'React', id: 'react', name: 'React', count: 83 },
    { dir: 'Vue', id: 'vue', name: 'Vue', count: 80 },
    { dir: '算法', id: 'algorithm', name: '算法', count: 19 },
    { dir: '计算机网络', id: 'network', name: '计算机网络', count: 71 },
    { dir: 'Node.js', id: 'node', name: 'Node.js', count: 27 },
    { dir: 'TypeScript', id: 'typescript', name: 'TypeScript', count: 46 },
    { dir: '性能优化', id: 'performance', name: '性能优化', count: 25 },
    { dir: '前端安全', id: 'security', name: '前端安全', count: 21 },
    { dir: '小程序', id: 'miniprogram', name: '小程序', count: 9 },
    { dir: 'ES6', id: 'es6', name: 'ES6', count: 32 },
    { dir: '编程题', id: 'coding', name: '编程题', count: 50 },
    { dir: '设计模式', id: 'design-pattern', name: '设计模式', count: 7 },
    { dir: '工程化', id: 'engineering', name: '工程化', count: 34 }
];

function parseMarkdown(content, categoryId) {
    const questions = [];
    
    // 按 ## 分割题目，保留分隔符
    const sections = content.split(/(?=\n##\s+)/);
    
    for (let i = 0; i < sections.length; i++) {
        const section = sections[i].trim();
        if (!section) continue;
        
        // 检查是否以 ## 开头
        if (!section.startsWith('##')) continue;
        
        // 提取标题（第一行）
        const lines = section.split('\n');
        const titleLine = lines[0].trim();
        
        // 移除 ## 和序号
        const title = titleLine.replace(/^##\s*\d*\.?\s*/, '').trim();
        
        if (!title) continue;
        
        // 提取内容（剩余部分）
        let questionContent = section.substring(titleLine.length).trim();
        
        // 移除 **参考答案：** 标记
        questionContent = questionContent.replace(/\*\*参考答案：\*\*/g, '').replace(/\*\*参考答案：\s*\*\*/g, '').trim();
        
        // 移除末尾的 ***
        questionContent = questionContent.replace(/\n\*\*\*\s*$/, '').trim();
        
        // 转换图片路径 - 将相对路径转换为基于分类的路径
        // 匹配 ![](<images/xxx.png>) 或 ![alt](images/xxx.png) 格式
        const categoryDirMap = {
            'javascript': 'JavaScript',
            'css': 'CSS   ',
            'html': 'HTML',
            'react': 'React',
            'vue': 'Vue',
            'algorithm': '算法',
            'network': '计算机网络',
            'node': 'Node.js',
            'typescript': 'TypeScript',
            'performance': '性能优化',
            'security': '前端安全',
            'miniprogram': '小程序',
            'es6': 'ES6',
            'coding': '编程题',
            'design-pattern': '设计模式',
            'engineering': '工程化'
        };
        
        const dirName = categoryDirMap[categoryId];
        const assetsPath = `../assets/${dirName}/images/`;
        // 处理 ![](<images/xxx.png>) 格式 - 尖括号包裹
        questionContent = questionContent.replace(
            /!\[\]\(<images\/([^>]+)>\)/g, 
            `![](${assetsPath}$1)`
        );
        // 处理 ![](images/xxx.png) 格式 - 普通格式
        questionContent = questionContent.replace(
            /!\[\]\(images\/([^)]+)\)/g, 
            `![](${assetsPath}$1)`
        );
        // 处理 ![alt](images/xxx.png) 格式 - 带 alt 文本
        questionContent = questionContent.replace(
            /!\[([^\]]*)\]\(images\/([^)]+)\)/g, 
            `![$1](${assetsPath}$2)`
        );
        
        questions.push({
            id: questions.length + 1,
            title: title,
            content: questionContent
        });
    }
    
    return questions;
}

const result = { categories: [], questions: {} };

for (const cat of categories) {
    console.log(`处理: ${cat.name}`);
    
    // 从解压后的目录读取
    const dirPath = path.join(assetsDir, cat.dir);
    if (!fs.existsSync(dirPath)) {
        console.log(`  跳过: 目录不存在 ${dirPath}`);
        continue;
    }
    
    // 查找 md 文件
    const files = fs.readdirSync(dirPath);
    const mdFile = files.find(f => f.endsWith('.md'));
    
    if (!mdFile) {
        console.log(`  错误: 未找到 markdown 文件 in ${dirPath}`);
        console.log(`  文件列表: ${files.join(', ')}`);
        continue;
    }
    
    const content = fs.readFileSync(path.join(dirPath, mdFile), 'utf-8');
    
    const questions = parseMarkdown(content, cat.id);
    console.log(`  解析到 ${questions.length} 道题目`);
    
    result.categories.push(cat);
    result.questions[cat.id] = questions;
}

// 生成 data.js
const hints = {
    javascript: '基础不能丢', css: '基础不能丢', html: '基础不能丢',
    react: 'React底层搞懂了吗', vue: 'Vue底层搞懂了吗',
    algorithm: '大厂必刷', network: '科班知识还记得么',
    node: '中高级前端必备', typescript: '基本技能',
    performance: '中高级前端必备', security: '大厂加分项',
    miniprogram: '基本技能', es6: '基础不能丢',
    coding: '展现硬实力', 'design-pattern': '基本技能',
    engineering: '中高级前端必备'
};

const hintIcons = {
    javascript: '📖', css: '📖', html: '📖',
    react: '😎', vue: '😎',
    algorithm: '🎓', network: '🏫',
    node: '👨‍💻', typescript: '📖',
    performance: '👨‍💻', security: '🎓',
    miniprogram: '📖', es6: '📖',
    coding: '💪', 'design-pattern': '📖',
    engineering: '👨‍💻'
};

const icons = {
    javascript: 'JS', css: 'CSS', html: 'HTML',
    react: '⚛️', vue: 'Vue', algorithm: 'Algo',
    network: 'Net', node: 'Node', typescript: 'TS',
    performance: 'Perf', security: 'Sec',
    miniprogram: '小程序', es6: 'ES6',
    coding: 'Code', 'design-pattern': 'DP',
    engineering: 'Eng'
};

const catData = result.categories.map(c => ({
    id: c.id, name: c.name, count: c.count,
    icon: icons[c.id] || 'Q',
    hint: hints[c.id] || '',
    hintIcon: hintIcons[c.id] || '📖'
}));

const output = `// 分类数据
const categoriesData = ${JSON.stringify(catData, null, 4)};

// 题目数据
const questionsData = ${JSON.stringify(result.questions, null, 4)};

// 导出
if (typeof window !== 'undefined') {
    window.categoriesData = categoriesData;
    window.questionsData = questionsData;
}
`;

fs.writeFileSync(path.join(__dirname, 'data.js'), output);
console.log('\n✅ 已生成 js/data.js');

let total = 0;
console.log('\n📊 统计:');
for (const c of result.categories) {
    const count = result.questions[c.id]?.length || 0;
    total += count;
    const ok = count === c.count ? '✅' : '⚠️';
    console.log(`  ${ok} ${c.name}: ${count}/${c.count}`);
}
console.log(`\n总计: ${result.categories.length} 个分类, ${total} 道题目`);
