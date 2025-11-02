const fs = require('fs');
const path = require('path');

function fixMismatchedButtonTags(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    let hasChanges = false;
    
    // Fix mismatched button tags where <Buttons> is closed with </button>
    const mismatchedPattern = /<Buttons([^>]*)>([\s\S]*?)<\/button>/g;
    const newContent = content.replace(mismatchedPattern, (match, attributes, innerContent) => {
      hasChanges = true;
      return `<Buttons${attributes}>${innerContent}</Buttons>`;
    });
    
    if (hasChanges) {
      fs.writeFileSync(filePath, newContent, 'utf8');
      console.log(`✅ Fixed mismatched tags: ${filePath}`);
      return true;
    }
    
    return false;
  } catch (error) {
    console.error(`❌ Error fixing ${filePath}:`, error.message);
    return false;
  }
}

function findTsxFiles(dir) {
  const files = [];
  
  function traverse(currentDir) {
    const items = fs.readdirSync(currentDir);
    
    for (const item of items) {
      const fullPath = path.join(currentDir, item);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory() && !item.startsWith('.') && item !== 'node_modules') {
        traverse(fullPath);
      } else if (item.endsWith('.tsx') || item.endsWith('.ts')) {
        files.push(fullPath);
      }
    }
  }
  
  traverse(dir);
  return files;
}

function main() {
  const srcDir = path.join(__dirname, '..');
  const tsxFiles = findTsxFiles(srcDir);
  
  console.log(`🔍 Checking ${tsxFiles.length} TypeScript files for mismatched button tags...`);
  
  let fixedCount = 0;
  
  for (const file of tsxFiles) {
    if (fixMismatchedButtonTags(file)) {
      fixedCount++;
    }
  }
  
  console.log(`\n✨ Fix complete! Fixed ${fixedCount} files.`);
}

if (require.main === module) {
  main();
}

module.exports = { fixMismatchedButtonTags };