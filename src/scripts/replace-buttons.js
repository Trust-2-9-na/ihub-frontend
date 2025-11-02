const fs = require('fs');
const path = require('path');

// Button replacement patterns
const buttonReplacements = [
  // Common button patterns
  {
    pattern: /<button\s+([^>]*?)className="([^"]*?)btn\s+btn-primary([^"]*?)"([^>]*?)>/g,
    replacement: '<Buttons variant="contained" color="add"$1$4>'
  },
  {
    pattern: /<button\s+([^>]*?)className="([^"]*?)btn\s+btn-secondary([^"]*?)"([^>]*?)>/g,
    replacement: '<Buttons variant="outlined" color="default"$1$4>'
  },
  {
    pattern: /<button\s+([^>]*?)className="([^"]*?)btn\s+btn-outline([^"]*?)"([^>]*?)>/g,
    replacement: '<Buttons variant="outlined" color="add"$1$4>'
  },
  {
    pattern: /<button\s+([^>]*?)className="([^"]*?)btn\s+btn-danger([^"]*?)"([^>]*?)>/g,
    replacement: '<Buttons variant="contained" color="error"$1$4>'
  },
  {
    pattern: /<button\s+([^>]*?)className="([^"]*?)btn\s+btn-success([^"]*?)"([^>]*?)>/g,
    replacement: '<Buttons variant="contained" color="success"$1$4>'
  },
  
  // Generic button patterns
  {
    pattern: /<button\s+([^>]*?)className="([^"]*?)bg-blue-[0-9]+([^"]*?)"([^>]*?)>/g,
    replacement: '<Buttons variant="contained" color="add"$1$4>'
  },
  {
    pattern: /<button\s+([^>]*?)className="([^"]*?)bg-red-[0-9]+([^"]*?)"([^>]*?)>/g,
    replacement: '<Buttons variant="contained" color="error"$1$4>'
  },
  {
    pattern: /<button\s+([^>]*?)className="([^"]*?)bg-green-[0-9]+([^"]*?)"([^>]*?)>/g,
    replacement: '<Buttons variant="contained" color="success"$1$4>'
  },
  {
    pattern: /<button\s+([^>]*?)className="([^"]*?)text-blue-[0-9]+([^"]*?)"([^>]*?)>/g,
    replacement: '<Buttons variant="text" color="add"$1$4>'
  },
  {
    pattern: /<button\s+([^>]*?)className="([^"]*?)text-red-[0-9]+([^"]*?)"([^>]*?)>/g,
    replacement: '<Buttons variant="text" color="error"$1$4>'
  },
  {
    pattern: /<button\s+([^>]*?)className="([^"]*?)text-green-[0-9]+([^"]*?)"([^>]*?)>/g,
    replacement: '<Buttons variant="text" color="success"$1$4>'
  },
  
  // Border patterns
  {
    pattern: /<button\s+([^>]*?)className="([^"]*?)border-blue-[0-9]+([^"]*?)"([^>]*?)>/g,
    replacement: '<Buttons variant="outlined" color="add"$1$4>'
  },
  {
    pattern: /<button\s+([^>]*?)className="([^"]*?)border-red-[0-9]+([^"]*?)"([^>]*?)>/g,
    replacement: '<Buttons variant="outlined" color="error"$1$4>'
  },
  {
    pattern: /<button\s+([^>]*?)className="([^"]*?)border-green-[0-9]+([^"]*?)"([^>]*?)>/g,
    replacement: '<Buttons variant="outlined" color="success"$1$4>'
  }
];

// Function to process a single file
function processFile(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    let modified = false;
    
    // Check if file already imports Buttons
    const hasButtonsImport = content.includes('import { Buttons }') || content.includes('import Buttons');
    
    // Apply button replacements
    buttonReplacements.forEach(({ pattern, replacement }) => {
      const newContent = content.replace(pattern, replacement);
      if (newContent !== content) {
        content = newContent;
        modified = true;
      }
    });
    
    // Add Buttons import if needed and file was modified
    if (modified && !hasButtonsImport) {
      // Find the last import statement
      const importRegex = /^import\s+.*?from\s+['"][^'"]+['"];?\s*$/gm;
      const imports = content.match(importRegex);
      
      if (imports && imports.length > 0) {
        const lastImport = imports[imports.length - 1];
        const lastImportIndex = content.lastIndexOf(lastImport);
        const insertIndex = lastImportIndex + lastImport.length;
        
        // Determine the correct import path based on file location
        const relativePath = getRelativeImportPath(filePath);
        const buttonsImport = `\nimport { Buttons } from '${relativePath}';`;
        
        content = content.slice(0, insertIndex) + buttonsImport + content.slice(insertIndex);
      }
    }
    
    // Replace closing button tags
    content = content.replace(/<\/button>/g, '</Buttons>');
    
    if (modified) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`✅ Updated: ${filePath}`);
      return true;
    }
    
    return false;
  } catch (error) {
    console.error(`❌ Error processing ${filePath}:`, error.message);
    return false;
  }
}

// Function to get relative import path for Buttons
function getRelativeImportPath(filePath) {
  const componentsDir = path.join(__dirname, '..', 'components');
  const buttonsPath = path.join(componentsDir, 'buttons');
  
  const relativePath = path.relative(path.dirname(filePath), buttonsPath);
  return relativePath.replace(/\\/g, '/');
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
  console.log('🚀 Starting button replacement across the project...\n');
  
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
  console.log(`\n🎉 Button replacement completed!`);
}

// Run the script
if (require.main === module) {
  main();
}

module.exports = { processFile, findFiles };
