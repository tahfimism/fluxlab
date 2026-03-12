const fs = require('fs');
const path = require('path');

const circuitsDir = path.join(__dirname, 'src', 'circuits');
const files = fs.readdirSync(circuitsDir).filter(f => f.endsWith('.ts') && f !== 'index.ts');

files.forEach(file => {
    const filePath = path.join(circuitsDir, file);
    let content = fs.readFileSync(filePath, 'utf8');

    // Remove old messy insights if any
    content = content.replace(/insights:\s*\[[\s\S]*?\](,\s*|\n\s*)/g, '');

    fs.writeFileSync(filePath, content);
});
console.log('Cleaned old insights.');
