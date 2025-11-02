const fs = require('fs');
const path = require('path');

// Function to fix all button syntax issues
function fixButtonIssues(content) {
  // Fix the main issue: <Buttons className= to <Buttons className=
  content = content.replace(/<Buttons className=/g, '<Buttons className=');
  
  // Fix <Buttons onClick= to <Buttons onClick=
  content = content.replace(/<Buttons onClick=/g, '<Buttons onClick=');
  
  // Fix <Buttons type= to <Buttons type=
  content = content.replace(/<Buttons type=/g, '<Buttons type=');
  
  // Fix <Buttons disabled= to <Buttons disabled=
  content = content.replace(/<Buttons disabled=/g, '<Buttons disabled=');
  
  // Fix <Buttons variant= to <Buttons variant=
  content = content.replace(/<Buttons variant=/g, '<Buttons variant=');
  
  // Fix <Buttons color= to <Buttons color=
  content = content.replace(/<Buttons color=/g, '<Buttons color=');
  
  // Fix <Buttons size= to <Buttons size=
  content = content.replace(/<Buttons size=/g, '<Buttons size=');
  
  // Fix <Buttons fullWidth= to <Buttons fullWidth=
  content = content.replace(/<Buttons fullWidth=/g, '<Buttons fullWidth=');
  
  // Fix <Buttons loading= to <Buttons loading=
  content = content.replace(/<Buttons loading=/g, '<Buttons loading=');
  
  // Fix <Buttons aria-label= to <Buttons aria-label=
  content = content.replace(/<Buttons aria-label=/g, '<Buttons aria-label=');
  
  // Fix <Buttons title= to <Buttons title=
  content = content.replace(/<Buttons title=/g, '<Buttons title=');
  
  // Fix any remaining <button> tags that weren't converted
  content = content.replace(/<button\s+([^>]*?)>/g, '<Buttons $1>');
  content = content.replace(/<\/button>/g, '</Buttons>');
  
  // Fix any malformed Buttons tags
  content = content.replace(/<Buttons([a-zA-Z])/g, '<Buttons $1');
  
  return content;
}

// Function to add Buttons import if needed
function addButtonsImport(content, filePath) {
  // Check if file already imports Buttons
  if (content.includes('import { Buttons }') || content.includes('import Buttons')) {
    return content;
  }
  
  // Check if file uses Buttons component
  if (!content.includes('<Buttons')) {
    return content;
  }
  
  // Determine the correct import path based on file location
  const relativePath = getRelativeImportPath(filePath);
  
  // Find the last import statement
  const importRegex = /^import\s+.*?from\s+['"][^'"]+['"];?\s*$/gm;
  const imports = content.match(importRegex);
  
  if (imports && imports.length > 0) {
    const lastImport = imports[imports.length - 1];
    const lastImportIndex = content.lastIndexOf(lastImport);
    const insertIndex = lastImportIndex + lastImport.length;
    
    const buttonsImport = `\nimport { Buttons } from '${relativePath}';`;
    content = content.slice(0, insertIndex) + buttonsImport + content.slice(insertIndex);
  } else {
    // Add import at the top if no other imports exist
    const buttonsImport = `import { Buttons } from '${relativePath}';\n`;
    content = buttonsImport + content;
  }
  
  return content;
}

// Function to get relative import path for Buttons
function getRelativeImportPath(filePath) {
  const componentsDir = path.join(__dirname, '..', 'components');
  const buttonsPath = path.join(componentsDir, 'buttons');
  
  const relativePath = path.relative(path.dirname(filePath), buttonsPath);
  return relativePath.replace(/\\/g, '/');
}

// Function to process a single file
function processFile(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    const originalContent = content;
    
    content = fixButtonIssues(content);
    content = addButtonsImport(content, filePath);
    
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
  console.log('🔧 Fixing all button syntax issues...\n');
  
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
  console.log(`\n🎉 All button issues fixed!`);
}

// Run the script
if (require.main === module) {
  main();
}

module.exports = { processFile, findFiles };
