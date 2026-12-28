
import fs from 'fs';
import path from 'path';
import type {
  Reporter,
  TestCase,
  TestResult,
  FullResult
} from '@playwright/test/reporter';

class CsvReporter implements Reporter {
  private rows: string[] = [];

  onBegin() {
    this.rows = [
      'Test Case,File,Status,Duration (ms),Error'
    ];
  }

  onTestEnd(test: TestCase, result: TestResult) {
    const status = result.status;
    const error = result.error?.message || '';

    const escape = (value: string) =>
      `"${String(value).replace(/"/g, '""').replace(/\r?\n/g, ' ')}"`;

    this.rows.push([
      escape(test.title),
      escape(path.relative(process.cwd(), test.location.file)),
      escape(status),
      String(result.duration),
      escape(error)
    ].join(','));
  }

  async onEnd(_result: FullResult) {
    const outputDir = path.join(process.cwd(), 'test-results');

    fs.mkdirSync(outputDir, { recursive: true });

    const outputFile = path.join(
      outputDir,
      'lms-test-results.csv'
    );

    fs.writeFileSync(
      outputFile,
      '\uFEFF' + this.rows.join('\n'),
      'utf8'
    );

    console.log(`CSV report generated: ${outputFile}`);
  }
}

export default CsvReporter;
