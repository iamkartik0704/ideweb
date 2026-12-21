import { readFileSync, writeFileSync } from 'node:fs';

const landingPath = new URL('./src/pages/Landing.jsx', import.meta.url);
const code = readFileSync(landingPath, 'utf8');
const legacyQuoteEffect = /    const sleek = document\.querySelectorAll\('\.sleek-quote'\);[\s\S]*?firstWordChars\.forEach\(ch => ch\.classList\.add\('brand'\)\);\s*\}\);\s*\}, \[\]\);/g;
const legacyQuote = /<p className="sleek-quote download-sub" data-text=[\s\S]*?<\/p>/g;

const newQuote = String.raw`<p className="sleek-quote download-sub">
              <span className="sleek-inner" data-populated="1">
                {(() => {
                  const text = "Comπle is our AI-native IDE, allowing any developer to build in the multi-model era.";
                  const words = text.split(' ');
                  let charIndex = 0;
                  return words.map((word, wIdx) => (
                    <span key={wIdx} className="word">
                      {Array.from(word).map((ch) => {
                        const i = charIndex++;
                        return (
                          <span key={i} className={wIdx === 0 ? 'char brand' : 'char'} style={{ '--i': String(i) }}>
                            {ch === ' ' ? '\u00A0' : ch}
                          </span>
                        );
                      })}
                      {wIdx < words.length - 1 && ' '}
                    </span>
                  ));
                })()}
              </span>
            </p>`;

const updated = code
  .replace(legacyQuoteEffect, '    // Render the quote with React instead of mutating the DOM.')
  .replace(legacyQuote, newQuote);

if (updated !== code) {
  writeFileSync(landingPath, updated, 'utf8');
  console.log('Updated the legacy quote.');
} else {
  console.log('No legacy quote found.');
}
