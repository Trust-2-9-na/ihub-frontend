import { Buttons } from '../components/buttons/index';
const fs = require('fs');
const path = require('path');

// Function to fix button syntax issues
function fixButtonSyntax(content) {
  // Fix the main issue: <Buttons type= to <Buttons type=
  content = content.replace(/<Buttons type=/g, '<Buttons type=');
  
  // Fix any other similar issues
  content = content.replace(/<Buttons([^>]*?)>/g, (match, attrs) => {
    // Ensure proper spacing around attributes
    return `<Buttons${attrs}>`;
  });
  
  // Fix any remaining button tags that weren't converted
  content = content.replace(/<button\s+([^>]*?)>/g, '<Buttons $1>');
  content = content.replace(/<\/button>/g, '</Buttons>');
  
  return content;
}

// Function to process a single file
function processFile(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    const originalContent = content;
    
    content = fixButtonSyntax(content);
    
    if (content !== originalContent) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`✅ Fixed: ${filePath}`);
      return true;
    }
    
    return false;
  } catch (error) {
    console.error(`❌ Error processing ${filePath}:`, error.message);
    return false;
  }
}

// Function to recursively find all TypeScript/JavaScript files
function findFiles(dir, extensions = ['.tsx', '.ts', '.jsx', '.js']) {
  let files = [];
  
  try {
    const items = fs.readdirSync(dir);
    
    for (const item of items) {
      const fullPath = path.join(dir, item);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
        // Skip node_modules and other irrelevant directories
        if (!['node_modules', '.git', '.next', 'dist', 'build'].includes(item)) {
          files = files.concat(findFiles(fullPath, extensions));
        }
      } else if (extensions.some(ext => item.endsWith(ext))) {
        files.push(fullPath);
      }
    }
  } catch (error) {
    console.error(`Error reading directory ${dir}:`, error.message);
  }
  
  return files;
}

// Main execution
function main() {
  console.log('🔧 Fixing button syntax issues...\n');
  
  const srcDir = path.join(__dirname, '..');
  const files = findFiles(srcDir);
  
  let processedCount = 0;
  let modifiedCount = 0;
  
  for (const file of files) {
    processedCount++;
    if (processFile(file)) {
      modifiedCount++;
    }
  }
  
  console.log(`\n📊 Summary:`);
  console.log(`   Files processed: ${processedCount}`);
  console.log(`   Files modified: ${modifiedCount}`);
  console.log(`\n🎉 Button syntax fixes completed!`);
}

// Run the script
if (require.main === module) {
  main();
}

module.exports = { processFile, findFiles };
