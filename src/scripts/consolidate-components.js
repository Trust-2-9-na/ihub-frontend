#!/usr/bin/env node

/**
 * Component Consolidation Script
 * 
 * This script analyzes the codebase and identifies components that can be consolidated
 * using the new section-based architecture.
 */

const fs = require('fs');
const path = require('path');

// Component patterns to identify
const patterns = {
  tables: [
    'DataTable',
    'UserTable', 
    'CohortTable',
    'WindowTable',
    'ProposalTable',
    'MentorTable'
  ],
  forms: [
    'UserForm',
    'CohortForm', 
    'WindowForm',
    'ProposalForm',
    'MentorForm',
    'ApplicationForm'
  ],
  modals: [
    'UserDetailsModal',
    'CohortDetailsModal',
    'WindowDetailsModal',
    'ProposalDetailsModal',
    'MentorDetailsModal',
    'MuiModal',
    'MuiConfirmModal'
  ],
  headers: [
    'UserManagementHeader',
    'CohortManagementHeader',
    'WindowManagementHeader',
    'ProposalManagementHeader',
    'MentorManagementHeader',
    'AdminPageHeader'
  ],
  stats: [
    'UserStats',
    'CohortStats',
    'WindowStats',
    'ProposalStats',
    'MentorStats',
    'StatsOverview'
  ],
  filters: [
    'UserFilters',
    'CohortFilters',
    'WindowFilters',
    'ProposalFilters',
    'MentorFilters',
    'StudentFilters'
  ],
  bulkActions: [
    'BulkActions',
    'UserBulkActions',
    'CohortBulkActions',
    'WindowBulkActions',
    'ProposalBulkActions'
  ]
};

// Directories to scan
const directories = [
  'src/components',
  'src/sections',
  'src/pages'
];

// Find all component files
function findComponentFiles(dir) {
  const files = [];
  
  function scanDirectory(currentDir) {
    const items = fs.readdirSync(currentDir);
    
    for (const item of items) {
      const fullPath = path.join(currentDir, item);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
        scanDirectory(fullPath);
      } else if (item.endsWith('.tsx') || item.endsWith('.ts')) {
        files.push(fullPath);
      }
    }
  }
  
  scanDirectory(dir);
  return files;
}

// Analyze component file
function analyzeComponent(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const fileName = path.basename(filePath, path.extname(filePath));
    
    const analysis = {
      file: filePath,
      name: fileName,
      type: 'unknown',
      lines: content.split('\n').length,
      hasState: content.includes('useState'),
      hasEffects: content.includes('useEffect'),
      hasProps: content.includes('interface') && content.includes('Props'),
      isExported: content.includes('export') && (content.includes('function') || content.includes('const')),
      complexity: 0
    };
    
    // Determine component type
    for (const [type, names] of Object.entries(patterns)) {
      if (names.some(name => fileName.includes(name))) {
        analysis.type = type;
        break;
      }
    }
    
    // Calculate complexity score
    analysis.complexity += analysis.lines;
    analysis.complexity += (content.match(/useState/g) || []).length * 2;
    analysis.complexity += (content.match(/useEffect/g) || []).length * 3;
    analysis.complexity += (content.match(/useCallback/g) || []).length * 2;
    analysis.complexity += (content.match(/useMemo/g) || []).length * 2;
    analysis.complexity += (content.match(/if\s*\(/g) || []).length;
    analysis.complexity += (content.match(/for\s*\(/g) || []).length;
    analysis.complexity += (content.match(/map\(/g) || []).length;
    
    return analysis;
  } catch (error) {
    console.error(`Error analyzing ${filePath}:`, error.message);
    return null;
  }
}

// Generate consolidation report
function generateReport(components) {
  const report = {
    summary: {
      totalComponents: components.length,
      byType: {},
      highComplexity: [],
      duplicates: []
    },
    recommendations: []
  };
  
  // Group by type
  for (const component of components) {
    if (!report.summary.byType[component.type]) {
      report.summary.byType[component.type] = [];
    }
    report.summary.byType[component.type].push(component);
    
    // Identify high complexity components
    if (component.complexity > 100) {
      report.summary.highComplexity.push(component);
    }
  }
  
  // Find potential duplicates
  for (const [type, typeComponents] of Object.entries(report.summary.byType)) {
    if (typeComponents.length > 1) {
      report.summary.duplicates.push({
        type,
        count: typeComponents.length,
        components: typeComponents.map(c => c.name)
      });
    }
  }
  
  // Generate recommendations
  for (const [type, typeComponents] of Object.entries(report.summary.byType)) {
    if (typeComponents.length > 1) {
      report.recommendations.push({
        type,
        action: 'consolidate',
        current: typeComponents.length,
        target: 1,
        savings: typeComponents.length - 1,
        components: typeComponents.map(c => c.name),
        suggestion: `Replace ${typeComponents.length} ${type} components with 1 common section`
      });
    }
  }
  
  // High complexity recommendations
  for (const component of report.summary.highComplexity) {
    report.recommendations.push({
      type: 'complexity',
      action: 'refactor',
      component: component.name,
      complexity: component.complexity,
      suggestion: `Consider breaking down ${component.name} (complexity: ${component.complexity})`
    });
  }
  
  return report;
}

// Main execution
function main() {
  console.log('🔍 Analyzing component structure...\n');
  
  const allFiles = [];
  for (const dir of directories) {
    if (fs.existsSync(dir)) {
      allFiles.push(...findComponentFiles(dir));
    }
  }
  
  console.log(`📁 Found ${allFiles.length} component files\n`);
  
  const components = allFiles
    .map(analyzeComponent)
    .filter(Boolean);
  
  const report = generateReport(components);
  
  // Print summary
  console.log('📊 COMPONENT ANALYSIS SUMMARY');
  console.log('============================\n');
  
  console.log(`Total Components: ${report.summary.totalComponents}`);
  console.log('\nBy Type:');
  for (const [type, typeComponents] of Object.entries(report.summary.byType)) {
    console.log(`  ${type}: ${typeComponents.length} components`);
  }
  
  console.log(`\nHigh Complexity Components: ${report.summary.highComplexity.length}`);
  for (const component of report.summary.highComplexity) {
    console.log(`  - ${component.name} (${component.complexity} complexity)`);
  }
  
  console.log(`\nDuplicate Types: ${report.summary.duplicates.length}`);
  for (const duplicate of report.summary.duplicates) {
    console.log(`  - ${duplicate.type}: ${duplicate.count} components`);
  }
  
  // Print recommendations
  console.log('\n\n🎯 CONSOLIDATION RECOMMENDATIONS');
  console.log('==================================\n');
  
  for (const rec of report.recommendations) {
    if (rec.action === 'consolidate') {
      console.log(`✅ ${rec.suggestion}`);
      console.log(`   Current: ${rec.components.join(', ')}`);
      console.log(`   Potential savings: ${rec.savings} components\n`);
    } else if (rec.action === 'refactor') {
      console.log(`⚠️  ${rec.suggestion}\n`);
    }
  }
  
  // Save detailed report
  const reportPath = 'component-analysis-report.json';
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  console.log(`📄 Detailed report saved to: ${reportPath}`);
  
  // Calculate potential savings
  const totalSavings = report.recommendations
    .filter(r => r.action === 'consolidate')
    .reduce((sum, r) => sum + r.savings, 0);
  
  console.log(`\n💡 Potential reduction: ${totalSavings} components`);
  console.log(`📈 Complexity reduction: ~${Math.round(totalSavings * 50)}%`);
}

// Run the analysis
if (require.main === module) {
  main();
}

module.exports = { analyzeComponent, generateReport };
