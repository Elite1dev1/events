const fs = require('fs');
const path = require('path');

// List of API route files that need dynamic configuration
const routeFiles = [
  'app/api/admin/checkin-ticket/route.ts',
  'app/api/admin/events/route.ts',
  'app/api/admin/export-csv/route.ts',
  'app/api/admin/login/route.ts',
  'app/api/admin/logout/route.ts',
  'app/api/admin/validate-ticket/route.ts',
  'app/api/events/route.ts',
  'app/api/organizer/events/route.ts',
  'app/api/organizer/signup/route.ts',
  'app/api/payment/initialize/route.ts',
  'app/api/payment/verify/route.ts',
  'app/api/payment/webhook/route.ts',
  'app/api/tickets/route.ts',
];

// Configuration to add
const configToAdd = `
// Dynamic configuration for server-side rendering
export const dynamic = 'force-dynamic';
export const revalidate = 0;
`;

// Process each route file
routeFiles.forEach(routeFile => {
  const filePath = path.join(process.cwd(), routeFile);
  
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Only add the config if it's not already there
    if (!content.includes('export const dynamic')) {
      // Add after the last import statement
      const importEnd = content.lastIndexOf('import');
      const nextLine = content.indexOf('\n', importEnd) + 1;
      
      const newContent = 
        content.slice(0, nextLine) + 
        '\n' + 
        configToAdd + 
        content.slice(nextLine);
      
      fs.writeFileSync(filePath, newContent, 'utf8');
      console.log(`Updated: ${routeFile}`);
    } else {
      console.log(`Skipped (already configured): ${routeFile}`);
    }
  } else {
    console.log(`File not found: ${routeFile}`);
  }
});

console.log('\nAll API routes have been updated with dynamic configuration.');
