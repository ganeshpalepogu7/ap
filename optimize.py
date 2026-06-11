# AURA CUSTOM BUILD AUTOMATION & MINIFICATION SYSTEM
# This script bundles, minifies, and prepares the workspace for production deployment.

import os
import re
import shutil

SOURCE_DIR = "."
DIST_DIR = "./dist"

def clean_dist():
    """Remove existing dist folder to ensure a clean build."""
    if os.path.exists(DIST_DIR):
        print(f"Cleaning existing distribution directory: {DIST_DIR}")
        shutil.rmtree(DIST_DIR)
    os.makedirs(DIST_DIR)
    print("Created fresh dist/ directory.")

def minify_css(css_content):
    """Minify CSS by stripping comments and reducing spacing."""
    # Remove comments
    css = re.sub(r'/\*[\s\S]*?\*/', '', css_content)
    # Remove extra spaces around braces and colons
    css = re.sub(r'\s*([{\}:;])\s*', r'\1', css)
    # Compress multiple whitespaces
    css = re.sub(r'\s+', ' ', css)
    return css.strip()

def minify_js(js_content):
    """Minify JS by stripping comments and compressing spacing."""
    # Remove block comments
    js = re.sub(r'/\*[\s\S]*?\*/', '', js_content)
    # Remove single-line comments (ignoring URL schemes like https://)
    # This splits lines and checks if a comment exists
    lines = js.split('\n')
    cleaned_lines = []
    for line in lines:
        # Check if line contains a comment that isn't inside a quote
        # Simple heuristic: look for // that is not part of http:// or https://
        comment_idx = line.find('//')
        if comment_idx != -1:
            # Verify it's not a URL scheme
            if comment_idx == 0 or line[comment_idx-1] != ':':
                line = line[:comment_idx]
        cleaned_lines.append(line.strip())
    
    js = '\n'.join(cleaned_lines)
    # Remove unnecessary empty lines and compress whitespaces
    js = re.sub(r'\n+', '\n', js)
    js = re.sub(r'[ \t]+', ' ', js)
    return js.strip()

def minify_html(html_content):
    """Minify HTML by stripping comments and excess spacing."""
    # Remove HTML comments
    html = re.sub(r'<!--[\s\S]*?-->', '', html_content)
    # Compress whitespaces
    html = re.sub(r'\s+', ' ', html)
    return html.strip()

def build_project():
    clean_dist()

    # Process all files recursively
    for root, dirs, files in os.walk(SOURCE_DIR):
        # Skip dist directory, git configuration files, and optimizer itself
        if "dist" in root or ".git" in root or ".gemini" in root:
            continue
            
        # Determine output folder
        relative_path = os.path.relpath(root, SOURCE_DIR)
        dest_folder = DIST_DIR if relative_path == "." else os.path.join(DIST_DIR, relative_path)
        
        if not os.path.exists(dest_folder):
            os.makedirs(dest_folder)
            
        for file in files:
            file_path = os.path.join(root, file)
            dest_file_path = os.path.join(dest_folder, file)
            
            # Skip build script and files
            if file == "optimize.py" or file.endswith(".md") or file.endswith(".zip"):
                continue

            # Read source content
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()

            print(f"Optimizing asset: {file_path}")
            
            # Optimize based on extension
            if file.endswith(".css"):
                optimized = minify_css(content)
            elif file.endswith(".js"):
                optimized = minify_js(content)
            elif file.endswith(".html"):
                optimized = minify_html(content)
            else:
                # Direct copy for other assets
                shutil.copy2(file_path, dest_file_path)
                continue

            # Write optimized output
            with open(dest_file_path, 'w', encoding='utf-8') as f:
                f.write(optimized)

    print("\nProject successfully optimized!")
    print(f"Production files generated in: {os.path.abspath(DIST_DIR)}")

if __name__ == "__main__":
    build_project()
