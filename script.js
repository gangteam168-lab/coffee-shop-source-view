function showSource(type) {
    const modal = document.getElementById('sourceModal');
    const title = document.getElementById('modalTitle');
    const display = document.getElementById('codeDisplay');
    
    // Get the REAL full content from the hidden script tags
    const fullHtml = document.getElementById('full-html-source').innerHTML.trim();
    const fullCss = document.getElementById('full-css-source').innerHTML.trim();

    modal.style.display = 'flex';

    if (type === 'html') {
        title.innerText = 'Source Code: HTML (Full Documentation)';
        
        let rawCode = "";
        // ROBUST CLEANING
        const match = fullHtml.match(/([\s\S]*<\/html>)/i);
        if (match) {
            rawCode = match[1];
        } else {
            rawCode = fullHtml.split('<!-- Code injected')[0];
        }

        // Apply HTML Syntax Highlighting
        display.innerHTML = highlightHTML(escapeHtml(rawCode));

    } else {
        title.innerText = 'Source Code: CSS (Full Documentation)';
        // Apply CSS Syntax Highlighting
        display.innerHTML = highlightCSS(fullCss);
    }
}

function closeModal() {
    document.getElementById('sourceModal').style.display = 'none';
}

window.onclick = function(event) {
    const modal = document.getElementById('sourceModal');
    if (event.target == modal) {
        modal.style.display = "none";
    }
}

// Utility: Escape HTML to preventing rendering when setting innerHTML
function escapeHtml(text) {
    return text.replace(/&/g, "&amp;")
               .replace(/</g, "&lt;")
               .replace(/>/g, "&gt;");
}

/* === SIMPLE SYNTAX HIGHLIGHTERS === */

function highlightHTML(code) {
    // 1. Comments
    code = code.replace(/&lt;!--([\s\S]*?)--&gt;/g, '<span class="comment">&lt;!--$1--&gt;</span>');
    
    // 2. Tags (Opening) - e.g. <div class="...">
    // Capture <tagname ... >
    code = code.replace(/(&lt;)(\/?)(\w+)([\s\S]*?)(\/?)(&gt;)/g, function(match, lt, slash, tagName, attrs, slashClose, gt) {
        // Highlight attributes within the tag
        let formattedAttrs = attrs.replace(/([a-zA-Z-]+)(=)/g, '<span class="attr">$1</span>$2')
                                  .replace(/(".*?")/g, '<span class="val">$1</span>');
        
        return `<span class="tag">${lt}${slash}${tagName}</span>${formattedAttrs}<span class="tag">${slashClose}${gt}</span>`;
    });

    return code;
}

function highlightCSS(code) {
    // Escape specific chars just in case, though usually CSS is safe
    code = code.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

    // 1. Comments
    code = code.replace(/\/\*([\s\S]*?)\*\//g, '<span class="comment">/*$1*/</span>');

    // 2. Selectors (anything before {)
    code = code.replace(/([^{]+){/g, '<span class="sel">$1</span>{');

    // 3. Properties and Values inside { ... }
    // This is hard with simple regex, so we'll try a simpler approach targeting patterns like "prop: val;"
    code = code.replace(/([a-zA-Z-]+)\s*:\s*([^;]+);/g, '<span class="prop">$1</span>: <span class="val">$2</span>;');

    return code;
}
