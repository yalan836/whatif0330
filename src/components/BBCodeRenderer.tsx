import React from 'react';

interface BBCodeRendererProps {
  text: string;
  className?: string;
}

export const BBCodeRenderer: React.FC<BBCodeRendererProps> = ({ text, className }) => {
  const normalizeInlineTags = (input: string) => {
    return input
      .replace(/<\s*b\s*>/gi, "[b]")
      .replace(/<\s*\/\s*b\s*>/gi, "[/b]")
      .replace(/<\s*i\s*>/gi, "[i]")
      .replace(/<\s*\/\s*i\s*>/gi, "[/i]")
      .replace(/<\s*u\s*>/gi, "[u]")
      .replace(/<\s*\/\s*u\s*>/gi, "[/u]")
      .replace(/<\s*color\s*=\s*['"]?([^'">]+)['"]?\s*>/gi, "[color=$1]")
      .replace(/<\s*\/\s*color\s*>/gi, "[/color]")
      .replace(/<\s*size\s*=\s*['"]?([^'">]+)['"]?\s*>/gi, "[size=$1]")
      .replace(/<\s*\/\s*size\s*>/gi, "[/size]")
      .replace(/<\s*url\s*=\s*['"]?([^'">]+)['"]?\s*>/gi, "[url=$1]")
      .replace(/<\s*\/\s*url\s*>/gi, "[/url]");
  };

  const renderContent = (content: string) => {
    const normalized = normalizeInlineTags(content);
    let html = normalized
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br />')
      .replace(/  /g, '&nbsp;&nbsp;'); // Preserve double spaces for ASCII

    let previousHtml = '';
    // Loop to handle nested tags
    while (html !== previousHtml) {
      previousHtml = html;
      html = html
        .replace(/\[p\]/gi, '<p class="mb-4">')
        .replace(/\[\/p\]/gi, '</p>')
        .replace(/\[b\]((?:(?!\[b\]).)*?)\[\/b\]/gi, '<strong>$1</strong>')
        .replace(/\[i\]((?:(?!\[i\]).)*?)\[\/i\]/gi, '<em>$1</em>')
        .replace(/\[u\]((?:(?!\[u\]).)*?)\[\/u\]/gi, '<span class="underline">$1</span>')
        .replace(/\[color=['"]?(.*?)['"]?\]((?:(?!\[color).)*?)\[\/color\]/gi, (match, color, innerContent) => {
          const finalColor = color.trim().toLowerCase() === 'blue' ? '#60a5fa' : color.trim();
          return `<span style="color: ${finalColor}">${innerContent}</span>`;
        })
        .replace(/\[size=['"]?(.*?)['"]?\]((?:(?!\[size).)*?)\[\/size\]/gi, '<span style="font-size: $1px">$2</span>')
        .replace(/\[url=['"]?(.*?)['"]?\]((?:(?!\[url).)*?)\[\/url\]/gi, '<a href="$1" target="_blank" class="text-blue-500 hover:underline">$2</a>');
    }

    return <div className={`${className} whitespace-pre-wrap font-inherit`} dangerouslySetInnerHTML={{ __html: html }} />;
  };

  return renderContent(text);
};
