import fs from 'fs';
import path from 'path';
import esbuild from 'esbuild';

try {
  const distDir = path.join(process.cwd(), 'dist');
  const assetsDir = path.join(distDir, 'assets');
  const indexPath = path.join(distDir, 'index.html');

  if (!fs.existsSync(indexPath)) {
    console.error('index.html not found in dist folder!');
    process.exit(1);
  }

  let htmlContent = fs.readFileSync(indexPath, 'utf-8');

  // Find JS and CSS files in assets
  const files = fs.readdirSync(assetsDir);
  const cssFile = files.find(f => f.endsWith('.css'));
  const jsFile = files.find(f => f.endsWith('.js'));

  if (cssFile) {
    const cssPath = path.join(assetsDir, cssFile);
    const cssContent = fs.readFileSync(cssPath, 'utf-8');
    // Replace the CSS link tag with the style block
    // We match any link tag that includes the css file name or simply contains rel="stylesheet" and refers to css
    const linkRegex = /<link[^>]*href=["']\.\/assets\/index-[^"']+\.css["'][^>]*>/;
    if (linkRegex.test(htmlContent)) {
      htmlContent = htmlContent.replace(linkRegex, () => `<style>\n${cssContent}\n</style>`);
      console.log(`Successfully inlined CSS: ${cssFile}`);
    } else {
      // Fallback: match any css link
      const generalLinkRegex = /<link[^>]*rel=["']stylesheet["'][^>]*href=["'][^"']+["'][^>]*>/;
      htmlContent = htmlContent.replace(generalLinkRegex, () => `<style>\n${cssContent}\n</style>`);
      console.log('Inlined CSS with fallback regex');
    }
  }

  if (jsFile) {
    const jsPath = path.join(assetsDir, jsFile);
    
    console.log(`Compiling ${jsFile} to IIFE format for maximum local browser (file://) support...`);
    // Use esbuild to compile and transpile to IIFE with bundle: true so it outputs a self-contained IIFE script
    // Targeting es2015 transpiles modern syntax (like optional chaining, nullish coalescing, and logical assignments) for ultimate compatibility
    const compileResult = esbuild.buildSync({
      entryPoints: [jsPath],
      bundle: true,
      minify: true,
      format: 'iife',
      target: 'es2015', // ultimate compatibility for all local offline files (ES6)
      write: false,
    });

    if (!compileResult.outputFiles || compileResult.outputFiles.length === 0) {
      throw new Error('esbuild compilation returned no output files!');
    }

    const iifeContent = compileResult.outputFiles[0].text;
    
    // Completely remove the original <script> tags to avoid head execution or duplicate script execution
    const scriptRegex = /<script[^>]*src=["']\.\/assets\/index-[^"']+\.js["'][^>]*><\/script>/g;
    const generalScriptRegex = /<script[^>]*type=["']module["'][^>]*src=["'][^"']+["'][^>]*><\/script>/g;
    
    htmlContent = htmlContent.replace(scriptRegex, '');
    htmlContent = htmlContent.replace(generalScriptRegex, '');
    
    // Remove any rel="modulepreload" link tags from the HTML head to avoid CORS prefetch errors under file://
    htmlContent = htmlContent.replace(/<link[^>]*rel=["']modulepreload["'][^>]*>/g, '');

    // Insert the inlined script tag right before the closing </body> tag.
    // This is the absolute safest place for a non-module script because it guarantees that
    // the DOM (and the `<div id="root">`) has been parsed and exists in the document when executed!
    const inlinedScriptTag = `<script type="text/javascript" data-babel="none">\n${iifeContent}\n</script>`;
    
    if (htmlContent.includes('</body>')) {
      htmlContent = htmlContent.replace('</body>', `${inlinedScriptTag}\n</body>`);
      console.log('Successfully inlined JS at the bottom of <body>');
    } else {
      // Fallback
      htmlContent += `\n${inlinedScriptTag}`;
      console.log('Fallback: Appended script to the end of HTML');
    }
  }

  // Save the inlined file to dist/index.html
  fs.writeFileSync(indexPath, htmlContent, 'utf-8');
  console.log('Generated fully self-contained index.html in dist/');

  // Also update tek_dosya_offline.html with this inlined version
  const offlinePath = path.join(process.cwd(), 'tek_dosya_offline.html');
  fs.writeFileSync(offlinePath, htmlContent, 'utf-8');
  console.log('Successfully updated tek_dosya_offline.html with the new build!');

} catch (error) {
  console.error('Error inlining assets:', error);
  process.exit(1);
}
