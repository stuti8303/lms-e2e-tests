import type { Reporter, TestCase, TestResult } from '@playwright/test/reporter';
import * as fs from 'fs';
import * as path from 'path';

class CsvReporter implements Reporter {
  private rows: string[] = ['Suite,Test Case,Status,Duration (s),Error'];

  private esc(value: string): string {
    return `"${value.replace(/"/g, '""').replace(/\r?\n/g, ' ')}"`;
  }

  onTestEnd(test: TestCase, result: TestResult) {
    const suite = test.parent?.title || '';
    const title = test.title;
    const status = result.status.toUpperCase();
    const duration = (result.duration / 1000).toFixed(2);
    const error = result.error?.message ? result.error.message.slice(0, 200) : '';

    this.rows.push([
      this.esc(suite),
      this.esc(title),
      this.esc(status),
      duration,
      this.esc(error),
    ].join(','));
  }

  onEnd() {
    const outDir = path.join(process.cwd(), 'test-results');
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'lms-report.csv'), this.rows.join('\n'), 'utf-8');
  }
}

export default CsvReporter;
