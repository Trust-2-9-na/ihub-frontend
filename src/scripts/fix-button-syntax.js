const fs = require('fs');
const path = require('path');

function fixButtonSyntaxIssues(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    let hasChanges = false;
    
    // Fix missing space between attributes (e.g., color="default"key={value})
    const missingSpacePattern = /(\w+="[^"]*")(\w+={[^}]*})/g;
    const spaceFixedContent = content.replace(missingSpacePattern, (match, attr1, attr2) => {
      hasChanges = true;
      return `${attr1} ${attr2}`;
    });
    
    // Fix cases where <Buttons> is followed by </button>
    const mismatchedClosingPattern = /<Buttons([^>]*?)>([\s\S]*?)<\/button>/g;
    const closingFixedContent = spaceFixedContent.replace(mismatchedClosingPattern, (match, attributes, innerContent) => {
      hasChanges = true;
      return `<Buttons${attributes}>${innerContent}</Buttons>`;
    });
    
    // Fix cases where <button> is followed by </Buttons>
    const mismatchedOpeningPattern = /<button\s+([^>]*?)>([\s\S]*?)<\/Buttons>/g;
    const openingFixedContent = closingFixedContent.replace(mismatchedOpeningPattern, (match, attributes, innerContent) => {
      hasChanges = true;
      return `<Buttons variant="outlined" color="default"${attributes}>${innerContent}</Buttons>`;
    });
    
    if (hasChanges) {
      fs.writeFileSync(filePath, openingFixedContent, 'utf8');
      console.log(`✅ Fixed syntax issues: ${filePath}`);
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
  
  console.log(`🔍 Checking ${tsxFiles.length} TypeScript files for button syntax issues...`);
  
  let fixedCount = 0;
  
  for (const file of tsxFiles) {
    if (fixButtonSyntaxIssues(file)) {
      fixedCount++;
    }
  }
  
  console.log(`\n✨ Fix complete! Fixed ${fixedCount} files.`);
}

if (require.main === module) {
  main();
}

module.exports = { fixButtonSyntaxIssues };