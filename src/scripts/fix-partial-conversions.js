const fs = require('fs');
const path = require('path');

function fixPartialButtonConversions(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    let hasChanges = false;
    
    // Fix cases where <button> is followed by </Buttons>
    const partialConversionPattern = /<button\s+([^>]*?)>([\s\S]*?)<\/Buttons>/g;
    const newContent = content.replace(partialConversionPattern, (match, attributes, innerContent) => {
      hasChanges = true;
      return `<Buttons variant="outlined" color="default"${attributes}>${innerContent}</Buttons>`;
    });
    
    if (hasChanges) {
      fs.writeFileSync(filePath, newContent, 'utf8');
      console.log(`✅ Fixed partial conversion: ${filePath}`);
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
  
  console.log(`🔍 Checking ${tsxFiles.length} TypeScript files for partial button conversions...`);
  
  let fixedCount = 0;
  
  for (const file of tsxFiles) {
    if (fixPartialButtonConversions(file)) {
      fixedCount++;
    }
  }
  
  console.log(`\n✨ Fix complete! Fixed ${fixedCount} files.`);
}

if (require.main === module) {
  main();
}

module.exports = { fixPartialButtonConversions };
