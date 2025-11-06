
import fs from 'fs';
import path from 'path';

describe('README related checks', () => {
  it('should have src/app/page.tsx file', () => {
    const filePath = path.join(process.cwd(), 'src', 'app', 'page.tsx');
    expect(fs.existsSync(filePath)).toBe(true);
  });

  it('should have src/app/terms/page.tsx file', () => {
    const filePath = path.join(process.cwd(), 'src', 'app', 'terms', 'page.tsx');
    expect(fs.existsSync(filePath)).toBe(true);
  });
});
