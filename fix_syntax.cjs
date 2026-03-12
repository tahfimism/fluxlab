const fs = require('fs');
const path = require('path');

const circuitsDir = path.join(__dirname, 'src', 'circuits');
const files = fs.readdirSync(circuitsDir).filter(f => f.endsWith('.ts') && f !== 'index.ts');

files.forEach(file => {
    const filePath = path.join(circuitsDir, file);
    let content = fs.readFileSync(filePath, 'utf8');

    // Fix `export const myTemplate: = {` to `export const myTemplate: CircuitTemplate = {`
    const regex = /export\s+const\s+(\w+Template)\s*:\s*=\s*\{/g;
    if (regex.test(content)) {
        content = content.replace(regex, 'export const $1: CircuitTemplate = {');
        fs.writeFileSync(filePath, content);
        console.log('Fixed', file);
    }
});
