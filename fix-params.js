const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Find all route files
const files = execSync('find src/app/api -name "*.ts" -type f', { encoding: 'utf-8' })
  .trim()
  .split('\n');

console.log(`Found ${files.length} files to process`);

files.forEach((file) => {
  try {
    let content = fs.readFileSync(file, 'utf-8');
    let modified = false;

    // Fix union types - remove the union and keep only Promise version
    if (content.includes('Promise<{ id: string }> | { id: string }')) {
      content = content.replace(
        /Promise<{ id: string }> \| \{ id: string \}/g,
        'Promise<{ id: string }>'
      );
      modified = true;
    }

    if (content.includes('Promise<{ slug: string }> | { slug: string }')) {
      content = content.replace(
        /Promise<{ slug: string }> \| \{ slug: string \}/g,
        'Promise<{ slug: string }>'
      );
      modified = true;
    }

    // Add const resolvedParams = await params; if not already there
    if ((content.includes('params.id') || content.includes('params.slug') || 
         content.includes('params.variantId') || content.includes('params.productId')) &&
        !content.includes('resolvedParams = await params')) {
      
      // Add const resolvedParams = await params; at the beginning of each function
      content = content.replace(
        /(export async function \w+\([^)]+\) \{\s*try \{)/g,
        '$1\n    const resolvedParams = await params;'
      );
      
      // Replace params.id with resolvedParams.id
      content = content.replace(/params\.id/g, 'resolvedParams.id');
      content = content.replace(/params\.slug/g, 'resolvedParams.slug');
      content = content.replace(/params\.variantId/g, 'resolvedParams.variantId');
      content = content.replace(/params\.productId/g, 'resolvedParams.productId');
      
      modified = true;
    }

    if (modified) {
      fs.writeFileSync(file, content, 'utf-8');
      console.log(`✓ Fixed ${file}`);
    }
  } catch (error) {
    console.error(`✗ Error processing ${file}:`, error.message);
  }
});

console.log('\nDone!');
