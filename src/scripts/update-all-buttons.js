const fs = require('fs');
const path = require('path');

// Button replacement patterns
const buttonReplacements = [
  // Close button patterns
  {
    pattern: /<button\s+onClick=\{onClose\}\s+className="[^"]*text-gray-400[^"]*"[^>]*>\s*<svg[^>]*>[\s\S]*?<\/svg>\s*<\/button>/g,
    replacement: `<Buttons
              variant="text"
              color="default"
              onClick={onClose}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </Buttons>`
  },
  
  // Cancel button patterns
  {
    pattern: /<button\s+type="button"\s+onClick=\{([^}]+)\}\s+className="[^"]*text-gray-700[^"]*"[^>]*>\s*Cancel\s*<\/button>/g,
    replacement: `<Buttons
                type="button"
                variant="outlined"
                color="default"
                onClick={$1}
              >
                Cancel
              </Buttons>`
  },
  
  // Submit button patterns
  {
    pattern: /<button\s+type="submit"\s+className="[^"]*bg-blue-[0-9]+[^"]*"[^>]*>\s*([^<]+)\s*<\/button>/g,
    replacement: `<Buttons
                type="submit"
                variant="contained"
                color="add"
              >
                $1
              </Buttons>`
  },
  
  // Generic button patterns with blue background
  {
    pattern: /<button\s+([^>]*?)className="([^"]*?)bg-blue-[0-9]+([^"]*?)"([^>]*?)>/g,
    replacement: '<Buttons variant="contained" color="add"$1$4>'
  },
  
  // Generic button patterns with red background
  {
    pattern: /<button\s+([^>]*?)className="([^"]*?)bg-red-[0-9]+([^"]*?)"([^>]*?)>/g,
    replacement: '<Buttons variant="contained" color="error"$1$4>'
  },
  
  // Generic button patterns with green background
  {
    pattern: /<button\s+([^>]*?)className="([^"]*?)bg-green-[0-9]+([^"]*?)"([^>]*?)>/g,
    replacement: '<Buttons variant="contained" color="success"$1$4>'
  },
  
  // Generic button patterns with gray background
  {
    pattern: /<button\s+([^>]*?)className="([^"]*?)bg-gray-[0-9]+([^"]*?)"([^>]*?)>/g,
    replacement: '<Buttons variant="contained" color="default"$1$4>'
  },
  
  // Generic button patterns with text colors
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
  
  // Generic button patterns with border
  {
    pattern: /<button\s+([^>]*?)className="([^"]*?)border-[^"]*?"([^>]*?)>/g,
    replacement: '<Buttons variant="outlined" color="default"$1$3>'
  },
  
  // Generic button patterns
  {
    pattern: /<button\s+([^>]*?)className="([^"]*?)px-[0-9]+[^"]*?"([^>]*?)>/g,
    replacement: '<Buttons variant="contained" color="default"$1$3>'
  }
];

function updateButtonsInFile(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    let hasChanges = false;
    
    // Apply all replacement patterns
    buttonReplacements.forEach(({ pattern, replacement }) => {
      const newContent = content.replace(pattern, replacement);
      if (newContent !== content) {
        content = newContent;
        hasChanges = true;
      }
    });
    
    // Add Buttons import if needed
    if (hasChanges && !content.includes("import { Buttons }")) {
      content = addButtonsImport(content, filePath);
    }
    
    if (hasChanges) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`✅ Updated: ${filePath}`);
      return true;
    }
    
    return false;
  } catch (error) {
    console.error(`❌ Error updating ${filePath}:`, error.message);
    return false;
  }
}

function addButtonsImport(content, filePath) {
  // Determine the correct import path based on file location
  const relativePath = path.relative(path.dirname(filePath), path.join(__dirname, '../components/buttons'));
  const importPath = relativePath.startsWith('.') ? relativePath : `./${relativePath}`;
  
  // Find the last import statement
  const importRegex = /^import\s+.*?from\s+['"][^'"]+['"];?\s*$/gm;
  const imports = content.match(importRegex);
  
  if (imports && imports.length > 0) {
    const lastImport = imports[imports.length - 1];
    const lastImportIndex = content.lastIndexOf(lastImport);
    const insertIndex = lastImportIndex + lastImport.length;
    
    const buttonsImport = `import { Buttons } from '${importPath.replace(/\\/g, '/')}';\n`;
    return content.slice(0, insertIndex) + buttonsImport + content.slice(insertIndex);
  } else {
    // If no imports found, add at the top after React import
    const reactImportMatch = content.match(/^import\s+React[^;]*;?\s*$/m);
    if (reactImportMatch) {
      const insertIndex = reactImportMatch.index + reactImportMatch[0].length;
      const buttonsImport = `import { Buttons } from '${importPath.replace(/\\/g, '/')}';\n`;
      return content.slice(0, insertIndex) + buttonsImport + content.slice(insertIndex);
    }
  }
  
  return content;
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
  
  console.log(`🔍 Found ${tsxFiles.length} TypeScript files to check...`);
  
  let updatedCount = 0;
  
  for (const file of tsxFiles) {
    if (updateButtonsInFile(file)) {
      updatedCount++;
    }
  }
  
  console.log(`\n✨ Update complete! Updated ${updatedCount} files.`);
}

if (require.main === module) {
  main();
}

module.exports = { updateButtonsInFile, addButtonsImport };
